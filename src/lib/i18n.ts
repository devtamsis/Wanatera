import type {
  AboutPageContent,
  ArticleItem,
  ContactSettings,
  DocumentationItem,
  HomeSectionContent,
  NavItemTree,
  PolicyItem,
  ProgramItem,
  SiteSettings,
  SocialLink,
  StatisticItem,
  TeamMember,
} from "./types";

export type Locale = "id" | "en";
export const LANG_COOKIE = "wanatera_lang";

export function normalizeLocale(value?: string | null): Locale {
  return value === "id" ? "id" : "en";
}

export function formatLocalizedDate(dateStr: string, lang: Locale): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function pickText(idVal: string | undefined, enVal: string | undefined, lang: Locale): string {
  const base = idVal ?? "";
  const en = enVal?.trim() || "";
  if (lang === "en") return en || base;
  return base || en;
}

export function localizeNavItems(items: NavItemTree[], lang: Locale): NavItemTree[] {
  return items.map((item) => ({
    ...item,
    label: pickText(item.label, item.label_en, lang),
    children: item.children.map((c) => ({
      ...c,
      label: pickText(c.label, c.label_en, lang),
    })),
  }));
}

// Settings objects (site, home, about, contact) are now loaded per-locale directly from DB via get*Content(lang).
export function localizeSiteSettings(settings: SiteSettings, _lang: Locale): SiteSettings {
  return settings;
}

export function localizeHomeContent(home: HomeSectionContent, _lang: Locale): HomeSectionContent {
  return home;
}

export function localizeAboutContent(about: AboutPageContent, _lang: Locale): AboutPageContent {
  return about;
}

export function localizeContactSettings(contact: ContactSettings, _lang: Locale): ContactSettings {
  return contact;
}

export function localizeStats(stats: StatisticItem[], lang: Locale): StatisticItem[] {
  return stats.map((s) => ({
    ...s,
    label: pickText(s.label, s.label_en, lang),
    description: pickText(s.description, s.description_en, lang),
  }));
}

export function localizeProgram(p: ProgramItem, lang: Locale): ProgramItem {
  return {
    ...p,
    title: pickText(p.title, p.title_en, lang),
    category: pickText(p.category, p.category_en, lang),
    summary: pickText(p.summary, p.summary_en, lang),
    content: pickText(p.content, p.content_en, lang),
    location: pickText(p.location, p.location_en, lang),
    impact_points:
      lang === "en" && p.impact_points_en && p.impact_points_en !== "[]" && p.impact_points_en.trim()
        ? p.impact_points_en
        : p.impact_points,
  };
}

export function localizePolicyCategory(cat: string, lang: Locale): string {
  if (cat === "Semua") return lang === "en" ? "All" : "Semua";
  return cat;
}

export function localizePolicies(items: PolicyItem[], lang: Locale): PolicyItem[] {
  return items.map((item) => ({
    ...item,
    title: pickText(item.title, item.title_en, lang),
    category: pickText(item.category, item.category_en, lang),
    description: pickText(item.description, item.description_en, lang),
  }));
}

export function localizeDocCategory(cat: string, lang: Locale): string {
  if (cat === "Semua") return lang === "en" ? "All" : "Semua";
  return cat;
}

export function localizeDocs(items: DocumentationItem[], lang: Locale): DocumentationItem[] {
  return items.map((item) => ({
    ...item,
    title: pickText(item.title, item.title_en, lang),
    category: pickText(item.category, item.category_en, lang),
    description: pickText(item.description, item.description_en, lang),
    location: pickText(item.location, item.location_en, lang),
  }));
}

export function localizeArticleCategory(cat: string, lang: Locale): string {
  if (cat === "Semua") return lang === "en" ? "All" : "Semua";
  return cat;
}

export function localizeArticle(art: ArticleItem, lang: Locale): ArticleItem {
  return {
    ...art,
    title: pickText(art.title, art.title_en, lang),
    category: pickText(art.category, art.category_en, lang),
    excerpt: pickText(art.excerpt, art.excerpt_en, lang),
    content: pickText(art.content, art.content_en, lang),
    author: pickText(art.author, art.author_en, lang),
  };
}

export function localizeTeam(members: TeamMember[], lang: Locale): TeamMember[] {
  return members.map((m) => ({
    ...m,
    role: pickText(m.role, m.role_en, lang),
    division: pickText(m.division, m.division_en, lang),
    bio: pickText(m.bio, m.bio_en, lang),
  }));
}

export function localizeSocialLinks(links: SocialLink[], lang: Locale): SocialLink[] {
  return links.map((s) => ({
    ...s,
    label: pickText(s.label, s.label_en, lang),
    description: pickText(s.description, s.description_en, lang),
  }));
}
