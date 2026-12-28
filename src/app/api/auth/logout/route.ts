import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getCurrentAdmin,
  isSecureRequest,
  revokeSession,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { logActivity } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const admin = await getCurrentAdmin();
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) await revokeSession(token);
    if (admin) {
      await logActivity({ id: admin.id, name: admin.name }, "LOGOUT", "Auth", "Keluar dari dashboard");
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureRequest(req),
      path: "/",
      maxAge: 0,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Gagal logout" }, { status: 500 });
  }
}
