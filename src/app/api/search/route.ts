import { NextResponse } from "next/server";
import { getDb, toPlain } from "@/lib/db";

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const like = `%${q}%`;
  const db = getDb();

  const programs = toPlain(
    db
      .prepare(
        `SELECT slug, title, category, summary FROM programs
         WHERE is_active = 1 AND (title LIKE ? OR summary LIKE ? OR category LIKE ?)
         LIMIT 5`
      )
      .all(like, like, like) as { slug: string; title: string; category: string; summary: string }[]
  ).map((p) => ({
    type: "Program",
    title: p.title,
    subtitle: p.category,
    href: `/program/${p.slug}`,
  }));

  const articles = toPlain(
    db
      .prepare(
        `SELECT slug, title, category, excerpt FROM articles
         WHERE status = 'published' AND (title LIKE ? OR excerpt LIKE ? OR category LIKE ?)
         LIMIT 5`
      )
      .all(like, like, like) as { slug: string; title: string; category: string; excerpt: string }[]
  ).map((a) => ({
    type: "Publikasi",
    title: a.title,
    subtitle: a.category,
    href: `/artikel/${a.slug}`,
  }));

  const policies = toPlain(
    db
      .prepare(
        `SELECT title, category FROM policies
         WHERE status = 'published' AND (title LIKE ? OR description LIKE ? OR category LIKE ?)
         LIMIT 4`
      )
      .all(like, like, like) as { title: string; category: string }[]
  ).map((pol) => ({
    type: "Kebijakan",
    title: pol.title,
    subtitle: pol.category,
    href: `/kebijakan`,
  }));

  return NextResponse.json({ results: [...programs, ...articles, ...policies] });
}
