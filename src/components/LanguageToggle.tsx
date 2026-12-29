"use client";

import React from "react";
import { Globe } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface LanguageToggleProps {
  variant?: "header" | "overlay";
}

export function LanguageToggle({ variant = "header" }: LanguageToggleProps) {
  const { lang, setLang } = useLanguage();
  const isOverlay = variant === "overlay";

  if (isOverlay) {
    return (
      <div
        role="group"
        aria-label={lang === "en" ? "Select language" : "Pilih bahasa"}
        className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 p-1 backdrop-blur-sm"
      >
        <Globe className="ml-2 h-3.5 w-3.5 text-[#9DE852] shrink-0 hidden sm:block" />
        <button
          type="button"
          onClick={() => setLang("en")}
          aria-pressed={lang === "en"}
          title="English"
          className={`rounded-full px-3 py-1 text-[11.5px] font-bold tracking-[0.06em] transition-all cursor-pointer ${
            lang === "en"
              ? "bg-[#6ED31A] text-[#094A2D] shadow-xs"
              : "text-[#E2F2E7] hover:text-white"
          }`}
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => setLang("id")}
          aria-pressed={lang === "id"}
          title="Bahasa Indonesia"
          className={`rounded-full px-3 py-1 text-[11.5px] font-bold tracking-[0.06em] transition-all cursor-pointer ${
            lang === "id"
              ? "bg-[#6ED31A] text-[#094A2D] shadow-xs"
              : "text-[#E2F2E7] hover:text-white"
          }`}
        >
          ID
        </button>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={lang === "en" ? "Select language" : "Pilih bahasa"}
      className="inline-flex h-10 sm:h-11 items-center rounded-full border border-[#0D5E3A]/30 bg-white/90 p-1 shadow-[0_2px_8px_rgba(9,74,45,0.06)] shrink-0"
    >
      <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 text-[#158051] shrink-0 hidden sm:block" />
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        title="English"
        className={`h-8 sm:h-8.5 rounded-full px-2.5 sm:px-3 text-[11.5px] font-extrabold tracking-[0.05em] transition-all cursor-pointer ${
          lang === "en"
            ? "bg-[#0D5E3A] text-white shadow-xs"
            : "text-[#0D5E3A] hover:bg-[#E3F1E8]"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("id")}
        aria-pressed={lang === "id"}
        title="Bahasa Indonesia"
        className={`h-8 sm:h-8.5 rounded-full px-2.5 sm:px-3 text-[11.5px] font-extrabold tracking-[0.05em] transition-all cursor-pointer ${
          lang === "id"
            ? "bg-[#0D5E3A] text-white shadow-xs"
            : "text-[#0D5E3A] hover:bg-[#E3F1E8]"
        }`}
      >
        ID
      </button>
    </div>
  );
}
