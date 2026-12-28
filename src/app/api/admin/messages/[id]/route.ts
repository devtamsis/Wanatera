import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { dbGet, dbRun, logActivity } from "@/lib/db";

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
  const existing = await dbGet<{ id: number; is_read: number; is_starred: number }>(
    "SELECT id, is_read, is_starred FROM messages WHERE id = ?",
    [id]
  );
  if (!existing) {
    return NextResponse.json({ error: "Pesan tidak ditemukan." }, { status: 404 });
  }

  const nextRead =
    typeof body.is_read === "boolean" ? (body.is_read ? 1 : 0) : Number(existing.is_read);
  const nextStarred =
    typeof body.is_starred === "boolean" ? (body.is_starred ? 1 : 0) : Number(existing.is_starred);

  await dbRun("UPDATE messages SET is_read = ?, is_starred = ? WHERE id = ?", [
    nextRead,
    nextStarred,
    id,
  ]);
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

  const row = await dbGet<{ ticket_code: string }>("SELECT ticket_code FROM messages WHERE id = ?", [
    id,
  ]);
  if (!row) {
    return NextResponse.json({ error: "Pesan tidak ditemukan." }, { status: 404 });
  }

  await dbRun("DELETE FROM messages WHERE id = ?", [id]);
  await logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Pesan",
    `Menghapus pesan ${row.ticket_code}`
  );
  return NextResponse.json({ ok: true });
}
