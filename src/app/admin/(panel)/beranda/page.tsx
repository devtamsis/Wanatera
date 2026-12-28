"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import type { HomeSectionContent } from "@/lib/types";

export default function AdminBerandaPage() {
  const [data, setData] = useState<HomeSectionContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings?section=home")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  const setField = <K extends keyof HomeSectionContent>(k: K, v: HomeSectionContent[K]) => {
    setData((prev) => (prev ? { ...prev, [k]: v } : prev));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "home", data }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", text: json.error || "Gagal menyimpan." });
      } else {
        setStatus({ type: "ok", text: "Seluruh konten halaman Beranda berhasil diperbarui!" });
      }
    } catch {
      setStatus({ type: "err", text: "Koneksi bermasalah." });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat editor Beranda...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Manajemen Beranda
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Ubah teks hero, foto latar, tombol CTA, dan tampil/sembunyikan setiap section halaman utama.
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
          1. Hero Section
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Eyebrow / Tagline Atas</label>
            <input
              type="text"
              value={data.hero_eyebrow}
              onChange={(e) => setField("hero_eyebrow", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Judul Utama Hero</label>
            <input
              type="text"
              value={data.hero_title}
              onChange={(e) => setField("hero_title", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Deskripsi Hero</label>
          <textarea
            rows={3}
            value={data.hero_description}
            onChange={(e) => setField("hero_description", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Foto Latar Hero</label>
          <MediaUploader
            value={data.hero_image}
            onChange={(url) => setField("hero_image", url)}
            label="Unggah Foto"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="space-y-2 rounded-2xl bg-[#F8F5EE] p-4">
            <p className="text-[12px] font-bold text-[#1B4332]">Tombol CTA 1 (Utama)</p>
            <input
              type="text"
              placeholder="Label tombol"
              value={data.hero_cta_primary_text}
              onChange={(e) => setField("hero_cta_primary_text", e.target.value)}
              className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px]"
            />
            <input
              type="text"
              placeholder="Tautan (/tentang)"
              value={data.hero_cta_primary_href}
              onChange={(e) => setField("hero_cta_primary_href", e.target.value)}
              className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px]"
            />
          </div>
          <div className="space-y-2 rounded-2xl bg-[#F8F5EE] p-4">
            <p className="text-[12px] font-bold text-[#1B4332]">Tombol CTA 2 (Sekunder)</p>
            <input
              type="text"
              placeholder="Label tombol"
              value={data.hero_cta_secondary_text}
              onChange={(e) => setField("hero_cta_secondary_text", e.target.value)}
              className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px]"
            />
            <input
              type="text"
              placeholder="Tautan (/program)"
              value={data.hero_cta_secondary_href}
              onChange={(e) => setField("hero_cta_secondary_href", e.target.value)}
              className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px]"
            />
          </div>
        </div>
      </section>

      {/* About & Wanatani & Farmer */}
      <section className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
          <h2 className="font-serif text-xl font-medium text-[#102A1F]">
            2. Tentang Kami, Wanatani & Pemberdayaan
          </h2>
          <div className="flex flex-wrap gap-3 text-[12.5px] font-semibold text-[#1B4332]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={data.show_stats_note}
                onChange={(e) => setField("show_stats_note", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Catatan Demo Statistik</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={data.show_about}
                onChange={(e) => setField("show_about", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Tentang</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={data.show_programs}
                onChange={(e) => setField("show_programs", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Program</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={data.show_wanatani}
                onChange={(e) => setField("show_wanatani", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Wanatani</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={data.show_farmer}
                onChange={(e) => setField("show_farmer", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Petani</span>
            </label>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Catatan Statistik Demonstrasi</label>
          <input
            type="text"
            value={data.stats_note}
            onChange={(e) => setField("stats_note", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[13.5px]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Judul Tentang Kami</label>
          <input
            type="text"
            value={data.about_title}
            onChange={(e) => setField("about_title", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">
            Paragraf Tentang Kami (pisahkan antar paragraf dengan baris kosong)
          </label>
          <textarea
            rows={5}
            value={data.about_paragraphs.join("\n\n")}
            onChange={(e) =>
              setField(
                "about_paragraphs",
                e.target.value.split(/\n\n+/).map((s) => s.trim()).filter(Boolean)
              )
            }
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Foto Utama Tentang</label>
            <MediaUploader
              value={data.about_image_main}
              onChange={(url) => setField("about_image_main", url)}
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Foto Wanatani / Agroforestri</label>
            <MediaUploader
              value={data.wanatani_image}
              onChange={(url) => setField("wanatani_image", url)}
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">
            Gambar Ilustrasi Diagram Wanatani (kosongkan untuk menggunakan diagram interaktif bawaan)
          </label>
          <MediaUploader
            value={data.wanatani_diagram}
            onChange={(url) => setField("wanatani_diagram", url)}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Judul Section Wanatani</label>
            <input
              type="text"
              value={data.wanatani_title}
              onChange={(e) => setField("wanatani_title", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Judul Section Pemberdayaan Petani</label>
            <input
              type="text"
              value={data.farmer_title}
              onChange={(e) => setField("farmer_title", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
        </div>
      </section>

      {/* Gallery, Articles & CTA */}
      <section className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
          <h2 className="font-serif text-xl font-medium text-[#102A1F]">
            3. Galeri, Publikasi & Ajakan Kolaborasi (CTA)
          </h2>
          <div className="flex gap-3 text-[12.5px] font-semibold text-[#1B4332]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={data.show_gallery}
                onChange={(e) => setField("show_gallery", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Galeri</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={data.show_articles}
                onChange={(e) => setField("show_articles", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Artikel</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={data.show_cta}
                onChange={(e) => setField("show_cta", e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>CTA</span>
            </label>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Judul Ajakan Kolaborasi</label>
          <input
            type="text"
            value={data.cta_title}
            onChange={(e) => setField("cta_title", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Deskripsi Ajakan Kolaborasi</label>
          <textarea
            rows={2}
            value={data.cta_description}
            onChange={(e) => setField("cta_description", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Foto Latar CTA</label>
          <MediaUploader
            value={data.cta_image}
            onChange={(url) => setField("cta_image", url)}
          />
        </div>
      </section>
    </form>
  );
}
