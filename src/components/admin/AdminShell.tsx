"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  ExternalLink,
  FileText,
  Home,
  Image as ImageIcon,
  Inbox,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Navigation,
  Phone,
  Settings,
  Share2,
  ShieldCheck,
  Trees,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import type { AdminUserPublic } from "@/lib/types";

interface AdminShellProps {
  admin: AdminUserPublic;
  unreadMessages: number;
  siteShortName: string;
  logoUrl?: string;
  children: React.ReactNode;
}

export function AdminShell({
  admin,
  unreadMessages,
  siteShortName,
  logoUrl,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navGroups = [
    {
      heading: "Ringkasan",
      items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard }],
    },
    {
      heading: "Konten Website",
      items: [
        { href: "/admin/beranda", label: "Beranda", icon: Home },
        { href: "/admin/tentang", label: "Tentang & Tim", icon: Info },
        { href: "/admin/program", label: "Program", icon: Trees },
        { href: "/admin/kebijakan", label: "Kebijakan PDF", icon: FileText },
        { href: "/admin/dokumentasi", label: "Dokumentasi", icon: ImageIcon },
        { href: "/admin/statistik", label: "Statistik", icon: BarChart3 },
        { href: "/admin/artikel", label: "Artikel & Berita", icon: BookOpen },
      ],
    },
    {
      heading: "Komunikasi & Navigasi",
      items: [
        {
          href: "/admin/pesan",
          label: "Pesan Masuk",
          icon: Inbox,
          badge: unreadMessages > 0 ? unreadMessages : undefined,
        },
        { href: "/admin/kontak", label: "Kontak & CS", icon: Phone },
        { href: "/admin/sosial-media", label: "Sosial Media", icon: Share2 },
        { href: "/admin/navbar", label: "Navbar Menu", icon: Navigation },
      ],
    },
    {
      heading: "Sistem",
      items: [
        ...(admin.role === "super_admin"
          ? [
              { href: "/admin/pengaturan", label: "Pengaturan Web", icon: Settings },
              { href: "/admin/pengguna", label: "Admin & Audit", icon: Users },
            ]
          : [{ href: "/admin/pengguna", label: "Akun & Sandi", icon: ShieldCheck }]),
      ],
    },
  ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-[#102A1F] text-[#E6EFE9]">
      <div className="flex h-[74px] items-center justify-between px-5 border-b border-white/10">
        <BrandLogo
          logoUrl={logoUrl}
          shortName={siteShortName}
          fullName="Admin Console"
          variant="light"
        />
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-white/70 hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
        {navGroups.map((group) => (
          <div key={group.heading}>
            <p className="px-3 mb-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#8EA99A]">
              {group.heading}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                      active
                        ? "bg-[#2D6A4F] text-white shadow-sm"
                        : "text-[#CFE0D5] hover:bg-white/8 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4.5 w-4.5 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="rounded-full bg-[#C8523A] px-2 py-0.5 text-[11px] font-bold text-white">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-3">
        <div className="rounded-xl bg-white/6 px-3.5 py-2.5">
          <p className="text-[13px] font-semibold text-white truncate">{admin.name}</p>
          <p className="text-[11px] uppercase tracking-[0.1em] text-[#9BB8A6]">
            {admin.role.replace("_", " ")}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-2.5 text-[13px] font-semibold text-[#E5EFE9] hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F3EE]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[270px] shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[276px] max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-[74px] items-center justify-between border-b border-[#DFDDD3] bg-white/95 px-4 sm:px-8 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DFDDD3] text-[#102A1F] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A5236]">
                Dashboard Pengelolaan
              </p>
              <p className="text-[14.5px] font-bold text-[#102A1F]">
                Yayasan Wanatani Sejahtera Indonesia
              </p>
            </div>
          </div>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDDD3] bg-[#F8F5EE] px-4 py-2 text-[12.5px] font-semibold text-[#1B4332] hover:bg-[#EEF3EF] transition-colors"
          >
            <span>Lihat Website</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-8 lg:p-10 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
