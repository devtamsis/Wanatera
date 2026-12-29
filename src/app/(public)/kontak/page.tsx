import React from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getContactSettings } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { localizeContactSettings } from "@/lib/i18n";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { buildWhatsAppUrl, safeExternalHref } from "@/lib/media";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kontak Resmi",
  description:
    "Hubungi Yayasan Wanatani Sejahtera Indonesia untuk informasi program, kemitraan, dan kolaborasi pelestarian lingkungan.",
};

export default async function KontakPage() {
  const lang = await getLocale();
  const rawContact = await getContactSettings(lang);
  const isEn = lang === "en";
  const contact = localizeContactSettings(rawContact, lang);
  const waUrl = buildWhatsAppUrl(
    contact.whatsapp,
    isEn
      ? "Hello Yayasan Wanatani Sejahtera Indonesia, I would like to discuss further."
      : "Halo Yayasan Wanatani Sejahtera Indonesia, saya ingin berdiskusi lebih lanjut."
  );

  return (
    <div className="bg-[var(--cream)]/35 min-h-screen">
      <PageHero
        eyebrow={isEn ? "FOR YOU! • Contact" : "FOR YOU! • Kontak"}
        title={isEn ? "Contact Our Foundation" : "Hubungi Yayasan Kami"}
        description={
          isEn
            ? "We warmly welcome inquiries, discussions, and partnership opportunities supporting environmental conservation and farmer empowerment."
            : "Kami menyambut terbuka setiap pertanyaan, undangan diskusi, maupun penjajakan kolaborasi untuk pelestarian lingkungan dan pemberdayaan petani."
        }
        breadcrumbLabel={isEn ? "Contact" : "Kontak"}
        imageUrl="/images/about-community.jpg"
      />

      <section className="py-18 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Info Cards */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl border border-[var(--border-natural)] bg-white p-7 space-y-6 shadow-sm">
                <h2 className="font-serif text-2xl font-medium text-[var(--forest-deep)]">
                  {isEn ? "Official Contact Information" : "Informasi Kontak Resmi"}
                </h2>

                <div className="space-y-5 text-[14.5px]">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--sage-pale)] text-[var(--forest)]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--earth)]">
                        {isEn ? "Office Address" : "Alamat Kantor"}
                      </p>
                      <p className="mt-1 text-[var(--ink)] leading-relaxed">{contact.address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--sage-pale)] text-[var(--forest)]">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--earth)]">
                        {isEn ? "Official Email" : "Email Resmi"}
                      </p>
                      <a
                        href={`mailto:${contact.email}`}
                        className="mt-1 block font-semibold text-[var(--forest)] hover:underline"
                      >
                        {contact.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--sage-pale)] text-[var(--forest)]">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--earth)]">
                        {isEn ? "Phone & WhatsApp" : "Telepon & WhatsApp"}
                      </p>
                      <p className="mt-1 font-medium text-[var(--ink)]">{contact.whatsapp}</p>
                      <p className="text-[13px] text-[var(--ink-muted)]">{contact.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--sage-pale)] text-[var(--forest)]">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--earth)]">
                        {isEn ? "Office Hours" : "Jam Operasional"}
                      </p>
                      <p className="mt-1 text-[var(--ink)]">{contact.office_hours}</p>
                    </div>
                  </div>
                </div>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[var(--forest-mid)] px-6 py-3.5 text-[14px] font-semibold text-white hover:bg-[var(--forest)] transition-colors"
                >
                  <MessageCircle className="h-4.5 w-4.5" />
                  <span>{isEn ? "Chat on WhatsApp" : "Hubungi via WhatsApp"}</span>
                </a>
              </div>

              {contact.maps_embed_url && (
                <div className="overflow-hidden rounded-3xl border border-[var(--border-natural)] bg-white shadow-sm">
                  <iframe
                    src={safeExternalHref(contact.maps_embed_url)}
                    title={
                      isEn
                        ? "Location of Yayasan Wanatani Sejahtera Indonesia"
                        : "Lokasi Yayasan Wanatani Sejahtera Indonesia"
                    }
                    className="h-64 w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  {contact.maps_link_url && (
                    <div className="px-5 py-3 text-right border-t border-[var(--cream-warm)]">
                      <a
                        href={safeExternalHref(contact.maps_link_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[13px] font-semibold text-[var(--forest)] hover:underline"
                      >
                        {isEn ? "Open in Google Maps →" : "Buka di Google Maps →"}
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <ContactForm
                source="kontak"
                title={isEn ? "Message & Collaboration Form" : "Formulir Pesan & Kolaborasi"}
                submitLabel={isEn ? "Send Message" : "Kirim Pesan"}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
