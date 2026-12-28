"use client";

import React, { useState } from "react";
import { Trees, Sprout, Droplets, Bug, Users } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

const LAYERS_BY_LANG = {
  id: [
    {
      id: "canopy",
      label: "Pepohonan & Kanopi",
      icon: Trees,
      description:
        "Pohon berkayu asli dan pohon penaung bertajuk tinggi menjaga iklim mikro, menyerap karbon dioksida, serta melindungi tanah dari hempasan hujan deras.",
      benefit: "Perlindungan iklim mikro & serapan karbon",
    },
    {
      id: "crops",
      label: "Tanaman Pertanian",
      icon: Sprout,
      description:
        "Komoditas bernilai ekonomi seperti kopi, kakao, lada, buah, dan tanaman pangan tumbuh berdampingan di strata menengah dan bawah untuk ketahanan ekonomi.",
      benefit: "Hasil panen beragam sepanjang tahun",
    },
    {
      id: "soil",
      label: "Tanah & Tata Air",
      icon: Droplets,
      description:
        "Serasah daun dan jaringan perakaran berlapis memperkaya bahan organik tanah, meningkatkan infiltrasi air hujan, serta mencegah erosi dan kekeringan.",
      benefit: "Kesuburan tanah & cadangan air desa",
    },
    {
      id: "biodiversity",
      label: "Keanekaragaman Hayati",
      icon: Bug,
      description:
        "Struktur kebun menyerupai hutan menjadi habitat alami burung pemakan hama, serangga penyerbuk, dan mikroorganisme penting bagi kesehatan ekosistem.",
      benefit: "Keseimbangan ekosistem & penyerbukan alami",
    },
    {
      id: "human",
      label: "Alam & Manusia",
      icon: Users,
      description:
        "Petani mengelola lahan secara bijak dengan pengetahuan lokal dan riset terapan, menciptakan relasi harmonis antara kesejahteraan manusia dan kelestarian hutan.",
      benefit: "Kemandirian petani & penjaga lanskap",
    },
  ],
  en: [
    {
      id: "canopy",
      label: "Trees & Canopy",
      icon: Trees,
      description:
        "Native woody trees and tall shade species regulate microclimates, sequester carbon dioxide, and shield soil from heavy rainfall impact.",
      benefit: "Microclimate protection & carbon storage",
    },
    {
      id: "crops",
      label: "Agricultural Crops",
      icon: Sprout,
      description:
        "High-value commodities such as coffee, cocoa, pepper, fruit, and food crops thrive across middle and understory strata for resilient incomes.",
      benefit: "Diversified harvests year-round",
    },
    {
      id: "soil",
      label: "Soil & Water",
      icon: Droplets,
      description:
        "Leaf litter and layered root networks enrich soil organic matter, improve rainwater infiltration, and prevent erosion and drought.",
      benefit: "Soil fertility & village water reserves",
    },
    {
      id: "biodiversity",
      label: "Biodiversity",
      icon: Bug,
      description:
        "Forest-like garden structure shelters pest-controlling birds, pollinators, and vital microorganisms supporting ecosystem health.",
      benefit: "Ecological balance & natural pollination",
    },
    {
      id: "human",
      label: "Nature & People",
      icon: Users,
      description:
        "Farmers steward land wisely through local knowledge and applied science, creating harmony between human prosperity and forest conservation.",
      benefit: "Farmer self-reliance & landscape stewardship",
    },
  ],
};

