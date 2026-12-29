export type AdminRole = "super_admin" | "editor" | "viewer";

export interface NavItem {
  id: number;
  label: string;
  label_en?: string;
  href: string;
  parent_id: number | null;
  sort_order: number;
  is_active: number;
  is_dropdown: number;
}

export interface NavItemTree extends NavItem {
  children: NavItem[];
}

export interface StatisticItem {
  id: number;
  key: string;
  label: string;
  label_en?: string;
  value: number;
  start_value: number;
  suffix: string;
  description: string;
  description_en?: string;
  sort_order: number;
}

export interface ProgramItem {
  id: number;
  slug: string;
  number_label: string;
  title: string;
  title_en?: string;
  category: string;
  category_en?: string;
  summary: string;
  summary_en?: string;
  content: string;
  content_en?: string;
  location: string;
  location_en?: string;
  impact_points: string; // JSON string array
  impact_points_en?: string; // JSON string array
  image_url: string;
  is_featured: number;
  is_active: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PolicyItem {
  id: number;
  title: string;
  title_en?: string;
  category: string;
  category_en?: string;
  description: string;
  description_en?: string;
  published_date: string;
  document_url: string;
  document_name: string;
  status: "published" | "draft";
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type MediaType = "image" | "video";
export type MediaSourceType = "upload" | "url" | "gdrive" | "youtube";

export interface DocumentationItem {
  id: number;
  title: string;
  title_en?: string;
  category: string;
  category_en?: string;
  description: string;
  description_en?: string;
  media_type: MediaType;
  source_type: MediaSourceType;
  media_url: string;
  thumbnail_url: string;
  event_date: string;
  location: string;
  location_en?: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ArticleItem {
  id: number;
  slug: string;
  title: string;
  title_en?: string;
  category: string;
  category_en?: string;
  excerpt: string;
  excerpt_en?: string;
  content: string;
  content_en?: string;
  thumbnail_url: string;
  author: string;
  author_en?: string;
  published_date: string;
  status: "published" | "draft";
  views: number;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  role_en?: string;
  division: string;
  division_en?: string;
  bio: string;
  bio_en?: string;
  photo_url: string;
  sort_order: number;
}

export interface SocialLink {
  id: number;
  platform: string;
  label: string;
  label_en?: string;
  handle: string;
  url: string;
  description: string;
  description_en?: string;
  is_active: number;
  sort_order: number;
}

export interface MessageItem {
  id: number;
  ticket_code: string;
  source: "kontak" | "customer_service";
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  is_read: number;
  is_starred: number;
  created_at: string;
}

export interface AdminUserPublic {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  is_active: number;
  last_login_at: string | null;
  created_at: string;
}

export interface LoginLogItem {
  id: number;
  admin_id: number | null;
  email: string;
  status: "success" | "failed";
  ip_address: string;
  user_agent: string;
  created_at: string;
}

export interface ActivityLogItem {
  id: number;
  admin_id: number | null;
  admin_name: string;
  action: string;
  entity: string;
  details: string;
  created_at: string;
}

export interface HistoryMilestone {
  year: string;
  title: string;
  description: string;
}

export interface OrgStructureNode {
  level: string;
  title: string;
  names: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface HomeSectionContent {
  hero_eyebrow: string;
  hero_title: string;
  hero_description: string;
  hero_image: string;
  hero_cta_primary_text: string;
  hero_cta_primary_href: string;
  hero_cta_secondary_text: string;
  hero_cta_secondary_href: string;
  stats_note: string;
  show_stats_note: boolean;
  about_eyebrow: string;
  about_title: string;
  about_paragraphs: string[];
  about_image_main: string;
  about_image_secondary: string;
  about_image_tertiary: string;
  show_about: boolean;
  programs_eyebrow: string;
  programs_title: string;
  programs_description: string;
  show_programs: boolean;
  wanatani_eyebrow: string;
  wanatani_title: string;
  wanatani_paragraphs: string[];
  wanatani_image: string;
  wanatani_diagram: string;
  show_wanatani: boolean;
  farmer_eyebrow: string;
  farmer_title: string;
  farmer_paragraphs: string[];
  farmer_images: string[];
  show_farmer: boolean;
  gallery_eyebrow: string;
  gallery_title: string;
  gallery_description: string;
  show_gallery: boolean;
  articles_eyebrow: string;
  articles_title: string;
  articles_description: string;
  show_articles: boolean;
  cta_eyebrow: string;
  cta_title: string;
  cta_description: string;
  cta_image: string;
  cta_primary_text: string;
  cta_primary_href: string;
  cta_secondary_text: string;
  cta_secondary_href: string;
  show_cta: boolean;
}

export interface AboutPageContent {
  profile_title: string;
  profile_intro: string;
  profile_body: string[];
  profile_image: string;
  history_title: string;
  history_intro: string;
  history_milestones: HistoryMilestone[];
  vision: string;
  missions: string[];
  objectives: string[];
  structure_title: string;
  structure_intro: string;
  structure_nodes: OrgStructureNode[];
}

export interface ContactSettings {
  email: string;
  whatsapp: string;
  phone: string;
  address: string;
  city: string;
  office_hours: string;
  maps_embed_url: string;
  maps_link_url: string;
  cs_title: string;
  cs_description: string;
  cs_response_time: string;
  cs_widget_enabled?: boolean;
  faqs: FaqItem[];
}

export interface SiteSettings {
  site_name: string;
  site_short_name: string;
  tagline_en: string;
  tagline_id: string;
  meta_title: string;
  meta_description: string;
  og_image: string;
  logo_url: string;
  favicon_url: string;
  footer_description: string;
  copyright_text: string;
  color_forest: string;
  color_dark: string;
  color_sage: string;
  color_cream: string;
  color_earth: string;
}

export interface DashboardOverview {
  totalVisitors: number;
  todayVisitors: number;
  farmersCount: number;
  programsCount: number;
  docsCount: number;
  articlesCount: number;
  unreadMessagesCount: number;
  policiesCount: number;
  visitorSeries: { date: string; label: string; visits: number }[];
  contentBreakdown: { name: string; count: number }[];
  recentActivities: ActivityLogItem[];
  recentMessages: MessageItem[];
}
