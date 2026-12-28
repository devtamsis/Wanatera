"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { ArticleItem } from "@/lib/types";
import { formatIndonesianDate } from "@/lib/media";

export default function AdminArtikelPage() {
  const [items, setItems] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Partial<ArticleItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ArticleItem | null>(null);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = () => {
    fetch("/api/admin/articles")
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
      form.id ? `/api/admin/articles/${form.id}` : "/api/admin/articles",
      {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title || "",
          category: form.category || "Riset & Wawasan",
          excerpt: form.excerpt || "",
          content: form.content || "",
          thumbnail_url: form.thumbnail_url || "",
          author: form.author || "Tim Redaksi Wanatera",
          published_date: form.published_date || new Date().toISOString().slice(0, 10),
          status: form.status || "draft",
        }),
      }
    );
    const json = await res.json();
    if (!res.ok) {
      setStatus({ type: "err", text: json.error || "Gagal menyimpan artikel." });
    } else {
      setForm(null);
      setStatus({
        type: "ok",
        text:
          form.status === "published"
            ? "Artikel berhasil dipublikasikan!"
            : "Artikel disimpan sebagai draft.",
      });
      load();
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/articles/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) {
      setDeleteTarget(null);
      setStatus({ type: "ok", text: "Artikel berhasil dihapus." });
      load();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4E5E56]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat artikel...
      </div>
    );
  }

  return (
    <div className="space-y-7 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#102A1F]">
            Manajemen Artikel & Publikasi
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4E5E56]">
            Tulis artikel baru, unggah thumbnail, simpan sebagai draft, atau langsung publikasikan.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setForm({
              title: "",
              category: "Riset & Wawasan",
              excerpt: "",
              content: "",
              thumbnail_url: "",
              author: "Tim Redaksi Wanatera",
              published_date: new Date().toISOString().slice(0, 10),
              status: "draft",
            })
          }
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Tulis Artikel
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

      <div className="overflow-x-auto rounded-3xl border border-[#DFDDD3] bg-white shadow-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#EFECE4] bg-[#F8F5EE]/80 text-[12px] font-bold uppercase tracking-[0.08em] text-[#5C6D64]">
              <th className="px-5 py-3.5">Artikel</th>
              <th className="px-4 py-3.5">Kategori</th>
              <th className="px-4 py-3.5">Tanggal</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Dibaca</th>
              <th className="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE4] text-[13.5px]">
            {items.map((a) => (
              <tr key={a.id} className="hover:bg-[#F8F5EE]/40">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3 min-w-[240px]">
                    {a.thumbnail_url && (
                      <img src={a.thumbnail_url} alt="" className="h-12 w-16 rounded-lg object-cover shrink-0" />
                    )}
                    <div>
                      <p className="font-semibold text-[#102A1F] line-clamp-1">{a.title}</p>
                      <p className="text-[12px] text-[#6E7F76]">{a.author}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-[#7A5236] font-medium whitespace-nowrap">{a.category}</td>
                <td className="px-4 py-4 text-[#4E5E56] whitespace-nowrap">
                  {formatIndonesianDate(a.published_date)}
                </td>
                <td className="px-4 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      a.status === "published"
                        ? "bg-[#EEF3EF] text-[#1B4332]"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {a.status === "published" ? "Publik" : "Draft"}
                  </span>
                </td>
                <td className="px-4 py-4 tabular-nums text-[#4E5E56]">{a.views}</td>
                <td className="px-5 py-4 text-right whitespace-nowrap">
                  <div className="inline-flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setForm(a)}
                      className="rounded-lg border border-[#DFDDD3] p-2 text-[#1B4332] hover:bg-[#EEF3EF] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(a)}
                      className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-7 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <h2 className="font-serif text-xl text-[#102A1F]">
                {form.id ? "Edit Artikel" : "Tulis Artikel Baru"}
              </h2>
              <button type="button" onClick={() => setForm(null)} className="p-1 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              required
              placeholder="Judul artikel"
              value={form.title || ""}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14.5px] font-semibold"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                placeholder="Kategori"
                value={form.category || ""}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="rounded-xl border border-[#D8DCD6] px-3 py-2 text-[13.5px]"
              />
              <input
                required
                placeholder="Penulis"
                value={form.author || ""}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className="rounded-xl border border-[#D8DCD6] px-3 py-2 text-[13.5px]"
              />
              <input
                type="date"
                required
                value={form.published_date || ""}
                onChange={(e) => setForm({ ...form, published_date: e.target.value })}
                className="rounded-xl border border-[#D8DCD6] px-3 py-2 text-[13.5px]"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Ringkasan singkat artikel..."
              value={form.excerpt || ""}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
            <textarea
              required
              rows={8}
              placeholder="Isi artikel lengkap (pisahkan antar paragraf dengan baris kosong)..."
              value={form.content || ""}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
            />
            <div>
              <label className="mb-1 block text-[12px] font-semibold">Thumbnail Artikel</label>
              <MediaUploader
                value={form.thumbnail_url || ""}
                onChange={(url) => setForm({ ...form, thumbnail_url: url })}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EFECE4]">
              <select
                value={form.status || "draft"}
                onChange={(e) => setForm({ ...form, status: e.target.value as "published" | "draft" })}
                className="rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[13px] font-bold"
              >
                <option value="draft">Simpan sebagai Draft</option>
                <option value="published">Publikasikan</option>
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={() => setForm(null)} className="rounded-xl border border-[#DFDDD3] px-4 py-2 text-[13.5px] font-semibold cursor-pointer">
                  Batal
                </button>
                <button type="submit" disabled={saving} className="rounded-xl bg-[#1B4332] px-6 py-2 text-[13.5px] font-bold text-white cursor-pointer">
                  {saving ? "Menyimpan..." : "Simpan Artikel"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Artikel?"
        description={`"${deleteTarget?.title}" akan dihapus permanen.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
