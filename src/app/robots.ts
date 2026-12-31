import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const rawBase = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  const baseUrl =
    rawBase && !rawBase.includes("vercel.app") && !rawBase.includes("localhost")
      ? rawBase.replace(/\/+$/, "")
      : "https://www.wanatera.org";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
