import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import {
  getAboutContent,
  getContactSettings,
  getHomeContent,
  getSiteSettings,
} from "@/lib/content";
import { logActivity, setSettingJson } from "@/lib/db";
import { siteSettingsSchema } from "@/lib/validators";
import { isSafeUrl } from "@/lib/media";
import { syncBilingualPair, syncSettingsObjects } from "@/lib/translate";
import type { FaqItem, HistoryMilestone, OrgStructureNode } from "@/lib/types";

function sanitizeUrlsDeep<T>(obj: T): T {
  if (typeof obj === "string") return obj;
  if (Array.isArray(obj)) return obj.map((item) => sanitizeUrlsDeep(item)) as unknown as T;
  if (obj && typeof obj === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (
        typeof v === "string" &&
        (k.includes("url") || k.includes("image") || k.includes("href") || k.includes("diagram"))
      ) {
        out[k] = v === "" || v === "#" || isSafeUrl(v) ? v.trim() : "";
      } else {
        out[k] = sanitizeUrlsDeep(v);
      }
    }
    return out as T;
  }
  return obj;
}

async function syncObjectArrays<T extends Record<string, unknown>>(
  idArr: T[],
  enArr: T[],
  oldIdArr: T[],
  oldEnArr: T[],
  fields: (keyof T)[]
): Promise<{ id: T[]; en: T[]; ok: boolean }> {
  const maxLen = Math.max(idArr.length, enArr.length);
  const nextId: T[] = [];
  const nextEn: T[] = [];
  let allOk = true;

  for (let i = 0; i < maxLen; i++) {
    const curId = idArr[i] || enArr[i] || ({} as T);
    const curEn = enArr[i] || idArr[i] || ({} as T);
    const oldId = oldIdArr[i];
    const oldEn = oldEnArr[i];
    const outId: Record<string, unknown> = { ...curId };
    const outEn: Record<string, unknown> = { ...curEn };
    for (const f of fields) {
      const k = f as string;
      const r = await syncBilingualPair({
        idValue: String(curId[f] ?? ""),
        enValue: String(curEn[f] ?? ""),
        oldIdValue: oldId ? String(oldId[f] ?? "") : undefined,
        oldEnValue: oldEn ? String(oldEn[f] ?? "") : undefined,
      });
      outId[k] = r.id;
      outEn[k] = r.en;
      if (!r.ok) allOk = false;
    }
    nextId.push(outId as T);
    nextEn.push(outEn as T);
  }
  return { id: nextId, en: nextEn, ok: allOk };
}

export async function GET(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;

  const url = new URL(req.url);
  const section = url.searchParams.get("section");
  const bilingual = url.searchParams.get("bilingual") === "1";

  if (section === "site") {
    if (bilingual) {
      const [id, en] = await Promise.all([getSiteSettings("id"), getSiteSettings("en")]);
      return NextResponse.json({ id, en });
    }
    return NextResponse.json(await getSiteSettings("id"));
  }
  if (section === "home") {
    if (bilingual) {
      const [id, en] = await Promise.all([getHomeContent("id"), getHomeContent("en")]);
      return NextResponse.json({ id, en });
    }
    return NextResponse.json(await getHomeContent("id"));
  }
  if (section === "about") {
    if (bilingual) {
      const [id, en] = await Promise.all([getAboutContent("id"), getAboutContent("en")]);
      return NextResponse.json({ id, en });
    }
    return NextResponse.json(await getAboutContent("id"));
  }
  if (section === "contact") {
    if (bilingual) {
      const [id, en] = await Promise.all([getContactSettings("id"), getContactSettings("en")]);
      return NextResponse.json({ id, en });
    }
    return NextResponse.json(await getContactSettings("id"));
  }

  const [site, home, about, contact] = await Promise.all([
    getSiteSettings("id"),
    getHomeContent("id"),
    getAboutContent("id"),
    getContactSettings("id"),
  ]);
  return NextResponse.json({ site, home, about, contact });
}

