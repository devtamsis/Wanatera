import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, User } from "lucide-react";
import { getArticles } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import {
  formatLocalizedDate,
  localizeArticle,
  localizeArticleCategory,
} from "@/lib/i18n";
import { PageHero } from "@/components/PageHero";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Publikasi & Berita",
  description:
    "Artikel riset, wawasan agroforestri, kabar kegiatan, dan cerita inspiratif petani mitra Yayasan Wanatani Sejahtera Indonesia.",
};

export default async function ArtikelPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const sp = await searchParams;
  const [lang, allArticles] = await Promise.all([getLocale(), getArticles(true)]);
  const isEn = lang === "en";
  const activeCat = sp.kategori || "Semua";
  const categories = ["Semua", ...Array.from(new Set(allArticles.map((a) => a.category)))];
  const categoryLabelMap = new Map<string, string>();
  for (const a of allArticles) {
    if (!categoryLabelMap.has(a.category)) {
      categoryLabelMap.set(a.category, lang === "en" ? a.category_en || a.category : a.category);
    }
  }
  const filtered = (
    activeCat === "Semua"
      ? allArticles
      : allArticles.filter((a) => a.category === activeCat)
  ).map((a) => localizeArticle(a, lang));

  return (
    <div className="bg-[var(--cream)]/35 min-h-screen">
      <PageHero
        eyebrow={isEn ? "Publications & News" : "Publikasi & Berita"}
        title={isEn ? "Insights & Updates from the Field" : "Wawasan & Kabar dari Lapangan"}
        description={
          isEn
            ? "Applied notes, sustainable agriculture practices, conservation news, and collaboration stories with smallholder farmers across Indonesia."
            : "Catatan riset terapan, praktik baik pertanian berkelanjutan, berita konservasi, dan kisah kolaborasi bersama masyarakat petani Indonesia."
        }
        breadcrumbLabel={isEn ? "Publications" : "Publikasi"}
        imageUrl="/images/program-education.jpg"
      />

      <section className="py-16 sm:py-22">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="mb-10 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat}
                href={cat === "Semua" ? "/artikel" : `/artikel?kategori=${encodeURIComponent(cat)}`}
                className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${
                  activeCat === cat
                    ? "bg-[var(--forest)] text-[#F8F5EE]"
                    : "bg-white text-[var(--forest-deep)] border border-[var(--border-natural)] hover:bg-[var(--sage-pale)]"
                }`}
              >
                {cat === "Semua"
                  ? localizeArticleCategory(cat, lang)
                  : categoryLabelMap.get(cat) || cat}
              </Link>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--border-natural)] bg-white py-16 text-center">
              <p className="font-serif text-xl text-[var(--forest-deep)]">
                {isEn
                  ? "No articles published in this category yet."
                  : "Belum ada artikel yang dipublikasikan pada kategori ini."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((art) => (
                <article
                  key={art.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--border-natural)] bg-white shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[var(--forest-deep)]">
                    <img
                      src={art.thumbnail_url || "/images/program-agroforestry.jpg"}
                      alt={art.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <div className="flex flex-wrap items-center gap-2.5 text-[12px]">
                      <span className="rounded-full bg-[var(--sage-pale)] px-3 py-1 font-semibold text-[var(--forest)]">
                        {art.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatLocalizedDate(art.published_date, lang)}
                      </span>
                    </div>
                    <h2 className="mt-4 font-serif text-[1.42rem] font-medium leading-snug text-[var(--forest-deep)] group-hover:text-[var(--forest-mid)] transition-colors">
                      {art.title}
                    </h2>
                    <p className="mt-3 flex-1 text-[14.5px] leading-relaxed text-[var(--ink-muted)]">
                      {art.excerpt}
                    </p>
                    <div className="mt-6 pt-4 border-t border-[var(--cream-warm)] flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--ink-muted)]">
                        <User className="h-3.5 w-3.5" />
                        {art.author}
                      </span>
                      <Link
                        href={`/artikel/${art.slug}`}
                        className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[var(--forest)]"
                      >
                        <span>{isEn ? "Read" : "Baca"}</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
