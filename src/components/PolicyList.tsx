"use client";

import React, { useState } from "react";
import { Calendar, Download, ExternalLink, FileText, Search, ShieldCheck } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { formatLocalizedDate, localizePolicies, localizePolicyCategory } from "@/lib/i18n";
import type { PolicyItem } from "@/lib/types";
import { safeExternalHref } from "@/lib/media";

const CATEGORIES = [
  "Semua",
  "Kebijakan Organisasi",
  "Kebijakan Perlindungan Lingkungan",
  "Kebijakan Keberlanjutan",
  "Kebijakan Pemberdayaan Petani",
  "Kebijakan Transparansi",
  "Tata Kelola Yayasan",
];

const DEFAULT_POLICY_CAT_EN: Record<string, string> = {
  "Kebijakan Organisasi": "Organizational Policy",
  "Kebijakan Perlindungan Lingkungan": "Environmental Protection",
  "Kebijakan Keberlanjutan": "Sustainability Policy",
  "Kebijakan Pemberdayaan Petani": "Farmer Empowerment",
  "Kebijakan Transparansi": "Transparency Policy",
  "Tata Kelola Yayasan": "Foundation Governance",
};

export function PolicyList({ items }: { items: PolicyItem[] }) {
  const { lang } = useLanguage();
  const isEn = lang === "en";
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [search, setSearch] = useState("");

  const localizedItems = localizePolicies(items, lang);
  const categoryLabelMap = new Map<string, string>();
  for (const it of items) {
    if (!categoryLabelMap.has(it.category)) {
      categoryLabelMap.set(it.category, lang === "en" ? it.category_en || it.category : it.category);
    }
  }
  const allCategories = Array.from(new Set([...CATEGORIES, ...items.map((it) => it.category)]));
  const filtered = localizedItems.filter((item, idx) => {
    const rawCat = items[idx]?.category || item.category;
    const matchCat = selectedCategory === "Semua" || rawCat === selectedCategory;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {allCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-[12.5px] font-semibold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[var(--forest)] text-[#F8F5EE]"
                  : "bg-[var(--cream)] text-[var(--forest-deep)] border border-[var(--border-natural)] hover:bg-[var(--sage-pale)]"
              }`}
            >
              {cat === "Semua"
                ? localizePolicyCategory(cat, lang)
                : categoryLabelMap.get(cat) ||
                  (lang === "en" ? DEFAULT_POLICY_CAT_EN[cat] || cat : cat)}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isEn ? "Search policy documents..." : "Cari dokumen kebijakan..."}
            className="w-full rounded-full border border-[var(--border-natural)] bg-white pl-10 pr-4 py-2.5 text-[13.5px] outline-none focus:border-[var(--forest)]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-natural)] bg-[var(--cream)]/60 py-16 text-center">
          <p className="font-serif text-xl text-[var(--forest-deep)]">
            {isEn
              ? "No matching policy documents found."
              : "Tidak ada dokumen kebijakan yang cocok."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filtered.map((policy) => {
            const hasDoc = Boolean(policy.document_url);
            const downloadHref = hasDoc
              ? policy.document_url.startsWith("/api/uploads/")
                ? `${policy.document_url}?download=1`
                : safeExternalHref(policy.document_url)
              : "";
            return (
              <article
                key={policy.id}
                className="flex flex-col justify-between rounded-3xl border border-[var(--border-natural)] bg-white p-7 shadow-sm hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--sage-pale)] text-[var(--forest)]">
                      <FileText className="h-6 w-6" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cream)] px-3 py-1 text-[11px] font-semibold text-[var(--earth)] border border-[var(--border-natural)]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {policy.category}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-[1.45rem] font-medium leading-snug text-[var(--forest-deep)]">
                    {policy.title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-relaxed text-[var(--ink-muted)]">
                    {policy.description}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-[var(--cream-warm)] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[12.5px] text-[var(--ink-muted)]">
                    <Calendar className="h-4 w-4 text-[var(--forest-mid)]" />
                    <span>
                      {isEn ? "Published: " : "Terbit: "}
                      {formatLocalizedDate(policy.published_date, lang)}
                    </span>
                  </div>

                  {hasDoc ? (
                    <div className="flex items-center gap-2">
                      <a
                        href={safeExternalHref(policy.document_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--forest)] px-4 py-2 text-[12.5px] font-semibold text-[var(--forest)] hover:bg-[var(--sage-pale)] transition-colors"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{isEn ? "Read" : "Baca"}</span>
                      </a>
                      <a
                        href={downloadHref}
                        download={policy.document_name || true}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--forest)] px-4 py-2 text-[12.5px] font-semibold text-[#F8F5EE] hover:bg-[var(--forest-mid)] transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>{isEn ? "Download PDF" : "Unduh PDF"}</span>
                      </a>
                    </div>
                  ) : (
                    <span className="rounded-full bg-[var(--cream)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink-muted)]">
                      {isEn ? "PDF upload pending by admin" : "PDF segera diunggah admin"}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
