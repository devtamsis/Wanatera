import React from "react";
import {
  getContactSettings,
  getNavTree,
  getSiteSettings,
  getSocialLinks,
} from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { LanguageProvider } from "@/components/LanguageProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CustomerServiceWidget } from "@/components/CustomerServiceWidget";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { ScrollProgress } from "@/components/ScrollProgress";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLocale();
  const [settings, navItems, contact, socialLinks] = await Promise.all([
    getSiteSettings(lang),
    getNavTree(true),
    getContactSettings(lang),
    getSocialLinks(true),
  ]);

  const themeVars = {
    "--forest": settings.color_forest,
    "--forest-deep": settings.color_dark,
    "--sage": settings.color_sage,
    "--cream": settings.color_cream,
    "--canvas": settings.color_cream,
    "--earth": settings.color_earth,
  } as React.CSSProperties;

  return (
    <LanguageProvider initialLang={lang}>
      <div style={themeVars} className="min-h-screen flex flex-col bg-[var(--canvas)] text-[var(--ink)]">
        <ScrollProgress />
        <AnalyticsTracker />
        <Navbar navItems={navItems} settings={settings} />
        <main className="flex-1">{children}</main>
        <Footer
          settings={settings}
          contact={contact}
          socialLinks={socialLinks}
          navItems={navItems}
        />
        <CustomerServiceWidget contact={contact} />
      </div>
    </LanguageProvider>
  );
}
