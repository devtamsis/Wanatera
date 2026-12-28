"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Film, Image as ImageIcon, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { DocumentationItem, MediaSourceType, MediaType } from "@/lib/types";
import { resolveMediaUrls } from "@/lib/media";

const CATEGORIES = [
  "Kegiatan Petani",
  "Agroforestri",
  "Penanaman Pohon",
  "Konservasi Lingkungan",
  "Pelatihan dan Edukasi",
  "Kegiatan Organisasi",
];

export default function AdminDokumentasiPage() {
  const [items, setItems] = useState<DocumentationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Partial<DocumentationItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DocumentationItem | null>(null);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = () => {
    fetch("/api/admin/documentation")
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
      form.id ? `/api/admin/documentation/${form.id}` : "/api/admin/documentation",
      {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title || "",
          category: form.category || CATEGORIES[0],
          description: form.description || "",
          media_type: form.media_type || "image",
          source_type: form.source_type || "url",
          media_url: form.media_url || "",
          thumbnail_url: form.thumbnail_url || "",
          event_date: form.event_date || "",
          location: form.location || "",
          sort_order: Number(form.sort_order ?? items.length + 1),
        }),
      }
    );
    const json = await res.json();
    if (!res.ok) {
      setStatus({ type: "err", text: json.error || "Gagal menyimpan dokumentasi." });
    } else {
      setForm(null);
      setStatus({ type: "ok", text: "Dokumentasi berhasil disimpan!" });
      load();
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/documentation/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) {
      setDeleteTarget(null);
      setStatus({ type: "ok", text: "Dokumentasi berhasil dihapus." });
      load();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat dokumentasi...
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Manajemen Dokumentasi & Galeri
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Mendukung upload foto, upload video, URL langsung, YouTube, maupun tautan Google Drive.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setForm({
              title: "",
              category: CATEGORIES[0],
              description: "",
              media_type: "image",
              source_type: "upload",
              media_url: "",
              thumbnail_url: "",
              event_date: new Date().toISOString().slice(0, 10),
              location: "",
              sort_order: items.length + 1,
            })
          }
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Tambah Dokumentasi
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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => {
          const resolved = resolveMediaUrls(item.media_url, item.media_type, item.source_type);
          const thumb = item.thumbnail_url || resolved.thumbnailUrl || resolved.displayUrl;
          return (
            <div key={item.id} className="flex flex-col overflow-hidden rounded-3xl border border-[#DFDDD3] bg-white shadow-xs">
              <div className="relative h-40 bg-[#102A1F]">
                {thumb ? (
                  <img src={thumb} alt={item.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-white/60 text-xs">
                    <Film className="h-6 w-6" />
                  </div>
                )}
                <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-bold text-[#1B4332]">
                  {item.media_type === "video" ? <Film className="h-3 w-3" /> : <ImageIcon className="h-3 w-3" />}
                  {item.source_type.toUpperCase()}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] font-semibold text-[#7A5236]">{item.category}</p>
                <h3 className="mt-1 font-serif text-[16px] font-medium text-[#102A1F] line-clamp-2">
                  {item.title}
                </h3>
                <div className="mt-auto pt-3 flex justify-end gap-1.5 border-t border-[#EFECE4]">
                  <button
                    type="button"
                    onClick={() => setForm(item)}
                    className="rounded-lg border border-[#DFDDD3] px-2.5 py-1.5 text-[12px] font-semibold text-[#1B4332] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-lg border border-red-200 px-2.5 py-1.5 text-[12px] font-semibold text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {form && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-xl rounded-3xl bg-white p-6 sm:p-7 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <h2 className="font-serif text-xl text-[#102A1F]">
                {form.id ? "Edit Dokumentasi" : "Tambah Dokumentasi Baru"}
              </h2>
              <button type="button" onClick={() => setForm(null)} className="p-1 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <input
              required
              placeholder="Judul dokumentasi"
              value={form.title || ""}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Kategori</label>
                <select
                  value={form.category || CATEGORIES[0]}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-[#D8DCD6] px-2.5 py-2 text-[13px]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Tipe Media</label>
                <select
                  value={form.media_type || "image"}
                  onChange={(e) => setForm({ ...form, media_type: e.target.value as MediaType })}
                  className="w-full rounded-xl border border-[#D8DCD6] px-2.5 py-2 text-[13px]"
                >
                  <option value="image">Foto</option>
                  <option value="video">Video</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Sumber</label>
                <select
                  value={form.source_type || "upload"}
                  onChange={(e) => setForm({ ...form, source_type: e.target.value as MediaSourceType })}
                  className="w-full rounded-xl border border-[#D8DCD6] px-2.5 py-2 text-[13px]"
                >
                  <option value="upload">Upload File</option>
                  <option value="url">URL Langsung</option>
                  <option value="gdrive">Google Drive</option>
                  <option value="youtube">YouTube</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold">
                {form.source_type === "gdrive"
                  ? "Tautan Share Google Drive (pastikan akses 'Anyone with the link')"
                  : form.source_type === "youtube"
                  ? "URL Video YouTube"
                  : form.media_type === "video"
                  ? "Upload Video MP4/WebM atau URL"
                  : "Upload Foto JPG/PNG/WebP atau URL"}
              </label>
              <MediaUploader
                accept={form.media_type === "video" ? "video/mp4,video/webm" : "image/*"}
                kindHint={form.media_type === "video" ? "video" : "image"}
                label={form.media_type === "video" ? "Unggah Video" : "Unggah Foto"}
                value={form.media_url || ""}
                onChange={(url) => setForm({ ...form, media_url: url })}
              />
            </div>

            <textarea
              rows={3}
              placeholder="Deskripsi kegiatan..."
              value={form.description || ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="date"
                value={form.event_date || ""}
                onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                className="rounded-xl border border-[#D8DCD6] px-3 py-2 text-[13.5px]"
              />
              <input
                type="text"
                placeholder="Lokasi kegiatan"
                value={form.location || ""}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="rounded-xl border border-[#D8DCD6] px-3 py-2 text-[13.5px]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#EFECE4]">
              <button type="button" onClick={() => setForm(null)} className="rounded-xl border border-[#DFDDD3] px-4 py-2 text-[13.5px] font-semibold cursor-pointer">
                Batal
              </button>
              <button type="submit" disabled={saving} className="rounded-xl bg-[#1B4332] px-5 py-2 text-[13.5px] font-bold text-white cursor-pointer">
                {saving ? "Menyimpan..." : "Simpan Dokumentasi"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Dokumentasi?"
        description={`"${deleteTarget?.title}" akan dihapus dari galeri publik.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
