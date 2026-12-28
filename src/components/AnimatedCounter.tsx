"use client";

import React, { useEffect, useRef, useState } from "react";
import { formatNumberID } from "@/lib/media";

interface AnimatedCounterProps {
  start?: number;
  target: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

/**
 * Scroll-Triggered Downward Digit Roller (Odometer)
 * - Stays at start value until the user ACTUALLY scrolls AND the element enters viewport.
 * - Counts smoothly from start -> target while each digit rolls vertically DOWNWARD
 *   like a refined mechanical editorial counter.
 */
export function AnimatedCounter({
  start = 0,
  target,
  suffix = "+",
  durationMs = 2000,
  className = "",
}: AnimatedCounterProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [activated, setActivated] = useState(false);
  const [displayValue, setDisplayValue] = useState<number>(start);
  const hasScrolledRef = useRef(false);
  const isInViewRef = useRef(false);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const triggerIfReady = () => {
      if (hasAnimatedRef.current) return;
      if (!isInViewRef.current || !hasScrolledRef.current) return;
      hasAnimatedRef.current = true;
      setActivated(true);

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        setDisplayValue(target);
        return;
      }

      const startTime = performance.now();
      const delta = target - start;
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3.2);
        setDisplayValue(Math.round(start + delta * eased));
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          setDisplayValue(target);
        }
      };
      requestAnimationFrame(tick);
    };

    if (window.scrollY > 40) {
      hasScrolledRef.current = true;
    }

    const onScroll = () => {
      if (window.scrollY > 40) {
        hasScrolledRef.current = true;
        triggerIfReady();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            isInViewRef.current = true;
            triggerIfReady();
          }
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [start, target, durationMs]);

  const formattedFinal = formatNumberID(target);
  const formattedCurrent = formatNumberID(displayValue);
  const chars = formattedCurrent.split("");

  // Mechanical downward-rolling strip per digit once activated
  return (
    <span
      ref={containerRef}
      aria-label={`${formattedFinal}${suffix}`}
      className={`inline-flex items-baseline tabular-nums ${className}`}
    >
      <span className="sr-only">
        {formattedFinal}
        {suffix}
      </span>
      <span aria-hidden="true" className="inline-flex items-center">
        {chars.map((ch, idx) => {
          const isDigit = ch >= "0" && ch <= "9";
          if (!isDigit) {
            return (
              <span key={`sep-${idx}`} className="inline-block">
                {ch}
              </span>
            );
          }
          const digit = Number(ch);
          return (
            <span key={`d-${idx}-${chars.length}`} className="odometer-reel">
              <span
                className="odometer-strip"
                style={{
                  // Column-reverse: 0 is bottom, 9 is top — increasing digit shifts strip DOWNWARD!
                  transform: `translate3d(0, ${digit * 10}%, 0)`,
                  transition: activated
                    ? "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)"
                    : "none",
                }}
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <span key={n} className="odometer-cell">
                    {n}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
      <span>{suffix}</span>
    </span>
  );
}
