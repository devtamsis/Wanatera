import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getArticles } from "@/lib/content";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { slugify } from "@/lib/media";
import { syncBilingualPair } from "@/lib/translate";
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

    const [titleSync, catSync, excerptSync, contentSync, authorSync] = await Promise.all([
      syncBilingualPair({ idValue: parsed.data.title, enValue: parsed.data.title_en || "" }),
      syncBilingualPair({ idValue: parsed.data.category, enValue: parsed.data.category_en || "" }),
      syncBilingualPair({ idValue: parsed.data.excerpt, enValue: parsed.data.excerpt_en || "" }),
      syncBilingualPair({ idValue: parsed.data.content, enValue: parsed.data.content_en || "" }),
      syncBilingualPair({ idValue: parsed.data.author, enValue: parsed.data.author_en || "" }),
    ]);

    let slug = slugify(parsed.data.slug || titleSync.id) || `artikel-${Date.now()}`;
    const existing = await dbGet<{ id: number }>("SELECT id FROM articles WHERE slug = ?", [slug]);
    if (existing) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const result = await dbRun(
      `INSERT INTO articles
        (slug, title, title_en, category, category_en, excerpt, excerpt_en, content, content_en, thumbnail_url, author, author_en, published_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
      ]
    );

    const translationOk =
      titleSync.ok && catSync.ok && excerptSync.ok && contentSync.ok && authorSync.ok;

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "CREATE",
      "Artikel",
      `Menambah artikel (${parsed.data.status}): ${titleSync.id} (ID & EN)`
    );
    revalidatePath("/", "layout");
    revalidatePath("/artikel");
    return NextResponse.json(
      { ok: true, id: result.lastInsertRowid, slug, translationOk },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create article error:", err);
    return NextResponse.json({ error: "Gagal menambah artikel." }, { status: 500 });
  }
}
