"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import type { SiteSettings } from "@/lib/types";

export default function AdminPengaturanPage() {
  const [data, setData] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings?section=site")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  const setField = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => {
    setData((prev) => (prev ? { ...prev, [k]: v } : prev));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setSaving(true);
    setStatus(null);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "site", data }),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatus({ type: "err", text: json.error || "Gagal menyimpan (khusus Super Admin)." });
    } else {
      setStatus({ type: "ok", text: "Pengaturan identitas, SEO, tema & footer berhasil disimpan!" });
    }
    setSaving(false);
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat pengaturan website...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-7 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Pengaturan Website
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Kelola logo, favicon, SEO, Open Graph, copyright, footer, dan palet warna tema organisasi.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-6 py-3 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Simpan Pengaturan</span>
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

      <div className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-7 space-y-4">
        <h2 className="font-serif text-xl text-[#102A1F] border-b border-[#EFECE4] pb-3">
          Identitas & Branding
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Nama Lengkap Organisasi</label>
            <input
              type="text"
              value={data.site_name}
              onChange={(e) => setField("site_name", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Nama Singkat (Navbar)</label>
            <input
              type="text"
              value={data.site_short_name}
              onChange={(e) => setField("site_short_name", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Tagline (English)</label>
            <input
              type="text"
              value={data.tagline_en}
              onChange={(e) => setField("tagline_en", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Tagline (Indonesia)</label>
            <input
              type="text"
              value={data.tagline_id}
              onChange={(e) => setField("tagline_id", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">
              Logo Yayasan (kosongkan untuk menggunakan emblem bawaan)
            </label>
            <MediaUploader
              value={data.logo_url}
              onChange={(url) => setField("logo_url", url)}
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Favicon URL</label>
            <input
              type="text"
              value={data.favicon_url}
              onChange={(e) => setField("favicon_url", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[13.5px]"
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-7 space-y-4">
        <h2 className="font-serif text-xl text-[#102A1F] border-b border-[#EFECE4] pb-3">
          SEO, Footer & Copyright
        </h2>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Meta Title</label>
          <input
            type="text"
            value={data.meta_title}
            onChange={(e) => setField("meta_title", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Meta Description</label>
          <textarea
            rows={2}
            value={data.meta_description}
            onChange={(e) => setField("meta_description", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Open Graph Image</label>
          <MediaUploader
            value={data.og_image}
            onChange={(url) => setField("og_image", url)}
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Deskripsi Footer</label>
          <textarea
            rows={2}
            value={data.footer_description}
            onChange={(e) => setField("footer_description", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">
            Teks Copyright (sekalian akses tersembunyi 4x klik menuju login admin)
          </label>
          <input
            type="text"
            value={data.copyright_text}
            onChange={(e) => setField("copyright_text", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
      </div>

      <div className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-7 space-y-4">
        <h2 className="font-serif text-xl text-[#102A1F] border-b border-[#EFECE4] pb-3">
          Palet Warna Tema
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { key: "color_forest" as const, label: "Forest Green" },
            { key: "color_dark" as const, label: "Dark Green" },
            { key: "color_sage" as const, label: "Sage Green" },
            { key: "color_cream" as const, label: "Cream" },
            { key: "color_earth" as const, label: "Earth Brown" },
          ].map((c) => (
            <div key={c.key} className="space-y-1.5">
              <label className="block text-[12px] font-semibold text-[#102A1F]">{c.label}</label>
              <div className="flex items-center gap-2 rounded-xl border border-[#D8DCD6] p-1.5">
                <input
                  type="color"
                  value={data[c.key]}
                  onChange={(e) => setField(c.key, e.target.value)}
                  className="h-8 w-8 rounded-lg cursor-pointer border-0"
                />
                <input
                  type="text"
                  value={data[c.key]}
                  onChange={(e) => setField(c.key, e.target.value)}
                  className="w-full text-[12.5px] font-mono outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
