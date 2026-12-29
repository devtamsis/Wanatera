import { dbAll, dbGet, getSettingJson, toPlain } from "./db";
import {
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_CONTACT_SETTINGS,
  DEFAULT_HOME_CONTENT,
  DEFAULT_SITE_SETTINGS,
} from "./seed";
import {
  DEFAULT_ABOUT_CONTENT_EN_OVERRIDE,
  DEFAULT_CONTACT_SETTINGS_EN_OVERRIDE,
  DEFAULT_HOME_CONTENT_EN_OVERRIDE,
  DEFAULT_SITE_SETTINGS_EN_OVERRIDE,
} from "./bilingual-defaults";
import type { Locale } from "./i18n";
import type {
  AboutPageContent,
  ArticleItem,
  ContactSettings,
  DashboardOverview,
  DocumentationItem,
  HomeSectionContent,
  NavItem,
  NavItemTree,
  PolicyItem,
  ProgramItem,
  SiteSettings,
  SocialLink,
  StatisticItem,
  TeamMember,
} from "./types";

export async function getSiteSettings(lang: Locale = "id"): Promise<SiteSettings> {
  const base = {
    ...DEFAULT_SITE_SETTINGS,
    ...(await getSettingJson<Partial<SiteSettings>>("site", {})),
  };
  if (lang !== "en") return base;
  const en = await getSettingJson<Partial<SiteSettings>>("site_en", {});
  return {
    ...base,
    ...DEFAULT_SITE_SETTINGS_EN_OVERRIDE,
    ...en,
    // Shared non-language fields always come from base
    site_name: base.site_name,
    site_short_name: base.site_short_name,
    og_image: base.og_image,
    logo_url: base.logo_url,
    favicon_url: base.favicon_url,
    copyright_text: base.copyright_text,
    color_forest: base.color_forest,
    color_dark: base.color_dark,
    color_sage: base.color_sage,
    color_cream: base.color_cream,
    color_earth: base.color_earth,
  };
}

export async function getHomeContent(lang: Locale = "id"): Promise<HomeSectionContent> {
  const base = {
    ...DEFAULT_HOME_CONTENT,
    ...(await getSettingJson<Partial<HomeSectionContent>>("home", {})),
  };
  if (lang !== "en") return base;
  const en = await getSettingJson<Partial<HomeSectionContent>>("home_en", {});
  return {
    ...base,
    ...DEFAULT_HOME_CONTENT_EN_OVERRIDE,
    ...en,
    // Shared media, links, and section visibility flags always come from base
    hero_image: base.hero_image,
    hero_cta_primary_href: base.hero_cta_primary_href,
    hero_cta_secondary_href: base.hero_cta_secondary_href,
    show_stats_note: base.show_stats_note,
    about_image_main: base.about_image_main,
    about_image_secondary: base.about_image_secondary,
    about_image_tertiary: base.about_image_tertiary,
    show_about: base.show_about,
    show_programs: base.show_programs,
    wanatani_image: base.wanatani_image,
    wanatani_diagram: base.wanatani_diagram,
    show_wanatani: base.show_wanatani,
    farmer_images: base.farmer_images,
    show_farmer: base.show_farmer,
    show_gallery: base.show_gallery,
    show_articles: base.show_articles,
    cta_image: base.cta_image,
    cta_primary_href: base.cta_primary_href,
    cta_secondary_href: base.cta_secondary_href,
    show_cta: base.show_cta,
  };
}

export async function getAboutContent(lang: Locale = "id"): Promise<AboutPageContent> {
  const base = {
    ...DEFAULT_ABOUT_CONTENT,
    ...(await getSettingJson<Partial<AboutPageContent>>("about", {})),
  };
  if (lang !== "en") return base;
  const en = await getSettingJson<Partial<AboutPageContent>>("about_en", {});
  return {
    ...base,
    ...DEFAULT_ABOUT_CONTENT_EN_OVERRIDE,
    ...en,
    profile_image: base.profile_image,
  };
}

