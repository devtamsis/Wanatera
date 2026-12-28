import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getDb, logActivity } from "@/lib/db";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID pesan tidak valid." }, { status: 400 });
  }

  const body = (await req.json()) as { is_read?: boolean; is_starred?: boolean };
  const db = getDb();
  const existing = db.prepare("SELECT id, is_read, is_starred FROM messages WHERE id = ?").get(id) as
    | { id: number; is_read: number; is_starred: number }
    | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Pesan tidak ditemukan." }, { status: 404 });
  }

  const nextRead = typeof body.is_read === "boolean" ? (body.is_read ? 1 : 0) : existing.is_read;
  const nextStarred =
    typeof body.is_starred === "boolean" ? (body.is_starred ? 1 : 0) : existing.is_starred;

  db.prepare("UPDATE messages SET is_read = ?, is_starred = ? WHERE id = ?").run(
    nextRead,
    nextStarred,
    id
  );
  return NextResponse.json({ ok: true, is_read: nextRead, is_starred: nextStarred });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID pesan tidak valid." }, { status: 400 });
  }

  const db = getDb();
  const row = db.prepare("SELECT ticket_code FROM messages WHERE id = ?").get(id) as
    | { ticket_code: string }
    | undefined;
  if (!row) {
    return NextResponse.json({ error: "Pesan tidak ditemukan." }, { status: 404 });
  }

  db.prepare("DELETE FROM messages WHERE id = ?").run(id);
  logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Pesan",
    `Menghapus pesan ${row.ticket_code}`
  );
  return NextResponse.json({ ok: true });
}
