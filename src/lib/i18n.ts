import type {
  AboutPageContent,
  ArticleItem,
  ContactSettings,
  DocumentationItem,
  HomeSectionContent,
  NavItemTree,
  PolicyItem,
  ProgramItem,
  SiteSettings,
  SocialLink,
  StatisticItem,
  TeamMember,
} from "./types";

export type Locale = "id" | "en";
export const LANG_COOKIE = "wanatera_lang";

export function normalizeLocale(value?: string | null): Locale {
  return value === "id" ? "id" : "en";
}

export function formatLocalizedDate(dateStr: string, lang: Locale): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

const NAV_LABEL_EN: Record<string, string> = {
  BERANDA: "HOME",
  TENTANG: "ABOUT",
  PROGRAM: "PROGRAMS",
  KEBIJAKAN: "POLICIES",
  "FOR YOU!": "FOR YOU!",
  Dokumentasi: "Documentation",
  Kontak: "Contact",
  "Sosial Media": "Social Media",
  "Customer Service": "Customer Service",
  Publikasi: "Publications",
};

export function localizeNavItems(items: NavItemTree[], lang: Locale): NavItemTree[] {
  if (lang === "id") return items;
  return items.map((item) => ({
    ...item,
    label: NAV_LABEL_EN[item.label] || item.label,
    children: item.children.map((c) => ({
      ...c,
      label: NAV_LABEL_EN[c.label] || c.label,
    })),
  }));
}

export function localizeSiteSettings(settings: SiteSettings, lang: Locale): SiteSettings {
  if (lang === "id") return settings;
  return {
    ...settings,
    footer_description:
      "Wanatera is a non-profit organization partnering with smallholder farmers in Indonesia through structured training, mentoring, capacity building, forest restoration planting, and local commodity market facilitation.",
    meta_description:
      "Wanatera (Wanatani Sejahtera Indonesia) is a non-profit organization working with smallholder farmers in Indonesia through training, mentoring, capacity building, planting, and agricultural market access.",
  };
}

export function localizeHomeContent(home: HomeSectionContent, lang: Locale): HomeSectionContent {
  if (lang === "id") return home;
  return {
    ...home,
    hero_eyebrow: "YAYASAN WANATANI SEJAHTERA INDONESIA",
    hero_title: "WANATERA — Resilient & Sustainable.",
    hero_description:
      "Wanatera is a non-profit organization that works hand in hand with smallholder farmers in Indonesia through structured programs — non-commercial activities such as training, mentoring, and capacity building that complement commercial offtake and planting carried out by local farmers.",
    hero_cta_primary_text: "Get to Know Us",
    hero_cta_secondary_text: "Explore Programs",
    stats_note:
      "Note: initial statistics are demonstration figures and must be updated with verified actual data via the Admin Dashboard prior to official publication.",
    about_eyebrow: "INTRODUCTION",
    about_title: "About Wanatani Sejahtera Indonesia (Wanatera)",
    about_paragraphs: [
      "Wanatera is a non-profit organization that works hand in hand with smallholder farmers in Indonesia through structured programs.",
      "It runs non-commercial activities, such as training, mentoring, and capacity building, which complement the commercial offtake and planting activities carried out by local farmers.",
      "Together with its consortium partners, Wanatera has been implementing community empowerment initiatives for forest farmers to restore landscapes and grow rural income.",
    ],
    programs_eyebrow: "OUR WORKS",
    programs_title: "Five Core Programs for Landscape Restoration & Farmers",
    programs_description:
      "Wanatera, together with its consortium partners, has been implementing community empowerment initiatives for forest farmers through five structured programs.",
    wanatani_eyebrow: "AGROFORESTRY / WANATERA",
    wanatani_title: "Wanatera: Harmony Between Nature and Life.",
    wanatani_paragraphs: [
      "Agroforestry is a land-management approach that integrates woody trees with agricultural crops and surrounding ecological components.",
      "This system strengthens land productivity, preserves soil fertility, builds climate resilience, and sustains farmers' livelihoods over the long term.",
    ],
    farmer_eyebrow: "FARMER EMPOWERMENT",
    farmer_title: "Empowered Farmers, Protected Landscapes.",
    farmer_paragraphs: [
      "We believe smallholder farmers are central stewards of Indonesia's forests and landscapes.",
      "Through Training, Mentoring, Capacity Building, offtake systems, and fair market access, farmers are equipped to cultivate their land productively and sustainably.",
    ],
    gallery_eyebrow: "FIELD DOCUMENTATION",
    gallery_title: "Footprints Across Indonesia's Landscapes",
    gallery_description:
      "Visual records of farmer mentoring, multi-strata agroforestry gardens, native tree planting, and community field learning.",
    articles_eyebrow: "PUBLICATIONS & NEWS",
    articles_title: "Insights, Field Notes & Latest Updates",
    articles_description:
      "Applied insights, partner farmer stories, and environmental conservation updates across our assisted landscapes.",
    cta_eyebrow: "SUSTAINABLE COLLABORATION",
    cta_title: "Let's Grow Together for a Greener Future.",
    cta_description:
      "Together with governments, donors, the private sector, communities, and local farmers, let's build thriving and resilient landscapes across Indonesia.",
    cta_primary_text: "Contact Us",
    cta_secondary_text: "Join Our Collaboration",
  };
}

