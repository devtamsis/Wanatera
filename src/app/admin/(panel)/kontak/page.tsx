"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { AdminLangBar } from "@/components/admin/AdminLangBar";
import type { ContactSettings, FaqItem } from "@/lib/types";

export default function AdminKontakPage() {
  const [dataId, setDataId] = useState<ContactSettings | null>(null);
  const [dataEn, setDataEn] = useState<ContactSettings | null>(null);
  const [editLang, setEditLang] = useState<"id" | "en">("en");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings?section=contact&bilingual=1")
      .then((r) => r.json())
      .then((d) => {
        setDataId(d.id);
        setDataEn(d.en);
      })
      .finally(() => setLoading(false));
  }, []);

  const active = editLang === "en" ? dataEn : dataId;

  const setSharedField = <K extends keyof ContactSettings>(k: K, v: ContactSettings[K]) => {
    setDataId((prev) => (prev ? { ...prev, [k]: v } : prev));
    setDataEn((prev) => (prev ? { ...prev, [k]: v } : prev));
  };

  const setLocalField = <K extends keyof ContactSettings>(k: K, v: ContactSettings[K]) => {
    if (editLang === "en") setDataEn((prev) => (prev ? { ...prev, [k]: v } : prev));
    else setDataId((prev) => (prev ? { ...prev, [k]: v } : prev));
  };

  const updateFaq = (idx: number, patch: Partial<FaqItem>) => {
    if (!active) return;
    setLocalField(
      "faqs",
      active.faqs.map((f, i) => (i === idx ? { ...f, ...patch } : f))
    );
  };

  const addFaq = () => {
    if (!dataId || !dataEn) return;
    setDataId({ ...dataId, faqs: [...dataId.faqs, { question: "", answer: "" }] });
    setDataEn({ ...dataEn, faqs: [...dataEn.faqs, { question: "", answer: "" }] });
  };

  const removeFaq = (idx: number) => {
    if (!dataId || !dataEn) return;
    setDataId({ ...dataId, faqs: dataId.faqs.filter((_, i) => i !== idx) });
    setDataEn({ ...dataEn, faqs: dataEn.faqs.filter((_, i) => i !== idx) });
  };

  const handleAutoTranslate = async () => {
    if (!dataId || !dataEn) return;
    setTranslating(true);
    const from = editLang === "en" ? "id" : "en";
    const to = editLang;
    const src = from === "id" ? dataId : dataEn;
    const texts = [
      src.office_hours,
      src.cs_title,
      src.cs_description,
      src.cs_response_time,
      ...src.faqs.flatMap((f) => [f.question, f.answer]),
    ];
    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, texts }),
      });
      const json = await res.json();
      if (res.ok) {
        const nextFaqs = src.faqs.map((f, i) => ({
          question: json.texts[4 + i * 2] ?? f.question,
          answer: json.texts[4 + i * 2 + 1] ?? f.answer,
        }));
        const patch: Partial<ContactSettings> = {
          office_hours: json.texts[0] ?? src.office_hours,
          cs_title: json.texts[1] ?? src.cs_title,
          cs_description: json.texts[2] ?? src.cs_description,
          cs_response_time: json.texts[3] ?? src.cs_response_time,
          faqs: nextFaqs,
        };
        if (to === "en") setDataEn((p) => (p ? { ...p, ...patch } : p));
        else setDataId((p) => (p ? { ...p, ...patch } : p));
        setStatus({
          type: "ok",
          text: `Konten CS & FAQ diterjemahkan (${from.toUpperCase()} → ${to.toUpperCase()}). Klik Simpan Kontak.`,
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
        body: JSON.stringify({ section: "contact", data: dataId, dataEn }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", text: json.error || "Gagal menyimpan." });
      } else {
        if (json.id) setDataId(json.id);
        if (json.en) setDataEn(json.en);
        setStatus({
          type: "ok",
          text: "Informasi kontak & Customer Service (ID & EN) berhasil diperbarui!",
        });
      }
    } catch {
      setStatus({ type: "err", text: "Koneksi gagal." });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !active || !dataId) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat pengaturan kontak...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Manajemen Kontak & Customer Service
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Kelola email, WhatsApp, alamat kantor, peta, info CS & FAQ dalam versi English & Indonesia.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-6 py-3 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Simpan Kontak</span>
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

      <div className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-7 space-y-4">
        <h2 className="font-serif text-xl text-[#102A1F] border-b border-[#EFECE4] pb-3">
          Informasi Resmi
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Email Resmi</label>
            <input
              type="email"
              value={dataId.email}
              onChange={(e) => setSharedField("email", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Nomor WhatsApp</label>
            <input
              type="text"
              value={dataId.whatsapp}
              onChange={(e) => setSharedField("whatsapp", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Telepon Kantor</label>
            <input
              type="text"
              value={dataId.phone}
              onChange={(e) => setSharedField("phone", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">
              Jam Operasional ({editLang === "en" ? "English" : "Indonesia"})
            </label>
            <input
              type="text"
              value={active.office_hours}
              onChange={(e) => setLocalField("office_hours", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Alamat Lengkap Yayasan</label>
          <textarea
            rows={2}
            value={dataId.address}
            onChange={(e) => setSharedField("address", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Kota / Wilayah Footer</label>
            <input
              type="text"
              value={dataId.city}
              onChange={(e) => setSharedField("city", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Tautan Google Maps</label>
            <input
              type="url"
              value={dataId.maps_link_url}
              onChange={(e) => setSharedField("maps_link_url", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">URL Embed Peta (iframe src)</label>
          <input
            type="url"
            value={dataId.maps_embed_url}
            onChange={(e) => setSharedField("maps_embed_url", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[13.5px]"
          />
        </div>
      </div>

      <div className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE4] pb-3">
          <h2 className="font-serif text-xl text-[#102A1F]">
            Customer Service & FAQ ({editLang === "en" ? "English" : "Indonesia"})
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 rounded-full border border-[#BBD4C1] bg-[#EEF6F0] px-3.5 py-1.5 text-[12px] font-bold text-[#1B4332] cursor-pointer">
              <input
                type="checkbox"
                checked={dataId.cs_widget_enabled !== false}
                onChange={(e) => setSharedField("cs_widget_enabled", e.target.checked)}
                className="h-4 w-4 accent-[#1B4332]"
              />
              <span>Tampilkan Widget CS di Sudut Kanan Bawah</span>
            </label>
            <button
              type="button"
              onClick={addFaq}
              className="inline-flex items-center gap-1 rounded-lg bg-[#EEF3EF] px-3 py-1.5 text-[12.5px] font-semibold text-[#1B4332] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah FAQ
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Judul Halaman CS</label>
            <input
              type="text"
              value={active.cs_title}
              onChange={(e) => setLocalField("cs_title", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Estimasi Waktu Tanggapan</label>
            <input
              type="text"
              value={active.cs_response_time}
              onChange={(e) => setLocalField("cs_response_time", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Deskripsi Layanan CS</label>
          <textarea
            rows={2}
            value={active.cs_description}
            onChange={(e) => setLocalField("cs_description", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div className="space-y-3 pt-2">
          {active.faqs.map((faq, idx) => (
            <div key={idx} className="rounded-2xl bg-[#F8F5EE] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-bold text-[#7A5236]">FAQ #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeFaq(idx)}
                  className="text-red-600 hover:bg-red-50 rounded-lg p-1 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                placeholder="Pertanyaan"
                value={faq.question}
                onChange={(e) => updateFaq(idx, { question: e.target.value })}
                className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px]"
              />
              <textarea
                rows={2}
                placeholder="Jawaban"
                value={faq.answer}
                onChange={(e) => updateFaq(idx, { answer: e.target.value })}
                className="w-full rounded-lg border border-[#D8DCD6] bg-white px-3 py-2 text-[13.5px]"
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
