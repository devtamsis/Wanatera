import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth";
import { dbAll, dbRun, logActivity } from "@/lib/db";
import { formatDriveFilenameToTitle, isValidGDriveId } from "@/lib/gdrive";
import { syncBilingualPair } from "@/lib/translate";

const importFolderSchema = z.object({
  items: z
    .array(
      z.object({
        fileId: z.string().trim().refine(isValidGDriveId, "ID file Google Drive tidak valid"),
        name: z.string().trim().max(240).optional().default(""),
        mediaType: z.enum(["image", "video"]).default("image"),
      })
    )
    .min(1, "Pilih minimal 1 foto/video untuk diimpor")
    .max(50, "Maksimal 50 item sekali impor"),
  category: z.string().trim().min(2).max(100),
  category_en: z.string().trim().max(100).optional().default(""),
  description: z.string().trim().max(2000).optional().default(""),
  description_en: z.string().trim().max(2000).optional().default(""),
  event_date: z.string().trim().max(30).optional().default(""),
  location: z.string().trim().max(160).optional().default(""),
  location_en: z.string().trim().max(160).optional().default(""),
  title_prefix: z.string().trim().max(120).optional().default(""),
  title_prefix_en: z.string().trim().max(120).optional().default(""),
});

export async function POST(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = importFolderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data impor folder tidak valid." },
        { status: 400 }
      );
    }

    const existing = await dbAll<{ media_url: string; thumbnail_url: string; sort_order: number }>(
      "SELECT media_url, thumbnail_url, sort_order FROM documentation"
    );
    const existingSet = new Set<string>();
    let maxSort = 0;
    for (const row of existing) {
      if (row.media_url) existingSet.add(row.media_url);
      if (row.thumbnail_url) existingSet.add(row.thumbnail_url);
      if ((row.sort_order || 0) > maxSort) maxSort = row.sort_order;
    }

    const [catSync, descSync, locSync] = await Promise.all([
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

    let importedCount = 0;
    let skippedDuplicates = 0;
    const seenBatch = new Set<string>();

    for (const item of parsed.data.items) {
      if (seenBatch.has(item.fileId)) continue;
      seenBatch.add(item.fileId);

      const safeId = encodeURIComponent(item.fileId);
      const mediaUrl = `https://drive.google.com/file/d/${safeId}/view`;
      const thumbUrl = `/api/gdrive?id=${safeId}`;

      const alreadyExists =
        existingSet.has(mediaUrl) ||
        existingSet.has(thumbUrl) ||
        Array.from(existingSet).some((u) => u.includes(item.fileId));
      if (alreadyExists) {
        skippedDuplicates += 1;
        continue;
      }

      const baseTitle = formatDriveFilenameToTitle(item.name);
      const titleId = parsed.data.title_prefix
        ? `${parsed.data.title_prefix} — ${baseTitle}`.slice(0, 200)
        : baseTitle;
      const titleEn = parsed.data.title_prefix_en
        ? `${parsed.data.title_prefix_en} — ${baseTitle}`.slice(0, 200)
        : parsed.data.title_prefix
        ? titleId
        : baseTitle;

      maxSort += 1;
      await dbRun(
        `INSERT INTO documentation
          (title, title_en, category, category_en, description, description_en, media_type, source_type, media_url, thumbnail_url, event_date, location, location_en, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'gdrive', ?, ?, ?, ?, ?, ?)`,
        [
          titleId,
          titleEn,
          catSync.id,
          catSync.en,
          descSync.id,
          descSync.en,
          item.mediaType,
          mediaUrl,
          thumbUrl,
          parsed.data.event_date || "",
          locSync.id,
          locSync.en,
          maxSort,
        ]
      );
      existingSet.add(mediaUrl);
      existingSet.add(thumbUrl);
      importedCount += 1;
    }

    if (importedCount > 0) {
      await logActivity(
        { id: auth.admin.id, name: auth.admin.name },
        "CREATE",
        "Dokumentasi",
        `Impor batch ${importedCount} media dari folder Google Drive`
      );
      revalidatePath("/", "layout");
      revalidatePath("/dokumentasi");
    }

    return NextResponse.json(
      { ok: true, importedCount, skippedDuplicates },
      { status: 200 }
    );
  } catch (err) {
    console.error("Import folder error:", err);
    return NextResponse.json({ error: "Gagal mengimpor isi folder Google Drive." }, { status: 500 });
  }
}