export function localizeAboutContent(about: AboutPageContent, lang: Locale): AboutPageContent {
  if (lang === "id") return about;
  return {
    ...about,
    profile_title: "Wanatani Sejahtera Indonesia (Wanatera)",
    profile_intro:
      "Wanatera is a non-profit organization that works hand in hand with smallholder farmers in Indonesia through structured programs.",
    profile_body: [
      "Wanatera runs non-commercial activities, such as training, mentoring, and capacity building, which complement the commercial offtake and planting activities carried out by local farmers.",
      'Guided by "Empowering People Restoring Landscapes", Wanatera, together with its consortium partners, has been implementing community empowerment initiatives for forest farmers.',
      "Through multi-stakeholder partnerships with government, donors, and the private sector, Wanatera advances climate-resilient agroforestry while facilitating access to resources, financing, and fair markets.",
    ],
    history_title: "Commitments & Core Pillars",
    history_intro:
      "Building a collaborative ecosystem that connects forest area restoration with the prosperity of smallholder farmers in Indonesia.",
    history_milestones: [
      {
        year: "01",
        title: "Training",
        description:
          "Technical grounding in sustainable cultivation, land stewardship, and agroforestry practices for local farmers.",
      },
      {
        year: "02",
        title: "Mentoring",
        description:
          "Continuous on-the-ground accompaniment to ensure best-practice adoption and stronger farmer groups.",
      },
      {
        year: "03",
        title: "Capacity Building",
        description:
          "Strengthening farmer institutions, organizational governance, and readiness to access resources and financing.",
      },
      {
        year: "04",
        title: "Planting & Market Access",
        description:
          "Supporting forest restoration planting while facilitating fair commodity market access and offtake systems.",
      },
    ],
    vision:
      "Ensuring a guaranteed harvest purchase through offtake and agroforestry facilitation for farmers, ultimately growing income from the land they manage.",
    missions: [
      "Strengthen farmer group institutions through capacity building.",
      "Facilitate farmers' access to resources, financing, and fair markets.",
      "Promote climate-resilient agroforestry.",
      "Facilitate knowledge sharing to farmers through training and mentoring.",
      "Build multi-stakeholder partnerships with government, donors, and the private sector.",
    ],
    objectives: [
      "Ensure reliable harvest absorption for farmers through transparent and fair offtake systems.",
      "Restore forest areas and degraded land through structured planting activities.",
      "Improve the technical and institutional capacity of farmer groups across Indonesia.",
      "Expand market access for local commodities that reward environmental sustainability.",
    ],
    structure_title: "Organizational Structure",
    structure_intro:
      "The governance structure of Yayasan Wanatani Sejahtera Indonesia (Wanatera) is designed to uphold accountability, integrity, and effective program delivery.",
    structure_nodes: [
      {
        level: "01",
        title: "Board of Patrons",
        names: "Foundation Board of Patrons",
        description:
          "Sets long-term strategic direction, core organizational values, and overarching policies for Yayasan Wanatani Sejahtera Indonesia.",
      },
      {
        level: "02",
        title: "Board of Supervisors",
        names: "Foundation Board of Supervisors",
        description:
          "Oversees governance compliance, financial accountability, and program execution in alignment with the foundation's vision and mission.",
      },
      {
        level: "03",
        title: "Board of Executives",
        names:
          "Eufrasia Bianca A. (CEO) • Ari Marwa Nur Setyaningrum (Secretary) • Marchel Ameylia Selvi (Treasurer)",
        description:
          "Leads daily operations, program development, cross-sector partnerships, administration, and financial stewardship.",
      },
    ],
  };
}

