import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Newsreader } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLocale();
  const settings = await getSiteSettings(lang);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080";
  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.meta_title,
      template: `%s | ${settings.site_short_name} — ${settings.site_name}`,
    },
    description: settings.meta_description,
    icons: {
      icon: settings.favicon_url || "/icon.png",
      shortcut: "/favicon.ico",
      apple: "/apple-icon.png",
    },
    openGraph: {
      title: settings.meta_title,
      description: settings.meta_description,
      siteName: settings.site_name,
      type: "website",
      locale: lang === "en" ? "en_US" : "id_ID",
      images: settings.og_image ? [{ url: settings.og_image }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.meta_title,
      description: settings.meta_description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getLocale();
  return (
    <html lang={lang} className={`${jakarta.variable} ${newsreader.variable}`}>
      <body className="antialiased bg-[var(--canvas)] text-[var(--ink)]">
        {children}
      </body>
    </html>
  );
}
