import React from "react";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/content";
import { getDb } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const settings = getSiteSettings();
  const unreadMessages = (
    getDb()
      .prepare("SELECT COUNT(*) as count FROM messages WHERE is_read = 0")
      .get() as { count: number }
  ).count;

  return (
    <AdminShell
      admin={admin}
      unreadMessages={unreadMessages}
      siteShortName={settings.site_short_name}
      logoUrl={settings.logo_url}
    >
      {children}
    </AdminShell>
  );
}