export function localizeContactSettings(contact: ContactSettings, lang: Locale): ContactSettings {
  if (lang === "id") return contact;
  return {
    ...contact,
    office_hours: "Monday – Friday, 08:30 – 16:30 WIB (UTC+7)",
    cs_title: "Information Desk & Customer Service",
    cs_description:
      "The Wanatera team is ready to answer questions about our agroforestry programs, government/donor/private-sector partnerships, farmer training, and organizational details.",
    cs_response_time: "Within 1–2 business days",
    faqs: [
      {
        question: "How can we partner or collaborate with Wanatera?",
        answer:
          "Governments, donors, private-sector partners, and communities can submit an inquiry or partnership proposal through the Customer Service form or by emailing team@wanatera.org.",
      },
      {
        question: "What are the main activities of Wanatani Sejahtera Indonesia (Wanatera)?",
        answer:
          "We run structured programs with smallholder farmers encompassing Training, Mentoring, Capacity Building, forest restoration planting, and marketing local agricultural produce.",
      },
      {
        question: "Where is Wanatera's official office?",
        answer:
          "Our office is located at Jl. Letjen M.T. Haryono No. 27, Jakarta Selatan, Indonesia. Official Instagram: @wanatera.id and email: team@wanatera.org.",
      },
      {
        question: "How can I access the foundation's policy documents?",
        answer:
          "All published public policy documents are available on the Organizational Policies page to read or download openly.",
      },
    ],
  };
}

const STATS_EN: Record<string, { label: string; description: string }> = {
  farmers: {
    label: "Farmers Reached",
    description: "Smallholder farmers and farmer group members within our agroforestry network.",
  },
  governance: {
    label: "Organization Governance",
    description:
      "Structured governance across the Board of Patrons, Board of Supervisors, and Board of Executives.",
  },
  programs: {
    label: "Programs & Activities",
    description: "Agroforestry, conservation, training, and community economy initiatives.",
  },
  recognition: {
    label: "Recognition",
    description:
      "Awards, certifications, and institutional recognitions earned through Wanatera's programs.",
  },
  achievement: {
    label: "Achievement",
    description:
      "Key milestones and measurable outcomes delivered with farmers and consortium partners.",
  },
  outreach: {
    label: "Outreach",
    description:
      "Communities, partner networks, and stakeholders engaged across our initiatives.",
  },
};

export function localizeStats(stats: StatisticItem[], lang: Locale): StatisticItem[] {
  if (lang === "id") return stats;
  return stats.map((s) => {
    const tr = STATS_EN[s.key];
    return tr ? { ...s, label: tr.label, description: tr.description } : s;
  });
}

const PROGRAMS_EN: Record<
  string,
  {
    category: string;
    summary: string;
    content: string;
    location: string;
    impact_points: string[];
  }
