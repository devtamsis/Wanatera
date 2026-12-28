"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    let sid = "";
    try {
      sid = sessionStorage.getItem("wnt_sid") || "";
      if (!sid) {
        sid = Math.random().toString(36).slice(2) + Date.now().toString(36);
        sessionStorage.setItem("wnt_sid", sid);
      }
    } catch {
      sid = "anon";
    }

    fetch("/api/analytics/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname, sid }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
