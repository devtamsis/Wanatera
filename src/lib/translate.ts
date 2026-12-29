export type TranslationDirection = "id|en" | "en|id";

const PROTECTED_TERMS: [string, string][] = [
  ["Yayasan Wanatani Sejahtera Indonesia", "__WNT_ORG__"],
  ["Wanatani Sejahtera Indonesia", "__WNT_ORG2__"],
  ["WANATERA", "__WNT_BRAND_UP__"],
  ["Wanatera", "__WNT_BRAND__"],
  ["wanatera.org", "__WNT_MAIL__"],
  ["wanatera.id", "__WNT_DOM__"],
];

function protectTerms(text: string): string {
  let out = text;
  for (const [term, token] of PROTECTED_TERMS) {
    out = out.split(term).join(token);
  }
  return out;
}

function restoreTerms(text: string): string {
  let out = text;
  for (const [term, token] of PROTECTED_TERMS) {
    out = out.split(token).join(term);
  }
  return out;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'");
}

function splitIntoChunks(text: string, maxLen = 380): string[] {
  if (text.length <= maxLen) return [text];
  const chunks: string[] = [];
  let remaining = text;
  while (remaining.length > maxLen) {
    let sliceIdx = remaining.lastIndexOf(". ", maxLen);
    if (sliceIdx < maxLen * 0.4) sliceIdx = remaining.lastIndexOf(", ", maxLen);
    if (sliceIdx < maxLen * 0.4) sliceIdx = remaining.lastIndexOf(" ", maxLen);
    if (sliceIdx <= 0) sliceIdx = maxLen;
    else sliceIdx += 1;
    chunks.push(remaining.slice(0, sliceIdx));
    remaining = remaining.slice(sliceIdx);
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

async function translateSingleChunk(
  chunk: string,
  direction: TranslationDirection,
  timeoutMs = 4500
): Promise<{ text: string; ok: boolean }> {
  const trimmed = chunk.trim();
  if (!trimmed) return { text: chunk, ok: true };
  if (/^[\d\s+\-.,:%/()•]+$/.test(trimmed)) return { text: chunk, ok: true };

  const leading = chunk.match(/^\s*/)?.[0] || "";
  const trailing = chunk.match(/\s*$/)?.[0] || "";
  const protectedText = protectTerms(trimmed);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const contactEmail = process.env.ADMIN_EMAIL || "team@wanatera.org";
    const url =
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(protectedText)}` +
      `&langpair=${encodeURIComponent(direction)}` +
      `&de=${encodeURIComponent(contactEmail)}`;
    const res = await fetch(url, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) return { text: chunk, ok: false };
    const json = (await res.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    const raw = json?.responseData?.translatedText;
    if (!raw || json?.responseStatus === 429 || raw.toUpperCase().includes("MYMEMORY WARNING")) {
      return { text: chunk, ok: false };
    }
    return {
      text: `${leading}${restoreTerms(decodeHtmlEntities(raw))}${trailing}`,
      ok: true,
    };
  } catch {
    return { text: chunk, ok: false };
  } finally {
    clearTimeout(timer);
  }
}

export async function translateText(
  input: string,
  direction: TranslationDirection
): Promise<{ text: string; ok: boolean }> {
  if (!input || !input.trim()) return { text: input, ok: true };

  // Preserve paragraph breaks cleanly
  const paragraphs = input.split(/(\n+)/);
  let allOk = true;
  const outParts: string[] = [];

  for (const part of paragraphs) {
    if (/^\n+$/.test(part) || !part.trim()) {
      outParts.push(part);
      continue;
    }
    const chunks = splitIntoChunks(part, 380);
    const translatedChunks: string[] = [];
    for (const c of chunks) {
      const r = await translateSingleChunk(c, direction);
      if (!r.ok) allOk = false;
      translatedChunks.push(r.text);
    }
    outParts.push(translatedChunks.join(""));
  }

  return { text: outParts.join(""), ok: allOk };
}

export async function translateBatch(
  texts: string[],
  direction: TranslationDirection
): Promise<{ texts: string[]; allOk: boolean }> {
  const results = new Array<string>(texts.length);
  let allOk = true;
  const concurrency = 3;

  for (let i = 0; i < texts.length; i += concurrency) {
    const slice = texts.slice(i, i + concurrency);
    const chunkRes = await Promise.all(slice.map((t) => translateText(t, direction)));
    chunkRes.forEach((r, idx) => {
      results[i + idx] = r.text;
      if (!r.ok) allOk = false;
    });
  }

  return { texts: results, allOk };
}

/**
 * Resolves a single bilingual text field pair when saving from the Admin Dashboard.
 * - If BOTH changed (or user provided explicit opposite value different from old): keep BOTH verbatim.
 * - If ONLY base (ID) changed: auto-translate ID -> EN.
 * - If ONLY EN changed: auto-translate EN -> ID.
 * - On create (no old values): if one side is empty, auto-translate from the filled side.
 */
export async function syncBilingualPair(args: {
  idValue: string;
  enValue: string;
  oldIdValue?: string;
  oldEnValue?: string;
}): Promise<{ id: string; en: string; translated: boolean; ok: boolean }> {
  const idVal = (args.idValue ?? "").trim();
  const enVal = (args.enValue ?? "").trim();
  const isCreate = args.oldIdValue === undefined && args.oldEnValue === undefined;

  if (isCreate) {
    if (idVal && !enVal) {
      const r = await translateText(idVal, "id|en");
      return { id: idVal, en: r.text || idVal, translated: true, ok: r.ok };
    }
    if (enVal && !idVal) {
      const r = await translateText(enVal, "en|id");
      return { id: r.text || enVal, en: enVal, translated: true, ok: r.ok };
    }
    return { id: idVal, en: enVal, translated: false, ok: true };
  }

  const oldId = (args.oldIdValue ?? "").trim();
  const oldEn = (args.oldEnValue ?? "").trim();
  const idChanged = idVal !== oldId;
  const enChanged = enVal !== oldEn;

  if (idChanged && !enChanged) {
    if (!idVal) return { id: "", en: "", translated: false, ok: true };
    const r = await translateText(idVal, "id|en");
    return { id: idVal, en: r.ok ? r.text : oldEn || idVal, translated: true, ok: r.ok };
  }

  if (enChanged && !idChanged) {
    if (!enVal) return { id: "", en: "", translated: false, ok: true };
    const r = await translateText(enVal, "en|id");
    return { id: r.ok ? r.text : oldId || enVal, en: enVal, translated: true, ok: r.ok };
  }

  // Fill empty counterpart gracefully even if neither explicitly differed
  if (idVal && !enVal) {
    const r = await translateText(idVal, "id|en");
    return { id: idVal, en: r.text || idVal, translated: true, ok: r.ok };
  }
  if (enVal && !idVal) {
    const r = await translateText(enVal, "en|id");
    return { id: r.text || enVal, en: enVal, translated: true, ok: r.ok };
  }

  return { id: idVal, en: enVal, translated: false, ok: true };
}

/**
 * Syncs an array of strings (e.g., paragraphs, missions, objectives, impact_points)
 * between ID and EN using the exact same edit-detection rule.
 */
export async function syncBilingualArray(args: {
  idArr: string[];
  enArr: string[];
  oldIdArr?: string[];
  oldEnArr?: string[];
}): Promise<{ id: string[]; en: string[]; ok: boolean }> {
  const idClean = args.idArr.map((s) => s.trim());
  const enClean = args.enArr.map((s) => s.trim());
  const idChanged = JSON.stringify(idClean) !== JSON.stringify((args.oldIdArr || []).map((s) => s.trim()));
  const enChanged = JSON.stringify(enClean) !== JSON.stringify((args.oldEnArr || []).map((s) => s.trim()));

  if (idChanged && !enChanged) {
    const r = await translateBatch(idClean, "id|en");
    return { id: idClean, en: r.allOk ? r.texts : enClean.length ? enClean : idClean, ok: r.allOk };
  }
  if (enChanged && !idChanged) {
    const r = await translateBatch(enClean, "en|id");
    return { id: r.allOk ? r.texts : idClean.length ? idClean : enClean, en: enClean, ok: r.allOk };
  }
  if (idClean.length && !enClean.length) {
    const r = await translateBatch(idClean, "id|en");
    return { id: idClean, en: r.texts, ok: r.allOk };
  }
  if (enClean.length && !idClean.length) {
    const r = await translateBatch(enClean, "en|id");
    return { id: r.texts, en: enClean, ok: r.allOk };
  }
  return { id: idClean, en: enClean, ok: true };
}

/**
 * Syncs structured JSON objects (site, home, about, contact) for specified text keys
 * and string-array keys. Non-text fields (URLs, booleans, colors, phone, email) stay shared!
 */
export async function syncSettingsObjects<T extends Record<string, unknown>>(args: {
  idData: T;
  enData: T;
  oldIdData: T;
  oldEnData: T;
  stringKeys: (keyof T)[];
  arrayKeys?: (keyof T)[];
  sharedKeys?: (keyof T)[];
}): Promise<{ id: T; en: T; ok: boolean }> {
  const nextId: Record<string, unknown> = { ...args.idData };
  const nextEn: Record<string, unknown> = { ...args.enData };
  let allOk = true;

  // Keep non-translatable shared keys identical on both sides
  for (const k of args.sharedKeys || []) {
    const key = k as string;
    const oldVal = args.oldIdData[k];
    const fromId = args.idData[k];
    const fromEn = args.enData[k];
    const val = fromEn !== undefined && JSON.stringify(fromEn) !== JSON.stringify(oldVal)
      ? fromEn
      : fromId !== undefined
      ? fromId
      : oldVal;
    nextId[key] = val;
    nextEn[key] = val;
  }

  for (const k of args.stringKeys) {
    const key = k as string;
    const r = await syncBilingualPair({
      idValue: String(args.idData[k] ?? ""),
      enValue: String(args.enData[k] ?? ""),
      oldIdValue: String(args.oldIdData[k] ?? ""),
      oldEnValue: String(args.oldEnData[k] ?? ""),
    });
    nextId[key] = r.id;
    nextEn[key] = r.en;
    if (!r.ok) allOk = false;
  }

  for (const k of args.arrayKeys || []) {
    const key = k as string;
    const toArr = (v: unknown): string[] =>
      Array.isArray(v) ? v.map((item) => String(item ?? "")) : [];
    const r = await syncBilingualArray({
      idArr: toArr(args.idData[k]),
      enArr: toArr(args.enData[k]),
      oldIdArr: toArr(args.oldIdData[k]),
      oldEnArr: toArr(args.oldEnData[k]),
    });
    nextId[key] = r.id;
    nextEn[key] = r.en;
    if (!r.ok) allOk = false;
  }

  return { id: nextId as T, en: nextEn as T, ok: allOk };
}
