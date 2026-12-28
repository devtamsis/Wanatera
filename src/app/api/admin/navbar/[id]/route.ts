import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getDb, logActivity } from "@/lib/db";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID menu tidak valid." }, { status: 400 });
  }

  const db = getDb();
  const row = db.prepare("SELECT label FROM nav_items WHERE id = ?").get(id) as
    | { label: string }
    | undefined;
  if (!row) {
    return NextResponse.json({ error: "Menu tidak ditemukan." }, { status: 404 });
  }
  db.prepare("DELETE FROM nav_items WHERE id = ?").run(id);
  logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Navbar",
    `Menghapus menu: ${row.label}`
  );
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
