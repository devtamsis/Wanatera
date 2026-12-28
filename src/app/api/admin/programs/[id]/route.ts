import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getDb, logActivity } from "@/lib/db";
import { slugify } from "@/lib/media";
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

    const db = getDb();
    const current = db.prepare("SELECT slug FROM programs WHERE id = ?").get(id) as
      | { slug: string }
      | undefined;
    if (!current) {
      return NextResponse.json({ error: "Program tidak ditemukan." }, { status: 404 });
    }

    let slug = parsed.data.slug ? slugify(parsed.data.slug) : current.slug;
    if (!slug) slug = current.slug;
    const conflict = db
      .prepare("SELECT id FROM programs WHERE slug = ? AND id != ?")
      .get(slug, id);
    if (conflict) slug = `${slug}-${id}`;

    db.prepare(
      `UPDATE programs
       SET slug = ?, number_label = ?, title = ?, category = ?, summary = ?, content = ?,
           location = ?, impact_points = ?, image_url = ?, is_featured = ?, is_active = ?,
           sort_order = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      slug,
      parsed.data.number_label,
      parsed.data.title,
      parsed.data.category,
      parsed.data.summary,
      parsed.data.content,
      parsed.data.location || "Indonesia",
      JSON.stringify(parsed.data.impact_points || []),
      parsed.data.image_url || "",
      parsed.data.is_featured ? 1 : 0,
      parsed.data.is_active ? 1 : 0,
      parsed.data.sort_order ?? 0,
      id
    );

    logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Program",
      `Memperbarui program: ${parsed.data.title}`
    );
    revalidatePath("/");
    revalidatePath("/program");
    revalidatePath(`/program/${slug}`);
    return NextResponse.json({ ok: true, slug });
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

  const db = getDb();
  const row = db.prepare("SELECT title FROM programs WHERE id = ?").get(id) as
    | { title: string }
    | undefined;
  if (!row) {
    return NextResponse.json({ error: "Program tidak ditemukan." }, { status: 404 });
  }

  db.prepare("DELETE FROM programs WHERE id = ?").run(id);
  logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Program",
    `Menghapus program: ${row.title}`
  );
  revalidatePath("/");
  revalidatePath("/program");
  return NextResponse.json({ ok: true });
}