export async function getContactSettings(lang: Locale = "id"): Promise<ContactSettings> {
  const base = {
    ...DEFAULT_CONTACT_SETTINGS,
    ...(await getSettingJson<Partial<ContactSettings>>("contact", {})),
  };
  if (lang !== "en") return base;
  const en = await getSettingJson<Partial<ContactSettings>>("contact_en", {});
  return {
    ...base,
    ...DEFAULT_CONTACT_SETTINGS_EN_OVERRIDE,
    ...en,
    email: base.email,
    whatsapp: base.whatsapp,
    phone: base.phone,
    address: base.address,
    city: base.city,
    maps_embed_url: base.maps_embed_url,
    maps_link_url: base.maps_link_url,
    cs_widget_enabled: base.cs_widget_enabled ?? true,
  };
}

export async function getNavItems(activeOnly = true): Promise<NavItem[]> {
  const sql = activeOnly
    ? "SELECT * FROM nav_items WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM nav_items ORDER BY sort_order ASC, id ASC";
  return toPlain(await dbAll<NavItem>(sql));
}

export async function getNavTree(activeOnly = true): Promise<NavItemTree[]> {
  const items = await getNavItems(activeOnly);
  const topLevel = items.filter((item) => item.parent_id === null);
  return topLevel.map((parent) => ({
    ...parent,
    children: items.filter((child) => child.parent_id === parent.id),
  }));
}

export async function getStatistics(): Promise<StatisticItem[]> {
  return toPlain(
    await dbAll<StatisticItem>("SELECT * FROM statistics ORDER BY sort_order ASC, id ASC")
  );
}

export async function getPrograms(activeOnly = true): Promise<ProgramItem[]> {
  const sql = activeOnly
    ? "SELECT * FROM programs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM programs ORDER BY sort_order ASC, id ASC";
  return toPlain(await dbAll<ProgramItem>(sql));
}

export async function getProgramBySlug(
  slug: string,
  activeOnly = true
): Promise<ProgramItem | null> {
  const sql = activeOnly
    ? "SELECT * FROM programs WHERE slug = ? AND is_active = 1 LIMIT 1"
    : "SELECT * FROM programs WHERE slug = ? LIMIT 1";
  const row = await dbGet<ProgramItem>(sql, [slug]);
  return row ? toPlain(row) : null;
}

export async function getPolicies(publishedOnly = true): Promise<PolicyItem[]> {
  const sql = publishedOnly
    ? "SELECT * FROM policies WHERE status = 'published' ORDER BY sort_order ASC, published_date DESC, id DESC"
    : "SELECT * FROM policies ORDER BY sort_order ASC, published_date DESC, id DESC";
  return toPlain(await dbAll<PolicyItem>(sql));
}

export async function getDocumentation(category?: string): Promise<DocumentationItem[]> {
  if (category && category !== "Semua") {
    return toPlain(
      await dbAll<DocumentationItem>(
        "SELECT * FROM documentation WHERE category = ? ORDER BY sort_order ASC, event_date DESC, id DESC",
        [category]
      )
    );
  }
  return toPlain(
    await dbAll<DocumentationItem>(
      "SELECT * FROM documentation ORDER BY sort_order ASC, event_date DESC, id DESC"
    )
  );
}

export async function getArticles(publishedOnly = true, limit?: number): Promise<ArticleItem[]> {
  let sql = publishedOnly
    ? "SELECT * FROM articles WHERE status = 'published' ORDER BY published_date DESC, id DESC"
    : "SELECT * FROM articles ORDER BY published_date DESC, id DESC";
  if (limit && limit > 0) {
    sql += ` LIMIT ${Math.floor(limit)}`;
  }
  return toPlain(await dbAll<ArticleItem>(sql));
}

export async function getArticleBySlug(
  slug: string,
  publishedOnly = true
): Promise<ArticleItem | null> {
  const sql = publishedOnly
    ? "SELECT * FROM articles WHERE slug = ? AND status = 'published' LIMIT 1"
    : "SELECT * FROM articles WHERE slug = ? LIMIT 1";
  const row = await dbGet<ArticleItem>(sql, [slug]);
  return row ? toPlain(row) : null;
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  return toPlain(
    await dbAll<TeamMember>("SELECT * FROM team_members ORDER BY sort_order ASC, id ASC")
  );
}

