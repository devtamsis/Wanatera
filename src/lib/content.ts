import { getDb, getSettingJson, toPlain } from "./db";
import {
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_CONTACT_SETTINGS,
  DEFAULT_HOME_CONTENT,
  DEFAULT_SITE_SETTINGS,
} from "./seed";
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

export function getSiteSettings(): SiteSettings {
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...getSettingJson<Partial<SiteSettings>>("site", {}),
  };
}

export function getHomeContent(): HomeSectionContent {
  return {
    ...DEFAULT_HOME_CONTENT,
    ...getSettingJson<Partial<HomeSectionContent>>("home", {}),
  };
}

export function getAboutContent(): AboutPageContent {
  return {
    ...DEFAULT_ABOUT_CONTENT,
    ...getSettingJson<Partial<AboutPageContent>>("about", {}),
  };
}

export function getContactSettings(): ContactSettings {
  return {
    ...DEFAULT_CONTACT_SETTINGS,
    ...getSettingJson<Partial<ContactSettings>>("contact", {}),
  };
}

export function getNavItems(activeOnly = true): NavItem[] {
  const db = getDb();
  const sql = activeOnly
    ? "SELECT * FROM nav_items WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM nav_items ORDER BY sort_order ASC, id ASC";
  return toPlain(db.prepare(sql).all() as unknown as NavItem[]);
}

export function getNavTree(activeOnly = true): NavItemTree[] {
  const items = getNavItems(activeOnly);
  const topLevel = items.filter((item) => item.parent_id === null);
  return topLevel.map((parent) => ({
    ...parent,
    children: items.filter((child) => child.parent_id === parent.id),
  }));
}

export function getStatistics(): StatisticItem[] {
  const db = getDb();
  return toPlain(
    db
      .prepare("SELECT * FROM statistics ORDER BY sort_order ASC, id ASC")
      .all() as unknown as StatisticItem[]
  );
}

export function getPrograms(activeOnly = true): ProgramItem[] {
  const db = getDb();
  const sql = activeOnly
    ? "SELECT * FROM programs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM programs ORDER BY sort_order ASC, id ASC";
  return toPlain(db.prepare(sql).all() as unknown as ProgramItem[]);
}

export function getProgramBySlug(slug: string, activeOnly = true): ProgramItem | null {
  const db = getDb();
  const sql = activeOnly
    ? "SELECT * FROM programs WHERE slug = ? AND is_active = 1 LIMIT 1"
    : "SELECT * FROM programs WHERE slug = ? LIMIT 1";
  const row = db.prepare(sql).get(slug) as unknown as ProgramItem | undefined;
  return row ? toPlain(row) : null;
}

export function getPolicies(publishedOnly = true): PolicyItem[] {
  const db = getDb();
  const sql = publishedOnly
    ? "SELECT * FROM policies WHERE status = 'published' ORDER BY sort_order ASC, published_date DESC, id DESC"
    : "SELECT * FROM policies ORDER BY sort_order ASC, published_date DESC, id DESC";
  return toPlain(db.prepare(sql).all() as unknown as PolicyItem[]);
}

export function getDocumentation(category?: string): DocumentationItem[] {
  const db = getDb();
  if (category && category !== "Semua") {
    return toPlain(
      db
        .prepare(
          "SELECT * FROM documentation WHERE category = ? ORDER BY sort_order ASC, event_date DESC, id DESC"
        )
        .all(category) as unknown as DocumentationItem[]
    );
  }
  return toPlain(
    db
      .prepare("SELECT * FROM documentation ORDER BY sort_order ASC, event_date DESC, id DESC")
      .all() as unknown as DocumentationItem[]
  );
}

export function getArticles(publishedOnly = true, limit?: number): ArticleItem[] {
  const db = getDb();
  let sql = publishedOnly
    ? "SELECT * FROM articles WHERE status = 'published' ORDER BY published_date DESC, id DESC"
    : "SELECT * FROM articles ORDER BY published_date DESC, id DESC";
  if (limit && limit > 0) {
    sql += ` LIMIT ${Math.floor(limit)}`;
  }
  return toPlain(db.prepare(sql).all() as unknown as ArticleItem[]);
}

export function getArticleBySlug(slug: string, publishedOnly = true): ArticleItem | null {
  const db = getDb();
  const sql = publishedOnly
    ? "SELECT * FROM articles WHERE slug = ? AND status = 'published' LIMIT 1"
    : "SELECT * FROM articles WHERE slug = ? LIMIT 1";
  const row = db.prepare(sql).get(slug) as unknown as ArticleItem | undefined;
  return row ? toPlain(row) : null;
}

export function getTeamMembers(): TeamMember[] {
  const db = getDb();
  return toPlain(
    db
      .prepare("SELECT * FROM team_members ORDER BY sort_order ASC, id ASC")
      .all() as unknown as TeamMember[]
  );
}

export function getSocialLinks(activeOnly = true): SocialLink[] {
  const db = getDb();
  const sql = activeOnly
    ? "SELECT * FROM social_links WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM social_links ORDER BY sort_order ASC, id ASC";
  return toPlain(db.prepare(sql).all() as unknown as SocialLink[]);
}

export function getDashboardOverview(): DashboardOverview {
  const db = getDb();

  const totalVisitors = (
    db.prepare("SELECT COUNT(*) as count FROM page_views").get() as { count: number }
  ).count;
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayVisitors = (
    db
      .prepare("SELECT COUNT(*) as count FROM page_views WHERE visit_date = ?")
      .get(todayStr) as { count: number }
  ).count;

  const farmersRow = db
    .prepare("SELECT value FROM statistics WHERE key = 'farmers' LIMIT 1")
    .get() as { value: number } | undefined;
  const farmersCount = farmersRow?.value ?? 0;

  const programsCount = (
    db.prepare("SELECT COUNT(*) as count FROM programs WHERE is_active = 1").get() as {
      count: number;
    }
  ).count;
  const docsCount = (
    db.prepare("SELECT COUNT(*) as count FROM documentation").get() as { count: number }
  ).count;
  const articlesCount = (
    db.prepare("SELECT COUNT(*) as count FROM articles").get() as { count: number }
  ).count;
  const policiesCount = (
    db.prepare("SELECT COUNT(*) as count FROM policies").get() as { count: number }
  ).count;
  const unreadMessagesCount = (
    db.prepare("SELECT COUNT(*) as count FROM messages WHERE is_read = 0").get() as {
      count: number;
    }
  ).count;

  // Build 14-day series
  const rawSeries = db
    .prepare(
      `SELECT visit_date, COUNT(*) as visits
       FROM page_views
       WHERE visit_date >= date('now', '-13 days')
       GROUP BY visit_date
       ORDER BY visit_date ASC`
    )
    .all() as unknown as { visit_date: string; visits: number }[];
  const seriesMap = new Map(rawSeries.map((r) => [r.visit_date, r.visits]));
  const visitorSeries: { date: string; label: string; visits: number }[] = [];
  const now = new Date();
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
    { name: "Pesan Masuk", count: (db.prepare("SELECT COUNT(*) as count FROM messages").get() as { count: number }).count },
  ];

  const recentActivities = toPlain(
    db
      .prepare("SELECT * FROM activity_logs ORDER BY id DESC LIMIT 8")
      .all() as unknown as DashboardOverview["recentActivities"]
  );

  const recentMessages = toPlain(
    db
      .prepare("SELECT * FROM messages ORDER BY id DESC LIMIT 5")
      .all() as unknown as DashboardOverview["recentMessages"]
  );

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
    recentActivities,
    recentMessages,
  };
}
