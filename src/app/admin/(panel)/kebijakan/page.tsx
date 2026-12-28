"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, FileText, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { PolicyItem } from "@/lib/types";
import { formatIndonesianDate } from "@/lib/media";

const CATEGORIES = [
  "Kebijakan Organisasi",
  "Kebijakan Perlindungan Lingkungan",
  "Kebijakan Keberlanjutan",
  "Kebijakan Pemberdayaan Petani",
  "Kebijakan Transparansi",
  "Tata Kelola Yayasan",
];

export default function AdminKebijakanPage() {
  const [items, setItems] = useState<PolicyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Partial<PolicyItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PolicyItem | null>(null);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = () => {
    fetch("/api/admin/policies")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setStatus(null);
    const res = await fetch(
      form.id ? `/api/admin/policies/${form.id}` : "/api/admin/policies",
      {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title || "",
          category: form.category || CATEGORIES[0],
          description: form.description || "",
          published_date: form.published_date || new Date().toISOString().slice(0, 10),
          document_url: form.document_url || "",
          document_name: form.document_name || "",
          status: form.status || "published",
          sort_order: Number(form.sort_order ?? items.length + 1),
        }),
      }
    );
    const json = await res.json();
    if (!res.ok) {
      setStatus({ type: "err", text: json.error || "Gagal menyimpan kebijakan." });
    } else {
      setForm(null);
      setStatus({ type: "ok", text: "Dokumen kebijakan berhasil disimpan!" });
      load();
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/policies/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) {
      setDeleteTarget(null);
      setStatus({ type: "ok", text: "Kebijakan berhasil dihapus." });
      load();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat kebijakan...
      </div>
    );
  }

  return (
    <div className="space-y-7 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Manajemen Kebijakan & PDF
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Kelola dokumen tata kelola, unggah file PDF resmi, atur tanggal dan status publikasi.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setForm({
              title: "",
              category: CATEGORIES[0],
              description: "",
              published_date: new Date().toISOString().slice(0, 10),
              document_url: "",
              document_name: "",
              status: "published",
              sort_order: items.length + 1,
            })
          }
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Tambah Kebijakan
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

      <div className="space-y-3">
        {items.map((pol) => (
          <div
            key={pol.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#DFDDD3] bg-white p-5"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF3EF] text-[#1B4332]">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#F8F5EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#7A5236]">
                    {pol.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                      pol.status === "published"
                        ? "bg-[#2D6A4F] text-white"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {pol.status === "published" ? "Publik" : "Draft"}
                  </span>
                </div>
                <h3 className="mt-1 font-serif text-lg font-medium text-[#102A1F] truncate">
                  {pol.title}
                </h3>
                <p className="text-[12.5px] text-[#6E7F76]">
                  Terbit: {formatIndonesianDate(pol.published_date)} •{" "}
                  {pol.document_url ? (
                    <a href={pol.document_url} target="_blank" rel="noopener noreferrer" className="text-[#1B4332] underline">
                      PDF tersedia
                    </a>
                  ) : (
                    "Belum ada file PDF"
                  )}
                </p>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setForm(pol)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFDDD3] px-3 py-1.5 text-[12.5px] font-semibold text-[#1B4332] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(pol)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-[12.5px] font-semibold text-red-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" /> Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {form && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-xl rounded-3xl bg-white p-6 sm:p-7 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <h2 className="font-serif text-xl text-[#102A1F]">
                {form.id ? "Edit Kebijakan" : "Tambah Kebijakan Baru"}
              </h2>
              <button type="button" onClick={() => setForm(null)} className="p-1 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              required
              placeholder="Judul dokumen kebijakan"
              value={form.title || ""}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={form.category || CATEGORIES[0]}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="rounded-xl border border-[#D8DCD6] px-3 py-2.5 text-[13.5px]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="date"
                required
                value={form.published_date || ""}
                onChange={(e) => setForm({ ...form, published_date: e.target.value })}
                className="rounded-xl border border-[#D8DCD6] px-3 py-2.5 text-[13.5px]"
              />
            </div>
            <textarea
              required
              rows={3}
              placeholder="Deskripsi ringkas kebijakan"
              value={form.description || ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
            />
            <div>
              <label className="mb-1 block text-[12px] font-semibold">Unggah Dokumen PDF</label>
              <MediaUploader
                accept="application/pdf"
                kindHint="pdf"
                label="Unggah PDF"
                value={form.document_url || ""}
                onChange={(url, meta) =>
                  setForm({
                    ...form,
                    document_url: url,
                    document_name: meta?.originalName || form.document_name || "",
                  })
                }
              />
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#EFECE4]">
              <select
                value={form.status || "published"}
                onChange={(e) => setForm({ ...form, status: e.target.value as "published" | "draft" })}
                className="rounded-xl border border-[#D8DCD6] px-3 py-2 text-[13px] font-semibold"
              >
                <option value="published">Publikasikan</option>
                <option value="draft">Simpan Draft</option>
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={() => setForm(null)} className="rounded-xl border border-[#DFDDD3] px-4 py-2 text-[13.5px] font-semibold cursor-pointer">
                  Batal
                </button>
                <button type="submit" disabled={saving} className="rounded-xl bg-[#1B4332] px-5 py-2 text-[13.5px] font-bold text-white cursor-pointer">
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Kebijakan?"
        description={`"${deleteTarget?.title}" akan dihapus dari repositori publik.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
