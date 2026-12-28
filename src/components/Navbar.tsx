"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, Search, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { LanguageToggle } from "./LanguageToggle";
import { useLanguage } from "./LanguageProvider";
import { localizeNavItems, type Locale } from "@/lib/i18n";
import type { NavItemTree, SiteSettings } from "@/lib/types";

interface NavbarProps {
  navItems: NavItemTree[];
  settings: SiteSettings;
}

interface SearchHit {
  type: string;
  title: string;
  subtitle: string;
  href: string;
}

const PREVIEW_DETAILS: Record<
  Locale,
  Record<
    string,
    { eyebrow: string; description: string; links: { label: string; href: string }[] }
  >
> = {
  id: {
    "/": {
      eyebrow: "Beranda Utama",
      description:
        "Jelajahi visi agroforestri, capaian statistik, kisah pemberdayaan petani, dan publikasi terbaru Yayasan Wanatani Sejahtera Indonesia.",
      links: [
        { label: "Statistik & Dampak", href: "/#statistik" },
        { label: "Program Strategis", href: "/program" },
        { label: "Dokumentasi Lapangan", href: "/dokumentasi" },
      ],
    },
    "/tentang": {
      eyebrow: "Profil Institusi",
      description:
        "Mengenal lebih dekat profil, visi dan misi, tujuan organisasi, struktur tata kelola, serta tim pengurus yayasan.",
      links: [
        { label: "Profil & Kegiatan Utama", href: "/tentang" },
        { label: "Visi, Misi & Tujuan", href: "/tentang" },
        { label: "Struktur & Tim Pengurus", href: "/tentang" },
      ],
    },
    "/program": {
      eyebrow: "Our Works • 5 Program Kerja",
      description:
        "Program terstruktur bersama petani kecil di Indonesia melalui pelatihan, pendampingan, penguatan kapasitas, penanaman, dan akses pasar.",
      links: [
        { label: "01. Planting for Forest Areas Restoration", href: "/program/planting-for-forest-areas-restoration" },
        { label: "02. Capacity Building for Farmers", href: "/program/capacity-building-for-farmers" },
        { label: "03. Institutional Strengthening for Farmer Groups", href: "/program/institutional-strengthening-for-farmer-groups" },
        { label: "04. Facilitation of Commodity Market Access", href: "/program/facilitation-of-commodity-market-access" },
        { label: "05. Promoting Sustainable Agroforestry Practices", href: "/program/promoting-sustainable-agroforestry-practices" },
      ],
    },
    "/kebijakan": {
      eyebrow: "Transparansi & Tata Kelola",
      description:
        "Repositori resmi dokumen kebijakan perlindungan lingkungan, keberlanjutan, pemberdayaan petani, dan tata kelola yayasan.",
      links: [
        { label: "Kebijakan Organisasi", href: "/kebijakan" },
        { label: "Kebijakan Lingkungan", href: "/kebijakan" },
        { label: "Kebijakan Keberlanjutan", href: "/kebijakan" },
        { label: "Transparansi & Tata Kelola", href: "/kebijakan" },
      ],
    },
    "/artikel": {
      eyebrow: "Publikasi & Berita",
      description:
        "Artikel riset terapan, catatan lapangan, dan kabar terbaru dari seluruh wilayah pendampingan Wanatera di Indonesia.",
      links: [
        { label: "Semua Publikasi & Berita", href: "/artikel" },
        { label: "Galeri Dokumentasi", href: "/dokumentasi" },
      ],
    },
  },
  en: {
    "/": {
      eyebrow: "Home",
      description:
        "Explore Wanatera's agroforestry vision, impact statistics, farmer empowerment stories, and latest publications from Indonesia.",
      links: [
        { label: "Statistics & Impact", href: "/#statistik" },
        { label: "Strategic Programs", href: "/program" },
        { label: "Field Documentation", href: "/dokumentasi" },
      ],
    },
    "/tentang": {
      eyebrow: "Institutional Profile",
      description:
        "Learn more about our profile, vision and mission, organizational objectives, governance structure, and executive leadership.",
      links: [
        { label: "Profile & Core Activities", href: "/tentang" },
        { label: "Vision, Mission & Objectives", href: "/tentang" },
        { label: "Governance & Executive Team", href: "/tentang" },
      ],
    },
    "/program": {
      eyebrow: "Our Works • 5 Core Programs",
      description:
        "Structured programs with smallholder farmers in Indonesia covering training, mentoring, capacity building, planting, and market access.",
      links: [
        { label: "01. Planting for Forest Areas Restoration", href: "/program/planting-for-forest-areas-restoration" },
        { label: "02. Capacity Building for Farmers", href: "/program/capacity-building-for-farmers" },
        { label: "03. Institutional Strengthening for Farmer Groups", href: "/program/institutional-strengthening-for-farmer-groups" },
        { label: "04. Facilitation of Commodity Market Access", href: "/program/facilitation-of-commodity-market-access" },
        { label: "05. Promoting Sustainable Agroforestry Practices", href: "/program/promoting-sustainable-agroforestry-practices" },
      ],
    },
    "/kebijakan": {
      eyebrow: "Transparency & Governance",
      description:
        "Official repository of policies on environmental protection, sustainability, farmer empowerment, and foundation governance.",
      links: [
        { label: "Organizational Policy", href: "/kebijakan" },
        { label: "Environmental Protection", href: "/kebijakan" },
        { label: "Sustainability Policy", href: "/kebijakan" },
        { label: "Transparency & Governance", href: "/kebijakan" },
      ],
    },
    "/artikel": {
      eyebrow: "Publications & News",
      description:
        "Applied insights, field notes, and latest updates across Wanatera's assisted landscapes in Indonesia.",
      links: [
        { label: "All Publications & News", href: "/artikel" },
        { label: "Documentation Gallery", href: "/dokumentasi" },
      ],
    },
  },
};

