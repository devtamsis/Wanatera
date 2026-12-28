import React from "react";

interface BrandLogoProps {
  logoUrl?: string;
  shortName?: string;
  fullName?: string;
  variant?: "dark" | "light";
  compact?: boolean;
}

export function BrandLogo({
  logoUrl,
  shortName = "WANATERA",
  fullName = "Yayasan Wanatani Sejahtera Indonesia",
  variant = "dark",
  compact = false,
}: BrandLogoProps) {
  const isLight = variant === "light";

  // Custom uploaded logo override from Admin Settings
  if (logoUrl) {
    return (
      <div className="flex items-center gap-3 select-none shrink-0">
        <img
          src={logoUrl}
          alt={`${shortName} — ${fullName}`}
          className="h-11 sm:h-12 w-auto object-contain rounded-lg shrink-0"
        />
      </div>
    );
  }

  // Official WANATERA logo on light backgrounds (Navbar, Admin Login right panel)
  if (!isLight) {
    if (compact) {
      return (
        <img
          src="/images/logo-wanatera-mark.png"
          alt={`${shortName} — ${fullName}`}
          className="h-10 w-10 object-contain shrink-0 select-none"
        />
      );
    }
    return (
      <div className="flex items-center select-none shrink-0">
        <img
          src="/images/logo-wanatera.png"
          alt={`${shortName} — ${fullName}`}
          className="h-[38px] sm:h-[52px] md:h-[56px] w-auto object-contain max-w-[148px] sm:max-w-[260px]"
        />
      </div>
    );
  }

  // Official WANATERA logo on dark emerald backgrounds (Footer, Harvard Menu Overlay, Admin Sidebar)
  return (
    <div className="inline-flex items-center select-none shrink-0 rounded-2xl bg-[#F2F7F1] px-3.5 py-2 shadow-sm ring-1 ring-white/25">
      <img
        src="/images/logo-wanatera.png"
        alt={`${shortName} — ${fullName}`}
        className="h-[36px] sm:h-[42px] w-auto object-contain max-w-[180px] sm:max-w-[215px]"
      />
    </div>
  );
}
