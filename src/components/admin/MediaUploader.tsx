"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Film,
  FileText,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";
import { extractGoogleDriveId, resolveMediaUrls } from "@/lib/media";

interface MediaUploaderProps {
  accept?: string;
  label?: string;
  value: string;
  onChange: (url: string, meta?: { originalName: string; kind: string }) => void;
  kindHint?: "image" | "pdf" | "video" | "any";
}

interface DriveCheckState {
  state: "idle" | "checking" | "ok" | "err";
  text?: string;
  previewUrl?: string;
  embedUrl?: string;
  detectedType?: "image" | "video";
}

export function MediaUploader({
  accept = "image/*",
  label = "Unggah File",
  value,
  onChange,
  kindHint = "image",
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const lastCheckedRef = useRef<string>("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [driveCheck, setDriveCheck] = useState<DriveCheckState>({ state: "idle" });

  const isDriveUrl = Boolean(
    value && (value.includes("drive.google.com") || extractGoogleDriveId(value))
  );

  const runDriveValidation = useCallback(
    async (rawUrl: string) => {
      const trimmed = rawUrl.trim();
      if (!trimmed) return;
      lastCheckedRef.current = `${kindHint}:${trimmed}`;
      setDriveCheck({ state: "checking" });
      try {
        const res = await fetch("/api/admin/gdrive-validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: trimmed,
            mediaType: kindHint === "video" ? "video" : "image",
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setDriveCheck({
            state: "err",
            text: data.error || "Link Google Drive tidak dapat diakses publik.",
          });
          return;
        }
        const kb =
          typeof data.sizeBytes === "number" && data.sizeBytes > 0
            ? ` • ${Math.max(1, Math.round(data.sizeBytes / 1024))} KB`
            : "";
        const fmt = data.contentType ? ` (${data.contentType.replace("image/", "").toUpperCase()}${kb})` : "";
        setDriveCheck({
          state: "ok",
          previewUrl: data.previewUrl,
          embedUrl: data.embedUrl,
          detectedType: data.detectedType,
          text:
            data.detectedType === "video"
              ? `Video Google Drive tervalidasi & siap ditampilkan.${fmt}`
              : `Foto berhasil diambil dari Google Drive${fmt}.`,
        });
      } catch {
        setDriveCheck({
          state: "err",
          text: "Gagal terhubung ke server validasi Google Drive.",
        });
      }
    },
    [kindHint]
  );

  useEffect(() => {
    const trimmed = (value || "").trim();
    if (!isDriveUrl || kindHint === "pdf") {
      setDriveCheck({ state: "idle" });
      lastCheckedRef.current = "";
      return;
    }
    const key = `${kindHint}:${trimmed}`;
    if (lastCheckedRef.current === key) return;

    const timer = setTimeout(() => {
      runDriveValidation(trimmed);
    }, 550);
    return () => clearTimeout(timer);
  }, [value, isDriveUrl, kindHint, runDriveValidation]);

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
  const imagePreviewUrl =
    driveCheck.previewUrl || resolvedPreview?.thumbnailUrl || resolvedPreview?.displayUrl || value;

  return (
    <div className="space-y-2.5">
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
              : "/images/... atau URL gambar / Link Google Drive"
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
        {isDriveUrl && kindHint !== "pdf" && (
          <button
            type="button"
            disabled={driveCheck.state === "checking"}
            onClick={() => runDriveValidation(value)}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#1B4332] bg-white px-3.5 py-2.5 text-[12.5px] font-semibold text-[#1B4332] hover:bg-[#EEF6F0] disabled:opacity-60 cursor-pointer"
          >
            {driveCheck.state === "checking" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            <span>{driveCheck.state === "checking" ? "Validasi..." : "Ambil Foto"}</span>
          </button>
        )}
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

      {isDriveUrl && kindHint !== "pdf" && driveCheck.state === "checking" && (
        <div className="inline-flex items-center gap-2 rounded-lg border border-[#BBD4C1] bg-[#EEF6F0] px-3 py-1.5 text-[12px] font-medium text-[#1B4332]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>Memvalidasi & mengambil foto dari Google Drive...</span>
        </div>
      )}

      {isDriveUrl && kindHint !== "pdf" && driveCheck.state === "ok" && (
        <div className="flex items-start gap-2 rounded-lg border border-[#B7D1BE] bg-[#EEF6F0] px-3 py-2 text-[12px] font-medium text-[#1B4332]">
          <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{driveCheck.text}</span>
        </div>
      )}

      {isDriveUrl && kindHint !== "pdf" && driveCheck.state === "err" && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{driveCheck.text}</span>
        </div>
      )}

      {value && kindHint === "image" && (!isDriveUrl || driveCheck.state === "ok") && (
        <div className="relative h-28 w-44 overflow-hidden rounded-xl border border-[#D8DCD6] bg-[#F8F5EE]">
          <img src={imagePreviewUrl} alt="Pratinjau" className="h-full w-full object-cover" />
        </div>
      )}

      {value &&
        kindHint === "video" &&
        (driveCheck.embedUrl || resolvedPreview?.isIframe) &&
        (!isDriveUrl || driveCheck.state === "ok") && (
          <div className="aspect-video max-w-xs overflow-hidden rounded-xl border border-[#D8DCD6] bg-black">
            <iframe
              src={driveCheck.embedUrl || resolvedPreview?.embedUrl}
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
