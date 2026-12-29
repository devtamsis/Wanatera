"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Link2,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { AdminLangBar } from "@/components/admin/AdminLangBar";
import type { GDriveFolderItem } from "@/lib/gdrive";
import type { DocumentationItem, MediaSourceType, MediaType } from "@/lib/types";
import { extractYouTubeId, isGoogleDriveUrl, resolveMediaUrls } from "@/lib/media";

const CATEGORIES: [string, string][] = [
  ["Kegiatan Petani", "Farmer Activities"],
  ["Agroforestri", "Agroforestry"],
  ["Penanaman Pohon", "Tree Planting"],
  ["Konservasi Lingkungan", "Environmental Conservation"],
  ["Pelatihan dan Edukasi", "Training & Education"],
  ["Kegiatan Organisasi", "Organizational Activities"],
];

export default function AdminDokumentasiPage() {
  const [items, setItems] = useState<DocumentationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Partial<DocumentationItem> | null>(null);
  const [editLang, setEditLang] = useState<"id" | "en">("en");
  const [translating, setTranslating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [importingFolder, setImportingFolder] = useState(false);
  const [folderItems, setFolderItems] = useState<GDriveFolderItem[]>([]);
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<DocumentationItem | null>(null);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [modalError, setModalError] = useState("");

  const load = () => {
    fetch("/api/admin/documentation")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const closeModal = () => {
    setForm(null);
    setModalError("");
    setFolderItems([]);
    setSelectedFileIds([]);
  };

  const openNewModal = (sourceType: MediaSourceType) => {
    setEditLang("en");
    setModalError("");
    setFolderItems([]);
    setSelectedFileIds([]);
    setForm({
      title: "",
      title_en: "",
      category: CATEGORIES[0][0],
      category_en: CATEGORIES[0][1],
      description: "",
      description_en: "",
      media_type: "image",
      source_type: sourceType,
      media_url: "",
      thumbnail_url: "",
      event_date: new Date().toISOString().slice(0, 10),
      location: "",
      location_en: "",
      sort_order: items.length + 1,
    });
  };

  const handleFolderResolved = useCallback((resolvedItems: GDriveFolderItem[]) => {
    setFolderItems(resolvedItems);
    setSelectedFileIds(resolvedItems.map((i) => i.fileId));
  }, []);

  const toggleSelectFile = (fileId: string) => {
    setSelectedFileIds((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId]
    );
  };

  const handleBatchImport = async () => {
    if (!form || folderItems.length === 0) return;
    const chosen = folderItems.filter((i) => selectedFileIds.includes(i.fileId));
    if (chosen.length === 0) {
      setModalError("Pilih minimal 1 foto/video dari folder untuk diimpor.");
      return;
    }

    setImportingFolder(true);
    setModalError("");
    setStatus(null);
    const matchedCat = CATEGORIES.find(([id]) => id === form.category);
    try {
      const res = await fetch("/api/admin/documentation/import-folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: chosen.map((i) => ({
            fileId: i.fileId,
            name: i.name,
            mediaType: i.mediaType,
          })),
          category: form.category || CATEGORIES[0][0],
          category_en: form.category_en || matchedCat?.[1] || "",
          description: form.description || "",
          description_en: form.description_en || "",
          event_date: form.event_date || "",
          location: form.location || "",
          location_en: form.location_en || "",
          title_prefix: form.title || "",
          title_prefix_en: form.title_en || "",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        const msg = json.error || "Gagal mengimpor isi folder Google Drive.";
        setModalError(msg);
        return;
      }

      const dupNote =
        json.skippedDuplicates > 0 ? ` (${json.skippedDuplicates} duplikat dilewati)` : "";
      closeModal();
      setStatus({
        type: "ok",
        text: `Berhasil mengimpor ${json.importedCount} media dari folder Google Drive${dupNote}!`,
      });
      load();
    } catch {
      setModalError("Koneksi terputus saat mengimpor folder Google Drive.");
    } finally {
      setImportingFolder(false);
    }
  };

  const handleAutoTranslate = async () => {
    if (!form) return;
    setTranslating(true);
    const from = editLang === "en" ? "id" : "en";
    const to = editLang;
    const texts = [
      from === "id" ? form.title || "" : form.title_en || form.title || "",
      from === "id" ? form.description || "" : form.description_en || form.description || "",
      from === "id" ? form.location || "" : form.location_en || form.location || "",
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
                  description_en: json.texts[1] ?? prev.description_en,
                  location_en: json.texts[2] ?? prev.location_en,
                }
              : {
                  ...prev,
                  title: json.texts[0] ?? prev.title,
                  description: json.texts[1] ?? prev.description,
                  location: json.texts[2] ?? prev.location,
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
    setModalError("");
    const matchedCat = CATEGORIES.find(([id]) => id === form.category);
    const res = await fetch(
      form.id ? `/api/admin/documentation/${form.id}` : "/api/admin/documentation",
      {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title || "",
          title_en: form.title_en || "",
          category: form.category || CATEGORIES[0][0],
          category_en: form.category_en || matchedCat?.[1] || "",
          description: form.description || "",
          description_en: form.description_en || "",
          media_type: form.media_type || "image",
          source_type: form.source_type || "url",
          media_url: form.media_url || "",
          thumbnail_url: form.thumbnail_url || "",
          event_date: form.event_date || "",
          location: form.location || "",
          location_en: form.location_en || "",
          sort_order: Number(form.sort_order ?? items.length + 1),
        }),
      }
    );
    const json = await res.json();
    if (!res.ok) {
      const msg = json.error || "Gagal menyimpan dokumentasi.";
      setModalError(msg);
      setStatus({ type: "err", text: msg });
    } else {
      closeModal();
      setStatus({ type: "ok", text: "Dokumentasi (ID & EN) berhasil disimpan!" });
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
            Mendukung upload foto/video, URL, YouTube, serta file atau folder Google Drive (ID & EN).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => openNewModal("gdrive")}
            className="inline-flex items-center gap-2 rounded-xl border border-[#1B4332] bg-white px-4 py-3 text-[13.5px] font-bold text-[#1B4332] hover:bg-[#EEF6F0] cursor-pointer"
          >
            <Link2 className="h-4 w-4" /> Link / Folder Drive
          </button>
          <button
            type="button"
            onClick={() => openNewModal("upload")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-[13.5px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Tambah Dokumentasi
          </button>
        </div>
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
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-[#DFDDD3] bg-white shadow-xs"
            >
              <div className="relative h-40 bg-[#102A1F]">
                {thumb ? (
                  <img src={thumb} alt={item.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-white/60 text-xs">
                    <Film className="h-6 w-6" />
                  </div>
                )}
                <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-bold text-[#1B4332]">
                  {item.media_type === "video" ? (
                    <Film className="h-3 w-3" />
                  ) : (
                    <ImageIcon className="h-3 w-3" />
                  )}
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
                    onClick={() => {
                      setEditLang("en");
                      setModalError("");
                      setFolderItems([]);
                      setSelectedFileIds([]);
                      setForm(item);
                    }}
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
            className="w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-7 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <h2 className="font-serif text-xl text-[#102A1F]">
                {form.id ? "Edit Dokumentasi" : "Tambah Dokumentasi Baru"}
              </h2>
              <button type="button" onClick={closeModal} className="p-1 cursor-pointer">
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

            {modalError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
                {modalError}
              </div>
            )}

            <input
              placeholder={
                folderItems.length > 0
                  ? editLang === "en"
                    ? "Optional title prefix for imported files (English)"
                    : "Awalan judul opsional untuk file folder (ID)"
                  : editLang === "en"
                  ? "Documentation title (English)"
                  : "Judul dokumentasi (ID)"
              }
              value={editLang === "en" ? form.title_en || "" : form.title || ""}
              onChange={(e) =>
                setForm(
                  editLang === "en"
                    ? { ...form, title_en: e.target.value }
                    : { ...form, title: e.target.value }
                )
              }
              className="w-full rounded-xl border border-[#D8DCD6] px-3.5 py-2.5 text-[14px]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Kategori</label>
                <select
                  value={form.category || CATEGORIES[0][0]}
                  onChange={(e) => {
                    const found = CATEGORIES.find(([id]) => id === e.target.value);
                    setForm({
                      ...form,
                      category: e.target.value,
                      category_en: found?.[1] || form.category_en || "",
                    });
                  }}
                  className="w-full rounded-xl border border-[#D8DCD6] px-2.5 py-2 text-[13px]"
                >
                  {CATEGORIES.map(([id, en]) => (
                    <option key={id} value={id}>
                      {editLang === "en" ? en : id}
                    </option>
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
                  onChange={(e) =>
                    setForm({ ...form, source_type: e.target.value as MediaSourceType })
                  }
                  className="w-full rounded-xl border border-[#D8DCD6] px-2.5 py-2 text-[13px]"
                >
                  <option value="upload">Upload File</option>
                  <option value="url">URL Langsung</option>
                  <option value="gdrive">Google Drive</option>
                  <option value="youtube">YouTube</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-[12px] font-semibold">
                {form.source_type === "gdrive"
                  ? "Link File atau Folder Google Drive (Foto / Video)"
                  : form.source_type === "youtube"
                  ? "URL Video YouTube"
                  : form.media_type === "video"
                  ? "Upload Video MP4/WebM atau URL / Link Drive"
                  : "Upload Foto JPG/PNG/WebP atau URL / Link Drive"}
              </label>

              {form.source_type === "gdrive" && (
                <div className="rounded-xl border border-[#BBD4C1] bg-[#EEF6F0] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#1B4332]">
                  <p className="font-bold">Mendukung link file maupun link folder Google Drive:</p>
                  <p>
                    1. Pastikan akses file atau folder diatur ke{" "}
                    <strong>&ldquo;Siapa saja yang memiliki link&rdquo;</strong> (Viewer).
                  </p>
                  <p>
                    2. Tempel link file (<code>/file/d/.../view</code>) atau link folder (
                    <code>/drive/folders/...</code>) di bawah — sistem otomatis mengambil foto &
                    video dari dalamnya.
                  </p>
                </div>
              )}

              <MediaUploader
                accept={form.media_type === "video" ? "video/mp4,video/webm" : "image/*"}
                kindHint={form.media_type === "video" ? "video" : "image"}
                label={form.media_type === "video" ? "Unggah Video" : "Unggah Foto"}
                value={form.media_url || ""}
                onFolderResolved={handleFolderResolved}
                onChange={(url) => {
                  const autoSource: MediaSourceType = isGoogleDriveUrl(url)
                    ? "gdrive"
                    : extractYouTubeId(url)
                    ? "youtube"
                    : form.source_type || "url";
                  setForm({ ...form, media_url: url, source_type: autoSource });
                }}
              />

              {folderItems.length > 0 && (
                <div className="space-y-3 rounded-2xl border border-[#BBD4C1] bg-[#F4F8F5] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#102A1F]">
                      <FolderOpen className="h-4 w-4 text-[#1B4332]" />
                      {folderItems.length} media dari folder Drive ({selectedFileIds.length} dipilih)
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedFileIds(
                          selectedFileIds.length === folderItems.length
                            ? []
                            : folderItems.map((i) => i.fileId)
                        )
                      }
                      className="text-[11.5px] font-semibold text-[#1B4332] underline cursor-pointer"
                    >
                      {selectedFileIds.length === folderItems.length
                        ? "Kosongkan pilihan"
                        : "Pilih semua"}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-60 overflow-y-auto pr-1">
                    {folderItems.map((item) => {
                      const checked = selectedFileIds.includes(item.fileId);
                      return (
                        <div
                          key={item.fileId}
                          className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                            checked ? "border-[#1B4332] ring-1 ring-[#1B4332]/30" : "border-[#D8DCD6]"
                          }`}
                        >
                          <label className="block cursor-pointer">
                            <div className="relative h-20 bg-[#102A1F]">
                              <img
                                src={item.previewUrl}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleSelectFile(item.fileId)}
                                className="absolute left-1.5 top-1.5 h-4 w-4 accent-[#1B4332] cursor-pointer"
                              />
                              {item.mediaType === "video" && (
                                <span className="absolute right-1.5 top-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                  VIDEO
                                </span>
                              )}
                            </div>
                            <p className="truncate px-2 py-1 text-[10.5px] font-medium text-[#1B2822]">
                              {item.name}
                            </p>
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const cleanTitle = item.name
                                .replace(/\.[a-z0-9]{2,5}$/i, "")
                                .replace(/[_-]+/g, " ")
                                .replace(/\s+/g, " ")
                                .trim();
                              setForm({
                                ...form,
                                media_url: item.fileUrl,
                                media_type: item.mediaType,
                                source_type: "gdrive",
                                title: form.title || cleanTitle,
                                title_en: form.title_en || cleanTitle,
                              });
                              setFolderItems([]);
                              setSelectedFileIds([]);
                            }}
                            className="w-full border-t border-[#EFECE4] py-1 text-[10.5px] font-semibold text-[#1B4332] hover:bg-[#EEF6F0] cursor-pointer"
                          >
                            Pakai 1 ini
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {!form.id && (
                    <button
                      type="button"
                      disabled={importingFolder || selectedFileIds.length === 0}
                      onClick={handleBatchImport}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 py-2.5 text-[13px] font-bold text-[#F8F5EE] hover:bg-[#2D6A4F] disabled:opacity-60 cursor-pointer"
                    >
                      {importingFolder ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <FolderOpen className="h-4 w-4" />
                      )}
                      <span>
                        {importingFolder
                          ? "Mengimpor dari folder..."
                          : `Impor ${selectedFileIds.length} Media ke Galeri`}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <textarea
              rows={3}
              placeholder={
                editLang === "en" ? "Activity description (English)..." : "Deskripsi kegiatan (ID)..."
              }
              value={editLang === "en" ? form.description_en || "" : form.description || ""}
              onChange={(e) =>
                setForm(
                  editLang === "en"
                    ? { ...form, description_en: e.target.value }
                    : { ...form, description: e.target.value }
                )
              }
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
                placeholder={editLang === "en" ? "Location (English)" : "Lokasi kegiatan (ID)"}
                value={editLang === "en" ? form.location_en || "" : form.location || ""}
                onChange={(e) =>
                  setForm(
                    editLang === "en"
                      ? { ...form, location_en: e.target.value }
                      : { ...form, location: e.target.value }
                  )
                }
                className="rounded-xl border border-[#D8DCD6] px-3 py-2 text-[13.5px]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#EFECE4]">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-[#DFDDD3] px-4 py-2 text-[13.5px] font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving || importingFolder}
                className="rounded-xl bg-[#1B4332] px-5 py-2 text-[13.5px] font-bold text-white cursor-pointer disabled:opacity-60"
              >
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