export async function getSocialLinks(activeOnly = true): Promise<SocialLink[]> {
  const sql = activeOnly
    ? "SELECT * FROM social_links WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM social_links ORDER BY sort_order ASC, id ASC";
  return toPlain(await dbAll<SocialLink>(sql));
}

export async function getDashboardOverview(): Promise<DashboardOverview> {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const sinceDate = new Date(now);
  sinceDate.setDate(now.getDate() - 13);
  const sinceStr = sinceDate.toISOString().slice(0, 10);

  const [
    totalVisitorsRow,
    todayVisitorsRow,
    farmersRow,
    programsCountRow,
    docsCountRow,
    articlesCountRow,
    policiesCountRow,
    unreadMessagesRow,
    totalMessagesRow,
    rawSeries,
    recentActivities,
    recentMessages,
  ] = await Promise.all([
    dbGet<{ count: number | string }>("SELECT COUNT(*) as count FROM page_views"),
    dbGet<{ count: number | string }>(
      "SELECT COUNT(*) as count FROM page_views WHERE visit_date = ?",
      [todayStr]
    ),
    dbGet<{ value: number | string }>(
      "SELECT value FROM statistics WHERE key = 'farmers' LIMIT 1"
    ),
    dbGet<{ count: number | string }>(
      "SELECT COUNT(*) as count FROM programs WHERE is_active = 1"
    ),
    dbGet<{ count: number | string }>("SELECT COUNT(*) as count FROM documentation"),
    dbGet<{ count: number | string }>("SELECT COUNT(*) as count FROM articles"),
    dbGet<{ count: number | string }>("SELECT COUNT(*) as count FROM policies"),
    dbGet<{ count: number | string }>("SELECT COUNT(*) as count FROM messages WHERE is_read = 0"),
    dbGet<{ count: number | string }>("SELECT COUNT(*) as count FROM messages"),
    dbAll<{ visit_date: string; visits: number | string }>(
      `SELECT visit_date, COUNT(*) as visits
       FROM page_views
       WHERE visit_date >= ?
       GROUP BY visit_date
       ORDER BY visit_date ASC`,
      [sinceStr]
    ),
    dbAll<DashboardOverview["recentActivities"][number]>(
      "SELECT * FROM activity_logs ORDER BY id DESC LIMIT 8"
    ),
    dbAll<DashboardOverview["recentMessages"][number]>(
      "SELECT * FROM messages ORDER BY id DESC LIMIT 5"
    ),
  ]);

  const totalVisitors = Number(totalVisitorsRow?.count ?? 0);
  const todayVisitors = Number(todayVisitorsRow?.count ?? 0);
  const farmersCount = Number(farmersRow?.value ?? 0);
  const programsCount = Number(programsCountRow?.count ?? 0);
  const docsCount = Number(docsCountRow?.count ?? 0);
  const articlesCount = Number(articlesCountRow?.count ?? 0);
  const policiesCount = Number(policiesCountRow?.count ?? 0);
  const unreadMessagesCount = Number(unreadMessagesRow?.count ?? 0);
  const totalMessagesCount = Number(totalMessagesRow?.count ?? 0);

  const seriesMap = new Map(rawSeries.map((r) => [r.visit_date, Number(r.visits)]));
  const visitorSeries: { date: string; label: string; visits: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    }).format(d);
    visitorSeries.push({
      date: dateStr,
      label,
      visits: seriesMap.get(dateStr) ?? 0,
    });
  }

  const contentBreakdown = [
    { name: "Program", count: programsCount },
    { name: "Kebijakan", count: policiesCount },
    { name: "Dokumentasi", count: docsCount },
    { name: "Artikel", count: articlesCount },
    { name: "Pesan Masuk", count: totalMessagesCount },
  ];

  return {
    totalVisitors,
    todayVisitors,
    farmersCount,
    programsCount,
    docsCount,
    articlesCount,
    unreadMessagesCount,
    policiesCount,
    visitorSeries,
    contentBreakdown,
    recentActivities: toPlain(recentActivities),
    recentMessages: toPlain(recentMessages),
  };
}
