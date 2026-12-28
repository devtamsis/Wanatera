import React from "react";
import type { Metadata } from "next";
import { getPolicies } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { PageHero } from "@/components/PageHero";
import { PolicyList } from "@/components/PolicyList";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kebijakan Organisasi & Tata Kelola",
  description:
    "Repositori resmi kebijakan perlindungan lingkungan, keberlanjutan, pemberdayaan petani, transparansi, dan pedoman tata kelola Yayasan Wanatani Sejahtera Indonesia.",
};

export default async function KebijakanPage() {
  const [lang, policies] = await Promise.all([getLocale(), getPolicies(true)]);
  const isEn = lang === "en";

  return (
    <div className="bg-[#F2F7F1] min-h-screen">
      <PageHero
        eyebrow={isEn ? "Transparency & Governance" : "Transparansi & Tata Kelola"}
        title={isEn ? "Organizational Policies" : "Kebijakan Organisasi"}
        description={
          isEn
            ? "Written commitments of Yayasan Wanatani Sejahtera Indonesia upholding ethical standards, environmental protection, fair farmer empowerment, and public accountability."
            : "Komitmen tertulis Yayasan Wanatani Sejahtera Indonesia dalam menjaga standar etika, perlindungan lingkungan, pemberdayaan petani yang adil, serta akuntabilitas publik."
        }
        breadcrumbLabel={isEn ? "Policies" : "Kebijakan"}
        imageUrl="/images/program-conservation.jpg"
      />

      <section className="py-18 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <PolicyList items={policies} />
        </div>
      </section>
    </div>
  );
}
