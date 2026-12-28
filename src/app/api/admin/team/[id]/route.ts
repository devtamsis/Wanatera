import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { teamMemberSchema } from "@/lib/validators";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID pengurus tidak valid." }, { status: 400 });
  }

  const body = await req.json();
  const parsed = teamMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data pengurus tidak valid." },
      { status: 400 }
    );
  }

  const info = await dbRun(
    `UPDATE team_members
     SET name = ?, role = ?, division = ?, bio = ?, photo_url = ?, sort_order = ?
     WHERE id = ?`,
    [
      parsed.data.name,
      parsed.data.role,
      parsed.data.division,
      parsed.data.bio,
      parsed.data.photo_url || "",
      parsed.data.sort_order ?? 0,
      id,
    ]
  );

  if (info.changes === 0) {
    return NextResponse.json({ error: "Pengurus tidak ditemukan." }, { status: 404 });
  }

  await logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "UPDATE",
    "Pengurus",
    `Memperbarui pengurus: ${parsed.data.name}`
  );
  revalidatePath("/tentang");
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }

  const row = await dbGet<{ name: string }>("SELECT name FROM team_members WHERE id = ?", [id]);
  if (!row) {
    return NextResponse.json({ error: "Pengurus tidak ditemukan." }, { status: 404 });
  }
  await dbRun("DELETE FROM team_members WHERE id = ?", [id]);
  await logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Pengurus",
    `Menghapus pengurus: ${row.name}`
  );
  revalidatePath("/tentang");
  return NextResponse.json({ ok: true });
}
