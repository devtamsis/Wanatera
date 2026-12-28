"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, Pause, Play } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import type { HomeSectionContent } from "@/lib/types";
import { safeExternalHref } from "@/lib/media";

interface HeroShowcaseProps {
  home: HomeSectionContent;
}

export function HeroShowcase({ home }: HeroShowcaseProps) {
  const [motionPaused, setMotionPaused] = useState(false);
  const { lang } = useLanguage();
  const isEn = lang === "en";

  return (
    <section className="bg-[#F2F7F1] pt-2 pb-12 sm:pt-3 sm:pb-16">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8 xl:px-12">
        {/* Institutional Title Strip */}
        <div className="mb-6 sm:mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-4xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#158051]">
              {home.hero_eyebrow}
            </p>
            <h1 className="mt-2.5 text-[2.35rem] sm:text-5xl lg:text-[3.85rem] font-semibold tracking-[-0.03em] leading-[1.05] text-[#094A2D]">
              {home.hero_title}
            </h1>
          </div>
          <p className="max-w-md text-[15px] sm:text-[15.5px] leading-relaxed text-[#3E594D]">
            {home.hero_description}
          </p>
        </div>

        {/* Organic Rounded Media Canvas with Corner Cutouts */}
        <div className="relative">
          <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/10] w-full overflow-hidden rounded-[26px] sm:rounded-[34px] bg-[#0D5E3A] shadow-[0_20px_54px_rgba(9,74,45,0.16)]">
            <img
              src={home.hero_image || "/images/hero-agroforestry.jpg"}
              alt="Lanskap agroforestri hutan tropis Indonesia — Yayasan Wanatani Sejahtera Indonesia"
              className={`animate-hero-zoom h-full w-full object-cover ${
                motionPaused ? "hero-motion-paused" : ""
              }`}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#094A2D]/58 via-[#0D5E3A]/10 to-transparent" />

            <div className="hidden md:flex absolute right-6 top-6 z-10 items-center gap-2.5">
              <Link
                href={safeExternalHref(home.hero_cta_secondary_href)}
                className="inline-flex items-center gap-2 rounded-full bg-white/95 px-5 py-2.5 text-[13px] font-bold text-[#094A2D] backdrop-blur-sm shadow-sm hover:bg-[#6ED31A] transition-all"
              >
                <span>{home.hero_cta_secondary_text}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMotionPaused((p) => !p)}
              aria-label={
                isEn
                  ? motionPaused
                    ? "Resume background animation"
                    : "Pause background animation"
                  : motionPaused
                    ? "Lanjutkan animasi latar"
                    : "Jeda animasi latar"
              }
              className="absolute right-3 top-3 sm:top-auto sm:right-6 sm:bottom-6 z-20 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/95 text-[#094A2D] shadow-md backdrop-blur-sm transition-transform hover:scale-105 cursor-pointer"
            >
              {motionPaused ? (
                <Play className="h-4 w-4 ml-0.5 fill-current" />
              ) : (
                <Pause className="h-4 w-4 fill-current" />
              )}
            </button>
          </div>

          {/* Right-Edge Circular Scroll Pill */}
          <a
            href="#statistik"
            aria-label={isEn ? "Scroll to organization statistics" : "Gulir ke statistik organisasi"}
            className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 h-18 w-18 items-center justify-center rounded-full bg-[#F2F7F1]"
          >
            <span className="flex h-13 w-13 items-center justify-center rounded-full bg-[#0D5E3A] text-white shadow-md transition-all duration-300 hover:translate-y-1 hover:bg-[#6ED31A] hover:text-[#094A2D]">
              <ArrowDown className="h-5 w-5" />
            </span>
          </a>

          {/* Bottom-Left Luminous Botanical Cutout Card */}
          <div className="relative z-20 -mt-10 sm:-mt-28 md:-mt-40 max-w-[330px] sm:max-w-[365px] rounded-[28px] bg-[#F2F7F1] pt-4 pr-4 pb-0 pl-0 sm:rounded-tl-none sm:rounded-br-none sm:rounded-bl-none">
            <Link
              href={safeExternalHref(home.hero_cta_primary_href)}
              className="group flex flex-col justify-between rounded-[24px] bg-[#6ED31A] p-6 sm:p-7 text-[#094A2D] shadow-[0_16px_36px_rgba(9,74,45,0.16)] transition-all duration-300 hover:bg-[#7DE026]"
            >
              <div>
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#094A2D]/85">
                  {isEn ? "Core Mission • Wanatera" : "Misi Utama • Wanatera"}
                </p>
                <p className="mt-3 text-[1.28rem] sm:text-[1.42rem] font-semibold leading-[1.24] tracking-[-0.015em] text-[#093822]">
                  {isEn
                    ? "Building a sustainable future through agroforestry & farmer empowerment"
                    : "Membangun masa depan berkelanjutan melalui agroforestri & pemberdayaan petani"}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <span className="wur-arrow-btn h-11 w-11 bg-[#094A2D] text-white">
                  <ArrowRight className="h-4.5 w-4.5" />
                </span>
                <span className="text-[12.5px] font-bold text-[#093822]">
                  {home.hero_cta_primary_text}
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
