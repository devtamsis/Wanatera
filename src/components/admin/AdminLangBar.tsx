"use client";

import React from "react";
import { Languages, Loader2 } from "lucide-react";

interface AdminLangBarProps {
  lang: "id" | "en";
  onChange: (lang: "id" | "en") => void;
  onAutoTranslate?: () => void;
  translating?: boolean;
  compact?: boolean;
}

export function AdminLangBar({
  lang,
  onChange,
  onAutoTranslate,
  translating = false,
  compact = false,
}: AdminLangBarProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#CBE0CF] bg-[#EEF6F0] ${
        compact ? "px-3.5 py-2.5" : "px-4 py-3"
      }`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="tablist"
          aria-label="Bahasa konten"
          className="inline-flex items-center rounded-full border border-[#BBD4C1] bg-white p-0.5 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={lang === "en"}
            onClick={() => onChange("en")}
            className={`rounded-full px-3.5 py-1 text-[11.5px] font-bold tracking-[0.06em] transition-colors cursor-pointer ${
              lang === "en" ? "bg-[#1B4332] text-white" : "text-[#365345] hover:bg-[#EEF6F0]"
            }`}
          >
            EN · English
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lang === "id"}
            onClick={() => onChange("id")}
            className={`rounded-full px-3.5 py-1 text-[11.5px] font-bold tracking-[0.06em] transition-colors cursor-pointer ${
              lang === "id" ? "bg-[#1B4332] text-white" : "text-[#365345] hover:bg-[#EEF6F0]"
            }`}
          >
            ID · Indonesia
          </button>
        </div>
        {!compact && (
          <p className="text-[12.5px] text-[#355245]">
            {lang === "en"
              ? "Sedang mengedit versi English. Mengubah salah satu bahasa saja akan otomatis diselaraskan saat disimpan."
              : "Sedang mengedit versi Bahasa Indonesia. Mengubah salah satu bahasa saja akan otomatis diselaraskan saat disimpan."}
          </p>
        )}
      </div>

      {onAutoTranslate && (
        <button
          type="button"
          onClick={onAutoTranslate}
          disabled={translating}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#1B4332] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white disabled:opacity-60 transition-colors cursor-pointer"
        >
          {translating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Languages className="h-3.5 w-3.5" />
          )}
          <span>{lang === "en" ? "Salin dari ID → EN" : "Salin dari EN → ID"}</span>
        </button>
      )}
    </div>
  );
}
