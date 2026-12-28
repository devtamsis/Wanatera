"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?:
    | "fade-up"
    | "fade-in"
    | "image"
    | "aperture"
    | "curtain"
    | "arc-card"
    | "slide-left"
    | "slide-right";
  delay?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  variant = "fade-up",
  delay = 0,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -48px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const variantClass =
    variant === "aperture"
      ? "reveal-aperture"
      : variant === "curtain"
      ? "reveal-curtain"
      : variant === "arc-card"
      ? "reveal-arc-card"
      : variant === "image"
      ? "reveal-image"
      : variant === "fade-in"
      ? "reveal-fade-in"
      : variant === "slide-left"
      ? "reveal-slide-left"
      : variant === "slide-right"
      ? "reveal-slide-right"
      : "reveal-fade-up";

  return (
    <div
      ref={ref}
      className={`${variantClass} ${visible ? "is-visible" : ""} ${className}`}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
