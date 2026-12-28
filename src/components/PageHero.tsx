"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbLabel: string;
  imageUrl?: string;
}

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbLabel,
  imageUrl,
}: PageHeroProps) {
  const { lang } = useLanguage();
  return (
    <section className="bg-[#F2F7F1] pt-4 pb-8 sm:pt-6 sm:pb-12">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8 xl:px-12">
        <div className="relative overflow-hidden rounded-[28px] sm:rounded-[34px] bg-gradient-to-br from-[#094A2D] via-[#0D5E3A] to-[#158051] text-white shadow-[0_16px_42px_rgba(9,74,45,0.16)]">
          {imageUrl && (
            <>
              <img
                src={imageUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#094A2D]/94 via-[#0D5E3A]/82 to-[#158051]/58" />
            </>
          )}

          <div className="relative px-7 py-14 sm:px-12 sm:py-20 lg:px-14">
            <nav
              aria-label="Breadcrumb"
              className="mb-5 flex items-center gap-2 text-[12.5px] font-medium text-[#CBEAD5]"
            >
              <Link href="/" className="hover:text-white transition-colors">
                {lang === "en" ? "Home" : "Beranda"}
              </Link>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <span className="text-[#9DE852] font-semibold">{breadcrumbLabel}</span>
            </nav>

            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9DE852]">
              {eyebrow}
            </p>
            <h1 className="mt-3 max-w-4xl text-3xl font-semibold leading-[1.09] tracking-[-0.025em] sm:text-5xl lg:text-[3.3rem]">
              {title}
            </h1>
            <p className="mt-5 max-w-2xl text-[15.5px] sm:text-[17px] leading-relaxed text-[#E2F2E7]">
              {description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
