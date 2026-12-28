import { z } from "zod";
import { isSafeUrl } from "./media";

export const safeUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine((val) => val === "" || isSafeUrl(val), {
    message: "URL harus menggunakan http://, https://, atau path lokal /...",
  });

export const requiredSafeUrlSchema = z
  .string()
  .trim()
  .min(1, "URL wajib diisi")
  .max(2000)
  .refine((val) => isSafeUrl(val), {
    message: "URL harus menggunakan http://, https://, atau path lokal /...",
  });

export const loginSchema = z.object({
  username: z.string().trim().min(2, "Username wajib diisi").max(160).optional(),
  email: z.string().trim().min(2, "Username atau email wajib diisi").max(160).optional(),
  password: z.string().min(6, "Password minimal 6 karakter").max(200),
}).refine((d) => Boolean(d.username || d.email), {
  message: "Username wajib diisi",
});

export const contactMessageSchema = z.object({
  source: z.enum(["kontak", "customer_service"]).default("kontak"),
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
  email: z.string().trim().email("Format email tidak valid").max(160),
  phone: z.string().trim().max(40).optional().default(""),
  subject: z.string().trim().min(3, "Subjek minimal 3 karakter").max(180),
  message: z.string().trim().min(10, "Pesan minimal 10 karakter").max(4000),
});

export const programSchema = z.object({
  slug: z.string().trim().max(120).optional(),
  number_label: z.string().trim().min(1).max(10),
  title: z.string().trim().min(3, "Judul wajib diisi").max(180),
  category: z.string().trim().min(2).max(100),
  summary: z.string().trim().min(10).max(600),
  content: z.string().trim().min(20).max(15000),
  location: z.string().trim().max(180).optional().default("Indonesia"),
  impact_points: z.array(z.string().trim().min(1).max(240)).max(12).optional().default([]),
  image_url: safeUrlSchema.optional().default(""),
  is_featured: z.union([z.boolean(), z.number()]).optional().default(true),
  is_active: z.union([z.boolean(), z.number()]).optional().default(true),
  sort_order: z.number().int().min(0).max(999).optional().default(0),
});

export const policySchema = z.object({
  title: z.string().trim().min(3).max(220),
  category: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10).max(3000),
  published_date: z.string().trim().min(4).max(30),
  document_url: safeUrlSchema.optional().default(""),
  document_name: z.string().trim().max(240).optional().default(""),
  status: z.enum(["published", "draft"]).default("published"),
  sort_order: z.number().int().min(0).max(999).optional().default(0),
});

export const documentationSchema = z.object({
  title: z.string().trim().min(3).max(200),
  category: z.string().trim().min(2).max(100),
  description: z.string().trim().max(2000).optional().default(""),
  media_type: z.enum(["image", "video"]).default("image"),
  source_type: z.enum(["upload", "url", "gdrive", "youtube"]).default("url"),
  media_url: requiredSafeUrlSchema,
  thumbnail_url: safeUrlSchema.optional().default(""),
  event_date: z.string().trim().max(30).optional().default(""),
  location: z.string().trim().max(160).optional().default(""),
  sort_order: z.number().int().min(0).max(999).optional().default(0),
});

export const articleSchema = z.object({
  slug: z.string().trim().max(160).optional(),
  title: z.string().trim().min(4).max(240),
  category: z.string().trim().min(2).max(100),
  excerpt: z.string().trim().min(10).max(600),
  content: z.string().trim().min(20).max(40000),
  thumbnail_url: safeUrlSchema.optional().default(""),
  author: z.string().trim().min(2).max(120).default("Tim Redaksi Wanatera"),
  published_date: z.string().trim().min(4).max(30),
  status: z.enum(["published", "draft"]).default("published"),
});

export const statisticUpdateSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.number().int().positive(),
        label: z.string().trim().min(2).max(120),
        value: z.number().int().min(0).max(100000000),
        start_value: z.number().int().min(0).max(100000),
        suffix: z.string().trim().max(10),
        description: z.string().trim().max(240).optional().default(""),
      })
    )
    .min(1)
    .max(12),
});

export const teamMemberSchema = z.object({
  name: z.string().trim().min(2).max(140),
  role: z.string().trim().min(2).max(140),
  division: z.string().trim().max(120).optional().default("Pengurus Inti"),
  bio: z.string().trim().max(1500).optional().default(""),
  photo_url: safeUrlSchema.optional().default(""),
  sort_order: z.number().int().min(0).max(999).optional().default(0),
});

export const socialLinkSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.number().int().positive().optional(),
        platform: z.string().trim().min(2).max(40),
        label: z.string().trim().min(2).max(80),
        handle: z.string().trim().max(100),
        url: safeUrlSchema,
        description: z.string().trim().max(500).optional().default(""),
        is_active: z.union([z.boolean(), z.number()]).default(true),
        sort_order: z.number().int().min(0).max(99).default(0),
      })
    )
    .min(1)
    .max(20),
});

export const navItemSchema = z.object({
  id: z.number().int().positive().optional(),
  label: z.string().trim().min(1).max(60),
  href: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === "" || v === "#" || isSafeUrl(v), {
      message: "Tautan menu tidak valid",
    }),
  parent_id: z.number().int().positive().nullable().optional().default(null),
  sort_order: z.number().int().min(0).max(999).optional().default(0),
  is_active: z.union([z.boolean(), z.number()]).optional().default(true),
  is_dropdown: z.union([z.boolean(), z.number()]).optional().default(false),
});

export const adminCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(8, "Password minimal 8 karakter").max(200),
  role: z.enum(["super_admin", "editor", "viewer"]).default("editor"),
  is_active: z.boolean().optional().default(true),
});

export const adminUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().max(160).optional(),
  password: z.string().min(8).max(200).optional().or(z.literal("")),
  role: z.enum(["super_admin", "editor", "viewer"]).optional(),
  is_active: z.boolean().optional(),
});

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Gunakan format warna hex #RRGGBB");

export const siteSettingsSchema = z.object({
  site_name: z.string().trim().min(3).max(160),
  site_short_name: z.string().trim().min(2).max(40),
  tagline_en: z.string().trim().max(200),
  tagline_id: z.string().trim().max(200),
  meta_title: z.string().trim().max(180),
  meta_description: z.string().trim().max(400),
  og_image: safeUrlSchema,
  logo_url: safeUrlSchema,
  favicon_url: safeUrlSchema,
  footer_description: z.string().trim().max(600),
  copyright_text: z.string().trim().min(4).max(200),
  color_forest: hexColorSchema,
  color_dark: hexColorSchema,
  color_sage: hexColorSchema,
  color_cream: hexColorSchema,
  color_earth: hexColorSchema,
});
