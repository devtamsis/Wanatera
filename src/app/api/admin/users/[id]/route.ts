import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getDb, hashPassword, logActivity } from "@/lib/db";
import { adminUpdateSchema } from "@/lib/validators";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID admin tidak valid." }, { status: 400 });
  }

  const isSelf = auth.admin.id === id;
  if (auth.admin.role !== "super_admin" && !isSelf) {
    return NextResponse.json(
      { error: "Anda hanya dapat mengubah kata sandi akun Anda sendiri." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = adminUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data perubahan tidak valid." },
        { status: 400 }
      );
    }

    const db = getDb();
    const current = db.prepare("SELECT * FROM admins WHERE id = ?").get(id) as
      | { id: number; name: string; email: string; role: string; is_active: number; password_hash: string }
      | undefined;
    if (!current) {
      return NextResponse.json({ error: "Akun admin tidak ditemukan." }, { status: 404 });
    }

    const nextName =
      auth.admin.role === "super_admin" && parsed.data.name ? parsed.data.name : current.name;
    const nextEmail =
      auth.admin.role === "super_admin" && parsed.data.email
        ? parsed.data.email.toLowerCase()
        : current.email;
    const nextRole =
      auth.admin.role === "super_admin" && parsed.data.role ? parsed.data.role : current.role;
    const nextActive =
      auth.admin.role === "super_admin" && typeof parsed.data.is_active === "boolean"
        ? parsed.data.is_active
          ? 1
          : 0
        : current.is_active;
    const nextHash =
      parsed.data.password && parsed.data.password.length >= 8
        ? hashPassword(parsed.data.password)
        : current.password_hash;

    if (nextActive === 0 && id === auth.admin.id) {
      return NextResponse.json(
        { error: "Anda tidak dapat menonaktifkan akun yang sedang digunakan." },
        { status: 400 }
      );
    }

    db.prepare(
      `UPDATE admins SET name = ?, email = ?, role = ?, is_active = ?, password_hash = ? WHERE id = ?`
    ).run(nextName, nextEmail, nextRole, nextActive, nextHash, id);

    logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Admin",
      `Memperbarui akun ${nextEmail}${parsed.data.password ? " (termasuk kata sandi)" : ""}`
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Update admin error:", err);
    return NextResponse.json({ error: "Gagal memperbarui akun admin." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }
  if (id === auth.admin.id) {
    return NextResponse.json(
      { error: "Anda tidak dapat menghapus akun Anda sendiri." },
      { status: 400 }
    );
  }

  const db = getDb();
  const row = db.prepare("SELECT email FROM admins WHERE id = ?").get(id) as
    | { email: string }
    | undefined;
  if (!row) {
    return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
  }

  db.prepare("DELETE FROM admins WHERE id = ?").run(id);
  logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Admin",
    `Menghapus akun admin ${row.email}`
  );
  return NextResponse.json({ ok: true });
}
