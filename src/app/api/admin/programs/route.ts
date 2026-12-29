import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getPrograms } from "@/lib/content";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { slugify } from "@/lib/media";
import { syncBilingualArray, syncBilingualPair } from "@/lib/translate";
import { programSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ items: await getPrograms(false) });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = programSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data program tidak valid." },
        { status: 400 }
      );
    }

    const [titleSync, catSync, sumSync, contentSync, locSync, impactSync] = await Promise.all([
      syncBilingualPair({ idValue: parsed.data.title, enValue: parsed.data.title_en || "" }),
      syncBilingualPair({ idValue: parsed.data.category, enValue: parsed.data.category_en || "" }),
      syncBilingualPair({ idValue: parsed.data.summary, enValue: parsed.data.summary_en || "" }),
      syncBilingualPair({ idValue: parsed.data.content, enValue: parsed.data.content_en || "" }),
      syncBilingualPair({
        idValue: parsed.data.location || "Indonesia",
        enValue: parsed.data.location_en || "",
      }),
      syncBilingualArray({
        idArr: parsed.data.impact_points || [],
        enArr: parsed.data.impact_points_en || [],
      }),
    ]);

    let slug = slugify(parsed.data.slug || titleSync.id) || `program-${Date.now()}`;
    const existing = await dbGet<{ id: number }>("SELECT id FROM programs WHERE slug = ?", [slug]);
    if (existing) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const result = await dbRun(
      `INSERT INTO programs
        (slug, number_label, title, title_en, category, category_en, summary, summary_en, content, content_en, location, location_en, impact_points, impact_points_en, image_url, is_featured, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        parsed.data.number_label,
        titleSync.id,
        titleSync.en,
        catSync.id,
        catSync.en,
        sumSync.id,
        sumSync.en,
        contentSync.id,
        contentSync.en,
        locSync.id,
        locSync.en,
        JSON.stringify(impactSync.id),
        JSON.stringify(impactSync.en),
        parsed.data.image_url || "",
        parsed.data.is_featured ? 1 : 0,
        parsed.data.is_active ? 1 : 0,
        parsed.data.sort_order ?? 0,
      ]
    );

    const translationOk =
      titleSync.ok && catSync.ok && sumSync.ok && contentSync.ok && locSync.ok && impactSync.ok;

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "CREATE",
      "Program",
      `Menambah program: ${titleSync.id} (ID & EN)`
    );
    revalidatePath("/", "layout");
    revalidatePath("/program");
    return NextResponse.json(
      { ok: true, id: result.lastInsertRowid, slug, translationOk },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create program error:", err);
    return NextResponse.json({ error: "Gagal menambah program." }, { status: 500 });
  }
}
