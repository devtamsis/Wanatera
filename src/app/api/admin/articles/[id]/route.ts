import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { slugify } from "@/lib/media";
import { syncBilingualPair } from "@/lib/translate";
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

    const current = await dbGet<{
      slug: string;
      title: string;
      title_en: string;
      category: string;
      category_en: string;
      excerpt: string;
      excerpt_en: string;
      content: string;
      content_en: string;
      author: string;
      author_en: string;
    }>(
      `SELECT slug, title, title_en, category, category_en, excerpt, excerpt_en, content, content_en, author, author_en
       FROM articles WHERE id = ?`,
      [id]
    );
    if (!current) {
      return NextResponse.json({ error: "Artikel tidak ditemukan." }, { status: 404 });
    }

    const [titleSync, catSync, excerptSync, contentSync, authorSync] = await Promise.all([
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
        idValue: parsed.data.excerpt,
        enValue: parsed.data.excerpt_en || "",
        oldIdValue: current.excerpt,
        oldEnValue: current.excerpt_en,
      }),
      syncBilingualPair({
        idValue: parsed.data.content,
        enValue: parsed.data.content_en || "",
        oldIdValue: current.content,
        oldEnValue: current.content_en,
      }),
      syncBilingualPair({
        idValue: parsed.data.author,
        enValue: parsed.data.author_en || "",
        oldIdValue: current.author,
        oldEnValue: current.author_en,
      }),
    ]);

    let slug = parsed.data.slug ? slugify(parsed.data.slug) : current.slug;
    if (!slug) slug = current.slug;
    const conflict = await dbGet<{ id: number }>(
      "SELECT id FROM articles WHERE slug = ? AND id != ?",
      [slug, id]
    );
    if (conflict) slug = `${slug}-${id}`;

    await dbRun(
      `UPDATE articles
       SET slug = ?, title = ?, title_en = ?, category = ?, category_en = ?,
           excerpt = ?, excerpt_en = ?, content = ?, content_en = ?,
           thumbnail_url = ?, author = ?, author_en = ?, published_date = ?, status = ?, updated_at = ?
       WHERE id = ?`,
      [
        slug,
        titleSync.id,
        titleSync.en,
        catSync.id,
        catSync.en,
        excerptSync.id,
        excerptSync.en,
        contentSync.id,
        contentSync.en,
        parsed.data.thumbnail_url || "",
        authorSync.id,
        authorSync.en,
        parsed.data.published_date,
        parsed.data.status,
        new Date().toISOString(),
        id,
      ]
    );

    const translationOk =
      titleSync.ok && catSync.ok && excerptSync.ok && contentSync.ok && authorSync.ok;

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Artikel",
      `Memperbarui artikel (${parsed.data.status}): ${titleSync.id} (ID & EN)`
    );
    revalidatePath("/", "layout");
    revalidatePath("/artikel");
    revalidatePath(`/artikel/${slug}`);
    return NextResponse.json({ ok: true, slug, translationOk });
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
  revalidatePath("/", "layout");
  revalidatePath("/artikel");
  return NextResponse.json({ ok: true });
}
