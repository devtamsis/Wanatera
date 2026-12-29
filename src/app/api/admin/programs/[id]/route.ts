import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { parseJsonArray, slugify } from "@/lib/media";
import { syncBilingualArray, syncBilingualPair } from "@/lib/translate";
import { programSchema } from "@/lib/validators";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID program tidak valid." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = programSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data program tidak valid." },
        { status: 400 }
      );
    }

    const current = await dbGet<{
      slug: string;
      title: string;
      title_en: string;
      category: string;
      category_en: string;
      summary: string;
      summary_en: string;
      content: string;
      content_en: string;
      location: string;
      location_en: string;
      impact_points: string;
      impact_points_en: string;
    }>(
      `SELECT slug, title, title_en, category, category_en, summary, summary_en, content, content_en, location, location_en, impact_points, impact_points_en
       FROM programs WHERE id = ?`,
      [id]
    );
    if (!current) {
      return NextResponse.json({ error: "Program tidak ditemukan." }, { status: 404 });
    }

    const [titleSync, catSync, sumSync, contentSync, locSync, impactSync] = await Promise.all([
      syncBilingualPair({
        idValue: parsed.data.title,
        enValue: parsed.data.title_en || "",
        oldIdValue: current.title,
        oldEnValue: current.title_en,
      }),
      syncBilingualPair({
        idValue: parsed.data.category,
        enValue: parsed.data.category_en || "",
        oldIdValue: current.category,
        oldEnValue: current.category_en,
      }),
      syncBilingualPair({
        idValue: parsed.data.summary,
        enValue: parsed.data.summary_en || "",
        oldIdValue: current.summary,
        oldEnValue: current.summary_en,
      }),
      syncBilingualPair({
        idValue: parsed.data.content,
        enValue: parsed.data.content_en || "",
        oldIdValue: current.content,
        oldEnValue: current.content_en,
      }),
      syncBilingualPair({
        idValue: parsed.data.location || "Indonesia",
        enValue: parsed.data.location_en || "",
        oldIdValue: current.location,
        oldEnValue: current.location_en,
      }),
      syncBilingualArray({
        idArr: parsed.data.impact_points || [],
        enArr: parsed.data.impact_points_en || [],
        oldIdArr: parseJsonArray<string>(current.impact_points, []),
        oldEnArr: parseJsonArray<string>(current.impact_points_en || "[]", []),
      }),
    ]);

    let slug = parsed.data.slug ? slugify(parsed.data.slug) : current.slug;
    if (!slug) slug = current.slug;
    const conflict = await dbGet<{ id: number }>(
      "SELECT id FROM programs WHERE slug = ? AND id != ?",
      [slug, id]
    );
    if (conflict) slug = `${slug}-${id}`;

    await dbRun(
      `UPDATE programs
       SET slug = ?, number_label = ?, title = ?, title_en = ?, category = ?, category_en = ?,
           summary = ?, summary_en = ?, content = ?, content_en = ?,
           location = ?, location_en = ?, impact_points = ?, impact_points_en = ?,
           image_url = ?, is_featured = ?, is_active = ?, sort_order = ?, updated_at = ?
       WHERE id = ?`,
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
        new Date().toISOString(),
        id,
      ]
    );

    const translationOk =
      titleSync.ok && catSync.ok && sumSync.ok && contentSync.ok && locSync.ok && impactSync.ok;

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Program",
      `Memperbarui program: ${titleSync.id} (ID & EN)`
    );
    revalidatePath("/", "layout");
    revalidatePath("/program");
    revalidatePath(`/program/${slug}`);
    return NextResponse.json({ ok: true, slug, translationOk });
  } catch (err) {
    console.error("Update program error:", err);
    return NextResponse.json({ error: "Gagal memperbarui program." }, { status: 500 });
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
    return NextResponse.json({ error: "ID program tidak valid." }, { status: 400 });
  }

  const row = await dbGet<{ title: string }>("SELECT title FROM programs WHERE id = ?", [id]);
  if (!row) {
    return NextResponse.json({ error: "Program tidak ditemukan." }, { status: 404 });
  }

  await dbRun("DELETE FROM programs WHERE id = ?", [id]);
  await logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Program",
    `Menghapus program: ${row.title}`
  );
  revalidatePath("/", "layout");
  revalidatePath("/program");
  return NextResponse.json({ ok: true });
}
