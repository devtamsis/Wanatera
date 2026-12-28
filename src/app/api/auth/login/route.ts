import { NextResponse } from "next/server";
import { getDb, logActivity } from "@/lib/db";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  createSession,
  getClientIp,
  isSecureRequest,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { verifyPassword } from "@/lib/db";
import { loginSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data login tidak valid." },
        { status: 400 }
      );
    }

    const identifier = (parsed.data.username || parsed.data.email || "").trim().toLowerCase();
    const ip = getClientIp(req);
    const userAgent = (req.headers.get("user-agent") || "").slice(0, 300);
    const rateKey = `${ip}:${identifier}`;

    if (!checkLoginRateLimit(rateKey)) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan login. Silakan coba lagi beberapa saat lagi." },
        { status: 429 }
      );
    }

    const db = getDb();
    const admin = db
      .prepare(
        `SELECT id, name, email, password_hash, role, is_active
         FROM admins
         WHERE LOWER(name) = ? OR LOWER(email) = ?
         LIMIT 1`
      )
      .get(identifier, identifier) as
      | {
          id: number;
          name: string;
          email: string;
          password_hash: string;
          role: string;
          is_active: number;
        }
      | undefined;

    if (!admin || admin.is_active !== 1 || !verifyPassword(parsed.data.password, admin.password_hash)) {
      db.prepare(
        `INSERT INTO login_logs (admin_id, email, status, ip_address, user_agent)
         VALUES (?, ?, 'failed', ?, ?)`
      ).run(admin?.id ?? null, identifier, ip, userAgent);

      return NextResponse.json(
        { error: "Username atau kata sandi tidak sesuai." },
        { status: 401 }
      );
    }

    clearLoginRateLimit(rateKey);
    const { rawToken, expiresAt } = createSession(admin.id);

    db.prepare("UPDATE admins SET last_login_at = datetime('now') WHERE id = ?").run(
      admin.id
    );
    db.prepare(
      `INSERT INTO login_logs (admin_id, email, status, ip_address, user_agent)
       VALUES (?, ?, 'success', ?, ?)`
    ).run(admin.id, admin.email, ip, userAgent);
    logActivity({ id: admin.id, name: admin.name }, "LOGIN", "Auth", `Login dari ${ip}`);

    const response = NextResponse.json({
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, rawToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureRequest(req),
      path: "/",
      expires: new Date(expiresAt),
    });

    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
}
