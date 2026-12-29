"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import type { StatisticItem } from "@/lib/types";
import { AdminLangBar } from "@/components/admin/AdminLangBar";

export default function AdminStatisticsPage() {
  const [items, setItems] = useState<StatisticItem[]>([]);
  const [editLang, setEditLang] = useState<"id" | "en">("en");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/statistics")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  }, []);

  const updateItem = (idx: number, patch: Partial<StatisticItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const handleAutoTranslate = async () => {
    if (items.length === 0) return;
    setTranslating(true);
    setStatus(null);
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
      if (!res.ok) {
        setStatus({ type: "err", text: data.error || "Gagal menerjemahkan." });
      } else {
        setItems((prev) =>
          prev.map((it, i) => {
            const label = data.texts[i * 2] ?? "";
            const desc = data.texts[i * 2 + 1] ?? "";
            return to === "en"
              ? { ...it, label_en: label, description_en: desc }
              : { ...it, label, description: desc };
          })
        );
        setStatus({
          type: "ok",
          text: data.allOk
            ? `Berhasil menerjemahkan dari ${from.toUpperCase()} ke ${to.toUpperCase()}. Klik Simpan Perubahan untuk menerapkan.`
            : "Sebagian teks belum dapat diterjemahkan otomatis. Silakan periksa lalu simpan.",
        });
      }
    } catch {
      setStatus({ type: "err", text: "Koneksi penerjemah gagal." });
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/statistics", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", text: data.error || "Gagal menyimpan." });
      } else {
        setItems(data.items || items);
        setStatus({
          type: "ok",
          text:
            data.translationOk === false
              ? "Statistik tersimpan (sebagian terjemahan otomatis gagal, cek tab bahasa lainnya)."
              : "Statistik berhasil diperbarui untuk versi English & Indonesia!",
        });
      }
    } catch {
      setStatus({ type: "err", text: "Terjadi kesalahan koneksi." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat statistik...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Manajemen Statistik Organisasi
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Setiap angka dan teks otomatis sinkron di halaman publik English & Bahasa Indonesia.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-6 py-3 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Simpan Perubahan</span>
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
          {status.type === "ok" && <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />}
          <span>{status.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-3xl border border-[#DFDDD3] bg-white p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <span className="rounded-full bg-[#EEF3EF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#1B4332]">
                {item.key}
              </span>
              <span className="font-serif text-2xl font-semibold text-[#1B4332]">
                {item.start_value} → {item.value.toLocaleString("id-ID")}
                {item.suffix}
              </span>
            </div>

            <div>
              <label className="mb-1 block text-[12.5px] font-semibold text-[#102A1F]">
                {editLang === "en" ? "Label Statistik (English)" : "Label Statistik (Indonesia)"}
              </label>
              <input
                type="text"
                required
                value={editLang === "en" ? item.label_en ?? "" : item.label}
                onChange={(e) =>
                  updateItem(
                    idx,
                    editLang === "en" ? { label_en: e.target.value } : { label: e.target.value }
                  )
                }
                className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1B4332]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#102A1F]">
                  Mulai Dari
                </label>
                <input
                  type="number"
                  min={0}
                  value={item.start_value}
                  onChange={(e) => updateItem(idx, { start_value: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[14px] outline-none focus:border-[#1B4332]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#102A1F]">
                  Angka Target
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={item.value}
                  onChange={(e) => updateItem(idx, { value: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[14px] font-bold outline-none focus:border-[#1B4332]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#102A1F]">
                  Akhiran
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={item.suffix}
                  onChange={(e) => updateItem(idx, { suffix: e.target.value })}
                  className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[14px] outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12.5px] font-semibold text-[#102A1F]">
                {editLang === "en"
                  ? "Deskripsi Singkat (English)"
                  : "Deskripsi Singkat (Indonesia)"}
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
