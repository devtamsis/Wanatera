import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { getProgramBySlug, getPrograms } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { localizeProgram } from "@/lib/i18n";
import { PageHero } from "@/components/PageHero";
import { parseJsonArray } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [lang, rawProgram] = await Promise.all([getLocale(), getProgramBySlug(slug, true)]);
  if (!rawProgram) return { title: lang === "en" ? "Program Not Found" : "Program Tidak Ditemukan" };
  const program = localizeProgram(rawProgram, lang);
  return {
    title: program.title,
    description: program.summary,
    openGraph: {
      title: program.title,
      description: program.summary,
      images: program.image_url ? [{ url: program.image_url }] : [],
    },
  };
}

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [lang, rawProgram, allPrograms] = await Promise.all([
    getLocale(),
    getProgramBySlug(slug, true),
    getPrograms(true),
  ]);
  const isEn = lang === "en";
  if (!rawProgram) notFound();
  const program = localizeProgram(rawProgram, lang);

  const others = allPrograms
    .filter((p) => p.id !== program.id)
    .slice(0, 3)
    .map((p) => localizeProgram(p, lang));
  const impactPoints = parseJsonArray<string>(program.impact_points, []);
  const paragraphs = program.content.split(/\n\n+/).filter(Boolean);

  return (
    <div className="bg-[#F2F7F1]">
      <PageHero
        eyebrow={`Program ${program.number_label} • ${program.category}`}
        title={program.title}
        description={program.summary}
        breadcrumbLabel={program.title}
        imageUrl={program.image_url}
      />

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="mb-10">
            <Link
              href="/program"
              className="inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--forest)] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{isEn ? "Back to All Programs" : "Kembali ke Semua Program"}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-8">
              <div className="aspect-[16/10] overflow-hidden rounded-3xl border border-[var(--border-natural)] bg-gradient-to-br from-[#094A2D] via-[#0D5E3A] to-[#158051] shadow-md">
                {program.image_url ? (
                  <img
                    src={program.image_url}
                    alt={program.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
                    <img
                      src="/images/logo-wanatera-mark.png"
                      alt="Wanatera"
                      className="h-16 w-auto opacity-85"
                    />
                    <span className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#CBEAD5]">
                      {isEn ? "Photo Coming Soon" : "Foto Menyusul"}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-5 text-[16.5px] leading-[1.85] text-[var(--ink)]">
                {paragraphs.length > 0 ? (
                  paragraphs.map((p, idx) => <p key={idx}>{p}</p>)
                ) : (
                  <div className="rounded-2xl border border-[#CFE0D2] bg-white px-6 py-8 text-[15px] italic text-[#4E5E56]">
                    {isEn
                      ? "Detailed summary and documentation for this program will be updated soon."
                      : "Ringkasan dan dokumentasi lengkap program ini akan segera diperbarui."}
                  </div>
                )}
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="rounded-3xl border border-[var(--border-natural)] bg-[var(--cream)] p-7 space-y-5">
                <div className="border-b border-[var(--border-natural)] pb-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--earth)]">
                    {isEn ? "Program Summary" : "Ringkasan Program"}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-[14.5px] font-semibold text-[var(--forest-deep)]">
                    <MapPin className="h-4 w-4 text-[var(--forest)]" />
                    <span>{program.location}</span>
                  </div>
                </div>

                {impactPoints.length > 0 && (
                  <div>
                    <h3 className="text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--forest)] mb-3.5">
                      {isEn ? "Key Interventions" : "Fokus Intervensi"}
                    </h3>
                    <ul className="space-y-3">
                      {impactPoints.map((pt, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-[14px] leading-relaxed text-[var(--ink)]"
                        >
                          <CheckCircle2 className="h-4.5 w-4.5 mt-0.5 shrink-0 text-[var(--forest-mid)]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-4">
                  <Link
                    href="/kontak"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--forest)] px-6 py-3.5 text-[14px] font-semibold text-[#F8F5EE] hover:bg-[var(--forest-mid)] transition-colors"
                  >
                    <span>{isEn ? "Support or Collaborate" : "Dukung atau Berkolaborasi"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Other Programs */}
      {others.length > 0 && (
        <section className="py-18 bg-[var(--cream)] border-t border-[var(--border-natural)]">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <h2 className="font-serif text-3xl text-[var(--forest-deep)] mb-8">
              {isEn ? "Other Strategic Programs" : "Program Strategis Lainnya"}
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {others.map((p) => (
                <Link
                  key={p.id}
                  href={`/program/${p.slug}`}
                  className="group rounded-2xl border border-[var(--border-natural)] bg-white p-6 hover:shadow-md transition-all"
                >
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--earth)]">
                    Program {p.number_label}
                  </span>
                  <h3 className="mt-2 font-serif text-xl text-[var(--forest-deep)] group-hover:text-[var(--forest-mid)]">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-[14px] text-[var(--ink-muted)] line-clamp-2">
                    {p.summary}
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
