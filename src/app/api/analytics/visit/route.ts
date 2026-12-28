import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { path?: string; sid?: string };
    const path = typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0, 120) : "/";
    if (path.startsWith("/admin") || path.startsWith("/api")) {
      return NextResponse.json({ ok: true });
    }
    const visitDate = new Date().toISOString().slice(0, 10);
    const sid = typeof body.sid === "string" ? body.sid : crypto.randomUUID();
    const visitorHash = crypto.createHash("sha256").update(`${visitDate}:${sid}`).digest("hex").slice(0, 20);

    const db = getDb();
    // Avoid counting exact duplicate refreshes on the same page in the same day/session
    const existing = db
      .prepare(
        "SELECT id FROM page_views WHERE visit_date = ? AND path = ? AND visitor_hash = ? LIMIT 1"
      )
      .get(visitDate, path, visitorHash);

    if (!existing) {
      db.prepare("INSERT INTO page_views (path, visit_date, visitor_hash) VALUES (?, ?, ?)").run(
        path,
        visitDate,
        visitorHash
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
