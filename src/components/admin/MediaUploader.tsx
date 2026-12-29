"use client";

import React, { useRef, useState } from "react";
import { Loader2, Upload, FileText, Image as ImageIcon, Film } from "lucide-react";
import { extractGoogleDriveId, resolveMediaUrls } from "@/lib/media";

interface MediaUploaderProps {
  accept?: string;
  label?: string;
  value: string;
  onChange: (url: string, meta?: { originalName: string; kind: string }) => void;
  kindHint?: "image" | "pdf" | "video" | "any";
}

export function MediaUploader({
  accept = "image/*",
  label = "Unggah File",
  value,
  onChange,
  kindHint = "image",
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file: File) => {
    setError("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengunggah file.");
        return;
      }
      onChange(data.url, { originalName: data.originalName, kind: data.kind });
    } catch {
      setError("Koneksi terputus saat mengunggah file.");
    } finally {
      setUploading(false);
    }
  };

  const Icon = kindHint === "pdf" ? FileText : kindHint === "video" ? Film : ImageIcon;
  const resolvedPreview = value
    ? resolveMediaUrls(
        value,
        kindHint === "video" ? "video" : "image",
        extractGoogleDriveId(value) ? "gdrive" : "url"
      )
    : null;
  const imagePreviewUrl = resolvedPreview?.thumbnailUrl || resolvedPreview?.displayUrl || value;

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            kindHint === "pdf"
              ? "/api/uploads/... atau URL PDF https://..."
              : kindHint === "video"
              ? "/api/uploads/... atau URL YouTube / Google Drive"
              : "/images/... atau URL gambar https://..."
          }
          className="flex-1 rounded-xl border border-[#D8DCD6] bg-white px-3.5 py-2.5 text-[13.5px] text-[#1B2822] outline-none focus:border-[#1B4332]"
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 py-2.5 text-[13px] font-semibold text-[#F8F5EE] hover:bg-[#2D6A4F] disabled:opacity-60 cursor-pointer"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          <span>{uploading ? "Mengunggah..." : label}</span>
        </button>
      </div>

      {error && <p className="text-[12px] text-red-600">{error}</p>}

      {value && kindHint === "image" && (
        <div className="relative h-28 w-44 overflow-hidden rounded-xl border border-[#D8DCD6] bg-[#F8F5EE]">
          <img src={imagePreviewUrl} alt="Pratinjau" className="h-full w-full object-cover" />
        </div>
      )}
      {value && kindHint === "video" && resolvedPreview?.isIframe && (
        <div className="aspect-video max-w-xs overflow-hidden rounded-xl border border-[#D8DCD6] bg-black">
          <iframe
            src={resolvedPreview.embedUrl}
            title="Pratinjau video"
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
      {value && kindHint === "pdf" && (
        <div className="inline-flex items-center gap-2 rounded-lg bg-[#EEF3EF] px-3 py-1.5 text-[12px] font-medium text-[#1B4332]">
          <Icon className="h-3.5 w-3.5" />
          <a href={value} target="_blank" rel="noopener noreferrer" className="underline">
            Lihat dokumen terunggah
          </a>
        </div>
      )}
    </div>
  );
}
