"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Headphones, Mail, MessageCircle, X } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import type { ContactSettings } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/media";

interface CustomerServiceWidgetProps {
  contact: ContactSettings;
}

export function CustomerServiceWidget({ contact }: CustomerServiceWidgetProps) {
  const { lang } = useLanguage();
  const isEn = lang === "en";
  const [open, setOpen] = useState(false);

  if (!contact.cs_widget_enabled) {
    return null;
  }

  const hasWhatsApp = Boolean(contact.whatsapp && contact.whatsapp.replace(/\D/g, "").length >= 8);
  const waUrl = hasWhatsApp
    ? buildWhatsAppUrl(
        contact.whatsapp,
        isEn
          ? "Hello WANATERA Customer Service, I would like to ask a question."
          : "Halo Customer Service WANATERA, saya ingin bertanya."
      )
    : "";

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label="Customer Service"
          className="w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[26px] border border-[#CFE0D2] bg-white shadow-[0_24px_56px_rgba(9,74,45,0.22)] animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          <div className="flex items-start justify-between gap-3 bg-gradient-to-br from-[#094A2D] to-[#158051] px-5 py-4 text-white">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#6ED31A] text-[#094A2D]">
                <Headphones className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#9DE852]">
                  {isEn ? "Support Desk" : "Layanan Pengunjung"}
                </p>
                <h2 className="text-[15px] font-semibold leading-snug truncate">
                  {contact.cs_title || "Customer Service"}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={isEn ? "Hide Customer Service" : "Sembunyikan Customer Service"}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/25 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-5 space-y-4">
            <p className="text-[13.5px] leading-relaxed text-[#3E594D]">
              {contact.cs_description}
            </p>

            {contact.cs_response_time && (
              <div className="flex items-center gap-2 rounded-xl bg-[#EEF6F0] px-3.5 py-2 text-[12px] font-semibold text-[#0D5E3A]">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {isEn ? "Response time: " : "Estimasi respon: "}
                  {contact.cs_response_time}
                </span>
              </div>
            )}

            <div className="space-y-2">
              {hasWhatsApp && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-between rounded-xl border border-[#CFE0D2] bg-[#F6FAF5] px-4 py-2.5 text-[13px] font-semibold text-[#094A2D] hover:bg-[#E3F1E8] transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <MessageCircle className="h-4 w-4 text-[#158051]" />
                    <span>WhatsApp</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#158051]" />
                </a>
              )}

              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex w-full items-center justify-between rounded-xl border border-[#CFE0D2] bg-[#F6FAF5] px-4 py-2.5 text-[13px] font-semibold text-[#094A2D] hover:bg-[#E3F1E8] transition-colors"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Mail className="h-4 w-4 shrink-0 text-[#158051]" />
                    <span className="truncate">{contact.email}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#158051]" />
                </a>
              )}

              <Link
                href="/customer-service"
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-between rounded-xl bg-[#0D5E3A] px-4 py-3 text-[13px] font-bold text-white hover:bg-[#158051] transition-colors"
              >
                <span>{isEn ? "Open Inquiry Form" : "Buka Formulir Pertanyaan"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={
          open
            ? isEn
              ? "Minimize Customer Service"
              : "Tutup Customer Service"
            : isEn
            ? "Open Customer Service"
            : "Buka Customer Service"
        }
        className="group inline-flex items-center gap-2.5 rounded-full border border-[#094A2D]/10 bg-[#0D5E3A] pl-4 pr-3 py-2.5 text-[13px] font-bold text-white shadow-[0_12px_30px_rgba(9,74,45,0.28)] transition-all duration-250 hover:-translate-y-0.5 hover:bg-[#158051] cursor-pointer"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6ED31A] text-[#094A2D] transition-transform duration-200 group-hover:scale-105">
          {open ? <X className="h-4 w-4" /> : <Headphones className="h-4 w-4" />}
        </span>
        <span className="pr-1">{open ? (isEn ? "Close" : "Tutup") : "Customer Service"}</span>
      </button>
    </div>
  );
}
