"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, MapPin, Phone, Leaf } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { SocialLogoIcon } from "./SocialLogoIcon";
import { useLanguage } from "./LanguageProvider";
import { localizeNavItems, localizeSiteSettings } from "@/lib/i18n";
import type { ContactSettings, NavItemTree, SiteSettings, SocialLink } from "@/lib/types";
import { safeExternalHref } from "@/lib/media";

interface FooterProps {
  settings: SiteSettings;
  contact: ContactSettings;
  socialLinks: SocialLink[];
  navItems: NavItemTree[];
}

export function Footer({ settings, contact, socialLinks, navItems }: FooterProps) {
  const router = useRouter();
  const { lang } = useLanguage();
  const isEn = lang === "en";
  const displaySettings = localizeSiteSettings(settings, lang);
  const displayNavItems = localizeNavItems(navItems, lang);
  const clickCountRef = useRef(0);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [enteringPortal, setEnteringPortal] = useState(false);

  // Hidden Admin Entry: 4 consecutive clicks on copyright text
  const handleCopyrightClick = () => {
    if (enteringPortal) return;
    clickCountRef.current += 1;
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);

    if (clickCountRef.current >= 4) {
      clickCountRef.current = 0;
      setEnteringPortal(true);
      setTimeout(() => {
        router.push("/admin/login");
      }, 650);
      return;
    }

    resetTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 2200);
  };

  const quickLinks = displayNavItems.filter((item) => item.is_dropdown === 0 && item.href !== "#");
  const forYouItem = displayNavItems.find(
    (item) => item.is_dropdown === 1 || item.children.length > 0
  );

  return (
    <>
      {enteringPortal && (
        <div
          className="animate-portal-fade fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B291B] text-[#F5F2E4]"
          aria-live="polite"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6ED31A]/25 ring-1 ring-[#6ED31A]/60">
            <Leaf className="h-7 w-7 text-[#9DE852] animate-pulse" />
          </div>
          <p className="text-xl font-semibold tracking-wide">Membuka Ruang Pengelolaan</p>
          <p className="mt-1.5 text-xs uppercase tracking-[0.22em] text-[#9BB8A6]">
            Autentikasi diperlukan
          </p>
        </div>
      )}

      <footer className="relative bg-gradient-to-br from-[#094A2D] via-[#0D5E3A] to-[#0B5032] text-[#EBF6EE] rounded-t-[34px] sm:rounded-t-[44px] overflow-hidden mt-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-[#73B209]/20"
        />

        <div className="relative mx-auto max-w-[1400px] px-5 pt-20 pb-12 sm:px-8 xl:px-12">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
            {/* Identity */}
            <div className="lg:col-span-4 space-y-5">
              <BrandLogo
                logoUrl={settings.logo_url}
                shortName={settings.site_short_name}
                fullName={settings.site_name}
                variant="light"
              />
              <p className="text-[14.5px] leading-relaxed text-[#C4D5CB] max-w-sm">
                {displaySettings.footer_description}
              </p>
              <div className="pt-3 border-t border-white/12 max-w-sm">
                <p className="font-serif italic text-[16px] text-[#E9F0B8]">
                  &ldquo;{displaySettings.tagline_en}&rdquo;
                </p>
                <p className="mt-0.5 text-[12px] tracking-wide text-[#9BB5A6]">
                  {displaySettings.tagline_id}
                </p>
              </div>
            </div>

            {/* Navigation */}
            <div className="lg:col-span-2">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#93D61A] mb-5">
                {isEn ? "Navigation" : "Navigasi"}
              </h3>
              <ul className="space-y-3 text-[14px]">
                {quickLinks.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href || "/"}
                      className="text-[#DDE8E1] hover:text-white hover:translate-x-0.5 inline-block transition-all"
                    >
                      {item.label.charAt(0) + item.label.slice(1).toLowerCase()}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/artikel"
                    className="text-[#DDE8E1] hover:text-white hover:translate-x-0.5 inline-block transition-all"
                  >
                    {isEn ? "Publications & News" : "Publikasi & Berita"}
                  </Link>
                </li>
              </ul>
            </div>

            {/* LAIN-LAIN / Dropdown */}
            <div className="lg:col-span-2">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#93D61A] mb-5">
                {forYouItem?.label || (isEn ? "Others" : "Lain-lain")}
              </h3>
              <ul className="space-y-3 text-[14px]">
                {(forYouItem?.children || []).map((child) => (
                  <li key={child.id}>
                    <Link
                      href={child.href || "#"}
                      className="text-[#DDE8E1] hover:text-white hover:translate-x-0.5 inline-block transition-all"
                    >
                      {child.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact & Social */}
            <div className="lg:col-span-4 space-y-5">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#93D61A]">
                {isEn ? "Official Contact & Address" : "Kontak & Alamat Resmi"}
              </h3>
              <ul className="space-y-3.5 text-[14px] text-[#D3E1D8]">
                <li className="flex items-start gap-3">
                  <MapPin className="h-4.5 w-4.5 mt-0.5 shrink-0 text-[#93D61A]" />
                  <span>{contact.address}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4.5 w-4.5 shrink-0 text-[#93D61A]" />
                  <a
                    href={`mailto:${contact.email}`}
                    className="hover:text-white transition-colors"
                  >
                    {contact.email}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-4.5 w-4.5 shrink-0 text-[#93D61A]" />
                  <span>{contact.whatsapp}</span>
                </li>
              </ul>

              {socialLinks.some((s) => s.url && s.url.trim()) && (
                <div className="pt-2 flex flex-wrap items-center gap-2.5">
                  {socialLinks
                    .filter((soc) => soc.url && soc.url.trim())
                    .map((soc) => (
                      <a
                        key={soc.id}
                        href={safeExternalHref(soc.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={soc.label}
                        title={soc.label}
                        className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/22 bg-white/10 text-[#F2F7F1] transition-all duration-250 hover:-translate-y-0.5 hover:border-[#6ED31A] hover:bg-[#6ED31A] hover:text-[#094A2D]"
                      >
                        <SocialLogoIcon platform={soc.platform} className="h-5 w-5" />
                      </a>
                    ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/12 pt-8 text-center sm:flex-row sm:text-left">
            <p
              onClick={handleCopyrightClick}
              className="text-[13px] text-[#A8C0B2] select-none cursor-default"
            >
              {settings.copyright_text}
            </p>
            <p className="text-[12px] text-[#839E8E]">{contact.city}</p>
          </div>
        </div>
      </footer>
    </>
  );
}