export async function PUT(req: Request) {
  try {
    const body = (await req.json()) as {
      section?: string;
      data?: Record<string, unknown>;
      dataEn?: Record<string, unknown>;
    };
    const section = body.section;
    if (!section || !["site", "home", "about", "contact"].includes(section)) {
      return NextResponse.json({ error: "Bagian pengaturan tidak valid." }, { status: 400 });
    }

    const allowedRoles =
      section === "site" ? (["super_admin"] as const) : (["super_admin", "editor"] as const);
    const auth = await requireAdminApi([...allowedRoles]);
    if ("error" in auth) return auth.error;

    let translationOk = true;

    if (section === "site") {
      const parsed = siteSettingsSchema.safeParse(body.data);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Data pengaturan website tidak valid." },
          { status: 400 }
        );
      }
      const [oldId, oldEn] = await Promise.all([getSiteSettings("id"), getSiteSettings("en")]);
      const enInput = body.dataEn
        ? { ...oldEn, ...sanitizeUrlsDeep(body.dataEn) }
        : { ...oldEn };
      const synced = await syncSettingsObjects({
        idData: parsed.data as unknown as Record<string, unknown>,
        enData: enInput as unknown as Record<string, unknown>,
        oldIdData: oldId as unknown as Record<string, unknown>,
        oldEnData: oldEn as unknown as Record<string, unknown>,
        stringKeys: ["meta_title", "meta_description", "footer_description"],
        sharedKeys: [
          "site_name",
          "site_short_name",
          "tagline_en",
          "tagline_id",
          "og_image",
          "logo_url",
          "favicon_url",
          "copyright_text",
          "color_forest",
          "color_dark",
          "color_sage",
          "color_cream",
          "color_earth",
        ],
      });
      translationOk = synced.ok;
      await Promise.all([
        setSettingJson("site", synced.id),
        setSettingJson("site_en", synced.en),
      ]);
      await logActivity(
        { id: auth.admin.id, name: auth.admin.name },
        "UPDATE",
        `Settings:${section}`,
        `Memperbarui konten ${section} (ID & EN)`
      );
      revalidatePath("/", "layout");
      return NextResponse.json({ ok: true, id: synced.id, en: synced.en, translationOk });
    } else if (section === "home") {
      const [oldId, oldEn] = await Promise.all([getHomeContent("id"), getHomeContent("en")]);
      const idInput = { ...oldId, ...sanitizeUrlsDeep(body.data || {}) };
      const enInput = body.dataEn
        ? { ...oldEn, ...sanitizeUrlsDeep(body.dataEn) }
        : { ...oldEn };
      const synced = await syncSettingsObjects({
        idData: idInput as unknown as Record<string, unknown>,
        enData: enInput as unknown as Record<string, unknown>,
        oldIdData: oldId as unknown as Record<string, unknown>,
        oldEnData: oldEn as unknown as Record<string, unknown>,
        stringKeys: [
          "hero_eyebrow",
          "hero_title",
          "hero_description",
          "hero_cta_primary_text",
          "hero_cta_secondary_text",
          "stats_note",
          "about_eyebrow",
          "about_title",
          "programs_eyebrow",
          "programs_title",
          "programs_description",
          "wanatani_eyebrow",
          "wanatani_title",
          "farmer_eyebrow",
          "farmer_title",
          "gallery_eyebrow",
          "gallery_title",
          "gallery_description",
          "articles_eyebrow",
          "articles_title",
          "articles_description",
          "cta_eyebrow",
          "cta_title",
          "cta_description",
          "cta_primary_text",
          "cta_secondary_text",
        ],
        arrayKeys: ["about_paragraphs", "wanatani_paragraphs", "farmer_paragraphs"],
        sharedKeys: [
          "hero_image",
          "hero_cta_primary_href",
          "hero_cta_secondary_href",
          "show_stats_note",
          "about_image_main",
          "about_image_secondary",
          "about_image_tertiary",
          "show_about",
          "show_programs",
          "wanatani_image",
          "wanatani_diagram",
          "show_wanatani",
          "farmer_images",
          "show_farmer",
          "show_gallery",
          "show_articles",
          "cta_image",
          "cta_primary_href",
          "cta_secondary_href",
          "show_cta",
        ],
      });
      translationOk = synced.ok;
      await Promise.all([
        setSettingJson("home", synced.id),
        setSettingJson("home_en", synced.en),
      ]);
      await logActivity(
        { id: auth.admin.id, name: auth.admin.name },
        "UPDATE",
        `Settings:${section}`,
        `Memperbarui konten ${section} (ID & EN)`
      );
      revalidatePath("/", "layout");
      return NextResponse.json({ ok: true, id: synced.id, en: synced.en, translationOk });
    } else if (section === "about") {
      const [oldId, oldEn] = await Promise.all([getAboutContent("id"), getAboutContent("en")]);
      const idInput = { ...oldId, ...sanitizeUrlsDeep(body.data || {}) };
      const enInput = body.dataEn
        ? { ...oldEn, ...sanitizeUrlsDeep(body.dataEn) }
        : { ...oldEn };
      const synced = await syncSettingsObjects({
        idData: idInput as unknown as Record<string, unknown>,
        enData: enInput as unknown as Record<string, unknown>,
        oldIdData: oldId as unknown as Record<string, unknown>,
        oldEnData: oldEn as unknown as Record<string, unknown>,
        stringKeys: [
          "profile_title",
          "profile_intro",
          "history_title",
          "history_intro",
          "vision",
          "structure_title",
          "structure_intro",
        ],
        arrayKeys: ["profile_body", "missions", "objectives"],
        sharedKeys: ["profile_image"],
      });
      const milestones = await syncObjectArrays<HistoryMilestone & Record<string, unknown>>(
        (idInput.history_milestones || []) as (HistoryMilestone & Record<string, unknown>)[],
        (enInput.history_milestones || []) as (HistoryMilestone & Record<string, unknown>)[],
        (oldId.history_milestones || []) as (HistoryMilestone & Record<string, unknown>)[],
        (oldEn.history_milestones || []) as (HistoryMilestone & Record<string, unknown>)[],
        ["title", "description"]
      );
      const nodes = await syncObjectArrays<OrgStructureNode & Record<string, unknown>>(
        (idInput.structure_nodes || []) as (OrgStructureNode & Record<string, unknown>)[],
        (enInput.structure_nodes || []) as (OrgStructureNode & Record<string, unknown>)[],
        (oldId.structure_nodes || []) as (OrgStructureNode & Record<string, unknown>)[],
        (oldEn.structure_nodes || []) as (OrgStructureNode & Record<string, unknown>)[],
        ["title", "names", "description"]
      );
      const finalId = {
        ...synced.id,
        history_milestones: milestones.id,
        structure_nodes: nodes.id,
      };
      const finalEn = {
        ...synced.en,
        history_milestones: milestones.en,
        structure_nodes: nodes.en,
      };
      translationOk = synced.ok && milestones.ok && nodes.ok;
      await Promise.all([
        setSettingJson("about", finalId),
        setSettingJson("about_en", finalEn),
      ]);
      await logActivity(
        { id: auth.admin.id, name: auth.admin.name },
        "UPDATE",
        `Settings:${section}`,
        `Memperbarui konten ${section} (ID & EN)`
      );
      revalidatePath("/", "layout");
      return NextResponse.json({ ok: true, id: finalId, en: finalEn, translationOk });
    } else if (section === "contact") {
      const [oldId, oldEn] = await Promise.all([
        getContactSettings("id"),
        getContactSettings("en"),
      ]);
      const idInput = { ...oldId, ...sanitizeUrlsDeep(body.data || {}) };
      const enInput = body.dataEn
        ? { ...oldEn, ...sanitizeUrlsDeep(body.dataEn) }
        : { ...oldEn };
      const synced = await syncSettingsObjects({
        idData: idInput as unknown as Record<string, unknown>,
        enData: enInput as unknown as Record<string, unknown>,
        oldIdData: oldId as unknown as Record<string, unknown>,
        oldEnData: oldEn as unknown as Record<string, unknown>,
        stringKeys: ["office_hours", "cs_title", "cs_description", "cs_response_time"],
        sharedKeys: [
          "email",
          "whatsapp",
          "phone",
          "address",
          "city",
          "maps_embed_url",
          "maps_link_url",
          "cs_widget_enabled",
        ],
      });
      const faqs = await syncObjectArrays<FaqItem & Record<string, unknown>>(
        (idInput.faqs || []) as (FaqItem & Record<string, unknown>)[],
        (enInput.faqs || []) as (FaqItem & Record<string, unknown>)[],
        (oldId.faqs || []) as (FaqItem & Record<string, unknown>)[],
        (oldEn.faqs || []) as (FaqItem & Record<string, unknown>)[],
        ["question", "answer"]
      );
      const finalId = { ...synced.id, faqs: faqs.id };
      const finalEn = { ...synced.en, faqs: faqs.en };
      translationOk = synced.ok && faqs.ok;
      await Promise.all([
        setSettingJson("contact", finalId),
        setSettingJson("contact_en", finalEn),
      ]);
      await logActivity(
        { id: auth.admin.id, name: auth.admin.name },
        "UPDATE",
        `Settings:${section}`,
        `Memperbarui konten ${section} (ID & EN)`
      );
      revalidatePath("/", "layout");
      return NextResponse.json({ ok: true, id: finalId, en: finalEn, translationOk });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Settings update error:", err);
    return NextResponse.json({ error: "Gagal menyimpan pengaturan." }, { status: 500 });
  }
}
