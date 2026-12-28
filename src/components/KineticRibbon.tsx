"use client";

import React, { useEffect, useRef, useState } from "react";

interface KineticRibbonProps {
  items: string[];
}

/**
 * Scroll-scrubbed horizontal editorial typography band.
 * Moves smoothly left/right driven directly by window.scrollY.
 */
export function KineticRibbon({ items }: KineticRibbonProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [shiftX, setShiftX] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = (vh - rect.top) / (vh + rect.height);
      const clamped = Math.max(-0.5, Math.min(1.5, progress));
      setShiftX(Math.round((clamped - 0.5) * -280));
    };
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const repeated = [...items, ...items, ...items];

  return (
    <div
      ref={sectionRef}
      aria-hidden="true"
      className="relative overflow-hidden py-7 sm:py-9 bg-[#0D5E3A] text-[#E6F4EA] select-none border-y border-[#1A7D50]"
    >
      <div
        className="flex items-center gap-10 sm:gap-14 whitespace-nowrap will-change-transform"
        style={{ transform: `translate3d(${shiftX}px, 0, 0)` }}
      >
        {repeated.map((label, idx) => (
          <span key={idx} className="inline-flex items-center gap-10 sm:gap-14">
            <span className="font-serif italic text-[1.6rem] sm:text-[2.1rem] tracking-[-0.01em] text-[#F2F7F1]/92">
              {label}
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-[#6ED31A] shrink-0" />
          </span>
        ))}
      </div>
    </div>
  );
}
