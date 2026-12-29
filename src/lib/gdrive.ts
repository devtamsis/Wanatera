import { extractGoogleDriveId } from "./media";

export const GDRIVE_ID_RE = /^[a-zA-Z0-9_-]{10,80}$/;

export interface GDriveValidationResult {
  ok: boolean;
  fileId?: string;
  detectedType?: "image" | "video";
  contentType?: string;
  sizeBytes?: number;
  previewUrl?: string;
  embedUrl?: string;
  error?: string;
}

export function isValidGDriveId(id: string): boolean {
  return GDRIVE_ID_RE.test(id);
}

export async function fetchGDriveImageBytes(
  fileId: string,
  timeoutMs = 7000
): Promise<{
  ok: boolean;
  bytes?: ArrayBuffer;
  contentType?: string;
  status?: number;
  reason?: "private" | "not_found" | "not_image" | "network";
}> {
  if (!isValidGDriveId(fileId)) {
    return { ok: false, reason: "not_found" };
  }

  const candidates = [
    `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1600`,
    `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=view`,
  ];

  let lastReason: "private" | "not_found" | "not_image" | "network" = "network";
  let lastStatus = 0;

  for (const url of candidates) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: "GET",
        redirect: "follow",
        cache: "no-store",
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; WanateraBot/1.0)",
        },
      });
      lastStatus = res.status;

      if (res.url && res.url.includes("accounts.google.com")) {
        lastReason = "private";
        continue;
      }
      if (res.status === 404) {
        lastReason = "not_found";
        continue;
      }
      if (res.status === 401 || res.status === 403) {
        lastReason = "private";
        continue;
      }
      if (!res.ok) {
        lastReason = "network";
        continue;
      }

      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (ct.startsWith("image/")) {
        const bytes = await res.arrayBuffer();
        if (bytes.byteLength >= 100) {
          return { ok: true, bytes, contentType: ct.split(";")[0], status: res.status };
        }
        lastReason = "not_image";
        continue;
      }

      // Google Drive returns text/html login or virus-scan warning page for private/non-image files
      if (ct.includes("text/html")) {
        const html = (await res.text()).slice(0, 2000).toLowerCase();
        if (html.includes("sign in") || html.includes("request access") || html.includes("accounts.google")) {
          lastReason = "private";
        } else {
          lastReason = "not_image";
        }
        continue;
      }

      lastReason = "not_image";
    } catch {
      lastReason = "network";
    } finally {
      clearTimeout(timer);
    }
  }

  return { ok: false, status: lastStatus, reason: lastReason };
}

async function checkGDriveVideoAccessible(fileId: string, timeoutMs = 6000): Promise<"ok" | "private" | "not_found" | "network"> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal,
    });
    if (res.url && res.url.includes("accounts.google.com")) return "private";
    if (res.status === 404) return "not_found";
    if (res.status === 401 || res.status === 403) return "private";
    if (!res.ok) return "network";
    const text = (await res.text()).slice(0, 3000).toLowerCase();
    if (text.includes("you need access") || text.includes("request access")) return "private";
    return "ok";
  } catch {
    return "network";
  } finally {
    clearTimeout(timer);
  }
}

export async function validateGoogleDriveUrl(
  rawUrl: string,
  expectedType: "image" | "video" = "image"
): Promise<GDriveValidationResult> {
  const url = (rawUrl || "").trim();
  if (!url) {
    return { ok: false, error: "Link Google Drive wajib diisi." };
  }

  if (url.includes("drive.google.com/drive/folders/")) {
    return {
      ok: false,
      error:
        "Ini adalah link folder Google Drive, bukan link file. Buka salah satu foto/video di dalam folder lalu salin link file individualnya (/file/d/.../view).",
    };
  }

  const fileId = extractGoogleDriveId(url);
  if (!fileId || !isValidGDriveId(fileId)) {
    return {
      ok: false,
      error:
        "Format link Google Drive tidak dikenali. Gunakan link file seperti: https://drive.google.com/file/d/ID_FILE/view",
    };
  }

  // Always try fetching image/thumbnail first — Google Drive generates thumbnails for both photos AND videos!
  const imgResult = await fetchGDriveImageBytes(fileId);
  if (imgResult.ok && imgResult.bytes) {
    if (expectedType === "video") {
      const vidStatus = await checkGDriveVideoAccessible(fileId);
      if (vidStatus === "private") {
        return {
          ok: false,
          fileId,
          error:
            "Video Google Drive masih terkunci (Privat). Ubah akses berbagi menjadi 'Siapa saja yang memiliki link' (Viewer).",
        };
      }
      return {
        ok: true,
        fileId,
        detectedType: "video",
        contentType: imgResult.contentType,
        sizeBytes: imgResult.bytes.byteLength,
        previewUrl: `/api/gdrive?id=${encodeURIComponent(fileId)}`,
        embedUrl: `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`,
      };
    }

    return {
      ok: true,
      fileId,
      detectedType: "image",
      contentType: imgResult.contentType,
      sizeBytes: imgResult.bytes.byteLength,
      previewUrl: `/api/gdrive?id=${encodeURIComponent(fileId)}`,
      embedUrl: `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`,
    };
  }

  if (expectedType === "video") {
    const vidStatus = await checkGDriveVideoAccessible(fileId);
    if (vidStatus === "ok") {
      return {
        ok: true,
        fileId,
        detectedType: "video",
        embedUrl: `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`,
      };
    }
    if (vidStatus === "private") {
      return {
        ok: false,
        fileId,
        error:
          "File Google Drive masih terkunci (Privat). Ubah akses berbagi menjadi 'Siapa saja yang memiliki link' (Viewer) lalu coba lagi.",
      };
    }
    if (vidStatus === "not_found") {
      return {
        ok: false,
        fileId,
        error: "File tidak ditemukan atau sudah dihapus di Google Drive.",
      };
    }
  }

  if (imgResult.reason === "private") {
    return {
      ok: false,
      fileId,
      error:
        "Foto Google Drive masih terkunci (Privat). Klik kanan file → Bagikan → ubah ke 'Siapa saja yang memiliki link' (Viewer), lalu coba lagi.",
    };
  }
  if (imgResult.reason === "not_found") {
    return {
      ok: false,
      fileId,
      error: "File tidak ditemukan atau sudah dihapus di Google Drive.",
    };
  }
  if (imgResult.reason === "not_image") {
    return {
      ok: false,
      fileId,
      error:
        "File Google Drive ini bukan gambar yang dapat ditampilkan langsung. Pastikan file berformat JPG/PNG/WebP dan dapat diakses publik.",
    };
  }
  return {
    ok: false,
    fileId,
    error:
      "Gagal terhubung ke Google Drive untuk memvalidasi file. Pastikan akses publik aktif dan coba beberapa saat lagi.",
  };
}
