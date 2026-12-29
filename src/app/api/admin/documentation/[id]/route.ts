import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { extractYouTubeId, isGoogleDriveUrl, resolveMediaUrls } from "@/lib/media";
import { validateGoogleDriveUrl } from "@/lib/gdrive";
import { syncBilingualPair } from "@/lib/translate";
import { documentationSchema } from "@/lib/validators";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID dokumentasi tidak valid." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = documentationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data dokumentasi tidak valid." },
        { status: 400 }
      );
    }

    const old = await dbGet<{
      title: string;
      title_en: string;
      category: string;
      category_en: string;
      description: string;
      description_en: string;
      location: string;
      location_en: string;
    }>(
      "SELECT title, title_en, category, category_en, description, description_en, location, location_en FROM documentation WHERE id = ?",
      [id]
    );
    if (!old) {
      return NextResponse.json({ error: "Dokumentasi tidak ditemukan." }, { status: 404 });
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
      syncBilingualPair({
        idValue: parsed.data.title,
        enValue: parsed.data.title_en || "",
        oldIdValue: old.title,
        oldEnValue: old.title_en,
      }),
      syncBilingualPair({
        idValue: parsed.data.category,
        enValue: parsed.data.category_en || "",
        oldIdValue: old.category,
        oldEnValue: old.category_en,
      }),
      syncBilingualPair({
        idValue: parsed.data.description || "",
        enValue: parsed.data.description_en || "",
        oldIdValue: old.description,
        oldEnValue: old.description_en,
      }),
      syncBilingualPair({
        idValue: parsed.data.location || "",
        enValue: parsed.data.location_en || "",
        oldIdValue: old.location,
        oldEnValue: old.location_en,
      }),
    ]);

    const resolved = resolveMediaUrls(finalMediaUrl, finalMediaType, detectedSource);
    const finalThumb = parsed.data.thumbnail_url || gdriveThumb || resolved.thumbnailUrl || "";

    await dbRun(
      `UPDATE documentation
       SET title = ?, title_en = ?, category = ?, category_en = ?, description = ?, description_en = ?,
           media_type = ?, source_type = ?, media_url = ?, thumbnail_url = ?,
           event_date = ?, location = ?, location_en = ?, sort_order = ?, updated_at = ?
       WHERE id = ?`,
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
        new Date().toISOString(),
        id,
      ]
    );

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Dokumentasi",
      `Memperbarui dokumentasi: ${titleSync.id} (ID & EN)`
    );
    revalidatePath("/", "layout");
    revalidatePath("/dokumentasi");
    return NextResponse.json({
      ok: true,
      translationOk: titleSync.ok && catSync.ok && descSync.ok && locSync.ok,
    });
  } catch (err) {
    console.error("Update doc error:", err);
    return NextResponse.json({ error: "Gagal memperbarui dokumentasi." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID dokumentasi tidak valid." }, { status: 400 });
  }

  const row = await dbGet<{ title: string }>("SELECT title FROM documentation WHERE id = ?", [id]);
  if (!row) {
    return NextResponse.json({ error: "Dokumentasi tidak ditemukan." }, { status: 404 });
  }

  await dbRun("DELETE FROM documentation WHERE id = ?", [id]);
  await logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Dokumentasi",
    `Menghapus dokumentasi: ${row.title}`
  );
  revalidatePath("/", "layout");
  revalidatePath("/dokumentasi");
  return NextResponse.json({ ok: true });
}
