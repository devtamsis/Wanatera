import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;

  const url = new URL(req.url);
  const filter = url.searchParams.get("filter") || "all";
  const source = url.searchParams.get("source") || "all";

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (filter === "unread") {
    conditions.push("is_read = 0");
  } else if (filter === "read") {
    conditions.push("is_read = 1");
  } else if (filter === "starred") {
    conditions.push("is_starred = 1");
  }

  if (source === "kontak" || source === "customer_service") {
    conditions.push("source = ?");
    params.push(source);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const db = getDb();
  const items = db
    .prepare(`SELECT * FROM messages ${where} ORDER BY id DESC`)
    .all(...params);
  const unreadCount = (
    db.prepare("SELECT COUNT(*) as count FROM messages WHERE is_read = 0").get() as {
      count: number;
    }
  ).count;

  return NextResponse.json({ items, unreadCount });
}