> = {
  "planting-for-forest-areas-restoration": {
    category: "Forest Area Restoration",
    summary:
      "Tree planting to restore forest areas using native species alongside ongoing community-led maintenance and monitoring.",
    content:
      "Planting for Forest Areas Restoration reflects Wanatera's commitment to restoring forest zones and degraded lands together with local farmers and communities.\n\nThrough careful site planning, selection of ecologically adapted native tree seedlings, and active community involvement in post-planting care, the program revitalizes canopy cover, watersheds, and biodiversity.",
    location: "Partner Forest Areas & Lands, Indonesia",
    impact_points: [
      "Planting native tree species for forest area restoration",
      "Active participation of smallholder farmers and forest-edge communities",
      "Long-term seedling maintenance and survival monitoring",
      "Restoring ecosystem carrying capacity and water retention",
    ],
  },
  "capacity-building-for-farmers": {
    category: "Farmer Capacity Building",
    summary:
      "Strengthening farmers' skills through structured Training, Mentoring, and practical field-level knowledge sharing.",
    content:
      "Capacity Building for Farmers equips smallholder farmers in Indonesia with technical skills in sustainable cultivation, climate-smart land stewardship, and farm enterprise management.\n\nBy combining structured Training sessions with hands-on Mentoring, farmers are empowered to increase productivity while safeguarding soil and ecosystem health.",
    location: "Smallholder Assisted Areas, Indonesia",
    impact_points: [
      "Technical Training in environmentally friendly agriculture",
      "Continuous on-farm Mentoring and follow-up coaching",
      "Peer-to-peer knowledge sharing of best practices",
      "Improved readiness to adapt to climate variability",
    ],
  },
  "institutional-strengthening-for-farmer-groups": {
    category: "Institutional Strengthening",
    summary:
      "Reinforcing farmer group governance so organizations become self-reliant, well-structured, and ready to access resources and financing.",
    content:
      "Strong farmer institutions form the bedrock of durable community impact. Through Institutional Strengthening for Farmer Groups, Wanatera supports organizational governance, collective leadership, record keeping, and shared enterprise planning.\n\nWell-organized farmer groups gain stronger bargaining power when forging partnerships, unlocking finance, and sustaining long-term conservation commitments.",
    location: "Partner Farmer Groups, Indonesia",
    impact_points: [
      "Strengthening farmer group governance and management",
      "Facilitating access to productive resources and financing schemes",
      "Developing collective leadership and member collaboration",
      "Increasing smallholder farmers' collective bargaining power",
    ],
  },
  "facilitation-of-commodity-market-access": {
    category: "Market Access & Offtake",
    summary:
      "Facilitating commodity market access and dependable harvest purchasing through offtake systems to lift farmer incomes.",
    content:
      "Aligned with Wanatera's vision to secure harvest purchasing through offtake systems, Facilitation of Commodity Market Access links local farmers with fair, responsible markets.\n\nSupport covers post-harvest quality improvement, direct matchmaking with buyers and private-sector partners, and transparent pricing so farmers receive fair economic returns from their land.",
    location: "Local Commodity Value Chains, Indonesia",
    impact_points: [
      "Developing offtake systems for reliable harvest purchasing",
      "Improving post-harvest handling and commodity quality standards",
      "Connecting farmers directly to fair markets and private partners",
      "Increasing sustainable household incomes for farming families",
    ],
  },
  "promoting-sustainable-agroforestry-practices": {
    category: "Sustainable Agroforestry",
    summary:
      "Advancing climate-resilient agroforestry systems that harmonize land productivity with ecological stewardship.",
    content:
      "Promoting Sustainable Agroforestry Practices encourages wanatani systems that integrate woody shade trees with high-value agricultural commodities.\n\nThis approach creates more climate-resilient farm microclimates, enriches soil fertility, protects biodiversity, and diversifies farmer income streams year-round.",
    location: "Partner Agroforestry Landscapes, Indonesia",
    impact_points: [
      "Integrating protective shade trees with productive cash crops",
      "Adopting climate-resilient agroforestry management practices",
      "Preserving soil fertility and landscape biodiversity",
      "Optimizing short- and long-term income from farmland",
    ],
  },
};

export function localizeProgram(p: ProgramItem, lang: Locale): ProgramItem {
  if (lang === "id") return p;
  const tr = PROGRAMS_EN[p.slug];
  if (!tr) return p;
  return {
    ...p,
    category: tr.category,
    summary: tr.summary,
    content: tr.content,
    location: tr.location,
    impact_points: JSON.stringify(tr.impact_points),
  };
}

const POLICY_CATEGORY_EN: Record<string, string> = {
  Semua: "All",
  "Kebijakan Organisasi": "Organizational Policy",
  "Kebijakan Perlindungan Lingkungan": "Environmental Protection",
  "Kebijakan Keberlanjutan": "Sustainability Policy",
  "Kebijakan Pemberdayaan Petani": "Farmer Empowerment",
  "Kebijakan Transparansi": "Transparency Policy",
  "Tata Kelola Yayasan": "Foundation Governance",
};

