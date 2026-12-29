import React from "react";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { getSocialLinks } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { localizeSocialLinks } from "@/lib/i18n";
import { PageHero } from "@/components/PageHero";
import { SocialLogoIcon, getSocialBrandBg } from "@/components/SocialLogoIcon";
import { safeExternalHref } from "@/lib/media";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sosial Media Resmi",
  description:
    "Ikuti kanal sosial media resmi Yayasan Wanatani Sejahtera Indonesia di Instagram, LinkedIn, Facebook, TikTok, dan YouTube.",
};

function getPlatformTag(platform: string, isEn: boolean) {
  switch (platform.toLowerCase()) {
    case "instagram":
      return isEn ? "Visuals & Stories" : "Visual & Cerita";
    case "linkedin":
      return isEn ? "Professional Network" : "Jejaring Profesional";
    case "facebook":
      return isEn ? "Community" : "Komunitas";
    case "tiktok":
      return isEn ? "Short Education" : "Edukasi Singkat";
    case "youtube":
      return isEn ? "Documentaries" : "Dokumenter";
    default:
      return isEn ? "Official Channel" : "Kanal Resmi";
  }
}

export default async function SosialMediaPage() {
  const [lang, rawSocials] = await Promise.all([getLocale(), getSocialLinks(true)]);
  const isEn = lang === "en";
  const socials = localizeSocialLinks(rawSocials, lang).filter((s) => s.url && s.url.trim());

  return (
    <div className="bg-[#F2F7F1] min-h-screen">
      <PageHero
        eyebrow={isEn ? "Official Social Media" : "Sosial Media Resmi"}
        title={isEn ? "Connect with the Wanatera Community" : "Terhubung Bersama Komunitas Wanatera"}
        description={
          isEn
            ? "Follow our conservation journey, partner farmer stories, sustainable agriculture tips, and short documentaries on our official channels."
            : "Ikuti perjalanan konservasi, cerita petani mitra, tips pertanian berkelanjutan, dan film dokumenter singkat melalui kanal resmi kami."
        }
        breadcrumbLabel={isEn ? "Social Media" : "Sosial Media"}
        imageUrl="/images/field-consortium.jpg"
      />

      <section className="py-16 sm:py-22">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-8 xl:px-12">
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {socials.map((soc) => {
              const brandBg = getSocialBrandBg(soc.platform);
              return (
                <a
                  key={soc.id}
                  href={safeExternalHref(soc.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#CFE0D2] bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#158051]/45 hover:shadow-[0_22px_44px_rgba(9,74,45,0.12)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div
                        className={`flex h-15 w-15 items-center justify-center rounded-2xl ${brandBg} text-white shadow-md transition-transform duration-300 group-hover:scale-105`}
                      >
                        <SocialLogoIcon platform={soc.platform} className="h-7 w-7" />
                      </div>
                      <span className="rounded-full bg-[#E3F1E8] border border-[#CFE0D2] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0D5E3A]">
                        {getPlatformTag(soc.platform, isEn)}
                      </span>
                    </div>

                    <h2 className="mt-6 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#094A2D]">
                      {soc.label}
                    </h2>
                    <p className="mt-1 text-[15px] font-semibold text-[#158051]">
                      {soc.handle}
                    </p>
                    <p className="mt-4 text-[15px] leading-relaxed text-[#425B4F]">
                      {soc.description}
                    </p>
                  </div>

                  <div className="mt-8 pt-5 border-t border-[#E3EFE4] flex items-center justify-between text-[14px] font-bold text-[#0D5E3A]">
                    <span>{isEn ? "Visit Official Channel" : "Kunjungi Akun Resmi"}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0D5E3A] text-white transition-all group-hover:bg-[#6ED31A] group-hover:text-[#094A2D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="h-4.5 w-4.5" />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
