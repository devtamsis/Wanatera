import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb, hashToken, toPlain } from "./db";
import type { AdminRole, AdminUserPublic } from "./types";

export const SESSION_COOKIE_NAME = "wanatera_admin_session";
const SESSION_TTL_HOURS = 24;

// Sliding window login rate limit (per IP/email key)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export function checkLoginRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 12) return false;
  entry.count += 1;
  return true;
}

export function clearLoginRateLimit(key: string): void {
  loginAttempts.delete(key);
}

export function createSession(adminId: number): { rawToken: string; expiresAt: string } {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expires = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000);
  const expiresAt = expires.toISOString();

  // Opportunistic cleanup of expired sessions
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(new Date().toISOString());

  db.prepare(
    `INSERT INTO sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)`
  ).run(tokenHash, adminId, expiresAt);

  return { rawToken, expiresAt };
}

export function revokeSession(rawToken: string): void {
  if (!rawToken) return;
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(rawToken));
}

export async function getCurrentAdmin(): Promise<AdminUserPublic | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const db = getDb();
  const nowIso = new Date().toISOString();
  const row = db
    .prepare(
      `SELECT a.id, a.name, a.email, a.role, a.is_active, a.last_login_at, a.created_at
       FROM sessions s
       JOIN admins a ON a.id = s.admin_id
       WHERE s.token_hash = ? AND s.expires_at > ? AND a.is_active = 1
       LIMIT 1`
    )
    .get(hashToken(rawToken), nowIso) as AdminUserPublic | undefined;

  return row ? toPlain(row) : null;
}

export function isSecureRequest(req: Request): boolean {
  if (process.env.FORCE_SECURE_COOKIE === "true") return true;
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  return req.url.startsWith("https://");
}

export function hasRole(admin: AdminUserPublic, allowed: AdminRole[]): boolean {
  return allowed.includes(admin.role);
}

export async function requireAdminApi(
  allowedRoles: AdminRole[] = ["super_admin", "editor", "viewer"]
): Promise<{ admin: AdminUserPublic } | { error: NextResponse }> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      error: NextResponse.json(
        { error: "Sesi login tidak ditemukan atau telah berakhir." },
        { status: 401 }
      ),
    };
  }
  if (!hasRole(admin, allowedRoles)) {
    return {
      error: NextResponse.json(
        { error: "Anda tidak memiliki hak akses untuk tindakan ini." },
        { status: 403 }
      ),
    };
  }
  return { admin };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim().slice(0, 64);
  return req.headers.get("x-real-ip")?.slice(0, 64) || "local";
}
