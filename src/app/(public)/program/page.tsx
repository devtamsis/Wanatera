import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { getPrograms } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { localizeProgram } from "@/lib/i18n";
import { PageHero } from "@/components/PageHero";
import { ScrollReveal } from "@/components/ScrollReveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Works — Program Kerja",
  description:
    "Lima program kerja utama Wanatani Sejahtera Indonesia (Wanatera): Planting for Forest Areas Restoration, Capacity Building for Farmers, Institutional Strengthening for Farmer Groups, Facilitation of Commodity Market Access, dan Promoting Sustainable Agroforestry Practices.",
};

export default async function ProgramListPage() {
  const [lang, rawPrograms] = await Promise.all([getLocale(), getPrograms(true)]);
  const isEn = lang === "en";
  const programs = rawPrograms.map((p) => localizeProgram(p, lang));

  return (
    <div className="bg-[#F2F7F1]">
      <PageHero
        eyebrow={isEn ? "Our Works • Core Programs" : "Our Works • Program Kerja"}
        title={
          isEn
            ? "Structured Programs for Thriving Forests & Prosperous Farmers"
            : "Program Terstruktur untuk Hutan Lestari & Petani Sejahtera"
        }
        description={
          isEn
            ? "Wanatera, together with its consortium partners, has been implementing community empowerment initiatives for forest farmers across five structured programs."
            : "Wanatera, bersama mitra konsorsiumnya, telah melaksanakan berbagai inisiatif pemberdayaan masyarakat bagi petani hutan melalui lima program terstruktur."
        }
        breadcrumbLabel={isEn ? "Programs" : "Program"}
        imageUrl="/images/program-agroforestry.jpg"
      />

      <section className="py-20 sm:py-26">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 space-y-12">
          {programs.map((program, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <ScrollReveal key={program.id}>
                <article className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[var(--border-natural)] bg-[var(--cream)]/45 shadow-sm lg:grid-cols-12 transition-all hover:shadow-lg hover:bg-white">
                  <div
                    className={`lg:col-span-6 aspect-[16/10] lg:aspect-auto min-h-[280px] overflow-hidden bg-[var(--forest-deep)] ${
                      reverse ? "lg:order-2" : ""
                    }`}
                  >
                    <img
                      src={program.image_url || "/images/program-agroforestry.jpg"}
                      alt={program.title}
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                  <div
                    className={`lg:col-span-6 p-7 sm:p-11 flex flex-col justify-between ${
                      reverse ? "lg:order-1" : ""
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-[var(--forest)] px-3.5 py-1 text-[11px] font-bold tracking-[0.12em] text-[#F8F5EE]">
                          PROGRAM {program.number_label}
                        </span>
                        <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--earth)]">
                          {program.category}
                        </span>
                      </div>
                      <h2 className="mt-4 font-serif text-3xl sm:text-[2.2rem] font-medium text-[var(--forest-deep)] leading-tight">
                        {program.title}
                      </h2>
                      <p className="mt-4 text-[16px] leading-[1.75] text-[var(--ink-muted)]">
                        {program.summary}
                      </p>
                      {program.location && (
                        <div className="mt-5 inline-flex items-center gap-2 text-[13.5px] font-medium text-[var(--forest)]">
                          <MapPin className="h-4 w-4" />
                          <span>{program.location}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-8 pt-6 border-t border-[var(--border-natural)]">
                      <Link
                        href={`/program/${program.slug}`}
                        className="group inline-flex items-center gap-2 rounded-full bg-[var(--forest)] px-6 py-3 text-[13.5px] font-semibold text-[#F8F5EE] hover:bg-[var(--forest-mid)] transition-colors"
                      >
                        <span>{isEn ? "Read More" : "Baca Selengkapnya"}</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