const POLICIES_EN: Record<string, { title: string; description: string }> = {
  "Kebijakan Umum Organisasi": {
    title: "General Organizational Policy",
    description:
      "Framework of working principles, integrity values, conduct standards for executives and volunteers, and program execution guidelines of Yayasan Wanatani Sejahtera Indonesia (Wanatera).",
  },
  "Kebijakan Perlindungan Lingkungan & Biodiversitas": {
    title: "Environmental & Biodiversity Protection Policy",
    description:
      "Zero primary-forest clearing commitment, prioritization of native tree species in restoration, watershed protection, and prevention of ecological harm across field interventions.",
  },
  "Kebijakan Keberlanjutan Program & Iklim": {
    title: "Program Sustainability & Climate Policy",
    description:
      "Long-term program design standards ensuring farmer group self-reliance beyond project accompaniment, climate adaptation, and reduced operational carbon footprint.",
  },
  "Kebijakan Pemberdayaan & Perlindungan Petani": {
    title: "Farmer Empowerment & Safeguards Policy",
    description:
      "Free, Prior, and Informed Consent (FPIC) principles, gender equity, field safety, and strengthening smallholders' bargaining position across value chains.",
  },
  "Kebijakan Transparansi & Akuntabilitas Publik": {
    title: "Transparency & Public Accountability Policy",
    description:
      "Guidelines for open activity reporting, community feedback mechanisms, verification of impact data prior to publication, and non-profit financial reporting standards.",
  },
  "Pedoman & Tata Kelola Yayasan": {
    title: "Foundation Governance Charter",
    description:
      "Oversight structure, conflict-of-interest prevention, anti-corruption safeguards, and collective decision-making across the Board of Patrons, Board of Supervisors, and Board of Executives.",
  },
};

export function localizePolicyCategory(cat: string, lang: Locale): string {
  if (lang === "id") return cat;
  return POLICY_CATEGORY_EN[cat] || cat;
}

export function localizePolicies(items: PolicyItem[], lang: Locale): PolicyItem[] {
  if (lang === "id") return items;
  return items.map((item) => {
    const tr = POLICIES_EN[item.title];
    return {
      ...item,
      title: tr?.title || item.title,
      description: tr?.description || item.description,
      category: POLICY_CATEGORY_EN[item.category] || item.category,
    };
  });
}

const DOC_CATEGORY_EN: Record<string, string> = {
  Semua: "All",
  "Kegiatan Petani": "Farmer Activities",
  Agroforestri: "Agroforestry",
  "Penanaman Pohon": "Tree Planting",
  "Konservasi Lingkungan": "Environmental Conservation",
  "Pelatihan dan Edukasi": "Training & Education",
  "Kegiatan Organisasi": "Organizational Activities",
};

