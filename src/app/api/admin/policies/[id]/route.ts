import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getDb, logActivity } from "@/lib/db";
import { policySchema } from "@/lib/validators";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID kebijakan tidak valid." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = policySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data kebijakan tidak valid." },
        { status: 400 }
      );
    }

    const db = getDb();
    const info = db
      .prepare(
        `UPDATE policies
         SET title = ?, category = ?, description = ?, published_date = ?,
             document_url = ?, document_name = ?, status = ?, sort_order = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
        parsed.data.title,
        parsed.data.category,
        parsed.data.description,
        parsed.data.published_date,
        parsed.data.document_url || "",
        parsed.data.document_name || "",
        parsed.data.status,
        parsed.data.sort_order ?? 0,
        id
      );

    if (info.changes === 0) {
      return NextResponse.json({ error: "Kebijakan tidak ditemukan." }, { status: 404 });
    }

    logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Kebijakan",
      `Memperbarui kebijakan: ${parsed.data.title}`
    );
    revalidatePath("/kebijakan");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Update policy error:", err);
    return NextResponse.json({ error: "Gagal memperbarui kebijakan." }, { status: 500 });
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
    return NextResponse.json({ error: "ID kebijakan tidak valid." }, { status: 400 });
  }

  const db = getDb();
  const row = db.prepare("SELECT title FROM policies WHERE id = ?").get(id) as
    | { title: string }
    | undefined;
  if (!row) {
    return NextResponse.json({ error: "Kebijakan tidak ditemukan." }, { status: 404 });
  }

  db.prepare("DELETE FROM policies WHERE id = ?").run(id);
  logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Kebijakan",
    `Menghapus kebijakan: ${row.title}`
  );
  revalidatePath("/kebijakan");
  return NextResponse.json({ ok: true });
}
