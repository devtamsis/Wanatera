import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getDb, hashPassword, logActivity } from "@/lib/db";
import { adminCreateSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin"]);
  if ("error" in auth) return auth.error;

  const db = getDb();
  const users = db
    .prepare(
      `SELECT id, name, email, role, is_active, last_login_at, created_at
       FROM admins ORDER BY id ASC`
    )
    .all();
  const loginLogs = db
    .prepare("SELECT * FROM login_logs ORDER BY id DESC LIMIT 40")
    .all();
  const activityLogs = db
    .prepare("SELECT * FROM activity_logs ORDER BY id DESC LIMIT 50")
    .all();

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
    const db = getDb();
    const existing = db.prepare("SELECT id FROM admins WHERE email = ?").get(email);
    if (existing) {
      return NextResponse.json(
        { error: "Email tersebut sudah terdaftar." },
        { status: 409 }
      );
    }

    const result = db
      .prepare(
        `INSERT INTO admins (name, email, password_hash, role, is_active)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        parsed.data.name,
        email,
        hashPassword(parsed.data.password),
        parsed.data.role,
        parsed.data.is_active ? 1 : 0
      );

    logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "CREATE",
      "Admin",
      `Menambah akun admin ${email} (${parsed.data.role})`
    );
    return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) }, { status: 201 });
  } catch (err) {
    console.error("Create admin error:", err);
    return NextResponse.json({ error: "Gagal menambah admin." }, { status: 500 });
  }
}
