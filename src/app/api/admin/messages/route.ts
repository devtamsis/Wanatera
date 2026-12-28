import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { dbAll, dbGet } from "@/lib/db";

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
  const [items, unreadRow] = await Promise.all([
    dbAll(`SELECT * FROM messages ${where} ORDER BY id DESC`, params),
    dbGet<{ count: number | string }>("SELECT COUNT(*) as count FROM messages WHERE is_read = 0"),
  ]);

  return NextResponse.json({ items, unreadCount: Number(unreadRow?.count ?? 0) });
}
