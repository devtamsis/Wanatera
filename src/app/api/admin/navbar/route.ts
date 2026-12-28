import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getNavItems } from "@/lib/content";
import { dbRun, logActivity } from "@/lib/db";
import { navItemSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ items: await getNavItems(false) });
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

  const result = await dbRun(
    `INSERT INTO nav_items (label, href, parent_id, sort_order, is_active, is_dropdown)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      parsed.data.label,
      parsed.data.href || "#",
      parsed.data.parent_id ?? null,
      parsed.data.sort_order ?? 0,
      parsed.data.is_active ? 1 : 0,
      parsed.data.is_dropdown ? 1 : 0,
    ]
  );

  await logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "CREATE",
    "Navbar",
    `Menambah menu: ${parsed.data.label}`
  );
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, id: result.lastInsertRowid }, { status: 201 });
}

export async function PUT(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = (await req.json()) as { items?: unknown[] };
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Daftar menu kosong." }, { status: 400 });
    }

    for (const raw of body.items) {
      const parsed = navItemSchema.safeParse(raw);
      if (!parsed.success || !parsed.data.id) continue;
      await dbRun(
        `UPDATE nav_items
         SET label = ?, href = ?, parent_id = ?, sort_order = ?, is_active = ?, is_dropdown = ?
         WHERE id = ?`,
        [
          parsed.data.label,
          parsed.data.href || "#",
          parsed.data.parent_id ?? null,
          parsed.data.sort_order ?? 0,
          parsed.data.is_active ? 1 : 0,
          parsed.data.is_dropdown ? 1 : 0,
          parsed.data.id,
        ]
      );
    }

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Navbar",
      "Memperbarui struktur dan urutan navigasi"
    );
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, items: await getNavItems(false) });
  } catch (err) {
    console.error("Navbar update error:", err);
    return NextResponse.json({ error: "Gagal menyimpan navigasi." }, { status: 500 });
  }
}
