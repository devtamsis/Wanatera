"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { SocialLogoIcon, getSocialBrandBg } from "@/components/SocialLogoIcon";
import { AdminLangBar } from "@/components/admin/AdminLangBar";
import type { SocialLink } from "@/lib/types";

export default function AdminSocialPage() {
  const [items, setItems] = useState<SocialLink[]>([]);
  const [editLang, setEditLang] = useState<"id" | "en">("en");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/social")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  }, []);

  const updateItem = (idx: number, patch: Partial<SocialLink>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const handleAutoTranslate = async () => {
    if (items.length === 0) return;
    setTranslating(true);
    const from = editLang === "en" ? "id" : "en";
    const to = editLang;
    const texts = items.flatMap((it) => [
      from === "id" ? it.label : it.label_en || it.label,
      from === "id" ? it.description : it.description_en || it.description,
    ]);
    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, texts }),
      });
      const data = await res.json();
      if (res.ok) {
        setItems((prev) =>
          prev.map((it, i) =>
            to === "en"
              ? {
                  ...it,
                  label_en: data.texts[i * 2] ?? it.label_en,
                  description_en: data.texts[i * 2 + 1] ?? it.description_en,
                }
              : {
                  ...it,
                  label: data.texts[i * 2] ?? it.label,
                  description: data.texts[i * 2 + 1] ?? it.description,
                }
          )
        );
        setStatus({
          type: "ok",
          text: `Diterjemahkan (${from.toUpperCase()} → ${to.toUpperCase()}). Klik Simpan Semua.`,
        });
      }
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/social", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", text: data.error || "Gagal menyimpan." });
      } else {
        setItems(data.items || items);
        setStatus({ type: "ok", text: "Tautan sosial media (ID & EN) berhasil disimpan!" });
      }
    } catch {
      setStatus({ type: "err", text: "Koneksi gagal." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat sosial media...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Manajemen Sosial Media
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Kelola tautan Instagram, LinkedIn, Facebook, TikTok, dan YouTube resmi yayasan (ID & EN).
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-6 py-3 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Simpan Semua</span>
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

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {items.map((item, idx) => (
          <div
            key={item.platform}
            className="rounded-3xl border border-[#DFDDD3] bg-white p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${getSocialBrandBg(item.platform)} text-white`}
                >
                  <SocialLogoIcon platform={item.platform} className="h-4.5 w-4.5" />
                </span>
                <h2 className="font-serif text-xl font-medium text-[#102A1F]">
                  {editLang === "en" ? item.label_en || item.label : item.label}
                </h2>
              </div>
              <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#1B4332] cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.is_active === 1}
                  onChange={(e) => updateItem(idx, { is_active: e.target.checked ? 1 : 0 })}
                  className="h-4 w-4 accent-[#1B4332]"
                />
                <span>Aktif</span>
              </label>
            </div>
            <div>
              <label className="mb-1 block text-[12.5px] font-semibold">
                {editLang === "en" ? "Nama Kanal (English)" : "Nama Kanal (Indonesia)"}
              </label>
              <input
                type="text"
                value={editLang === "en" ? item.label_en ?? "" : item.label}
                onChange={(e) =>
                  updateItem(
                    idx,
                    editLang === "en" ? { label_en: e.target.value } : { label: e.target.value }
                  )
                }
                className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px] outline-none focus:border-[#1B4332]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12.5px] font-semibold">Nama Akun / Handle</label>
              <input
                type="text"
                value={item.handle}
                onChange={(e) => updateItem(idx, { handle: e.target.value })}
                className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px] outline-none focus:border-[#1B4332]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12.5px] font-semibold">URL Tautan Resmi</label>
              <input
                type="url"
                value={item.url}
                onChange={(e) => updateItem(idx, { url: e.target.value })}
                className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px] outline-none focus:border-[#1B4332]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12.5px] font-semibold">
                {editLang === "en" ? "Deskripsi Kanal (English)" : "Deskripsi Kanal (Indonesia)"}
              </label>
              <textarea
                rows={2}
                value={editLang === "en" ? item.description_en ?? "" : item.description}
                onChange={(e) =>
                  updateItem(
                    idx,
                    editLang === "en"
                      ? { description_en: e.target.value }
                      : { description: e.target.value }
                  )
                }
                className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[13.5px] outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>
        ))}
      </div>
    </form>
  );
}
