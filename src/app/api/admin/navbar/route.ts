import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getNavItems } from "@/lib/content";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { syncBilingualPair } from "@/lib/translate";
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

  const labelSync = await syncBilingualPair({
    idValue: parsed.data.label,
    enValue: parsed.data.label_en || "",
  });

  const result = await dbRun(
    `INSERT INTO nav_items (label, label_en, href, parent_id, sort_order, is_active, is_dropdown)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      labelSync.id,
      labelSync.en,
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
    `Menambah menu: ${labelSync.id}`
  );
  revalidatePath("/", "layout");
  return NextResponse.json(
    { ok: true, id: result.lastInsertRowid, translationOk: labelSync.ok },
    { status: 201 }
  );
}

export async function PUT(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = (await req.json()) as { items?: unknown[] };
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Daftar menu kosong." }, { status: 400 });
    }

    let translationOk = true;
    for (const raw of body.items) {
      const parsed = navItemSchema.safeParse(raw);
      if (!parsed.success || !parsed.data.id) continue;
      const old = await dbGet<{ label: string; label_en: string }>(
        "SELECT label, label_en FROM nav_items WHERE id = ?",
        [parsed.data.id]
      );
      const labelSync = await syncBilingualPair({
        idValue: parsed.data.label,
        enValue: parsed.data.label_en || "",
        oldIdValue: old?.label,
        oldEnValue: old?.label_en,
      });
      if (!labelSync.ok) translationOk = false;

      await dbRun(
        `UPDATE nav_items
         SET label = ?, label_en = ?, href = ?, parent_id = ?, sort_order = ?, is_active = ?, is_dropdown = ?
         WHERE id = ?`,
        [
          labelSync.id,
          labelSync.en,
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
      "Memperbarui struktur dan urutan navigasi (ID & EN)"
    );
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, translationOk, items: await getNavItems(false) });
  } catch (err) {
    console.error("Navbar update error:", err);
    return NextResponse.json({ error: "Gagal menyimpan navigasi." }, { status: 500 });
  }
}
