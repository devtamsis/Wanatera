import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { slugify } from "@/lib/media";
import { articleSchema } from "@/lib/validators";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID artikel tidak valid." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = articleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data artikel tidak valid." },
        { status: 400 }
      );
    }

    const current = await dbGet<{ slug: string }>("SELECT slug FROM articles WHERE id = ?", [id]);
    if (!current) {
      return NextResponse.json({ error: "Artikel tidak ditemukan." }, { status: 404 });
    }

    let slug = parsed.data.slug ? slugify(parsed.data.slug) : current.slug;
    if (!slug) slug = current.slug;
    const conflict = await dbGet<{ id: number }>(
      "SELECT id FROM articles WHERE slug = ? AND id != ?",
      [slug, id]
    );
    if (conflict) slug = `${slug}-${id}`;

    await dbRun(
      `UPDATE articles
       SET slug = ?, title = ?, category = ?, excerpt = ?, content = ?, thumbnail_url = ?,
           author = ?, published_date = ?, status = ?, updated_at = ?
       WHERE id = ?`,
      [
        slug,
        parsed.data.title,
        parsed.data.category,
        parsed.data.excerpt,
        parsed.data.content,
        parsed.data.thumbnail_url || "",
        parsed.data.author,
        parsed.data.published_date,
        parsed.data.status,
        new Date().toISOString(),
        id,
      ]
    );

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Artikel",
      `Memperbarui artikel (${parsed.data.status}): ${parsed.data.title}`
    );
    revalidatePath("/");
    revalidatePath("/artikel");
    revalidatePath(`/artikel/${slug}`);
    return NextResponse.json({ ok: true, slug });
  } catch (err) {
    console.error("Update article error:", err);
    return NextResponse.json({ error: "Gagal memperbarui artikel." }, { status: 500 });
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
    return NextResponse.json({ error: "ID artikel tidak valid." }, { status: 400 });
  }

  const row = await dbGet<{ title: string }>("SELECT title FROM articles WHERE id = ?", [id]);
  if (!row) {
    return NextResponse.json({ error: "Artikel tidak ditemukan." }, { status: 404 });
  }

  await dbRun("DELETE FROM articles WHERE id = ?", [id]);
  await logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Artikel",
    `Menghapus artikel: ${row.title}`
  );
  revalidatePath("/");
  revalidatePath("/artikel");
  return NextResponse.json({ ok: true });
}
