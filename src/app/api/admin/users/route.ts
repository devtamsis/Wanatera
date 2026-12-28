import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { dbAll, dbGet, dbRun, hashPassword, logActivity } from "@/lib/db";
import { adminCreateSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin"]);
  if ("error" in auth) return auth.error;

  const [users, loginLogs, activityLogs] = await Promise.all([
    dbAll(
      `SELECT id, name, email, role, is_active, last_login_at, created_at
       FROM admins ORDER BY id ASC`
    ),
    dbAll("SELECT * FROM login_logs ORDER BY id DESC LIMIT 40"),
    dbAll("SELECT * FROM activity_logs ORDER BY id DESC LIMIT 50"),
  ]);

  return NextResponse.json({ users, loginLogs, activityLogs });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(["super_admin"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = adminCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data admin tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await dbGet<{ id: number }>("SELECT id FROM admins WHERE email = ?", [email]);
    if (existing) {
      return NextResponse.json(
        { error: "Email tersebut sudah terdaftar." },
        { status: 409 }
      );
    }

    const result = await dbRun(
      `INSERT INTO admins (name, email, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, ?)`,
      [
        parsed.data.name,
        email,
        hashPassword(parsed.data.password),
        parsed.data.role,
        parsed.data.is_active ? 1 : 0,
      ]
    );

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "CREATE",
      "Admin",
      `Menambah akun admin ${email} (${parsed.data.role})`
    );
    return NextResponse.json({ ok: true, id: result.lastInsertRowid }, { status: 201 });
  } catch (err) {
    console.error("Create admin error:", err);
    return NextResponse.json({ error: "Gagal menambah admin." }, { status: 500 });
  }
}