export function WanataniDiagram({ customDiagramUrl }: { customDiagramUrl?: string }) {
  const { lang } = useLanguage();
  const isEn = lang === "en";
  const LAYERS = LAYERS_BY_LANG[lang];
  const [activeId, setActiveId] = useState<string>("canopy");
  const active = LAYERS.find((l) => l.id === activeId) || LAYERS[0];

  return (
    <div className="rounded-[32px] border border-[var(--border-natural)] bg-[#FBF9F2] p-6 sm:p-9 lg:p-10 shadow-[0_14px_40px_rgba(11,41,27,0.05)]">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0CC] pb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1D8015]">
            {isEn ? "Ecological System Illustration" : "Ilustrasi Sistem Ekologi"}
          </p>
          <h3 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#0D2329]">
            {isEn ? "Agroforestry Land Strata" : "Strata Lahan Agroforestri"}
          </h3>
        </div>
        <span className="rounded-full bg-[#EDF2E5] border border-[#DCE4D0] px-4 py-1.5 text-[11.5px] font-bold text-[#14422C]">
          {isEn ? "Select a layer to explore" : "Pilih lapisan untuk eksplorasi"}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-[24px] border border-[#E2DCC8] bg-white">
        {customDiagramUrl ? (
          <img
            src={customDiagramUrl}
            alt="Ilustrasi sistem agroforestri Wanatera"
            className="w-full h-auto max-h-[380px] object-contain"
          />
        ) : (
          <svg
            viewBox="0 0 900 420"
            className="w-full h-auto block"
            role="img"
            aria-label="Diagram interaktif ekosistem agroforestri multi-strata"
          >
            <defs>
              <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EEF5E8" />
                <stop offset="100%" stopColor="#FBF9F2" />
              </linearGradient>
              <linearGradient id="soilGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7A5236" />
                <stop offset="35%" stopColor="#5D3E29" />
                <stop offset="100%" stopColor="#3B2618" />
              </linearGradient>
              <linearGradient id="waterGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#4F97AA" />
                <stop offset="100%" stopColor="#2F7286" />
              </linearGradient>
            </defs>

            <rect x="0" y="0" width="900" height="275" fill="url(#skyGrad)" />
            <circle cx="765" cy="74" r="42" fill="#EFE4C4" opacity="0.88" />
            <path d="M0 245 Q190 190 380 230 T740 215 Q820 205 900 225 L900 278 L0 278 Z" fill="#DDE6D6" />
            <path d="M0 262 Q240 220 480 250 T900 242 L900 280 L0 280 Z" fill="#C9D8BF" />

            <g
              onClick={() => setActiveId("canopy")}
              className="cursor-pointer"
              opacity={activeId === "canopy" || activeId === "human" ? 1 : 0.72}
            >
              <rect x="132" y="110" width="22" height="168" rx="6" fill="#5A3F2B" />
              <ellipse cx="143" cy="95" rx="88" ry="52" fill="#14422C" />
              <ellipse cx="102" cy="112" rx="48" ry="32" fill="#1D593C" />
              <ellipse cx="185" cy="108" rx="52" ry="34" fill="#2A7544" />
              <rect x="528" y="96" width="26" height="182" rx="7" fill="#5A3F2B" />
              <ellipse cx="541" cy="84" rx="108" ry="58" fill="#14422C" />
              <ellipse cx="485" cy="105" rx="58" ry="34" fill="#2A7544" />
              <ellipse cx="600" cy="102" rx="60" ry="36" fill="#1D593C" />
            </g>

            <g
              onClick={() => setActiveId("biodiversity")}
              className="cursor-pointer"
              opacity={activeId === "biodiversity" ? 1 : 0.8}
            >
              <path d="M300 72 Q310 62 320 72 Q330 62 340 72" stroke="#14422C" strokeWidth="2.8" fill="none" strokeLinecap="round" />
              <path d="M350 96 Q357 89 364 96 Q371 89 378 96" stroke="#52796F" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              <circle cx="425" cy="166" r="5" fill="#73B209" />
              <circle cx="432" cy="162" r="4" fill="#C47D3B" />
              <circle cx="290" cy="188" r="4" fill="#D9A84E" />
              <circle cx="296" cy="185" r="3" fill="#E8C272" />
            </g>

            <g
              onClick={() => setActiveId("crops")}
              className="cursor-pointer"
              opacity={activeId === "crops" ? 1 : 0.78}
            >
              <rect x="275" y="198" width="12" height="80" rx="4" fill="#6D4B32" />
              <ellipse cx="281" cy="188" rx="46" ry="34" fill="#3B8548" />
              <circle cx="268" cy="192" r="4.5" fill="#C8523A" />
              <circle cx="294" cy="184" r="4.5" fill="#C8523A" />
              <circle cx="282" cy="202" r="4" fill="#D86A4E" />
              <rect x="688" y="192" width="14" height="86" rx="4" fill="#6D4B32" />
              <ellipse cx="695" cy="182" rx="52" ry="38" fill="#5D9E14" />
              <ellipse cx="692" cy="222" rx="6" ry="10" fill="#D49A3A" />
              <ellipse cx="705" cy="214" rx="5.5" ry="9" fill="#B56F2A" />
              {[60, 88, 210, 232, 352, 382, 412, 442, 608, 635, 765, 795, 825].map((x) => (
                <path
                  key={x}
                  d={`M${x} 276 Q${x - 10} 252 ${x - 2} 244 Q${x + 6} 256 ${x} 276 Z M${x} 276 Q${x + 12} 254 ${x + 18} 250 Q${x + 12} 266 ${x} 276 Z`}
                  fill="#6FA815"
                />
              ))}
            </g>

            <g
              onClick={() => setActiveId("human")}
              className="cursor-pointer"
              opacity={activeId === "human" ? 1 : 0.85}
            >
              <polygon points="396,210 426,193 456,210" fill="#B68B56" />
              <circle cx="426" cy="219" r="9" fill="#8C6239" />
              <path d="M412 276 L416 232 Q426 227 436 232 L440 276 Z" fill="#0D2D3D" />
              <rect x="442" y="246" width="22" height="17" rx="4" fill="#A67C4E" />
            </g>

            <g onClick={() => setActiveId("soil")} className="cursor-pointer">
              <rect x="0" y="274" width="900" height="146" fill="url(#soilGrad)" />
              <path d="M0 274 Q150 268 300 276 T600 274 T900 275 L900 292 L0 292 Z" fill="#46682E" />
              <g stroke="#C6A98D" fill="none" strokeLinecap="round" opacity={activeId === "soil" ? 0.95 : 0.65}>
                <path d="M143 278 C140 315 112 342 78 364" strokeWidth="4" />
                <path d="M143 278 C148 320 175 352 214 378" strokeWidth="4" />
                <path d="M143 278 C143 328 135 362 128 388" strokeWidth="2.6" />
                <path d="M281 278 C278 305 262 325 244 338" strokeWidth="2.8" />
                <path d="M281 278 C286 308 302 328 324 342" strokeWidth="2.8" />
                <path d="M541 278 C532 322 492 356 452 378" strokeWidth="4.5" />
                <path d="M541 278 C550 326 588 358 632 384" strokeWidth="4.5" />
                <path d="M541 278 C540 336 534 368 548 396" strokeWidth="2.8" />
                <path d="M695 278 C692 308 674 332 652 346" strokeWidth="2.8" />
                <path d="M695 278 C702 312 726 334 756 350" strokeWidth="2.8" />
              </g>
              <path
                d="M0 388 Q180 374 360 388 T720 382 Q810 378 900 388 L900 420 L0 420 Z"
                fill="url(#waterGrad)"
                opacity="0.72"
              />
              {[180, 340, 480, 620, 770].map((x, idx) => (
                <path
                  key={x}
                  d={`M${x} ${304 + (idx % 2) * 18} Q${x + 6} ${316 + (idx % 2) * 18} ${x} ${320 + (idx % 2) * 18} Q${x - 6} ${316 + (idx % 2) * 18} ${x} ${304 + (idx % 2) * 18} Z`}
                  fill="#8AC4D6"
                  opacity={activeId === "soil" ? 0.95 : 0.45}
                />
              ))}
            </g>

            <g className="text-[11px] font-bold">
              <rect x="28" y="24" width="118" height="26" rx="13" fill={activeId === "canopy" ? "#7BC100" : "#FFFFFF"} stroke="#C9D8CD" />
              <text x="87" y="41" textAnchor="middle" fill={activeId === "canopy" ? "#0B291B" : "#14422C"}>
                {isEn ? "Canopy Trees" : "Pohon Kanopi"}
              </text>
              <rect x="708" y="128" width="142" height="26" rx="13" fill={activeId === "crops" ? "#7BC100" : "#FFFFFF"} stroke="#C9D8CD" />
              <text x="779" y="145" textAnchor="middle" fill={activeId === "crops" ? "#0B291B" : "#14422C"}>
                {isEn ? "Coffee, Cocoa & Crops" : "Kopi, Kakao & Pangan"}
              </text>
              <rect x="24" y="316" width="148" height="26" rx="13" fill={activeId === "soil" ? "#7BC100" : "#FFFFFF"} stroke="#C6A98D" />
              <text x="98" y="333" textAnchor="middle" fill={activeId === "soil" ? "#0B291B" : "#5D3E29"}>
                {isEn ? "Roots & Soil Water" : "Akar & Tata Air Tanah"}
              </text>
              <rect x="710" y="316" width="158" height="26" rx="13" fill={activeId === "biodiversity" ? "#7BC100" : "#FFFFFF"} stroke="#B7CEC2" />
              <text x="789" y="333" textAnchor="middle" fill={activeId === "biodiversity" ? "#0B291B" : "#14422C"}>
                {isEn ? "Biodiversity & Fauna" : "Biodiversitas & Fauna"}
              </text>
            </g>
          </svg>
        )}
      </div>

      {/* Crisp Instant Active Pill Tabs (fixes previous mid-transition ambiguity) */}
      <div className="mt-6 flex flex-wrap gap-2">
        {LAYERS.map((layer) => {
          const Icon = layer.icon;
          const isActive = layer.id === activeId;
          return (
            <button
              key={layer.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveId(layer.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4.5 py-2.5 text-[13px] font-bold cursor-pointer ${
                isActive
                  ? "bg-[#7BC100] text-[#0B291B] border border-[#7BC100] shadow-xs"
                  : "bg-white text-[#14422C] border border-[#DDD8C5] hover:border-[#7BC100]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{layer.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 rounded-[24px] bg-white border border-[#E5E0CC] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="max-w-2xl">
          <h4 className="text-xl font-semibold text-[#0D2329]">{active.label}</h4>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#465752]">
            {active.description}
          </p>
        </div>
        <div className="shrink-0 rounded-2xl bg-[#14422C] px-4.5 py-3 text-[12.5px] font-semibold text-[#F5F2E4] max-w-[230px]">
          {active.benefit}
        </div>
      </div>
    </div>
  );
}
