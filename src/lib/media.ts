import type { MediaSourceType, MediaType } from "./types";

export function isSafeUrl(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function extractGoogleDriveId(url: string): string | null {
  const patterns = [
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i,
    /drive\.google\.com\/open\?[^#]*id=([a-zA-Z0-9_-]+)/i,
    /drive\.google\.com\/uc\?[^#]*id=([a-zA-Z0-9_-]+)/i,
    /drive\.google\.com\/thumbnail\?[^#]*id=([a-zA-Z0-9_-]+)/i,
    /lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/i,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function extractGoogleDriveFolderId(url: string): string | null {
  const patterns = [
    /drive\.google\.com\/drive(?:\/u\/\d+)?(?:\/mobile)?\/folders\/([a-zA-Z0-9_-]+)/i,
    /drive\.google\.com\/embeddedfolderview\?[^#]*id=([a-zA-Z0-9_-]+)/i,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function isGoogleDriveUrl(url: string): boolean {
  const trimmed = (url || "").trim();
  return Boolean(
    trimmed &&
      (trimmed.includes("drive.google.com") ||
        extractGoogleDriveFolderId(trimmed) ||
        extractGoogleDriveId(trimmed))
  );
}

export function extractYouTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?[^#]*v=([a-zA-Z0-9_-]{11})/i,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/i,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/i,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/i,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function resolveMediaUrls(
  rawUrl: string,
  mediaType: MediaType,
  sourceType: MediaSourceType
): { displayUrl: string; embedUrl: string; thumbnailUrl: string; isIframe: boolean } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { displayUrl: "", embedUrl: "", thumbnailUrl: "", isIframe: false };
  }

  const ytId = extractYouTubeId(trimmed);
  if (ytId && (mediaType === "video" || sourceType === "youtube")) {
    return {
      displayUrl: trimmed,
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}`,
      thumbnailUrl: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
      isIframe: true,
    };
  }

  const driveId = extractGoogleDriveId(trimmed);
  if (driveId || sourceType === "gdrive") {
    if (driveId) {
      const proxyThumb = `/api/gdrive?id=${encodeURIComponent(driveId)}`;
      if (mediaType === "video") {
        return {
          displayUrl: `https://drive.google.com/file/d/${driveId}/view`,
          embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
          thumbnailUrl: proxyThumb,
          isIframe: true,
        };
      }
      return {
        displayUrl: proxyThumb,
        embedUrl: proxyThumb,
        thumbnailUrl: proxyThumb,
        isIframe: false,
      };
    }
  }

  if (mediaType === "video") {
    return {
      displayUrl: trimmed,
      embedUrl: trimmed,
      thumbnailUrl: "",
      isIframe: false,
    };
  }

  return {
    displayUrl: trimmed,
    embedUrl: trimmed,
    thumbnailUrl: trimmed,
    isIframe: false,
  };
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 90);
}

export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatNumberID(num: number): string {
  return new Intl.NumberFormat("id-ID").format(num);
}

export function parseJsonArray<T = string>(raw: string, fallback: T[] = []): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function safeExternalHref(url: string): string {
  return isSafeUrl(url) ? url.trim() : "#";
}

export function buildWhatsAppUrl(rawPhone: string, text?: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${normalized}${query}`;
}
