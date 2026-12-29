"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { AdminLangBar } from "@/components/admin/AdminLangBar";
import type { HomeSectionContent } from "@/lib/types";

const HOME_STRING_KEYS: (keyof HomeSectionContent)[] = [
  "hero_eyebrow",
  "hero_title",
  "hero_description",
  "hero_cta_primary_text",
  "hero_cta_secondary_text",
  "stats_note",
  "about_eyebrow",
  "about_title",
  "programs_eyebrow",
  "programs_title",
  "programs_description",
  "wanatani_eyebrow",
  "wanatani_title",
  "farmer_eyebrow",
  "farmer_title",
  "gallery_eyebrow",
  "gallery_title",
  "gallery_description",
  "articles_eyebrow",
  "articles_title",
  "articles_description",
  "cta_eyebrow",
  "cta_title",
  "cta_description",
  "cta_primary_text",
  "cta_secondary_text",
];

const HOME_ARRAY_KEYS: (keyof HomeSectionContent)[] = [
  "about_paragraphs",
  "wanatani_paragraphs",
  "farmer_paragraphs",
];

export default function AdminBerandaPage() {
  const [dataId, setDataId] = useState<HomeSectionContent | null>(null);
  const [dataEn, setDataEn] = useState<HomeSectionContent | null>(null);
  const [editLang, setEditLang] = useState<"id" | "en">("en");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings?section=home&bilingual=1")
      .then((r) => r.json())
      .then((d) => {
        setDataId(d.id);
        setDataEn(d.en);
      })
      .finally(() => setLoading(false));
  }, []);

  const active = editLang === "en" ? dataEn : dataId;

  const setSharedField = <K extends keyof HomeSectionContent>(k: K, v: HomeSectionContent[K]) => {
    setDataId((prev) => (prev ? { ...prev, [k]: v } : prev));
    setDataEn((prev) => (prev ? { ...prev, [k]: v } : prev));
  };

  const setLocalField = <K extends keyof HomeSectionContent>(k: K, v: HomeSectionContent[K]) => {
    if (editLang === "en") setDataEn((prev) => (prev ? { ...prev, [k]: v } : prev));
    else setDataId((prev) => (prev ? { ...prev, [k]: v } : prev));
  };

  const handleAutoTranslate = async () => {
    if (!dataId || !dataEn) return;
    setTranslating(true);
    setStatus(null);
    const from = editLang === "en" ? "id" : "en";
    const to = editLang;
    const src = from === "id" ? dataId : dataEn;
    const texts = [
      ...HOME_STRING_KEYS.map((k) => String(src[k] ?? "")),
      ...HOME_ARRAY_KEYS.map((k) => (src[k] as string[]).join("\n\n")),
    ];
    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, texts }),
      });
      const json = await res.json();
      if (res.ok) {
        const patch: Record<string, unknown> = {};
        HOME_STRING_KEYS.forEach((k, i) => {
          patch[k] = json.texts[i] ?? src[k];
        });
        HOME_ARRAY_KEYS.forEach((k, i) => {
          const joined = String(json.texts[HOME_STRING_KEYS.length + i] ?? "");
          patch[k] = joined
            .split(/\n\n+/)
            .map((s) => s.trim())
            .filter(Boolean);
        });
        if (to === "en") setDataEn((p) => (p ? { ...p, ...patch } : p));
        else setDataId((p) => (p ? { ...p, ...patch } : p));
        setStatus({
          type: "ok",
          text: `Beranda diterjemahkan (${from.toUpperCase()} → ${to.toUpperCase()}). Klik Simpan Beranda.`,
        });
      }
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dataId || !dataEn) return;
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "home", data: dataId, dataEn }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", text: json.error || "Gagal menyimpan." });
      } else {
        if (json.id) setDataId(json.id);
        if (json.en) setDataEn(json.en);
        setStatus({
          type: "ok",
          text:
            json.translationOk === false
              ? "Beranda tersimpan (sebagian terjemahan otomatis gagal, cek tab bahasa lainnya)."
              : "Seluruh konten halaman Beranda (ID & EN) berhasil diperbarui!",
        });
      }
    } catch {
      setStatus({ type: "err", text: "Koneksi bermasalah." });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !active || !dataId) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat editor Beranda...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">Manajemen Beranda</h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Ubah teks hero, foto latar, tombol CTA, dan tampil/sembunyikan setiap section (ID & EN).
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-6 py-3 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Simpan Beranda</span>
        </button>
      </div>

      <AdminLangBar
        lang={editLang}
        onChange={setEditLang}
        onAutoTranslate={handleAutoTranslate}
        translating={translating}
      />

      {status && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3.5 text-[13.5px] font-medium ${
            status.type === "ok"
              ? "border-[#B7D1BE] bg-[#EEF3EF] text-[#1B4332]"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {status.type === "ok" && <CheckCircle2 className="h-4.5 w-4.5" />}
          <span>{status.text}</span>
        </div>
      )}

      {/* Hero Section */}
      <section className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-7 space-y-4">
        <h2 className="font-serif text-xl font-medium text-[#102A1F] border-b border-[#EFECE4] pb-3">
          1. Hero Section ({editLang === "en" ? "English" : "Indonesia"})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Eyebrow / Tagline Atas</label>
            <input
              type="text"
              value={active.hero_eyebrow}
              onChange={(e) => setLocalField("hero_eyebrow", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Judul Utama Hero</label>
            <input
              type="text"
              value={active.hero_title}
              onChange={(e) => setLocalField("hero_title", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Deskripsi Hero</label>
          <textarea
            rows={3}
            value={active.hero_description}
            onChange={(e) => setLocalField("hero_description", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Foto Latar Hero (Umum)</label>
          <MediaUploader
            value={dataId.hero_image}
            onChange={(url) => setSharedField("hero_image", url)}
            label="Unggah Foto"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="space-y-2 rounded-2xl bg-[#F8F5EE] p-4">
            <p className="text-[12px] font-bold text-[#1B4332]">Tombol CTA 1 (Utama)</p>
            <input
              type="text"
              placeholder="Label tombol"
              value={active.hero_cta_primary_text}
              onChange={(e) => setLocalField("hero_cta_primary_text", e.target.value)}
              className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px]"
            />
            <input
              type="text"
              placeholder="Tautan (/tentang)"
              value={dataId.hero_cta_primary_href}
              onChange={(e) => setSharedField("hero_cta_primary_href", e.target.value)}
              className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px]"
            />
          </div>
          <div className="space-y-2 rounded-2xl bg-[#F8F5EE] p-4">
            <p className="text-[12px] font-bold text-[#1B4332]">Tombol CTA 2 (Sekunder)</p>
            <input
              type="text"
              placeholder="Label tombol"
              value={active.hero_cta_secondary_text}
              onChange={(e) => setLocalField("hero_cta_secondary_text", e.target.value)}
              className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px]"
            />
            <input
              type="text"
              placeholder="Tautan (/program)"
              value={dataId.hero_cta_secondary_href}
              onChange={(e) => setSharedField("hero_cta_secondary_href", e.target.value)}
              className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px]"
            />
          </div>
        </div>
      </section>

      {/* About & Wanatani & Farmer */}
      <section className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE4] pb-3">
          <h2 className="font-serif text-xl font-medium text-[#102A1F]">
            2. Tentang Kami, Wanatani & Pemberdayaan
          </h2>
          <div className="flex flex-wrap gap-3 text-[12.5px] font-semibold text-[#1B4332]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={dataId.show_stats_note}
                onChange={(e) => setSharedField("show_stats_note", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Catatan Demo Statistik</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={dataId.show_about}
                onChange={(e) => setSharedField("show_about", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Tentang</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={dataId.show_programs}
                onChange={(e) => setSharedField("show_programs", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Program</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={dataId.show_wanatani}
                onChange={(e) => setSharedField("show_wanatani", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Wanatani</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={dataId.show_farmer}
                onChange={(e) => setSharedField("show_farmer", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Petani</span>
            </label>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">
            Catatan Statistik Demonstrasi ({editLang === "en" ? "English" : "Indonesia"})
          </label>
          <input
            type="text"
            value={active.stats_note}
            onChange={(e) => setLocalField("stats_note", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[13.5px]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Judul Tentang Kami</label>
          <input
            type="text"
            value={active.about_title}
            onChange={(e) => setLocalField("about_title", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">
            Paragraf Tentang Kami (pisahkan antar paragraf dengan baris kosong)
          </label>
          <textarea
            rows={5}
            value={active.about_paragraphs.join("\n\n")}
            onChange={(e) =>
              setLocalField(
                "about_paragraphs",
                e.target.value
                  .split(/\n\n+/)
                  .map((s) => s.trim())
                  .filter(Boolean)
              )
            }
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Foto Introduction 1 (Utama)</label>
            <MediaUploader
              value={dataId.about_image_main}
              onChange={(url) => setSharedField("about_image_main", url)}
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Foto Introduction 2</label>
            <MediaUploader
              value={dataId.about_image_secondary}
              onChange={(url) => setSharedField("about_image_secondary", url)}
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Foto Introduction 3</label>
            <MediaUploader
              value={dataId.about_image_tertiary}
              onChange={(url) => setSharedField("about_image_tertiary", url)}
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">
            Foto Wanatani / Agroforestri
          </label>
          <MediaUploader
            value={dataId.wanatani_image}
            onChange={(url) => setSharedField("wanatani_image", url)}
          />
        </div>
        <div className="space-y-2">
          <p className="text-[12.5px] font-semibold">
            Foto Pemberdayaan Petani / Our Works (4 slot)
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((slotIdx) => (
              <div key={slotIdx}>
                <label className="mb-1 block text-[11.5px] text-[#4E5E56]">
                  Foto Pemberdayaan Petani #{slotIdx + 1}
                </label>
                <MediaUploader
                  value={dataId.farmer_images?.[slotIdx] || ""}
                  onChange={(url) => {
                    const next = [...(dataId.farmer_images || ["", "", "", ""])];
                    while (next.length < 4) next.push("");
                    next[slotIdx] = url;
                    setSharedField("farmer_images", next);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">
            Gambar Ilustrasi Diagram Wanatani (kosongkan untuk diagram interaktif bawaan)
          </label>
          <MediaUploader
            value={dataId.wanatani_diagram}
            onChange={(url) => setSharedField("wanatani_diagram", url)}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Judul Section Program</label>
            <input
              type="text"
              value={active.programs_title}
              onChange={(e) => setLocalField("programs_title", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Deskripsi Section Program</label>
            <input
              type="text"
              value={active.programs_description}
              onChange={(e) => setLocalField("programs_description", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Judul Section Wanatani</label>
            <input
              type="text"
              value={active.wanatani_title}
              onChange={(e) => setLocalField("wanatani_title", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">
              Judul Section Pemberdayaan Petani
            </label>
            <input
              type="text"
              value={active.farmer_title}
              onChange={(e) => setLocalField("farmer_title", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Paragraf Wanatani</label>
            <textarea
              rows={3}
              value={active.wanatani_paragraphs.join("\n\n")}
              onChange={(e) =>
                setLocalField(
                  "wanatani_paragraphs",
                  e.target.value
                    .split(/\n\n+/)
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              }
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[13.5px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Paragraf Pemberdayaan Petani</label>
            <textarea
              rows={3}
              value={active.farmer_paragraphs.join("\n\n")}
              onChange={(e) =>
                setLocalField(
                  "farmer_paragraphs",
                  e.target.value
                    .split(/\n\n+/)
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              }
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[13.5px]"
            />
          </div>
        </div>
      </section>

      {/* Gallery, Articles & CTA */}
      <section className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE4] pb-3">
          <h2 className="font-serif text-xl font-medium text-[#102A1F]">
            3. Galeri, Publikasi & Ajakan Kolaborasi (CTA)
          </h2>
          <div className="flex gap-3 text-[12.5px] font-semibold text-[#1B4332]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={dataId.show_gallery}
                onChange={(e) => setSharedField("show_gallery", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Galeri</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={dataId.show_articles}
                onChange={(e) => setSharedField("show_articles", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Artikel</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={dataId.show_cta}
                onChange={(e) => setSharedField("show_cta", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>CTA</span>
            </label>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Judul Galeri</label>
            <input
              type="text"
              value={active.gallery_title}
              onChange={(e) => setLocalField("gallery_title", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Judul Publikasi & Berita</label>
            <input
              type="text"
              value={active.articles_title}
              onChange={(e) => setLocalField("articles_title", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Judul Ajakan Kolaborasi</label>
          <input
            type="text"
            value={active.cta_title}
            onChange={(e) => setLocalField("cta_title", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">
            Deskripsi Ajakan Kolaborasi
          </label>
          <textarea
            rows={2}
            value={active.cta_description}
            onChange={(e) => setLocalField("cta_description", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Label CTA Utama</label>
            <input
              type="text"
              value={active.cta_primary_text}
              onChange={(e) => setLocalField("cta_primary_text", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Label CTA Sekunder</label>
            <input
              type="text"
              value={active.cta_secondary_text}
              onChange={(e) => setLocalField("cta_secondary_text", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Foto Latar CTA</label>
          <MediaUploader
            value={dataId.cta_image}
            onChange={(url) => setSharedField("cta_image", url)}
          />
        </div>
      </section>
    </form>
  );
}
