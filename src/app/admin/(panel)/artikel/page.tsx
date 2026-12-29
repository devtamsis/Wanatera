"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { AdminLangBar } from "@/components/admin/AdminLangBar";
import type { ArticleItem } from "@/lib/types";
import { formatIndonesianDate } from "@/lib/media";

export default function AdminArtikelPage() {
  const [items, setItems] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Partial<ArticleItem> | null>(null);
  const [editLang, setEditLang] = useState<"id" | "en">("en");
  const [translating, setTranslating] = useState(false);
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

  const handleAutoTranslate = async () => {
    if (!form) return;
    setTranslating(true);
    const from = editLang === "en" ? "id" : "en";
    const to = editLang;
    const texts = [
      from === "id" ? form.title || "" : form.title_en || form.title || "",
      from === "id" ? form.category || "" : form.category_en || form.category || "",
      from === "id" ? form.author || "" : form.author_en || form.author || "",
      from === "id" ? form.excerpt || "" : form.excerpt_en || form.excerpt || "",
      from === "id" ? form.content || "" : form.content_en || form.content || "",
    ];
    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, texts }),
      });
      const json = await res.json();
      if (res.ok) {
        setForm((prev) =>
          prev
            ? to === "en"
              ? {
                  ...prev,
                  title_en: json.texts[0] ?? prev.title_en,
                  category_en: json.texts[1] ?? prev.category_en,
                  author_en: json.texts[2] ?? prev.author_en,
                  excerpt_en: json.texts[3] ?? prev.excerpt_en,
                  content_en: json.texts[4] ?? prev.content_en,
                }
              : {
                  ...prev,
                  title: json.texts[0] ?? prev.title,
                  category: json.texts[1] ?? prev.category,
                  author: json.texts[2] ?? prev.author,
                  excerpt: json.texts[3] ?? prev.excerpt,
                  content: json.texts[4] ?? prev.content,
                }
            : prev
        );
      }
    } finally {
      setTranslating(false);
    }
  };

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
          title_en: form.title_en || "",
          category: form.category || "Riset & Wawasan",
          category_en: form.category_en || "",
          excerpt: form.excerpt || "",
          excerpt_en: form.excerpt_en || "",
          content: form.content || "",
          content_en: form.content_en || "",
          thumbnail_url: form.thumbnail_url || "",
          author: form.author || "Tim Redaksi Wanatera",
          author_en: form.author_en || "",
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
            ? "Artikel (ID & EN) berhasil dipublikasikan!"
            : "Artikel (ID & EN) disimpan sebagai draft.",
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
            Tulis artikel (ID & EN), unggah thumbnail, simpan draft, atau langsung publikasikan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditLang("en");
            setForm({
              title: "",
              title_en: "",
              category: "Riset & Wawasan",
              category_en: "Research & Insights",
              excerpt: "",
              excerpt_en: "",
              content: "",
              content_en: "",
              thumbnail_url: "",
              author: "Tim Redaksi Wanatera",
              author_en: "Wanatera Editorial Team",
              published_date: new Date().toISOString().slice(0, 10),
              status: "draft",
            });
          }}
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
                      <img
                        src={a.thumbnail_url}
                        alt=""
                        className="h-12 w-16 rounded-lg object-cover shrink-0"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-[#102A1F] line-clamp-1">{a.title}</p>
                      <p className="text-[12px] text-[#6E7F76]">{a.author}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-[#7A5236] font-medium whitespace-nowrap">
                  {a.category}
                </td>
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
                      onClick={() => {
                        setEditLang("en");
                        setForm(a);
                      }}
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

            <AdminLangBar
              compact
              lang={editLang}
              onChange={setEditLang}
              onAutoTranslate={handleAutoTranslate}
              translating={translating}
            />

            <input
              placeholder={editLang === "en" ? "Article title (English)" : "Judul artikel (ID)"}
              value={editLang === "en" ? form.title_en || "" : form.title || ""}
              onChange={(e) =>
                setForm(
                  editLang === "en"
                    ? { ...form, title_en: e.target.value }
                    : { ...form, title: e.target.value }
                )
              }
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14.5px] font-semibold"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                placeholder={editLang === "en" ? "Category (EN)" : "Kategori (ID)"}
                value={editLang === "en" ? form.category_en || "" : form.category || ""}
                onChange={(e) =>
                  setForm(
                    editLang === "en"
                      ? { ...form, category_en: e.target.value }
                      : { ...form, category: e.target.value }
                  )
                }
                className="rounded-xl border border-[#D8DCD6] px-3 py-2 text-[13.5px]"
              />
              <input
                placeholder={editLang === "en" ? "Author (EN)" : "Penulis (ID)"}
                value={editLang === "en" ? form.author_en || "" : form.author || ""}
                onChange={(e) =>
                  setForm(
                    editLang === "en"
                      ? { ...form, author_en: e.target.value }
                      : { ...form, author: e.target.value }
                  )
                }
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
              rows={2}
              placeholder={
                editLang === "en" ? "Short excerpt (English)..." : "Ringkasan singkat artikel (ID)..."
              }
              value={editLang === "en" ? form.excerpt_en || "" : form.excerpt || ""}
              onChange={(e) =>
                setForm(
                  editLang === "en"
                    ? { ...form, excerpt_en: e.target.value }
                    : { ...form, excerpt: e.target.value }
                )
              }
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[14px]"
            />
            <textarea
              rows={8}
              placeholder={
                editLang === "en"
                  ? "Full article content (EN, separate paragraphs with blank lines)..."
                  : "Isi artikel lengkap (ID, pisahkan antar paragraf dengan baris kosong)..."
              }
              value={editLang === "en" ? form.content_en || "" : form.content || ""}
              onChange={(e) =>
                setForm(
                  editLang === "en"
                    ? { ...form, content_en: e.target.value }
                    : { ...form, content: e.target.value }
                )
              }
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
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as "published" | "draft" })
                }
                className="rounded-xl border border-[#D8DCD6] px-3.5 py-2 text-[13px] font-bold"
              >
                <option value="draft">Simpan sebagai Draft</option>
                <option value="published">Publikasikan</option>
              </select>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setForm(null)}
                  className="rounded-xl border border-[#DFDDD3] px-4 py-2 text-[13.5px] font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#1B4332] px-6 py-2 text-[13.5px] font-bold text-white cursor-pointer"
                >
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
