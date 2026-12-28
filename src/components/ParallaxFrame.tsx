"use client";

import React, { useEffect, useRef, useState } from "react";

interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  speed?: number; // subtle px offset range
}

export function ParallaxFrame({
  children,
  className = "",
  speed = 26,
}: ParallaxFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const center = rect.top + rect.height / 2;
      const ratio = (center - vh / 2) / vh; // roughly -1 to 1
      const clamped = Math.max(-1, Math.min(1, ratio));
      setOffsetY(Math.round(clamped * speed * -1 * 10) / 10);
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
  }, [speed]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <div
        style={{
          transform: `translate3d(0, ${offsetY}px, 0) scale(1.07)`,
          willChange: "transform",
        }}
        className="h-full w-full transition-transform duration-150 ease-out"
      >
        {children}
      </div>
    </div>
  );
}
