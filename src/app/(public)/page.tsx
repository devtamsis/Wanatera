import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getAboutContent,
  getArticles,
  getDocumentation,
  getHomeContent,
  getPrograms,
  getStatistics,
} from "@/lib/content";
import { HeroShowcase } from "@/components/HeroShowcase";
import { KineticRibbon } from "@/components/KineticRibbon";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ParallaxFrame } from "@/components/ParallaxFrame";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { WanataniDiagram } from "@/components/WanataniDiagram";
import { GalleryGrid } from "@/components/GalleryGrid";
import { safeExternalHref } from "@/lib/media";
import { getLocale } from "@/lib/i18n-server";
import {
  formatLocalizedDate,
  localizeArticle,
  localizeHomeContent,
  localizeProgram,
  localizeStats,
} from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const lang = await getLocale();
  const [rawHome, about, rawStats, rawPrograms, docs, rawArticles] = await Promise.all([
    getHomeContent(lang),
    getAboutContent(lang),
    getStatistics(),
    getPrograms(true),
    getDocumentation(),
    getArticles(true, 4),
  ]);
  const isEn = lang === "en";
  const home = localizeHomeContent(rawHome, lang);
  const stats = localizeStats(rawStats, lang);
  const programs = rawPrograms.map((p) => localizeProgram(p, lang));
  const articles = rawArticles.map((a) => localizeArticle(a, lang));

  const featuredArticle = articles[0];
  const secondaryArticles = articles.slice(1, 4);

  return (
    <div className="bg-[#F2F7F1]">
      {/* 1. HERO SECTION */}
      <HeroShowcase home={home} />

      {/* BESPOKE SCROLL-SCRUBBED KINETIC RIBBON */}
      <KineticRibbon
        items={
          isEn
            ? [
                "Sustainable Agroforestry",
                "Forest Area Restoration",
                "Tropical Forest Conservation",
                "Farmer Empowerment",
                "Resilient Rural Economy",
              ]
            : [
                "Agroforestri Berkelanjutan",
                "Rehabilitasi Lahan",
                "Konservasi Hutan Tropis",
                "Pemberdayaan Petani",
                "Ekonomi Masyarakat Lestari",
              ]
        }
      />

      {/* 2. STATISTIK ORGANISASI — Scroll-Triggered Downward Digit Roller */}
      <section id="statistik" className="py-18 sm:py-24 bg-[#F2F7F1]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-8 xl:px-12">
          <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#CBE0CF] pb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#158051]">
                {isEn ? "Impact & Reach" : "Dampak & Jangkauan"}
              </p>
              <ScrollReveal variant="curtain">
                <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#094A2D]">
                  {isEn ? "Organization Statistics" : "Statistik Organisasi"}
                </h2>
              </ScrollReveal>
            </div>
            <p className="text-[14px] text-[#3E594D] max-w-md">
              {isEn
                ? "Numbers roll downward automatically as this section enters your viewport."
                : "Angka bergerak turun secara otomatis ketika bagian ini digulir ke layar Anda."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((stat, idx) => (
              <ScrollReveal key={stat.id} variant="arc-card" delay={(idx % 3) * 95}>
                <div className="group h-full rounded-[28px] bg-white border border-[#CFE0D2] p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:border-[#158051]/45 hover:shadow-[0_22px_46px_rgba(9,74,45,0.1)]">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#6ED31A]" />
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5B7A6C]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="text-[2.95rem] sm:text-[3.45rem] font-semibold tracking-[-0.03em] leading-none text-[#0D5E3A]">
                      <AnimatedCounter
                        start={stat.start_value}
                        target={stat.value}
                        suffix={stat.suffix}
                        durationMs={stat.key === "farmers" ? 2400 : 1900}
                      />
                    </div>
                    <h3 className="mt-4 text-[16px] font-bold text-[#094A2D] leading-snug">
                      {stat.label}
                    </h3>
                  </div>
                  {stat.description && (
                    <p className="mt-3 text-[13.5px] leading-relaxed text-[#466154]">
                      {stat.description}
                    </p>
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>

          {home.show_stats_note && home.stats_note && (
            <ScrollReveal delay={260}>
              <p className="mt-7 text-center text-[12.5px] italic text-[#7B5638] max-w-3xl mx-auto">
                {home.stats_note}
              </p>
            </ScrollReveal>
          )}
        </div>
      </section>

      {/* 3. TENTANG KAMI — Aperture Photo Reveal + Nested Luminous Emerald Card */}
      {home.show_about && (
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-8 xl:px-12">
            <div className="rounded-[34px] sm:rounded-[44px] bg-white border border-[#CFE0D2] p-6 sm:p-12 lg:p-16 shadow-[0_16px_42px_rgba(9,74,45,0.06)]">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-6 relative">
                  <ScrollReveal variant="aperture">
                    <ParallaxFrame
                      speed={22}
                      className="aspect-[4/3] rounded-[28px] bg-[#0D5E3A]"
                    >
                      <img
                        src={home.about_image_main || "/images/field-training.jpg"}
                        alt={isEn ? "WANATERA field training activity" : "Kegiatan pelatihan lapangan WANATERA"}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </ParallaxFrame>
                  </ScrollReveal>

                  <ScrollReveal
                    variant="slide-right"
                    delay={180}
                    className="relative sm:absolute sm:bottom-0 sm:right-0 mt-4 sm:mt-0 sm:max-w-[265px] rounded-[26px] sm:rounded-tr-none sm:rounded-bl-none sm:rounded-br-none bg-white pt-4 sm:pl-4"
                  >
                    <div className="rounded-[22px] bg-[#0D5E3A] p-5 text-white shadow-md">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9DE852]">
                        {isEn ? "Our Vision" : "Visi Kami"}
                      </p>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-[#E8F4EC]">
                        {isEn
                          ? "Ensuring a guaranteed harvest purchase through offtake and agroforestry facilitation for farmers, ultimately growing income from the land they manage."
                          : "Memastikan pembelian hasil panen yang terjamin melalui sistem offtake dan fasilitasi agroforestri bagi petani, sehingga meningkatkan pendapatan lahan mereka."}
                      </p>
                    </div>
                  </ScrollReveal>
                </div>

                <div className="lg:col-span-6 lg:pl-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#158051]">
                    {home.about_eyebrow}
                  </p>
                  <ScrollReveal variant="curtain">
                    <h2 className="mt-3 text-3xl sm:text-[2.65rem] font-semibold leading-[1.1] tracking-[-0.025em] text-[#094A2D]">
                      {home.about_title}
                    </h2>
                  </ScrollReveal>

                  <div className="mt-6 space-y-4 text-[16px] leading-[1.78] text-[#3E594D]">
                    {home.about_paragraphs.map((p, i) => (
                      <ScrollReveal key={i} delay={80 + i * 70}>
                        <p>{p}</p>
                      </ScrollReveal>
                    ))}
                  </div>

                  <ScrollReveal variant="aperture" delay={180}>
                    <div className="mt-8 grid grid-cols-2 gap-4">
                      <div className="aspect-[16/10] overflow-hidden rounded-[20px]">
                        <img
                          src={home.about_image_secondary || "/images/field-mentoring.jpg"}
                          alt={isEn ? "Mentoring smallholder farmers in the field" : "Pendampingan lapangan petani mitra"}
                          loading="lazy"
                          className="h-full w-full object-cover object-top hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                      <div className="aspect-[16/10] overflow-hidden rounded-[20px]">
                        <img
                          src={home.about_image_tertiary || "/images/field-consortium.jpg"}
                          alt={isEn ? "WANATERA team with consortium partners" : "Tim WANATERA bersama mitra konsorsium"}
                          loading="lazy"
                          className="h-full w-full object-cover object-top hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                    </div>
                  </ScrollReveal>

                  <ScrollReveal delay={260}>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <Link
                        href="/tentang"
                        className="group inline-flex items-center gap-3 rounded-full bg-[#0D5E3A] pl-6 pr-2.5 py-2.5 text-[14px] font-bold text-white hover:bg-[#158051] transition-colors"
                      >
                        <span>
                          {isEn ? "Profile, Pillars & Structure" : "Profil, Sejarah & Struktur"}
                        </span>
                        <span className="wur-arrow-btn h-8 w-8 bg-[#6ED31A] text-[#094A2D]">
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </Link>
                      <Link
                        href="/kebijakan"
                        className="inline-flex items-center rounded-full border border-[#BBD4C1] px-6 py-3 text-[14px] font-semibold text-[#094A2D] hover:border-[#0D5E3A] transition-colors"
                      >
                        {isEn ? "Governance & Policies" : "Tata Kelola & Kebijakan"}
                      </Link>
                    </div>
                  </ScrollReveal>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. PROGRAM KAMI (01–06) — Arc-Card Diagonal Settle + Cutout Corner Badges */}
      {home.show_programs && (
        <section className="py-20 sm:py-28 bg-[#F2F7F1]">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-8 xl:px-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#158051]">
                  {home.programs_eyebrow}
                </p>
                <ScrollReveal variant="curtain">
                  <h2 className="mt-2.5 text-3xl sm:text-[2.85rem] font-semibold tracking-[-0.025em] leading-[1.09] text-[#094A2D]">
                    {home.programs_title}
                  </h2>
                </ScrollReveal>
              </div>
              <p className="max-w-md text-[15px] leading-relaxed text-[#3E594D]">
                {home.programs_description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
              {programs.map((program, idx) => (
                <ScrollReveal key={program.id} variant="arc-card" delay={(idx % 2) * 105}>
                  <Link
                    href={`/program/${program.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-[28px] bg-white border border-[#CFE0D2] p-3 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#158051]/45 hover:shadow-[0_24px_48px_rgba(9,74,45,0.12)]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-gradient-to-br from-[#094A2D] via-[#0D5E3A] to-[#158051]">
                      {program.image_url ? (
                        <img
                          src={program.image_url}
                          alt={program.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 p-6 text-center">
                          <img
                            src="/images/logo-wanatera-mark.png"
                            alt="Wanatera"
                            className="h-12 w-auto opacity-85"
                          />
                          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CBEAD5]">
                            {isEn ? "Photo Coming Soon" : "Foto Menyusul"}
                          </span>
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 rounded-tr-[20px] bg-white pt-2.5 pr-4 pb-1 pl-2">
                        <span className="inline-block rounded-full bg-[#6ED31A] px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-[#094A2D]">
                          Program {program.number_label}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col px-4 pt-5 pb-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7B5638]">
                        {program.category}
                      </p>
                      <h3 className="mt-2 text-[1.35rem] font-semibold leading-snug tracking-[-0.015em] text-[#094A2D] group-hover:text-[#158051] transition-colors">
                        {program.title}
                      </h3>
                      <p className="mt-2.5 flex-1 text-[14.5px] leading-[1.68] text-[#456053]">
                        {program.summary || (
                          <span className="italic opacity-75">
                            {isEn ? "Summary will be updated soon." : "Ringkasan akan segera diperbarui."}
                          </span>
                        )}
                      </p>
                      <div className="mt-6 pt-4 border-t border-[#E3EFE4] flex items-center justify-between">
                        <span className="text-[13.5px] font-bold text-[#0D5E3A]">
                          {isEn ? "Read More" : "Baca Selengkapnya"}
                        </span>
                        <span className="wur-arrow-btn h-10 w-10 bg-[#0D5E3A] text-white group-hover:bg-[#6ED31A] group-hover:text-[#094A2D]">
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. AGROFORESTRI / WANATERA */}
      {home.show_wanatani && (
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-8 xl:px-12 space-y-10">
            <div className="relative">
              <ScrollReveal variant="aperture">
                <ParallaxFrame
                  speed={26}
                  className="aspect-[16/9] sm:aspect-[21/9] rounded-[34px] bg-[#0D5E3A] shadow-[0_20px_50px_rgba(9,74,45,0.14)]"
                >
                  <img
                    src={home.wanatani_image || "/images/program-agroforestry.jpg"}
                    alt="Perkebunan agroforestri multi-strata"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#094A2D]/58 via-transparent to-transparent" />
                </ParallaxFrame>
              </ScrollReveal>

              <ScrollReveal
                variant="slide-left"
                delay={140}
                className="relative z-10 -mt-10 sm:-mt-28 lg:-mt-36 max-w-xl rounded-[30px] sm:rounded-tl-none sm:rounded-bl-none bg-[#F2F7F1] pt-4 sm:pr-4"
              >
                <div className="rounded-[24px] bg-gradient-to-br from-[#0D5E3A] to-[#158051] p-7 sm:p-9 text-white shadow-lg">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#9DE852]">
                    {home.wanatani_eyebrow}
                  </p>
                  <h2 className="mt-2.5 text-2xl sm:text-4xl font-semibold tracking-[-0.025em] leading-[1.1]">
                    {home.wanatani_title}
                  </h2>
                  <div className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-[#E4F4E9]">
                    {home.wanatani_paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            </div>

            <ScrollReveal delay={100}>
              <WanataniDiagram customDiagramUrl={home.wanatani_diagram} />
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* 6. OUR WORKS — PEMBERDAYAAN PETANI */}
      {home.show_farmer && (
        <section id="our-works" className="py-20 sm:py-26">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-8 xl:px-12">
            <div className="rounded-[34px] sm:rounded-[44px] bg-[#E3F1E8] border border-[#C6DFCD] p-6 sm:p-12 lg:p-16">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#0D5E3A]">
                      {home.farmer_eyebrow}
                    </p>
                    <ScrollReveal variant="curtain">
                      <h2 className="mt-2.5 text-3xl sm:text-[2.7rem] font-semibold tracking-[-0.025em] leading-[1.1] text-[#094A2D]">
                        {home.farmer_title}
                      </h2>
                    </ScrollReveal>
                  </div>

                  <div className="space-y-4 text-[15.5px] leading-[1.78] text-[#355245]">
                    {home.farmer_paragraphs.map((p, idx) => (
                      <ScrollReveal key={idx} delay={70 + idx * 70}>
                        <p>{p}</p>
                      </ScrollReveal>
                    ))}
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#158051]">
                      {isEn ? "Our Works • Five Official Initiatives" : "Our Works • Lima Inisiatif Resmi"}
                    </p>
                    {about.history_milestones.slice(0, 5).map((item, i) => (
                      <ScrollReveal key={`${item.year}-${i}`} variant="slide-left" delay={80 + i * 65}>
                        <Link
                          href="/tentang#kegiatan-utama"
                          className="group flex items-center justify-between gap-3 rounded-[20px] bg-white border border-[#CBE0CF] px-4.5 py-3.5 transition-all hover:border-[#158051]/45 hover:shadow-sm"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#6ED31A] text-[12px] font-extrabold text-[#094A2D]">
                              {item.year || String(i + 1).padStart(2, "0")}
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-[14px] font-bold text-[#094A2D] group-hover:text-[#158051] leading-snug">
                                {item.title}
                              </h3>
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-[#158051] transition-transform group-hover:translate-x-1" />
                        </Link>
                      </ScrollReveal>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-2 gap-4 sm:gap-5">
                  {(home.farmer_images.length >= 4
                    ? home.farmer_images.slice(0, 4)
                    : [
                        "/images/field-mentoring.jpg",
                        "/images/field-training.jpg",
                        "/images/field-consortium.jpg",
                        "/images/field-cocoa.jpg",
                      ]
                  ).map((imgUrl, idx) => (
                    <ScrollReveal
                      key={idx}
                      variant="aperture"
                      delay={idx * 95}
                      className={idx === 1 ? "mt-6 sm:mt-10" : idx === 2 ? "-mt-4 sm:-mt-6" : ""}
                    >
                      <div className="aspect-[4/3] overflow-hidden rounded-[26px] border-2 border-white shadow-md">
                        <img
                          src={imgUrl}
                          alt={
                            isEn
                              ? `WANATERA farmer empowerment documentation ${idx + 1}`
                              : `Dokumentasi pemberdayaan petani WANATERA ${idx + 1}`
                          }
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
                        />
                      </div>
                    </ScrollReveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. DOKUMENTASI & GALERI */}
      {home.show_gallery && (
        <section className="py-16 sm:py-22 bg-[#F2F7F1]">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-8 xl:px-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#158051]">
                  {home.gallery_eyebrow}
                </p>
                <ScrollReveal variant="curtain">
                  <h2 className="mt-2.5 text-3xl sm:text-[2.65rem] font-semibold tracking-[-0.025em] text-[#094A2D]">
                    {home.gallery_title}
                  </h2>
                </ScrollReveal>
                <p className="mt-3 text-[15px] text-[#3E594D] leading-relaxed">
                  {home.gallery_description}
                </p>
              </div>
              <Link
                href="/dokumentasi"
                className="group shrink-0 inline-flex items-center gap-3 rounded-full bg-[#0D5E3A] pl-6 pr-2 py-2 text-[13.5px] font-bold text-white hover:bg-[#158051] transition-colors"
              >
                <span>{isEn ? "View Full Gallery" : "Lihat Semua Galeri"}</span>
                <span className="wur-arrow-btn h-8 w-8 bg-[#6ED31A] text-[#094A2D]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </div>

            <ScrollReveal delay={100}>
              <GalleryGrid items={docs} showFilters={false} maxItems={7} />
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* 8. PUBLIKASI & BERITA */}
      {home.show_articles && articles.length > 0 && (
        <section className="py-14 sm:py-20 bg-[#F2F7F1]">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-8 xl:px-12">
            <div className="rounded-[34px] sm:rounded-[44px] bg-white border border-[#CFE0D2] p-6 sm:p-12 lg:p-16">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
                <div className="max-w-2xl">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#158051]">
                    {home.articles_eyebrow}
                  </p>
                  <ScrollReveal variant="curtain">
                    <h2 className="mt-2.5 text-3xl sm:text-[2.65rem] font-semibold tracking-[-0.025em] text-[#094A2D]">
                      {home.articles_title}
                    </h2>
                  </ScrollReveal>
                  <p className="mt-3 text-[15px] text-[#3E594D] leading-relaxed">
                    {home.articles_description}
                  </p>
                </div>
                <Link
                  href="/artikel"
                  className="group shrink-0 inline-flex items-center gap-3 rounded-full border border-[#0D5E3A] pl-6 pr-2 py-2 text-[13.5px] font-bold text-[#0D5E3A] hover:bg-[#0D5E3A] hover:text-white transition-colors"
                >
                  <span>{isEn ? "All Publications" : "Semua Publikasi"}</span>
                  <span className="wur-arrow-btn h-8 w-8 bg-[#6ED31A] text-[#094A2D]">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {featuredArticle && (
                  <ScrollReveal variant="arc-card" className="lg:col-span-6">
                    <Link
                      href={`/artikel/${featuredArticle.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-[28px] bg-[#F2F7F1] border border-[#CFE0D2] p-3 hover:shadow-xl transition-all duration-300"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-[#0D5E3A]">
                        <img
                          src={featuredArticle.thumbnail_url || "/images/program-agroforestry.jpg"}
                          alt={featuredArticle.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute bottom-0 left-0 rounded-tr-[20px] bg-[#F2F7F1] pt-2.5 pr-4 pb-1 pl-2">
                          <span className="rounded-full bg-[#0D5E3A] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#9DE852]">
                            {featuredArticle.category}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col px-4 pt-5 pb-4">
                        <span className="text-[12.5px] text-[#4C665A]">
                          {formatLocalizedDate(featuredArticle.published_date, lang)}
                        </span>
                        <h3 className="mt-2 text-2xl sm:text-[1.65rem] font-semibold leading-snug tracking-[-0.02em] text-[#094A2D] group-hover:text-[#158051]">
                          {featuredArticle.title}
                        </h3>
                        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-[#425B4F]">
                          {featuredArticle.excerpt}
                        </p>
                        <div className="mt-6 flex items-center justify-between">
                          <span className="text-[13.5px] font-bold text-[#0D5E3A]">
                            {isEn ? "Read More" : "Baca Selengkapnya"}
                          </span>
                          <span className="wur-arrow-btn h-10 w-10 bg-[#0D5E3A] text-white group-hover:bg-[#6ED31A] group-hover:text-[#094A2D]">
                            <ArrowRight className="h-4 w-4" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </ScrollReveal>
                )}

                <div className="lg:col-span-6 flex flex-col gap-5">
                  {secondaryArticles.map((art, idx) => (
                    <ScrollReveal key={art.id} variant="slide-right" delay={90 + idx * 80}>
                      <Link
                        href={`/artikel/${art.slug}`}
                        className="group grid grid-cols-1 sm:grid-cols-12 overflow-hidden rounded-[24px] border border-[#CFE0D2] bg-[#F6FAF5] p-2.5 gap-4 hover:bg-[#E3F1E8] hover:shadow-md transition-all"
                      >
                        <div className="sm:col-span-4 aspect-[16/10] sm:aspect-auto overflow-hidden rounded-[18px] bg-[#0D5E3A]">
                          <img
                            src={art.thumbnail_url || "/images/program-education.jpg"}
                            alt={art.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        </div>
                        <div className="sm:col-span-8 py-2 pr-3 pl-1 flex flex-col justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <span className="font-bold text-[#158051] uppercase tracking-[0.1em]">
                                {art.category}
                              </span>
                              <span className="text-[#B8CEBD]">•</span>
                              <span className="text-[#516B5F]">
                                {formatLocalizedDate(art.published_date, lang)}
                              </span>
                            </div>
                            <h3 className="mt-2 text-[1.12rem] font-semibold leading-snug text-[#094A2D] group-hover:text-[#158051]">
                              {art.title}
                            </h3>
                            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#456053] line-clamp-2">
                              {art.excerpt}
                            </p>
                          </div>
                          <div className="mt-4 flex items-center justify-between">
                            <span className="text-[12.5px] font-bold text-[#0D5E3A]">
                              {isEn ? "Read More" : "Baca Selengkapnya"}
                            </span>
                            <span className="wur-arrow-btn h-8 w-8 bg-[#0D5E3A] text-white group-hover:bg-[#6ED31A] group-hover:text-[#094A2D]">
                              <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </ScrollReveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 9. AJAKAN KOLABORASI CTA */}
      {home.show_cta && (
        <section className="py-16 sm:py-22 bg-[#F2F7F1]">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-8 xl:px-12">
            <div className="relative overflow-hidden rounded-[34px] sm:rounded-[42px] bg-[#094A2D] text-white shadow-[0_20px_54px_rgba(9,74,45,0.2)]">
              <img
                src={home.cta_image || "/images/cta-forest.jpg"}
                alt="Hutan tropis dan lahan pertanian lestari"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#094A2D]/90 via-[#0D5E3A]/72 to-[#158051]/42" />

              <div className="relative px-7 py-20 sm:px-14 sm:py-26 lg:py-30 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
                <div className="max-w-2xl">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#9DE852]">
                    {home.cta_eyebrow}
                  </p>
                  <ScrollReveal variant="curtain">
                    <h2 className="mt-3 text-3xl sm:text-5xl font-semibold leading-[1.09] tracking-[-0.025em]">
                      {home.cta_title}
                    </h2>
                  </ScrollReveal>
                  <p className="mt-5 text-[16.5px] leading-relaxed text-[#E4F4E9] max-w-xl">
                    {home.cta_description}
                  </p>
                </div>

                <ScrollReveal variant="arc-card" delay={140} className="shrink-0">
                  <div className="rounded-[26px] bg-[#6ED31A] p-6 text-[#094A2D] space-y-3 min-w-[260px] shadow-xl">
                    <Link
                      href={safeExternalHref(home.cta_primary_href)}
                      className="group flex items-center justify-between gap-4 rounded-2xl bg-[#094A2D] px-5 py-3.5 text-[14px] font-bold text-white hover:bg-[#158051] transition-colors"
                    >
                      <span>{home.cta_primary_text}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link
                      href={safeExternalHref(home.cta_secondary_href)}
                      className="group flex items-center justify-between gap-4 rounded-2xl bg-white px-5 py-3.5 text-[13.5px] font-bold text-[#094A2D] hover:bg-[#F2F7F1] transition-colors"
                    >
                      <span>{home.cta_secondary_text}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </ScrollReveal>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
