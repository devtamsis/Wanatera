import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getDocumentation } from "@/lib/content";
import { dbRun, logActivity } from "@/lib/db";
import { extractYouTubeId, isGoogleDriveUrl, resolveMediaUrls } from "@/lib/media";
import { validateGoogleDriveUrl } from "@/lib/gdrive";
import { syncBilingualPair } from "@/lib/translate";
import { documentationSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ items: await getDocumentation() });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = documentationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data dokumentasi tidak valid." },
        { status: 400 }
      );
    }

    const isDriveInput =
      parsed.data.source_type === "gdrive" || isGoogleDriveUrl(parsed.data.media_url);
    const detectedSource = isDriveInput
      ? "gdrive"
      : extractYouTubeId(parsed.data.media_url)
      ? "youtube"
      : parsed.data.source_type;

    let finalMediaUrl = parsed.data.media_url;
    let finalMediaType = parsed.data.media_type;
    let gdriveThumb = "";

    // Validate Google Drive link/folder first before calling external translation
    if (detectedSource === "gdrive") {
      const check = await validateGoogleDriveUrl(parsed.data.media_url, parsed.data.media_type);
      if (!check.ok) {
        return NextResponse.json(
          { error: check.error || "Link Google Drive tidak dapat diakses publik." },
          { status: 400 }
        );
      }
      if (check.isFolder && check.fileId) {
        finalMediaUrl = `https://drive.google.com/file/d/${encodeURIComponent(check.fileId)}/view`;
        if (check.detectedType) finalMediaType = check.detectedType;
      }
      gdriveThumb = check.previewUrl || "";
    }

    const [titleSync, catSync, descSync, locSync] = await Promise.all([
      syncBilingualPair({ idValue: parsed.data.title, enValue: parsed.data.title_en || "" }),
      syncBilingualPair({ idValue: parsed.data.category, enValue: parsed.data.category_en || "" }),
      syncBilingualPair({
        idValue: parsed.data.description || "",
        enValue: parsed.data.description_en || "",
      }),
      syncBilingualPair({
        idValue: parsed.data.location || "",
        enValue: parsed.data.location_en || "",
      }),
    ]);

    const resolved = resolveMediaUrls(finalMediaUrl, finalMediaType, detectedSource);
    const finalThumb = parsed.data.thumbnail_url || gdriveThumb || resolved.thumbnailUrl || "";

    const result = await dbRun(
      `INSERT INTO documentation
        (title, title_en, category, category_en, description, description_en, media_type, source_type, media_url, thumbnail_url, event_date, location, location_en, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        titleSync.id,
        titleSync.en,
        catSync.id,
        catSync.en,
        descSync.id,
        descSync.en,
        finalMediaType,
        detectedSource,
        finalMediaUrl,
        finalThumb,
        parsed.data.event_date || "",
        locSync.id,
        locSync.en,
        parsed.data.sort_order ?? 0,
      ]
    );

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "CREATE",
      "Dokumentasi",
      `Menambah dokumentasi: ${titleSync.id} (ID & EN)`
    );
    revalidatePath("/", "layout");
    revalidatePath("/dokumentasi");
    return NextResponse.json(
      {
        ok: true,
        id: result.lastInsertRowid,
        translationOk: titleSync.ok && catSync.ok && descSync.ok && locSync.ok,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create doc error:", err);
    return NextResponse.json({ error: "Gagal menambah dokumentasi." }, { status: 500 });
  }
}
