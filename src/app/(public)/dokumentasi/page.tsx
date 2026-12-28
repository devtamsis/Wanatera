import React from "react";
import type { Metadata } from "next";
import { getDocumentation } from "@/lib/content";
import { getLocale } from "@/lib/i18n-server";
import { PageHero } from "@/components/PageHero";
import { GalleryGrid } from "@/components/GalleryGrid";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dokumentasi & Galeri",
  description:
    "Galeri foto dan video kegiatan petani, agroforestri, penanaman pohon, konservasi lingkungan, pelatihan edukasi, dan kegiatan organisasi Yayasan Wanatani Sejahtera Indonesia.",
};

export default async function DokumentasiPage() {
  const [lang, docs] = await Promise.all([getLocale(), getDocumentation()]);
  const isEn = lang === "en";

  return (
    <div className="bg-[#F2F7F1] min-h-screen">
      <PageHero
        eyebrow={isEn ? "FOR YOU! • Documentation" : "FOR YOU! • Dokumentasi"}
        title={isEn ? "Documentation & Activity Gallery" : "Dokumentasi & Galeri Kegiatan"}
        description={
          isEn
            ? "Field photos and videos capturing farmer mentoring, agroforestry gardens, tree planting, forest conservation, and community learning sessions."
            : "Kumpulan foto dan video lapangan dari pendampingan petani, kebun agroforestri, aksi penanaman pohon, konservasi hutan, serta sekolah lapang komunitas."
        }
        breadcrumbLabel={isEn ? "Documentation" : "Dokumentasi"}
        imageUrl="/images/program-rehabilitation.jpg"
      />

      <section className="py-18 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <GalleryGrid items={docs} showFilters={true} />
        </div>
      </section>
    </div>
  );
}
