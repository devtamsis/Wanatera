"use client";

import React, { useEffect, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, MapPin, Play, X } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { formatLocalizedDate, localizeDocCategory, localizeDocs } from "@/lib/i18n";
import type { DocumentationItem } from "@/lib/types";
import { resolveMediaUrls } from "@/lib/media";

export const GALLERY_CATEGORIES = [
  "Semua",
  "Kegiatan Petani",
  "Agroforestri",
  "Penanaman Pohon",
  "Konservasi Lingkungan",
  "Pelatihan dan Edukasi",
  "Kegiatan Organisasi",
];

const DEFAULT_DOC_CAT_EN: Record<string, string> = {
  "Kegiatan Petani": "Farmer Activities",
  Agroforestri: "Agroforestry",
  "Penanaman Pohon": "Tree Planting",
  "Konservasi Lingkungan": "Environmental Conservation",
  "Pelatihan dan Edukasi": "Training & Education",
  "Kegiatan Organisasi": "Organizational Activities",
};

interface GalleryGridProps {
  items: DocumentationItem[];
  showFilters?: boolean;
  maxItems?: number;
}

export function GalleryGrid({
  items,
  showFilters = true,
  maxItems,
}: GalleryGridProps) {
  const { lang } = useLanguage();
  const isEn = lang === "en";
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filteredRaw =
    selectedCategory === "Semua"
      ? items
      : items.filter((item) => item.category === selectedCategory);
  const filtered = localizeDocs(filteredRaw, lang);
  const categoryLabelMap = new Map<string, string>();
  for (const it of items) {
    if (!categoryLabelMap.has(it.category)) {
      categoryLabelMap.set(it.category, lang === "en" ? it.category_en || it.category : it.category);
    }
  }
  const allCategories = Array.from(new Set([...GALLERY_CATEGORIES, ...items.map((it) => it.category)]));

  const visibleItems = maxItems ? filtered.slice(0, maxItems) : filtered;
  const activeItem = lightboxIdx !== null ? visibleItems[lightboxIdx] : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, visibleItems.length]);

  const activeMedia = activeItem
    ? resolveMediaUrls(activeItem.media_url, activeItem.media_type, activeItem.source_type)
    : null;

  return (
    <div>
      {showFilters && (
        <div className="mb-10 flex flex-wrap gap-2">
          {allCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setLightboxIdx(null);
                }}
                className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-[var(--forest)] text-[#F8F5EE] shadow-sm"
                    : "bg-[var(--cream)] text-[var(--forest-deep)] border border-[var(--border-natural)] hover:border-[var(--forest-mid)] hover:bg-[var(--sage-pale)]"
                }`}
              >
                {cat === "Semua"
                  ? localizeDocCategory(cat, lang)
                  : categoryLabelMap.get(cat) ||
                    (lang === "en" ? DEFAULT_DOC_CAT_EN[cat] || cat : cat)}
              </button>
            );
          })}
        </div>
      )}

      {visibleItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-natural)] bg-[var(--cream)]/60 py-16 text-center">
          <p className="font-serif text-xl text-[var(--forest-deep)]">
            {isEn
              ? "No documentation found in this category yet."
              : "Belum ada dokumentasi pada kategori ini."}
          </p>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            {isEn
              ? "Please select another category or add documentation via the Admin Dashboard."
              : "Silakan pilih kategori lain atau tambahkan dokumentasi melalui Dashboard Admin."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleItems.map((item, idx) => {
            const resolved = resolveMediaUrls(
              item.media_url,
              item.media_type,
              item.source_type
            );
            const thumb = item.thumbnail_url || resolved.thumbnailUrl || resolved.displayUrl;
            const isHeroSpan = idx === 0 && !showFilters && visibleItems.length >= 6;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className={`group relative overflow-hidden rounded-[24px] border border-[#E2DCC8] bg-[#FBF9F2] text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(11,41,27,0.12)] cursor-pointer ${
                  isHeroSpan ? "sm:col-span-2 sm:row-span-2" : ""
                }`}
              >
                <div
                  className={`relative w-full overflow-hidden bg-[var(--forest-deep)] ${
                    isHeroSpan ? "aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-[340px]" : "aspect-[4/3]"
                  }`}
                >
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[var(--forest)] text-[#F8F5EE]/70 text-sm">
                      Video Dokumentasi
                    </div>
                  )}

                  {item.media_type === "video" && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-[var(--forest)] shadow-lg transition-transform duration-300 group-hover:scale-110">
                        <Play className="h-6 w-6 ml-0.5 fill-current" />
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F261C]/88 via-[#0F261C]/18 to-transparent opacity-90 transition-opacity group-hover:opacity-100" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 text-white">
                    <span className="inline-block rounded-full bg-white/18 backdrop-blur-sm px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.1em]">
                      {item.category}
                    </span>
                    <h3
                      className={`mt-2 font-serif leading-snug ${
                        isHeroSpan ? "text-xl sm:text-2xl" : "text-[16px]"
                      }`}
                    >
                      {item.title}
                    </h3>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeItem && activeMedia && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0B1C14]/94 p-4 sm:p-8 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup lightbox"
            className="absolute right-4 top-4 sm:right-6 sm:top-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/25 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {visibleItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx(
                    ((lightboxIdx ?? 0) - 1 + visibleItems.length) % visibleItems.length
                  );
                }}
                aria-label="Foto sebelumnya"
                className="absolute left-3 sm:left-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/25 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx(((lightboxIdx ?? 0) + 1) % visibleItems.length);
                }}
                aria-label="Foto berikutnya"
                className="absolute right-3 sm:right-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/25 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="relative max-w-5xl w-full overflow-hidden rounded-3xl bg-[#102A1F] border border-white/12 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/10] w-full bg-black/50 flex items-center justify-center">
              {activeItem.media_type === "video" ? (
                activeMedia.isIframe ? (
                  <iframe
                    src={activeMedia.embedUrl}
                    title={activeItem.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={activeMedia.displayUrl}
                    controls
                    className="h-full w-full object-contain"
                  />
                )
              ) : (
                <img
                  src={activeMedia.displayUrl}
                  alt={activeItem.title}
                  className="h-full w-full object-contain"
                />
              )}
            </div>
            <div className="p-5 sm:p-7 text-[#F8F5EE] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-[#2D6A4F]/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em]">
                  {activeItem.category}
                </span>
                <h3 className="mt-2.5 font-serif text-xl sm:text-2xl">{activeItem.title}</h3>
                {activeItem.description && (
                  <p className="mt-1.5 text-[14px] text-[#C8DACF] max-w-2xl leading-relaxed">
                    {activeItem.description}
                  </p>
                )}
              </div>
              <div className="shrink-0 space-y-1 text-[12.5px] text-[#A9C2B3]">
                {activeItem.event_date && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{formatLocalizedDate(activeItem.event_date, lang)}</span>
                  </div>
                )}
                {activeItem.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{activeItem.location}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
