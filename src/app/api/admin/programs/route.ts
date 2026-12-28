import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getPrograms } from "@/lib/content";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { slugify } from "@/lib/media";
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

    let slug = slugify(parsed.data.slug || parsed.data.title) || `program-${Date.now()}`;
    const existing = await dbGet<{ id: number }>("SELECT id FROM programs WHERE slug = ?", [slug]);
    if (existing) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const result = await dbRun(
      `INSERT INTO programs
        (slug, number_label, title, category, summary, content, location, impact_points, image_url, is_featured, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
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
      ]
    );

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "CREATE",
      "Program",
      `Menambah program: ${parsed.data.title}`
    );
    revalidatePath("/");
    revalidatePath("/program");
    return NextResponse.json({ ok: true, id: result.lastInsertRowid, slug }, { status: 201 });
  } catch (err) {
    console.error("Create program error:", err);
    return NextResponse.json({ error: "Gagal menambah program." }, { status: 500 });
  }
}
