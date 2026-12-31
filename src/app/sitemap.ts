import type { MetadataRoute } from "next";
import { getArticles, getPrograms } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rawBase = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  const baseUrl =
    rawBase && !rawBase.includes("vercel.app") && !rawBase.includes("localhost")
      ? rawBase.replace(/\/+$/, "")
      : "https://www.wanatera.org";
  const staticRoutes = [
    "",
    "/tentang",
    "/program",
    "/kebijakan",
    "/dokumentasi",
    "/artikel",
    "/kontak",
    "/sosial-media",
    "/customer-service",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));

  try {
    const [programs, articles] = await Promise.all([getPrograms(true), getArticles(true)]);
    for (const p of programs) {
      entries.push({
        url: `${baseUrl}/program/${p.slug}`,
        lastModified: new Date(p.updated_at || Date.now()),
        changeFrequency: "monthly",
        priority: 0.75,
      });
    }
    for (const a of articles) {
      entries.push({
        url: `${baseUrl}/artikel/${a.slug}`,
        lastModified: new Date(a.updated_at || a.published_date || Date.now()),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  } catch {
    // Fallback if DB is not seeded yet
  }

  return entries;
}
