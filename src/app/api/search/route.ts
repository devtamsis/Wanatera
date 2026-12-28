import { NextResponse } from "next/server";
import { dbAll } from "@/lib/db";

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().toLowerCase();
  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const like = `%${q}%`;

  const [programRows, articleRows, policyRows] = await Promise.all([
    dbAll<{ slug: string; title: string; category: string; summary: string }>(
      `SELECT slug, title, category, summary FROM programs
       WHERE is_active = 1 AND (LOWER(title) LIKE ? OR LOWER(summary) LIKE ? OR LOWER(category) LIKE ?)
       LIMIT 5`,
      [like, like, like]
    ),
    dbAll<{ slug: string; title: string; category: string; excerpt: string }>(
      `SELECT slug, title, category, excerpt FROM articles
       WHERE status = 'published' AND (LOWER(title) LIKE ? OR LOWER(excerpt) LIKE ? OR LOWER(category) LIKE ?)
       LIMIT 5`,
      [like, like, like]
    ),
    dbAll<{ title: string; category: string }>(
      `SELECT title, category FROM policies
       WHERE status = 'published' AND (LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(category) LIKE ?)
       LIMIT 4`,
      [like, like, like]
    ),
  ]);

  const programs = programRows.map((p) => ({
    type: "Program",
    title: p.title,
    subtitle: p.category,
    href: `/program/${p.slug}`,
  }));

  const articles = articleRows.map((a) => ({
    type: "Publikasi",
    title: a.title,
    subtitle: a.category,
    href: `/artikel/${a.slug}`,
  }));

  const policies = policyRows.map((pol) => ({
    type: "Kebijakan",
    title: pol.title,
    subtitle: pol.category,
    href: `/kebijakan`,
  }));

  return NextResponse.json({ results: [...programs, ...articles, ...policies] });
}
