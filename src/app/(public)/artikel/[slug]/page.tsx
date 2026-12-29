import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { getArticleBySlug, getArticles } from "@/lib/content";
import { dbRun } from "@/lib/db";
import { getLocale } from "@/lib/i18n-server";
import { formatLocalizedDate, localizeArticle } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [lang, rawArticle] = await Promise.all([getLocale(), getArticleBySlug(slug, true)]);
  if (!rawArticle) return { title: lang === "en" ? "Article Not Found" : "Artikel Tidak Ditemukan" };
  const article = localizeArticle(rawArticle, lang);
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      images: article.thumbnail_url ? [{ url: article.thumbnail_url }] : [],
    },
  };
}

export default async function ArtikelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [lang, rawArticle, latestArticles] = await Promise.all([
    getLocale(),
    getArticleBySlug(slug, true),
    getArticles(true, 4),
  ]);
  const isEn = lang === "en";
  if (!rawArticle) notFound();
  const article = localizeArticle(rawArticle, lang);

  try {
    await dbRun("UPDATE articles SET views = views + 1 WHERE id = ?", [article.id]);
  } catch {
    // non-fatal
  }

  const related = latestArticles
    .filter((a) => a.id !== article.id)
    .slice(0, 3)
    .map((a) => localizeArticle(a, lang));
  const paragraphs = article.content.split(/\n\n+/).filter(Boolean);

  return (
    <div className="bg-[#F2F7F1] min-h-screen">
      <article className="mx-auto max-w-[960px] px-4 py-10 sm:px-8 sm:py-14">
        <div className="rounded-[34px] bg-white border border-[#E5E0CC] p-7 sm:p-12 shadow-sm">
        <Link
          href="/artikel"
          className="inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--forest)] hover:underline mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isEn ? "Back to Publications & News" : "Kembali ke Publikasi & Berita"}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3 text-[13px]">
          <span className="rounded-full bg-[var(--sage-pale)] px-3.5 py-1 font-semibold text-[var(--forest)]">
            {article.category}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
            <Calendar className="h-4 w-4" />
            {formatLocalizedDate(article.published_date, lang)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
            <User className="h-4 w-4" />
            {article.author}
          </span>
        </div>

        <h1 className="mt-5 font-serif text-3xl sm:text-5xl font-medium leading-[1.15] text-[var(--forest-deep)]">
          {article.title}
        </h1>
        <p className="mt-5 text-[18px] leading-relaxed text-[var(--ink-muted)] font-normal border-l-2 border-[var(--forest-mid)] pl-5">
          {article.excerpt}
        </p>

        {article.thumbnail_url && (
          <div className="mt-10 aspect-[16/10] overflow-hidden rounded-3xl border border-[var(--border-natural)] shadow-md">
            <img
              src={article.thumbnail_url}
              alt={article.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="mt-12 space-y-6 text-[17px] leading-[1.9] text-[var(--ink)]">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-[var(--cream)] border-t border-[var(--border-natural)] py-16">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <h2 className="font-serif text-3xl text-[var(--forest-deep)] mb-8">
              {isEn ? "More Publications" : "Publikasi Lainnya"}
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((a) => (
                <Link
                  key={a.id}
                  href={`/artikel/${a.slug}`}
                  className="group rounded-2xl border border-[var(--border-natural)] bg-white p-6 hover:shadow-md transition-all"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--earth)]">
                    {a.category}
                  </p>
                  <h3 className="mt-2 font-serif text-xl text-[var(--forest-deep)] group-hover:text-[var(--forest-mid)]">
                    {a.title}
                  </h3>
                  <p className="mt-2 text-[13px] text-[var(--ink-muted)]">
                    {formatLocalizedDate(a.published_date, lang)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
