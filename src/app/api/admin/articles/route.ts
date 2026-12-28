import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getArticles } from "@/lib/content";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { slugify } from "@/lib/media";
import { articleSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ items: await getArticles(false) });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = articleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data artikel tidak valid." },
        { status: 400 }
      );
    }

    let slug = slugify(parsed.data.slug || parsed.data.title) || `artikel-${Date.now()}`;
    const existing = await dbGet<{ id: number }>("SELECT id FROM articles WHERE slug = ?", [slug]);
    if (existing) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const result = await dbRun(
      `INSERT INTO articles (slug, title, category, excerpt, content, thumbnail_url, author, published_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
      ]
    );

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "CREATE",
      "Artikel",
      `Menambah artikel (${parsed.data.status}): ${parsed.data.title}`
    );
    revalidatePath("/");
    revalidatePath("/artikel");
    return NextResponse.json({ ok: true, id: result.lastInsertRowid, slug }, { status: 201 });
  } catch (err) {
    console.error("Create article error:", err);
    return NextResponse.json({ error: "Gagal menambah artikel." }, { status: 500 });
  }
}
