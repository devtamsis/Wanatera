import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getSocialLinks } from "@/lib/content";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { syncBilingualPair } from "@/lib/translate";
import { socialLinkSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ items: await getSocialLinks(false) });
}

export async function PUT(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = socialLinkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data sosial media tidak valid." },
        { status: 400 }
      );
    }

    let translationOk = true;
    for (const item of parsed.data.items) {
      const platform = item.platform.toLowerCase();
      const old = await dbGet<{
        label: string;
        label_en: string;
        description: string;
        description_en: string;
      }>(
        "SELECT label, label_en, description, description_en FROM social_links WHERE platform = ?",
        [platform]
      );
      const labelSync = await syncBilingualPair({
        idValue: item.label,
        enValue: item.label_en || "",
        oldIdValue: old?.label,
        oldEnValue: old?.label_en,
      });
      const descSync = await syncBilingualPair({
        idValue: item.description || "",
        enValue: item.description_en || "",
        oldIdValue: old?.description,
        oldEnValue: old?.description_en,
      });
      if (!labelSync.ok || !descSync.ok) translationOk = false;

      await dbRun(
        `INSERT INTO social_links (platform, label, label_en, handle, url, description, description_en, is_active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(platform) DO UPDATE SET
           label = excluded.label,
           label_en = excluded.label_en,
           handle = excluded.handle,
           url = excluded.url,
           description = excluded.description,
           description_en = excluded.description_en,
           is_active = excluded.is_active,
           sort_order = excluded.sort_order`,
        [
          platform,
          labelSync.id,
          labelSync.en,
          item.handle,
          item.url || "",
          descSync.id,
          descSync.en,
          item.is_active ? 1 : 0,
          item.sort_order,
        ]
      );
    }

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Sosial Media",
      "Memperbarui tautan sosial media resmi (ID & EN)"
    );
    revalidatePath("/", "layout");
    revalidatePath("/sosial-media");
    return NextResponse.json({ ok: true, translationOk, items: await getSocialLinks(false) });
  } catch (err) {
    console.error("Social update error:", err);
    return NextResponse.json({ error: "Gagal menyimpan sosial media." }, { status: 500 });
  }
}
