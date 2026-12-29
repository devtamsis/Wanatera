import React from "react";
import type { Metadata } from "next";
import { Clock, Headphones, Mail, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { getContactSettings } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { localizeContactSettings } from "@/lib/i18n";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { FaqAccordion } from "@/components/FaqAccordion";
import { buildWhatsAppUrl } from "@/lib/media";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Service & Layanan Pengunjung",
  description:
    "Layanan pertanyaan, dukungan informasi program, kolaborasi, dan pengaduan resmi Yayasan Wanatani Sejahtera Indonesia.",
};

export default async function CustomerServicePage() {
  const lang = await getLocale();
  const rawContact = await getContactSettings(lang);
  const isEn = lang === "en";
  const contact = localizeContactSettings(rawContact, lang);
  const waUrl = buildWhatsAppUrl(
    contact.whatsapp,
    isEn
      ? "Hello Customer Service of Yayasan Wanatani Sejahtera Indonesia, I have a question."
      : "Halo Customer Service Yayasan Wanatani Sejahtera Indonesia, saya ingin bertanya."
  );

  return (
    <div className="bg-[var(--cream)]/35 min-h-screen">
      <PageHero
        eyebrow="FOR YOU! • Customer Service"
        title={contact.cs_title}
        description={contact.cs_description}
        breadcrumbLabel="Customer Service"
        imageUrl="/images/program-farmers.jpg"
      />

      <section className="py-18 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Inquiry Form */}
            <div className="lg:col-span-7">
              <ContactForm
                source="customer_service"
                title={isEn ? "Visitor Inquiry Form" : "Formulir Pertanyaan Pengunjung"}
                submitLabel={isEn ? "Send Message" : "Kirim Pesan"}
              />
            </div>

            {/* Service Info */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl border border-[var(--border-natural)] bg-[var(--forest)] p-7 sm:p-8 text-[#F8F5EE] shadow-md space-y-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12">
                    <Headphones className="h-5 w-5 text-[#B7D1BE]" />
                  </div>
                  <div>
                    <h2 className="font-serif text-xl font-medium">
                      {isEn ? "Service Commitment" : "Komitmen Layanan"}
                    </h2>
                    <p className="text-[12.5px] text-[#C5DACD]">
                      {isEn ? "Estimated response: " : "Estimasi tanggapan: "}
                      {contact.cs_response_time}
                    </p>
                  </div>
                </div>

                <div className="space-y-3.5 pt-2 text-[14px] text-[#DCE8E0]">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4.5 w-4.5 text-[#9DC3AA] shrink-0" />
                    <span>{contact.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MessageCircle className="h-4.5 w-4.5 text-[#9DC3AA] shrink-0" />
                    <span>{contact.whatsapp}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-4.5 w-4.5 text-[#9DC3AA] shrink-0" />
                    <span>{contact.office_hours}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4.5 w-4.5 text-[#9DC3AA] shrink-0 mt-0.5" />
                    <span>{contact.address}</span>
                  </div>
                </div>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F8F5EE] px-5 py-3 text-[13.5px] font-bold text-[var(--forest-deep)] hover:bg-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{isEn ? "Quick WhatsApp Chat" : "Chat Cepat WhatsApp"}</span>
                </a>
              </div>

              <div className="rounded-3xl border border-[var(--border-natural)] bg-white p-6 flex items-start gap-3.5">
                <ShieldCheck className="h-5 w-5 text-[var(--forest)] shrink-0 mt-0.5" />
                <p className="text-[13.5px] leading-relaxed text-[var(--ink-muted)]">
                  {isEn
                    ? "Every message submitted through this form is logged directly into the foundation's backend system with a reference code for easier follow-up."
                    : "Setiap pesan yang masuk melalui formulir ini dicatat langsung ke dalam sistem backend yayasan lengkap dengan kode referensi untuk mempermudah tindak lanjut."}
                </p>
              </div>
            </div>
          </div>

          {/* FAQ */}
          {contact.faqs && contact.faqs.length > 0 && (
            <div className="mt-20 max-w-4xl">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[var(--earth)]">
                {isEn ? "Frequently Asked Questions" : "Tanya Jawab Umum"}
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[var(--forest-deep)] mb-7">
                {isEn ? "Common Questions" : "Pertanyaan yang Sering Diajukan"}
              </h2>
              <FaqAccordion items={contact.faqs} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