const DOCS_EN: Record<string, { title: string; description: string; location: string }> = {
  "Pendampingan Kebun Kopi Agroforestri Multi-Strata": {
    title: "Multi-Strata Coffee Agroforestry Mentoring",
    description:
      "Documentation of layered planting combining native shade trees with smallholder coffee plots across highland landscapes.",
    location: "Wanatera Assisted Landscape",
  },
  "Inspeksi Panen Bersama Petani Mitra": {
    title: "Joint Harvest Inspection with Partner Farmers",
    description:
      "Monitoring coffee cherry ripeness and discussing crop health alongside local women and men farmers on assisted plots.",
    location: "Forest Buffer Zone",
  },
  "Penanaman Bibit Pohon Asli di Lereng Kritis": {
    title: "Native Tree Seedling Planting on Critical Slopes",
    description:
      "Community-led restoration of sloped lands with native tree seedlings to reinforce soil stability and local watersheds.",
    location: "Forest Restoration Area",
  },
  "Pemantauan Kanopi & Aliran Air Hutan Lindung": {
    title: "Canopy & Watershed Monitoring in Protected Forests",
    description:
      "Field observation of tropical forest canopy, understory diversity, and stream clarity along conservation corridors.",
    location: "Conservation Corridor",
  },
  "Sekolah Lapang Pembuatan Kompos & Kesehatan Tanah": {
    title: "Field School on Composting & Soil Health",
    description:
      "Hands-on training turning organic farm waste into quality compost to cut reliance on synthetic fertilizers.",
    location: "Partner Village Learning Center",
  },
  "Pelatihan & Capacity Building Pertanian Berkelanjutan": {
    title: "Sustainable Agriculture Training & Capacity Building",
    description:
      "Practical knowledge-sharing sessions on organic soil management and integrated pest care with farmer groups.",
    location: "Partner Village Learning Center",
  },
  "Koordinasi Rumah Bibit & Perencanaan Musim Tanam": {
    title: "Nursery Coordination & Planting Season Planning",
    description:
      "Field team meetings with farmer group leaders at the community nursery to align seedling distribution targets.",
    location: "Wanatera Community Nursery",
  },
  "Sortasi Kakao & Penjemuran Hasil Hutan Bukan Kayu": {
    title: "Cocoa Sorting & Drying of Non-Timber Forest Products",
    description:
      "Strengthening value chains for fermented cocoa beans, coffee, and sustainable forest honey.",
    location: "Partner Farmer Cooperative",
  },
  "Sortasi Komoditas & Fasilitasi Akses Pasar": {
    title: "Commodity Sorting & Market Access Facilitation",
    description:
      "Strengthening agroforestry harvest value chains to enable reliable offtake systems and fair market access.",
    location: "Partner Farmer Cooperative",
  },
  "Lanskap Hutan Terpulihkan Saat Fajar": {
    title: "Restored Forest Landscape at Dawn",
    description:
      "Aerial view where dense tropical forest meets terraced green agroforestry farmland.",
    location: "Wanatera Demonstration Landscape",
  },
  "Diskusi & Pendampingan Lapangan Petani Hutan": {
    title: "Field Discussion & Mentoring with Forest Farmers",
    description:
      "Hands-on technical mentoring session alongside local smallholder farmers in the field.",
    location: "Wanatera Partner Landscape",
  },
  "Pelatihan & Sosialisasi Bersama Petani": {
    title: "Training & Community Briefing with Farmers",
    description:
      "Non-commercial training, mentoring, and capacity building session led by the Wanatera team.",
    location: "Wanatera Assisted Region",
  },
  "Kolaborasi Tim Wanatera & Mitra Konsorsium": {
    title: "Wanatera Team & Consortium Partners Collaboration",
    description:
      "Implementing community empowerment initiatives for forest farmers together with consortium partners.",
    location: "Wanatera Program Site",
  },
  "Monitoring Buah Kakao di Kebun Agroforestri": {
    title: "Cocoa Pod Monitoring in Agroforestry Plots",
    description:
      "Inspecting cocoa tree health and harvest quality directly on partner farmers' plots.",
    location: "Wanatera Partner Farm",
  },
};

export function localizeDocCategory(cat: string, lang: Locale): string {
  if (lang === "id") return cat;
  return DOC_CATEGORY_EN[cat] || cat;
}

export function localizeDocs(items: DocumentationItem[], lang: Locale): DocumentationItem[] {
  if (lang === "id") return items;
  return items.map((item) => {
    const tr = DOCS_EN[item.title];
    return {
      ...item,
      title: tr?.title || item.title,
      description: tr?.description || item.description,
      location: tr?.location || item.location,
      category: DOC_CATEGORY_EN[item.category] || item.category,
    };
  });
}

const ARTICLE_CATEGORY_EN: Record<string, string> = {
  Semua: "All",
  "Riset & Wawasan": "Research & Insights",
  "Edukasi & Pelatihan": "Education & Training",
  Konservasi: "Conservation",
  "Ekonomi Masyarakat": "Community Economy",
};

const ARTICLES_EN: Record<
  string,
  { title: string; excerpt: string; content: string; author: string }