export function Navbar({ navItems, settings }: NavbarProps) {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const isEn = lang === "en";
  const displayNavItems = localizeNavItems(navItems, lang);

  const [scrolled, setScrolled] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [activeOverlayKey, setActiveOverlayKey] = useState<string>("");
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [pinnedDropdownId, setPinnedDropdownId] = useState<number | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);

  const dropdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const overlayItems: {
    key: string;
    label: string;
    href: string;
    children?: { label: string; href: string }[];
  }[] = [
    ...displayNavItems.map((item) => ({
      key: String(item.id),
      label:
        item.label === item.label.toUpperCase() && item.label.length > 3
          ? item.label
              .toLowerCase()
              .replace(/\b\w/g, (c) => c.toUpperCase())
          : item.label,
      href: item.href && item.href !== "#" ? item.href : "",
      children:
        item.children.length > 0
          ? item.children.map((c) => ({ label: c.label, href: c.href || "#" }))
          : undefined,
    })),
    { key: "publikasi", label: isEn ? "Publications" : "Publikasi", href: "/artikel" },
  ];

  useEffect(() => {
    if (overlayOpen && !activeOverlayKey && overlayItems.length > 0) {
      setActiveOverlayKey(overlayItems[0].key);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overlayOpen]);

  useEffect(() => {
    if (overlayOpen || searchOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [overlayOpen, searchOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOverlayOpen(false);
    setOpenDropdownId(null);
    setPinnedDropdownId(null);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdownId(null);
        setPinnedDropdownId(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdownId(null);
        setPinnedDropdownId(null);
        setSearchOpen(false);
        setOverlayOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchInputRef.current?.focus(), 60);
  }, [searchOpen]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setSearchResults(data.results || []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const isActiveHref = (href: string) => {
    if (!href || href === "#") return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleMouseEnter = (id: number) => {
    if (dropdownTimerRef.current) clearTimeout(dropdownTimerRef.current);
    setOpenDropdownId(id);
  };

  const handleMouseLeave = () => {
    if (pinnedDropdownId !== null) return;
    dropdownTimerRef.current = setTimeout(() => setOpenDropdownId(null), 180);
  };

  const handleDropdownClick = (id: number) => {
    if (pinnedDropdownId === id) {
      setPinnedDropdownId(null);
      setOpenDropdownId(null);
    } else {
      setPinnedDropdownId(id);
      setOpenDropdownId(id);
    }
  };

  const activeOverlayItem =
    overlayItems.find((i) => i.key === activeOverlayKey) || overlayItems[0];
  const activePreview = activeOverlayItem?.children
    ? {
        eyebrow: isEn ? "Featured Visitor Menu" : "Menu Pilihan Pengunjung",
        description: isEn
          ? "Quick access to the documentation gallery, official contact form, social media channels, and Wanatera Customer Service."
          : "Akses cepat galeri dokumentasi, formulir kontak resmi, kanal sosial media, dan layanan Customer Service Wanatera.",
        links: activeOverlayItem.children,
      }
    : PREVIEW_DETAILS[lang][activeOverlayItem?.href || "/"] || PREVIEW_DETAILS[lang]["/"];

  return (
    <>
      <header
        ref={navRef}
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#F2F7F1]/95 backdrop-blur-md shadow-[0_8px_28px_rgba(9,74,45,0.09)] border-b border-[#CFE0D2]"
            : "bg-[#F2F7F1]"
        }`}
      >
        {/* Top Utility Strip */}
        <div
          className={`hidden lg:block transition-all duration-300 overflow-hidden bg-[#0D5E3A] text-[#E6F4EA] ${
            scrolled ? "max-h-0 opacity-0" : "max-h-9 opacity-100"
          }`}
        >
          <div className="mx-auto flex h-9 max-w-[1400px] items-center justify-between px-8 xl:px-12 text-[10.5px] font-bold uppercase tracking-[0.15em]">
            <span className="text-[#9DE852]">{settings.tagline_en}</span>
            <div className="flex items-center gap-6">
              <Link href="/artikel" className="hover:text-[#9DE852] transition-colors">
                {isEn ? "Publications" : "Publikasi"}
              </Link>
              <Link href="/dokumentasi" className="hover:text-[#9DE852] transition-colors">
                {isEn ? "Gallery" : "Galeri"}
              </Link>
              <Link href="/kebijakan" className="hover:text-[#9DE852] transition-colors">
                {isEn ? "Transparency" : "Transparansi"}
              </Link>
              <Link href="/kontak" className="hover:text-[#9DE852] transition-colors">
                {isEn ? "Contact" : "Kontak"}
              </Link>
            </div>
          </div>
        </div>

        {/* Main Header Bar */}
        <div className="mx-auto flex h-[72px] sm:h-[82px] max-w-[1400px] items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-8 xl:px-12">
          <Link
            href="/"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5E3A] rounded-xl shrink-0"
          >
            <BrandLogo
              logoUrl={settings.logo_url}
              shortName={settings.site_short_name}
              fullName={settings.site_name}
              variant="dark"
            />
          </Link>

          {/* Desktop Navigation + Language Toggle + Search + Harvard-style 3-Line Menu Trigger */}
          <div className="flex items-center gap-1.5 sm:gap-2 xl:gap-3 shrink-0">
            <nav className="hidden lg:flex items-center gap-1" aria-label={isEn ? "Main Navigation" : "Navigasi Utama"}>
              {displayNavItems.map((item) => {
                const hasChildren = item.is_dropdown === 1 || item.children.length > 0;
                const childActive = item.children.some((c) => isActiveHref(c.href));
                const active = isActiveHref(item.href) || childActive;

                if (hasChildren) {
                  const isOpen = openDropdownId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="relative"
                      onMouseEnter={() => handleMouseEnter(item.id)}
                      onMouseLeave={handleMouseLeave}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => handleDropdownClick(item.id)}
                        className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
                          active || isOpen
                            ? "text-[#094A2D] bg-[#DCECE0]"
                            : "text-[#0B2E20] hover:text-[#0D5E3A] hover:bg-[#E3F1E8]"
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#158051] transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div
                          className="animate-dropdown absolute right-0 top-[calc(100%+10px)] w-64 rounded-[22px] border border-[#CFE0D2] bg-white p-2.5 shadow-[0_22px_50px_rgba(9,74,45,0.16)]"
                          role="menu"
                        >
                          <div className="px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#158051] border-b border-[#E3EFE4] mb-1">
                            {isEn ? "For Visitors" : "Untuk Pengunjung"}
                          </div>
                          {item.children.map((child) => {
                            const cActive = isActiveHref(child.href);
                            return (
                              <Link
                                key={child.id}
                                href={child.href || "#"}
                                role="menuitem"
                                onClick={() => {
                                  setOpenDropdownId(null);
                                  setPinnedDropdownId(null);
                                }}
                                className={`group flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-[14px] font-medium transition-all ${
                                  cActive
                                    ? "bg-[#0D5E3A] text-white font-semibold"
                                    : "text-[#0B2E20] hover:bg-[#E3F1E8] hover:text-[#0D5E3A]"
                                }`}
                              >
                                <span>{child.label}</span>
                                <ArrowRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5" />
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.id}
                    href={item.href || "/"}
                    className={`group relative px-4 py-2 text-[14px] font-semibold transition-colors ${
                      active ? "text-[#0D5E3A]" : "text-[#0B2E20] hover:text-[#158051]"
                    }`}
                  >
                    {item.label}
                    <span
                      className={`pointer-events-none absolute left-4 right-4 bottom-0.5 h-[2.5px] rounded-full bg-[#6ED31A] transition-transform duration-250 origin-left ${
                        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            <LanguageToggle variant="header" />

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={
                isEn
                  ? "Search programs, publications, or policies"
                  : "Cari program, publikasi, atau kebijakan"
              }
              className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-[#0D5E3A]/45 text-[#0D5E3A] transition-all hover:bg-[#0D5E3A] hover:text-white cursor-pointer shrink-0"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            {/* 3-Line Menu Trigger — opens Harvard-style Full-Screen Emerald Editorial Overlay */}
            <button
              type="button"
              onClick={() => {
                setOverlayOpen(true);
                if (!activeOverlayKey && overlayItems[0]) {
                  setActiveOverlayKey(overlayItems[0].key);
                }
              }}
              aria-label={isEn ? "Open full-screen menu" : "Buka menu layar penuh"}
              aria-expanded={overlayOpen}
              className="inline-flex h-10 sm:h-11 items-center gap-2 rounded-full bg-[#0D5E3A] px-3 sm:px-4 text-white transition-all hover:bg-[#158051] shadow-sm cursor-pointer shrink-0"
            >
              <Menu className="h-4.5 w-4.5" />
              <span className="hidden sm:inline text-[12.5px] font-bold tracking-[0.08em] uppercase">
                Menu
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================
          HARVARD-STYLE FULL-SCREEN EDITORIAL MENU OVERLAY
          (Matches uploaded screenshot structure in luminous deep emerald!)
          ============================================================ */}
      {overlayOpen && (
        <div
          className="animate-harvard-overlay fixed inset-0 z-[95] flex flex-col bg-gradient-to-br from-[#073D25] via-[#0B5032] to-[#0D5E3A] text-[#F2F7F1] overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Navigasi Utama"
        >
          {/* Decorative soft botanical glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed right-0 bottom-0 h-[480px] w-[480px] rounded-full bg-[#6ED31A]/12 blur-[120px]"
          />

          {/* Top Bar: Logo Left • Close Circle Right */}
          <div className="relative flex items-center justify-between px-6 py-6 sm:px-12 sm:py-8">
            <Link
              href="/"
              onClick={() => setOverlayOpen(false)}
              className="focus:outline-none"
            >
              <BrandLogo
                logoUrl={settings.logo_url}
                shortName={settings.site_short_name}
                fullName={settings.site_name}
                variant="light"
              />
            </Link>

            <div className="flex items-center gap-3 sm:gap-4">
              <LanguageToggle variant="overlay" />
              <button
                type="button"
                onClick={() => setOverlayOpen(false)}
                className="group inline-flex items-center gap-2.5 sm:gap-3 text-[14.5px] font-medium text-[#E6F4EA] hover:text-white transition-colors cursor-pointer"
              >
                <span className="tracking-[0.02em] hidden sm:inline">
                  {isEn ? "Close" : "Tutup"}
                </span>
                <span className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/40 transition-all duration-300 group-hover:rotate-90 group-hover:border-[#6ED31A] group-hover:bg-[#6ED31A] group-hover:text-[#094A2D]">
                  <X className="h-5 w-5" />
                </span>
              </button>
            </div>
          </div>

          {/* Monumental Left Serif List + Subtle Vertical Divider + Right Interactive Panel */}
          <div className="relative flex-1 mx-auto w-full max-w-[1400px] px-6 sm:px-12 pb-12 pt-4 sm:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-start">
            {/* Left Column — Huge Harvard-style Editorial Serif Links */}
            <nav
              className="lg:col-span-5 lg:pr-12 lg:border-r lg:border-white/18 flex flex-col gap-3 sm:gap-4"
              aria-label="Navigasi Layar Penuh"
            >
              {overlayItems.map((item, idx) => {
                const isSelected = activeOverlayKey === item.key;
                const innerContent = (
                  <span
                    className={`relative inline-block font-serif text-[2.4rem] sm:text-[3.35rem] lg:text-[3.85rem] font-normal leading-[1.08] tracking-[-0.015em] transition-all duration-300 ${
                      isSelected ? "text-white" : "text-[#D3E9DC]/75 hover:text-white"
                    }`}
                  >
                    {item.label}
                    <span
                      className={`block h-[2.5px] bg-[#6ED31A] mt-1 transition-all duration-300 origin-left ${
                        isSelected ? "w-full scale-x-100 opacity-100" : "w-full scale-x-0 opacity-0"
                      }`}
                    />
                  </span>
                );

                return (
                  <div
                    key={item.key}
                    className="animate-menu-item"
                    style={{ animationDelay: `${100 + idx * 55}ms` }}
                    onMouseEnter={() => setActiveOverlayKey(item.key)}
                    onFocus={() => setActiveOverlayKey(item.key)}
                  >
                    {item.href && !item.children ? (
                      <Link
                        href={item.href}
                        onClick={() => setOverlayOpen(false)}
                        className="inline-block focus:outline-none"
                      >
                        {innerContent}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveOverlayKey(item.key)}
                        className="inline-block text-left focus:outline-none cursor-pointer"
                      >
                        {innerContent}
                      </button>
                    )}

                    {/* Mobile inline expanded submenu for touch ease */}
                    {isSelected && item.children && (
                      <div className="mt-3 ml-2 flex flex-col gap-2 lg:hidden">
                        {item.children.map((c) => (
                          <Link
                            key={c.href + c.label}
                            href={c.href}
                            onClick={() => setOverlayOpen(false)}
                            className="inline-flex items-center gap-2 text-[15px] text-[#B7E3C6] hover:text-white"
                          >
                            <ArrowRight className="h-3.5 w-3.5 text-[#6ED31A]" />
                            <span>{c.label}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Right Column — Dynamic Contextual Preview Panel (Desktop) */}
            <div className="hidden lg:flex lg:col-span-7 lg:pl-16 flex-col justify-between min-h-[420px]">
              <div key={activeOverlayKey} className="animate-panel-reveal space-y-7 max-w-xl">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#9DE852]">
                    {activePreview.eyebrow}
                  </p>
                  <p className="mt-3 text-[18px] leading-[1.7] text-[#E2F2E7]">
                    {activePreview.description}
                  </p>
                </div>

                <ul className="space-y-3 pt-4 border-t border-white/15">
                  {activePreview.links.map((lnk) => (
                    <li key={lnk.label}>
                      <Link
                        href={lnk.href}
                        onClick={() => setOverlayOpen(false)}
                        className="group inline-flex items-center gap-3 text-[17px] font-medium text-white/90 hover:text-[#9DE852] transition-colors"
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 group-hover:bg-[#6ED31A] group-hover:text-[#094A2D] transition-colors">
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                        <span>{lnk.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-[12.5px] text-[#B7D7C4]">
                <span>{isEn ? settings.tagline_en : settings.tagline_id}</span>
                <span>{settings.site_name}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[98] flex items-start justify-center bg-[#094A2D]/55 p-4 pt-20 sm:pt-28 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="animate-dropdown w-full max-w-2xl overflow-hidden rounded-[28px] bg-white border border-[#CFE0D2] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-6 py-4.5 border-b border-[#E3EFE4]">
              <Search className="h-5 w-5 text-[#0D5E3A] shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isEn
                    ? "Search WANATERA programs, publications, or policies..."
                    : "Cari program, publikasi, atau kebijakan WANATERA..."
                }
                className="flex-1 bg-transparent text-[15.5px] text-[#0B2E20] outline-none placeholder:text-[#5F766B]"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label={isEn ? "Close search" : "Tutup pencarian"}
                className="rounded-full p-1.5 hover:bg-[#E3F1E8] cursor-pointer"
              >
                <X className="h-5 w-5 text-[#0D5E3A]" />
              </button>
            </div>
            <div className="max-h-[55vh] overflow-y-auto p-3">
              {searchQuery.trim().length < 2 ? (
                <p className="px-4 py-6 text-center text-[13.5px] text-[#4C6559]">
                  {isEn ? (
                    <>
                      Type at least 2 characters (e.g., <strong>agroforestry</strong>,{" "}
                      <strong>farmer</strong>, or <strong>policy</strong>).
                    </>
                  ) : (
                    <>
                      Ketik minimal 2 karakter (misalnya: <strong>agroforestri</strong>,{" "}
                      <strong>petani</strong>, atau <strong>kebijakan</strong>).
                    </>
                  )}
                </p>
              ) : searching ? (
                <p className="px-4 py-6 text-center text-[13.5px] text-[#4C6559]">
                  {isEn ? "Searching..." : "Mencari..."}
                </p>
              ) : searchResults.length === 0 ? (
                <p className="px-4 py-6 text-center text-[13.5px] text-[#4C6559]">
                  {isEn
                    ? `No results found for "${searchQuery}".`
                    : `Tidak ada hasil untuk "${searchQuery}".`}
                </p>
              ) : (
                <ul className="space-y-1">
                  {searchResults.map((hit, i) => (
                    <li key={`${hit.href}-${i}`}>
                      <Link
                        href={hit.href}
                        onClick={() => setSearchOpen(false)}
                        className="group flex items-center justify-between gap-4 rounded-2xl px-4 py-3 hover:bg-[#E3F1E8] transition-colors"
                      >
                        <div>
                          <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#158051]">
                            {hit.type} • {hit.subtitle}
                          </span>
                          <p className="text-[14.5px] font-semibold text-[#0B2E20] mt-0.5">
                            {hit.title}
                          </p>
                        </div>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0D5E3A] text-white transition-transform group-hover:translate-x-0.5">
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
