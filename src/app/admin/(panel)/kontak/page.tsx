"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { ContactSettings, FaqItem } from "@/lib/types";

export default function AdminKontakPage() {
  const [data, setData] = useState<ContactSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings?section=contact")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  const setField = <K extends keyof ContactSettings>(k: K, v: ContactSettings[K]) => {
    setData((prev) => (prev ? { ...prev, [k]: v } : prev));
  };

  const updateFaq = (idx: number, patch: Partial<FaqItem>) => {
    if (!data) return;
    setField(
      "faqs",
      data.faqs.map((f, i) => (i === idx ? { ...f, ...patch } : f))
    );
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
        body: JSON.stringify({ section: "contact", data }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", text: json.error || "Gagal menyimpan." });
      } else {
        setStatus({ type: "ok", text: "Informasi kontak & Customer Service berhasil diperbarui!" });
      }
    } catch {
      setStatus({ type: "err", text: "Koneksi gagal." });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat pengaturan kontak...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-7 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Manajemen Kontak & Customer Service
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Kelola email, WhatsApp, alamat kantor, peta lokasi, informasi CS, dan tanya jawab (FAQ).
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
              value={data.email}
              onChange={(e) => setField("email", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Nomor WhatsApp</label>
            <input
              type="text"
              value={data.whatsapp}
              onChange={(e) => setField("whatsapp", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Telepon Kantor</label>
            <input
              type="text"
              value={data.phone}
              onChange={(e) => setField("phone", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Jam Operasional</label>
            <input
              type="text"
              value={data.office_hours}
              onChange={(e) => setField("office_hours", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Alamat Lengkap Yayasan</label>
          <textarea
            rows={2}
            value={data.address}
            onChange={(e) => setField("address", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Kota / Wilayah Footer</label>
            <input
              type="text"
              value={data.city}
              onChange={(e) => setField("city", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Tautan Google Maps</label>
            <input
              type="url"
              value={data.maps_link_url}
              onChange={(e) => setField("maps_link_url", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">URL Embed Peta (iframe src)</label>
          <input
            type="url"
            value={data.maps_embed_url}
            onChange={(e) => setField("maps_embed_url", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[13.5px]"
          />
        </div>
      </div>

      <div className="rounded-3xl border border-[#DFDDD3] bg-white p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
          <h2 className="font-serif text-xl text-[#102A1F]">Customer Service & FAQ</h2>
          <button
            type="button"
            onClick={() => setField("faqs", [...data.faqs, { question: "", answer: "" }])}
            className="inline-flex items-center gap-1 rounded-lg bg-[#EEF3EF] px-3 py-1.5 text-[12.5px] font-semibold text-[#1B4332] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah FAQ
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Judul Halaman CS</label>
            <input
              type="text"
              value={data.cs_title}
              onChange={(e) => setField("cs_title", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold">Estimasi Waktu Tanggapan</label>
            <input
              type="text"
              value={data.cs_response_time}
              onChange={(e) => setField("cs_response_time", e.target.value)}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-semibold">Deskripsi Layanan CS</label>
          <textarea
            rows={2}
            value={data.cs_description}
            onChange={(e) => setField("cs_description", e.target.value)}
            className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
          />
        </div>
        <div className="space-y-3 pt-2">
          {data.faqs.map((faq, idx) => (
            <div key={idx} className="rounded-2xl bg-[#F8F5EE] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-bold text-[#7A5236]">FAQ #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => setField("faqs", data.faqs.filter((_, i) => i !== idx))}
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
