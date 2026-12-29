import { extractGoogleDriveFolderId, extractGoogleDriveId } from "./media";

export const GDRIVE_ID_RE = /^[a-zA-Z0-9_-]{10,80}$/;

const IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif|tiff?)$/i;
const VIDEO_EXT_RE = /\.(mp4|mov|webm|mkv|avi|m4v|3gp|ogv)$/i;

export interface GDriveFolderItem {
  fileId: string;
  name: string;
  mediaType: "image" | "video";
  fileUrl: string;
  previewUrl: string;
  embedUrl: string;
}

export interface GDriveValidationResult {
  ok: boolean;
  fileId?: string;
  isFolder?: boolean;
  folderId?: string;
  folderItems?: GDriveFolderItem[];
  skippedCount?: number;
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

export function formatDriveFilenameToTitle(name: string): string {
  const withoutExt = (name || "").replace(/\.[a-z0-9]{2,5}$/i, "");
  const cleaned = withoutExt.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return "Dokumentasi Google Drive";
  return cleaned.slice(0, 180);
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function classifyDriveEntry(name: string, hintHtml: string): "image" | "video" | "other" {
  const lowerHint = (hintHtml || "").toLowerCase();
  if (VIDEO_EXT_RE.test(name) || lowerHint.includes("icon_1_video") || lowerHint.includes("video/")) {
    return "video";
  }
  if (IMAGE_EXT_RE.test(name) || lowerHint.includes("icon_1_image") || lowerHint.includes("image/")) {
    return "image";
  }
  // If embeddedfolderview shows a photo thumbnail without filename extension
  if (lowerHint.includes("drive.google.com/thumbnail") || lowerHint.includes("googleusercontent.com")) {
    if (!/\.(pdf|docx?|xlsx?|pptx?|csv|txt|zip|rar|7z|mp3|wav)$/i.test(name)) {
      return "image";
    }
  }
  return "other";
}

function makeFolderItem(fileId: string, name: string, mediaType: "image" | "video"): GDriveFolderItem {
  const safeId = encodeURIComponent(fileId);
  return {
    fileId,
    name: name.trim() || fileId,
    mediaType,
    fileUrl: `https://drive.google.com/file/d/${safeId}/view`,
    previewUrl: `/api/gdrive?id=${safeId}`,
    embedUrl: `https://drive.google.com/file/d/${safeId}/preview`,
  };
}

function parseEmbeddedFolderHtml(
  html: string,
  currentFolderId: string
): { files: GDriveFolderItem[]; subfolders: string[]; skippedCount: number } {
  const files: GDriveFolderItem[] = [];
  const subfolders: string[] = [];
  const seenFiles = new Set<string>();
  const seenFolders = new Set<string>([currentFolderId]);
  let skippedCount = 0;

  const parts = html.split(/<div[^>]*class=["'][^"']*flip-entry[^"']*["']/i);
  for (let i = 1; i < parts.length; i++) {
    const chunk = parts[i].slice(0, 4000);
    const titleMatch = chunk.match(/class=["'][^"']*flip-entry-title[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
    const rawName = titleMatch ? decodeHtmlEntities(titleMatch[1].replace(/<[^>]+>/g, "").trim()) : "";

    const folderHrefMatch = chunk.match(
      /href=["']https?:\/\/drive\.google\.com\/drive(?:\/u\/\d+)?\/folders\/([a-zA-Z0-9_-]+)/i
    );
    if (folderHrefMatch?.[1]) {
      const subId = folderHrefMatch[1];
      if (isValidGDriveId(subId) && !seenFolders.has(subId)) {
        seenFolders.add(subId);
        subfolders.push(subId);
      }
      continue;
    }

    const fileHrefMatch = chunk.match(
      /href=["']https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i
    );
    const idAttrMatch = chunk.match(/^\s+id=["']entry-([a-zA-Z0-9_-]+)["']/i);
    const fileId = fileHrefMatch?.[1] || idAttrMatch?.[1] || "";
    if (!fileId || !isValidGDriveId(fileId) || seenFiles.has(fileId)) continue;

    const kind = classifyDriveEntry(rawName, chunk);
    if (kind === "other") {
      skippedCount += 1;
      continue;
    }
    seenFiles.add(fileId);
    files.push(makeFolderItem(fileId, rawName || `Media ${files.length + 1}`, kind));
  }

  // Fallback regex in case Google changes flip-entry wrapper classes
  if (files.length === 0 && subfolders.length === 0) {
    const linkRe =
      /<a[^>]+href=["']https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
    let m: RegExpExecArray | null;
    while ((m = linkRe.exec(html)) !== null) {
      const fileId = m[1];
      const inner = m[2] || "";
      if (!isValidGDriveId(fileId) || seenFiles.has(fileId)) continue;
      const name = decodeHtmlEntities(inner.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
      const kind = classifyDriveEntry(name, inner);
      if (kind === "other") {
        skippedCount += 1;
        continue;
      }
      seenFiles.add(fileId);
      files.push(makeFolderItem(fileId, name || `Media ${files.length + 1}`, kind));
    }
  }

  return { files, subfolders, skippedCount };
}

function parseFolderPageFallback(
  html: string,
  folderId: string
): { files: GDriveFolderItem[]; skippedCount: number } {
  const unescaped = html
    .replace(/\\x22/g, '"')
    .replace(/\\x27/g, "'")
    .replace(/\\x2f/gi, "/")
    .replace(/\\"/g, '"');

  const files: GDriveFolderItem[] = [];
  const seen = new Set<string>();
  let skippedCount = 0;

  // Match Drive ivd tuples: ["<fileId>",["<folderId>"],"<name>","<mime>"]
  const safeFolder = folderId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const tupleRe = new RegExp(
    `\\["([a-zA-Z0-9_-]{15,80})",\\["${safeFolder}"\\],"([^"]{1,240})","([^"]{3,120})"`,
    "g"
  );
  let m: RegExpExecArray | null;
  while ((m = tupleRe.exec(unescaped)) !== null) {
    const [, fileId, rawName, mime] = m;
    if (!isValidGDriveId(fileId) || seen.has(fileId)) continue;
    const lowerMime = mime.toLowerCase();
    if (lowerMime.startsWith("image/")) {
      seen.add(fileId);
      files.push(makeFolderItem(fileId, decodeHtmlEntities(rawName), "image"));
    } else if (lowerMime.startsWith("video/")) {
      seen.add(fileId);
      files.push(makeFolderItem(fileId, decodeHtmlEntities(rawName), "video"));
    } else if (lowerMime !== "application/vnd.google-apps.folder") {
      skippedCount += 1;
    }
  }

  return { files, skippedCount };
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

async function fetchFolderHtml(
  url: string,
  timeoutMs = 7000
): Promise<{
  ok: boolean;
  html?: string;
  reason?: "private" | "not_found" | "network";
}> {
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
    if (res.url && res.url.includes("accounts.google.com")) {
      return { ok: false, reason: "private" };
    }
    if (res.status === 404) {
      return { ok: false, reason: "not_found" };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, reason: "private" };
    }
    if (!res.ok) {
      return { ok: false, reason: "network" };
    }
    const html = await res.text();
    const head = html.slice(0, 3500).toLowerCase();
    if (
      head.includes("accounts.google.com/servicelogin") ||
      head.includes("you need access") ||
      head.includes("request access") ||
      head.includes("minta akses")
    ) {
      return { ok: false, reason: "private" };
    }
    return { ok: true, html };
  } catch {
    return { ok: false, reason: "network" };
  } finally {
    clearTimeout(timer);
  }
}

export async function listGDriveFolderMedia(
  folderId: string,
  preferredType: "image" | "video" = "image",
  maxItems = 50,
  maxSubfolders = 4
): Promise<{
  ok: boolean;
  items: GDriveFolderItem[];
  skippedCount: number;
  error?: string;
}> {
  if (!isValidGDriveId(folderId)) {
    return {
      ok: false,
      items: [],
      skippedCount: 0,
      error: "ID folder Google Drive tidak valid.",
    };
  }

  const embedded = await fetchFolderHtml(
    `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`
  );
  if (!embedded.ok || !embedded.html) {
    if (embedded.reason === "private") {
      return {
        ok: false,
        items: [],
        skippedCount: 0,
        error:
          "Folder Google Drive masih terkunci (Privat). Klik kanan folder → Bagikan → ubah ke 'Siapa saja yang memiliki link' (Viewer), lalu coba lagi.",
      };
    }
    if (embedded.reason === "not_found") {
      return {
        ok: false,
        items: [],
        skippedCount: 0,
        error: "Folder Google Drive tidak ditemukan atau sudah dihapus.",
      };
    }
    return {
      ok: false,
      items: [],
      skippedCount: 0,
      error: "Gagal membaca folder Google Drive. Pastikan folder publik dan coba beberapa saat lagi.",
    };
  }

  const rootParsed = parseEmbeddedFolderHtml(embedded.html, folderId);
  const collected: GDriveFolderItem[] = [...rootParsed.files];
  const seenIds = new Set<string>(collected.map((i) => i.fileId));
  let skippedCount = rootParsed.skippedCount;

  // Fallback to regular folder page metadata if embedded view returned no files or subfolders
  if (collected.length === 0 && rootParsed.subfolders.length === 0) {
    const page = await fetchFolderHtml(`https://drive.google.com/drive/folders/${encodeURIComponent(folderId)}`);
    if (!page.ok) {
      if (page.reason === "private") {
        return {
          ok: false,
          items: [],
          skippedCount: 0,
          error:
            "Folder Google Drive masih terkunci (Privat). Ubah akses folder menjadi 'Siapa saja yang memiliki link' (Viewer), lalu coba lagi.",
        };
      }
    } else if (page.html) {
      const fb = parseFolderPageFallback(page.html, folderId);
      for (const item of fb.files) {
        if (!seenIds.has(item.fileId)) {
          seenIds.add(item.fileId);
          collected.push(item);
        }
      }
      skippedCount += fb.skippedCount;
    }
  }

  // Scan up to maxSubfolders (1 level deep) if we still have room
  if (collected.length < maxItems && rootParsed.subfolders.length > 0) {
    const subQueue = rootParsed.subfolders.slice(0, maxSubfolders);
    for (const subId of subQueue) {
      if (collected.length >= maxItems) break;
      const subRes = await fetchFolderHtml(
        `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(subId)}#list`
      );
      if (!subRes.ok || !subRes.html) continue;
      const subParsed = parseEmbeddedFolderHtml(subRes.html, subId);
      skippedCount += subParsed.skippedCount;
      for (const item of subParsed.files) {
        if (collected.length >= maxItems) break;
        if (!seenIds.has(item.fileId)) {
          seenIds.add(item.fileId);
          collected.push(item);
        }
      }
    }
  }

  // Put preferred media type first while keeping all media items available
  const sorted = [
    ...collected.filter((i) => i.mediaType === preferredType),
    ...collected.filter((i) => i.mediaType !== preferredType),
  ].slice(0, maxItems);

  return { ok: true, items: sorted, skippedCount };
}

async function checkGDriveVideoAccessible(
  fileId: string,
  timeoutMs = 6000
): Promise<"ok" | "private" | "not_found" | "network"> {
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

  const folderId = extractGoogleDriveFolderId(url);
  if (folderId) {
    const folderRes = await listGDriveFolderMedia(folderId, expectedType);
    if (!folderRes.ok) {
      return {
        ok: false,
        isFolder: true,
        folderId,
        error: folderRes.error,
      };
    }
    if (folderRes.items.length === 0) {
      return {
        ok: false,
        isFolder: true,
        folderId,
        skippedCount: folderRes.skippedCount,
        error:
          "Folder Google Drive dapat diakses, tetapi belum berisi file foto/video yang didukung (JPG, PNG, WebP, MP4, WebM).",
      };
    }

    // Verify the first matching item actually loads bytes (try up to 3 candidates)
    const candidates = folderRes.items.slice(0, 3);
    let lastReason: "private" | "not_found" | "not_image" | "network" | undefined;
    for (const candidate of candidates) {
      if (candidate.mediaType === "image") {
        const imgResult = await fetchGDriveImageBytes(candidate.fileId);
        if (imgResult.ok && imgResult.bytes) {
          return {
            ok: true,
            isFolder: true,
            folderId,
            fileId: candidate.fileId,
            detectedType: "image",
            contentType: imgResult.contentType,
            sizeBytes: imgResult.bytes.byteLength,
            previewUrl: candidate.previewUrl,
            embedUrl: candidate.embedUrl,
            folderItems: folderRes.items,
            skippedCount: folderRes.skippedCount,
          };
        }
        lastReason = imgResult.reason;
      } else {
        const vidStatus = await checkGDriveVideoAccessible(candidate.fileId);
        if (vidStatus === "ok") {
          return {
            ok: true,
            isFolder: true,
            folderId,
            fileId: candidate.fileId,
            detectedType: "video",
            previewUrl: candidate.previewUrl,
            embedUrl: candidate.embedUrl,
            folderItems: folderRes.items,
            skippedCount: folderRes.skippedCount,
          };
        }
        lastReason = vidStatus;
      }
    }

    if (lastReason === "private") {
      return {
        ok: false,
        isFolder: true,
        folderId,
        error:
          "File di dalam folder Google Drive masih terkunci (Privat). Ubah akses folder dan isinya ke 'Siapa saja yang memiliki link' (Viewer).",
      };
    }

    // Still return the list if thumbnails were temporarily slow
    const first = folderRes.items[0];
    return {
      ok: true,
      isFolder: true,
      folderId,
      fileId: first.fileId,
      detectedType: first.mediaType,
      previewUrl: first.previewUrl,
      embedUrl: first.embedUrl,
      folderItems: folderRes.items,
      skippedCount: folderRes.skippedCount,
    };
  }

  const fileId = extractGoogleDriveId(url);
  if (!fileId || !isValidGDriveId(fileId)) {
    return {
      ok: false,
      error:
        "Format link Google Drive tidak dikenali. Gunakan link file (/file/d/ID/view) atau link folder publik (/drive/folders/ID).",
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