> = {
  "mengapa-agroforestri-kunci-ketahanan-lahan-indonesia": {
    title: "Why Agroforestry Is Key to Land Resilience and Farmer Livelihoods in Indonesia",
    excerpt:
      "Integrating shade trees with agricultural commodities restores soil fertility while stabilizing farming households' income.",
    content:
      "Climate change presents real challenges for smallholder farmers in Indonesia. Increasingly erratic rainfall, rising local temperatures, and soil degradation leave monoculture farms vulnerable to crop failure.\n\nAgroforestry offers a nature-based solution. By combining native woody trees, fruit species, and understory crops such as coffee or cocoa, farmers cultivate cooler, moisture-retentive microclimates rich in organic matter.\n\nYayasan Wanatani Sejahtera Indonesia (Wanatera) advances this approach through structured Training, Mentoring, Capacity Building, and dependable market access via offtake systems.",
    author: "Wanatera Editorial Team",
  },
  "sekolah-lapang-kesehatan-tanah-untuk-generasi-petani-muda": {
    title: "Capacity Building & Mentoring: Cultivating Climate-Resilient Farming Practices",
    excerpt:
      "Through hands-on knowledge sharing, farmer groups study natural nutrient cycles, local composting, and climate-resilient agroforestry.",
    content:
      "Soil health is the foundation of enduring agricultural success.\n\nThrough Wanatera's Training and Mentoring series, farmers learn directly how to build natural soil fertility, strengthen collective farmer institutions, and prepare harvest quality ready for responsible markets.",
    author: "Wanatera Editorial Team",
  },
  "pemulihan-lahan-kritis-berbasis-spesies-pohon-asli": {
    title: "Planting for Forest Areas Restoration: Restoring Forests with Local Farmers",
    excerpt:
      "Selecting tree species suited to local ecology increases forest restoration survival rates and protects village water reserves.",
    content:
      "Successful forest restoration hinges on selecting native species suited to local climate conditions and involving communities actively in ongoing tree care.\n\nWanatera supports structured planting alongside smallholder farmers so ecological recovery progresses hand in hand with rural livelihoods.",
    author: "Wanatera Editorial Team",
  },
  "nilai-tambah-komoditas-agroforestri-melalui-koperasi-desa": {
    title: "Building Value for Coffee, Cocoa, and Forest Honey Through Village Cooperatives",
    excerpt:
      "Orderly post-harvest handling and stronger cooperatives help farmers secure fairer prices from sustainable produce.",
    content:
      "Consistent post-harvest sorting, fermentation, and cooperative governance enable smallholder groups to access fairer markets and offtake partnerships.\n\nBy connecting farmers directly with responsible buyers, Wanatera reinforces long-term economic incentives for keeping landscapes forested and productive.",
    author: "Wanatera Editorial Team",
  },
};

export function localizeArticleCategory(cat: string, lang: Locale): string {
  if (lang === "id") return cat;
  return ARTICLE_CATEGORY_EN[cat] || cat;
}

export function localizeArticle(art: ArticleItem, lang: Locale): ArticleItem {
  if (lang === "id") return art;
  const tr = ARTICLES_EN[art.slug];
  return {
    ...art,
    category: ARTICLE_CATEGORY_EN[art.category] || art.category,
    title: tr?.title || art.title,
    excerpt: tr?.excerpt || art.excerpt,
    content: tr?.content || art.content,
    author: tr?.author || art.author,
  };
}

const TEAM_BIO_EN: Record<string, string> = {
  "Eufrasia Bianca A.":
    "Leads strategic direction, cross-sector partnerships with governments, donors, and the private sector, and the execution of Yayasan Wanatani Sejahtera Indonesia (Wanatera)'s vision and mission.",
  "Ari Marwa Nur Setyaningrum":
    "Oversees institutional administration, organizational governance, official documentation, and internal as well as external coordination for Yayasan Wanatani Sejahtera Indonesia (Wanatera).",
  "Marchel Ameylia Selvi":
    "Responsible for financial management, budget accountability, and transparent resource reporting for Yayasan Wanatani Sejahtera Indonesia (Wanatera).",
};

export function localizeTeam(members: TeamMember[], lang: Locale): TeamMember[] {
  if (lang === "id") return members;
  return members.map((m) => ({
    ...m,
    bio: TEAM_BIO_EN[m.name] || m.bio,
  }));
}

const SOCIAL_DESC_EN: Record<string, string> = {
  instagram:
    "Official Instagram channel of Wanatera: daily stories of partner farmers, agroforestry landscapes, tree planting, and environmental education.",
  facebook:
    "Community forum featuring field school schedules, activity documentation albums, and official foundation announcements.",
  tiktok:
    "Short educational videos covering organic composting tips, native Indonesian trees, and life with our conservation field team.",
  youtube:
    "Short documentaries, agroforestry webinar recordings, sustainable farming tutorials, and inspiring stories from assisted villages.",
};

export function localizeSocialLinks(links: SocialLink[], lang: Locale): SocialLink[] {
  if (lang === "id") return links;
  return links.map((s) => ({
    ...s,
    description: SOCIAL_DESC_EN[s.platform.toLowerCase()] || s.description,
  }));
}
