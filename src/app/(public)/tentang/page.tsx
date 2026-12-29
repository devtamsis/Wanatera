import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, Eye, Target, Users } from "lucide-react";
import { getAboutContent, getTeamMembers } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { localizeAboutContent, localizeTeam } from "@/lib/i18n";
import { PageHero } from "@/components/PageHero";
import { ScrollReveal } from "@/components/ScrollReveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Profil, sejarah organisasi, visi dan misi, tujuan, struktur organisasi, serta tim pengurus Yayasan Wanatani Sejahtera Indonesia.",
};

export default async function TentangPage() {
  const lang = await getLocale();
  const [rawAbout, rawTeam] = await Promise.all([
    getAboutContent(lang),
    getTeamMembers(),
  ]);
  const isEn = lang === "en";
  const about = localizeAboutContent(rawAbout, lang);
  const team = localizeTeam(rawTeam, lang);

  return (
    <div className="bg-[#F2F7F1]">
      <PageHero
        eyebrow={isEn ? "About the Foundation" : "Tentang Yayasan"}
        title={about.profile_title}
        description={about.profile_intro}
        breadcrumbLabel={isEn ? "About" : "Tentang"}
        imageUrl={about.profile_image || "/images/field-training.jpg"}
      />

      {/* Profil Yayasan */}
      <section className="py-20 sm:py-26">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <ScrollReveal className="lg:col-span-6 space-y-5">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[var(--earth)]">
                {isEn ? "Organizational Profile" : "Profil Organisasi"}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[var(--forest-deep)] leading-tight">
                {isEn
                  ? "Harmonizing Ecological Conservation and Community Prosperity"
                  : "Menyelaraskan Pelestarian Ekologi dan Kesejahteraan Masyarakat"}
              </h2>
              <div className="space-y-4 text-[16px] leading-[1.8] text-[var(--ink-muted)]">
                {about.profile_body.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal variant="image" delay={120} className="lg:col-span-6">
              <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--border-natural)] shadow-lg">
                <img
                  src={about.profile_image || "/images/about-community.jpg"}
                  alt="Kegiatan Yayasan Wanatani Sejahtera Indonesia"
                  className="h-full w-full object-cover"
                />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Visi, Misi, Tujuan */}
      <section className="py-20 sm:py-24 bg-[var(--cream)] border-y border-[var(--border-natural)]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 space-y-12">
          <ScrollReveal>
            <div className="rounded-3xl border border-[var(--border-natural)] bg-[var(--forest)] p-8 sm:p-12 text-[#F8F5EE] shadow-md">
              <div className="flex items-center gap-3 text-[#B7D1BE] text-[12px] font-semibold uppercase tracking-[0.18em]">
                <Eye className="h-4.5 w-4.5" />
                <span>{isEn ? "Organizational Vision" : "Visi Organisasi"}</span>
              </div>
              <p className="mt-4 max-w-4xl font-serif text-2xl sm:text-[2.1rem] leading-[1.35] font-normal">
                &ldquo;{about.vision}&rdquo;
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <ScrollReveal delay={80}>
              <div className="h-full rounded-3xl border border-[var(--border-natural)] bg-white p-8 sm:p-10">
                <div className="flex items-center gap-3 text-[var(--earth)] text-[12px] font-semibold uppercase tracking-[0.18em]">
                  <Compass className="h-4.5 w-4.5" />
                  <span>{isEn ? "Organizational Mission" : "Misi Organisasi"}</span>
                </div>
                <ul className="mt-6 space-y-4">
                  {about.missions.map((m, i) => (
                    <li key={i} className="flex items-start gap-3.5 text-[15.5px] leading-relaxed text-[var(--ink)]">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--sage-pale)] text-[12px] font-bold text-[var(--forest)]">
                        {i + 1}
                      </span>
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={160}>
              <div className="h-full rounded-3xl border border-[var(--border-natural)] bg-white p-8 sm:p-10">
                <div className="flex items-center gap-3 text-[var(--forest)] text-[12px] font-semibold uppercase tracking-[0.18em]">
                  <Target className="h-4.5 w-4.5" />
                  <span>{isEn ? "Organizational Objectives" : "Tujuan Organisasi"}</span>
                </div>
                <ul className="mt-6 space-y-4">
                  {about.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-3.5 text-[15.5px] leading-relaxed text-[var(--ink)]">
                      <CheckCircle2 className="h-5 w-5 mt-0.5 shrink-0 text-[var(--forest-mid)]" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Sejarah Organisasi */}
      <section id="kegiatan-utama" className="py-20 sm:py-26 bg-white">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <ScrollReveal>
            <div className="max-w-2xl mb-14">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[var(--earth)]">
                {isEn ? "Core Activities" : "Kegiatan Utama"}
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-medium text-[var(--forest-deep)]">
                {about.history_title}
              </h2>
              <p className="mt-3 text-[15.5px] leading-relaxed text-[var(--ink-muted)]">
                {about.history_intro}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {about.history_milestones.map((ms, idx) => (
              <ScrollReveal key={`${ms.year}-${idx}`} delay={idx * 90}>
                <div className="relative h-full rounded-3xl border border-[var(--border-natural)] bg-[var(--cream)]/60 p-7 flex flex-col">
                  <span className="font-serif text-4xl font-semibold text-[var(--forest)]">
                    {ms.year}
                  </span>
                  <div className="my-4 h-[2px] w-10 bg-[var(--earth-soft)]" />
                  <h3 className="text-[17px] font-bold text-[var(--forest-deep)] leading-snug">
                    {ms.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--ink-muted)]">
                    {ms.description}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Struktur Organisasi */}
      <section className="py-20 sm:py-24 bg-[var(--sage-pale)] border-y border-[var(--sage-soft)]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <ScrollReveal>
            <div className="max-w-2xl mb-12">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[var(--earth)]">
                {isEn ? "Institutional Governance" : "Tata Kelola Kelembagaan"}
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-medium text-[var(--forest-deep)]">
                {about.structure_title}
              </h2>
              <p className="mt-3 text-[15.5px] leading-relaxed text-[var(--ink-muted)]">
                {about.structure_intro}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {about.structure_nodes.map((node, idx) => (
              <ScrollReveal key={idx} delay={idx * 80}>
                <div className="h-full rounded-3xl border border-[var(--sage-soft)] bg-white p-7 shadow-sm">
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--forest)] font-serif text-lg font-semibold text-[#F8F5EE]">
                      {node.level}
                    </span>
                    <div>
                      <h3 className="font-serif text-xl font-medium text-[var(--forest-deep)]">
                        {node.title}
                      </h3>
                      <p className="mt-1 text-[13.5px] font-semibold text-[var(--forest-mid)]">
                        {node.names}
                      </p>
                      <p className="mt-2.5 text-[14.5px] leading-relaxed text-[var(--ink-muted)]">
                        {node.description}
                      </p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Tim & Pengurus */}
      <section className="py-20 sm:py-26 bg-white">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-12">
              <div className="max-w-2xl">
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[var(--earth)]">
                  {isEn ? "Executive Team" : "Tim & Pengurus"}
                </p>
                <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-medium text-[var(--forest-deep)]">
                  {isEn
                    ? "The People Behind Wanatera's Movement"
                    : "Orang-Orang di Balik Pergerakan Wanatera"}
                </h2>
              </div>
              <Link
                href="/kontak"
                className="inline-flex items-center gap-2 text-[14px] font-bold text-[var(--forest)] hover:underline"
              >
                <span>{isEn ? "Contact Our Team" : "Hubungi Tim Kami"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member, idx) => {
              const initials = member.name
                .replace(/^(Ir\.|Dr\.|Drs\.)\s*/g, "")
                .split(" ")
                .slice(0, 2)
                .map((s) => s[0])
                .join("")
                .toUpperCase();
              return (
                <ScrollReveal key={member.id} delay={(idx % 3) * 90}>
                  <div className="h-full rounded-3xl border border-[var(--border-natural)] bg-[var(--cream)]/45 p-7 transition-all hover:bg-white hover:shadow-md">
                    <div className="flex items-center gap-4">
                      {member.photo_url ? (
                        <img
                          src={member.photo_url}
                          alt={member.name}
                          className="h-20 w-20 shrink-0 rounded-2xl object-cover object-top border border-[var(--border-natural)] shadow-xs"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--forest)] text-[#F8F5EE] font-serif text-xl font-semibold">
                          {initials || <Users className="h-6 w-6" />}
                        </div>
                      )}
                      <div>
                        <span className="inline-block rounded-full bg-[var(--sage-soft)] px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--forest)]">
                          {member.division}
                        </span>
                        <h3 className="mt-1.5 font-serif text-[1.22rem] font-medium text-[var(--forest-deep)] leading-snug">
                          {member.name}
                        </h3>
                        <p className="text-[13px] font-semibold text-[var(--earth)]">
                          {member.role}
                        </p>
                      </div>
                    </div>
                    {member.bio && (
                      <p className="mt-4 text-[14px] leading-relaxed text-[var(--ink-muted)]">
                        {member.bio}
                      </p>
                    )}
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
