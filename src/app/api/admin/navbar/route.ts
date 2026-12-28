import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getNavItems } from "@/lib/content";
import { getDb, logActivity } from "@/lib/db";
import { navItemSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ items: getNavItems(false) });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const body = await req.json();
  const parsed = navItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data menu tidak valid." },
      { status: 400 }
    );
  }

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO nav_items (label, href, parent_id, sort_order, is_active, is_dropdown)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      parsed.data.label,
      parsed.data.href || "#",
      parsed.data.parent_id ?? null,
      parsed.data.sort_order ?? 0,
      parsed.data.is_active ? 1 : 0,
      parsed.data.is_dropdown ? 1 : 0
    );

  logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "CREATE",
    "Navbar",
    `Menambah menu: ${parsed.data.label}`
  );
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) }, { status: 201 });
}

export async function PUT(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = (await req.json()) as { items?: unknown[] };
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Daftar menu kosong." }, { status: 400 });
    }

    const db = getDb();
    const updateStmt = db.prepare(
      `UPDATE nav_items
       SET label = ?, href = ?, parent_id = ?, sort_order = ?, is_active = ?, is_dropdown = ?
       WHERE id = ?`
    );

    for (const raw of body.items) {
      const parsed = navItemSchema.safeParse(raw);
      if (!parsed.success || !parsed.data.id) continue;
      updateStmt.run(
        parsed.data.label,
        parsed.data.href || "#",
        parsed.data.parent_id ?? null,
        parsed.data.sort_order ?? 0,
        parsed.data.is_active ? 1 : 0,
        parsed.data.is_dropdown ? 1 : 0,
        parsed.data.id
      );
    }

    logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Navbar",
      "Memperbarui struktur dan urutan navigasi"
    );
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, items: getNavItems(false) });
  } catch (err) {
    console.error("Navbar update error:", err);
    return NextResponse.json({ error: "Gagal menyimpan navigasi." }, { status: 500 });
  }
}
