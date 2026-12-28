"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { ProgramItem } from "@/lib/types";
import { parseJsonArray } from "@/lib/media";

interface ProgramForm {
  id?: number;
  number_label: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  location: string;
  impact_text: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

const EMPTY_FORM: ProgramForm = {
  number_label: "07",
  title: "",
  category: "Agroforestri & Tata Lahan",
  summary: "",
  content: "",
  location: "Indonesia",
  impact_text: "",
  image_url: "",
  sort_order: 7,
  is_active: true,
};

export default function AdminProgramsPage() {
  const [items, setItems] = useState<ProgramItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<ProgramForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProgramItem | null>(null);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = () => {
    fetch("/api/admin/programs")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (p: ProgramItem) => {
    setForm({
      id: p.id,
      number_label: p.number_label,
      title: p.title,
      category: p.category,
      summary: p.summary,
      content: p.content,
      location: p.location,
      impact_text: parseJsonArray<string>(p.impact_points, []).join("\n"),
      image_url: p.image_url,
      sort_order: p.sort_order,
      is_active: p.is_active === 1,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setStatus(null);
    const payload = {
      number_label: form.number_label,
      title: form.title,
      category: form.category,
      summary: form.summary,
      content: form.content,
      location: form.location,
      impact_points: form.impact_text.split("\n").map((s) => s.trim()).filter(Boolean),
      image_url: form.image_url,
      sort_order: Number(form.sort_order) || 0,
      is_active: form.is_active,
      is_featured: true,
    };
    const res = await fetch(
      form.id ? `/api/admin/programs/${form.id}` : "/api/admin/programs",
      {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const json = await res.json();
    if (!res.ok) {
      setStatus({ type: "err", text: json.error || "Gagal menyimpan program." });
    } else {
      setForm(null);
      setStatus({ type: "ok", text: form.id ? "Program diperbarui!" : "Program baru ditambahkan!" });
      load();
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/programs/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) {
      setDeleteTarget(null);
      setStatus({ type: "ok", text: "Program berhasil dihapus." });
      load();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat program...
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Manajemen Program
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Tambah, edit, hapus, atur foto, urutan, dan detail setiap program strategis yayasan.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setForm({
              ...EMPTY_FORM,
              number_label: String(items.length + 1).padStart(2, "0"),
              sort_order: items.length + 1,
            })
          }
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Tambah Program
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

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {items.map((p) => (
          <div
            key={p.id}
            className="flex flex-col overflow-hidden rounded-3xl border border-[#DFDDD3] bg-white shadow-xs"
          >
            <div className="relative h-44 bg-[#102A1F]">
              {p.image_url && (
                <img src={p.image_url} alt={p.title} className="h-full w-full object-cover" />
              )}
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#1B4332]">
                #{p.number_label} • Urutan {p.sort_order}
              </span>
              <span
                className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                  p.is_active === 1 ? "bg-[#2D6A4F] text-white" : "bg-gray-600 text-white"
                }`}
              >
                {p.is_active === 1 ? "Aktif" : "Nonaktif"}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A5236]">
                {p.category}
              </p>
              <h3 className="mt-1 font-serif text-xl font-medium text-[#102A1F]">{p.title}</h3>
              <p className="mt-2 flex-1 text-[13.5px] text-[#4E5E56] line-clamp-2">{p.summary}</p>
              <div className="mt-4 pt-3 border-t border-[#EFECE4] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFDDD3] px-3 py-1.5 text-[12.5px] font-semibold text-[#1B4332] hover:bg-[#EEF3EF] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(p)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-[12.5px] font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Hapus
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Form */}
      {form && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-7 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <h2 className="font-serif text-2xl text-[#102A1F]">
                {form.id ? "Edit Program" : "Tambah Program Baru"}
              </h2>
              <button type="button" onClick={() => setForm(null)} className="p-1 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-semibold">Nomor Label</label>
                <input
                  required
                  value={form.number_label}
                  onChange={(e) => setForm({ ...form, number_label: e.target.value })}
                  className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold">Urutan Tampil</label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[14px]"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-[13px] font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="h-4 w-4 accent-[#1B4332]"
                  />
                  Tampilkan Publik
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-semibold">Judul Program</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold">Kategori</label>
                <input
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[14px]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold">Wilayah / Lokasi</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[14px]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold">Ringkasan Kartu</label>
              <textarea
                required
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[14px]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold">
                Deskripsi Lengkap (pisahkan paragraf dengan baris kosong)
              </label>
              <textarea
                required
                rows={5}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[14px]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold">
                Poin Fokus / Dampak (1 baris = 1 poin)
              </label>
              <textarea
                rows={3}
                value={form.impact_text}
                onChange={(e) => setForm({ ...form, impact_text: e.target.value })}
                className="w-full rounded-xl border border-[#D8DCD6] px-3 py-2 text-[13.5px]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold">Foto Program</label>
              <MediaUploader
                value={form.image_url}
                onChange={(url) => setForm({ ...form, image_url: url })}
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#EFECE4]">
              <button type="button" onClick={() => setForm(null)} className="rounded-xl border border-[#DFDDD3] px-4 py-2 text-[13.5px] font-semibold cursor-pointer">
                Batal
              </button>
              <button type="submit" disabled={saving} className="rounded-xl bg-[#1B4332] px-6 py-2 text-[13.5px] font-bold text-white cursor-pointer">
                {saving ? "Menyimpan..." : "Simpan Program"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Program?"
        description={`Program "${deleteTarget?.title}" akan dihapus permanen dari database.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
