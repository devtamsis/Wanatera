import crypto from "node:crypto";
import type {
  AboutPageContent,
  ContactSettings,
  HomeSectionContent,
  SiteSettings,
} from "./types";

export interface SeedDbExecutor {
  all: <T = Record<string, unknown>>(sql: string, params?: unknown[]) => Promise<T[]>;
  get: <T = Record<string, unknown>>(sql: string, params?: unknown[]) => Promise<T | undefined>;
  run: (
    sql: string,
    params?: unknown[]
  ) => Promise<{ changes: number; lastInsertRowid: number }>;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  site_name: "Yayasan Wanatani Sejahtera Indonesia",
  site_short_name: "WANATERA",
  tagline_en: "Empowering People Restoring Landscapes",
  tagline_id: "Memberdayakan Masyarakat, Memulihkan Lanskap.",
  meta_title: "WANATERA — Yayasan Wanatani Sejahtera Indonesia",
  meta_description:
    "Wanatera (Wanatani Sejahtera Indonesia) merupakan organisasi nirlaba yang bekerja sama dengan petani kecil di Indonesia melalui pelatihan, pendampingan, pengembangan kapasitas, penanaman, dan pemasaran hasil pertanian lokal.",
  og_image: "/images/hero-agroforestry.jpg",
  logo_url: "",
  favicon_url: "/icon.png",
  footer_description:
    "Wanatera merupakan organisasi nirlaba yang bekerja sama dengan petani kecil di Indonesia melalui program pelatihan, pendampingan, pengembangan kapasitas, penanaman, dan fasilitasi pasar hasil pertanian lokal.",
  copyright_text:
    "© 2026 Yayasan Wanatani Sejahtera Indonesia. All Rights Reserved.",
  color_forest: "#0D5E3A",
  color_dark: "#094A2D",
  color_sage: "#158051",
  color_cream: "#F2F7F1",
  color_earth: "#7B5638",
};

export const DEFAULT_HOME_CONTENT: HomeSectionContent = {
  hero_eyebrow: "YAYASAN WANATANI SEJAHTERA INDONESIA",
  hero_title: "WANATERA — Lestari & Berkelanjutan.",
  hero_description:
    "Wanatera adalah organisasi nirlaba yang bekerja berdampingan dengan petani kecil di Indonesia melalui program terstruktur — kegiatan non-komersial seperti pelatihan, pendampingan, dan pengembangan kapasitas yang melengkapi aktivitas offtake komersial serta penanaman oleh petani lokal.",
  hero_image: "/images/hero-agroforestry.jpg",
  hero_cta_primary_text: "Mengenal Kami",
  hero_cta_primary_href: "/tentang",
  hero_cta_secondary_text: "Jelajahi Program",
  hero_cta_secondary_href: "/program",
  stats_note:
    "Catatan: angka statistik awal merupakan data demonstrasi dan wajib diperbarui dengan data aktual yang dapat dipertanggungjawabkan melalui Dashboard Admin sebelum publikasi resmi.",
  show_stats_note: true,
  about_eyebrow: "INTRODUCTION • PENGENALAN",
  about_title: "Mengenal Wanatani Sejahtera Indonesia (Wanatera)",
  about_paragraphs: [
    "Wanatera adalah organisasi nirlaba yang bekerja berdampingan dengan petani kecil di Indonesia melalui program-program terstruktur.",
    "Wanatera menjalankan kegiatan non-komersial, seperti pelatihan (training), pendampingan (mentoring), dan pengembangan kapasitas (capacity building), yang melengkapi kegiatan offtake komersial serta penanaman yang dilakukan oleh petani lokal.",
    "Bersama mitra konsorsiumnya, Wanatera melaksanakan berbagai inisiatif pemberdayaan masyarakat bagi petani hutan untuk memulihkan lanskap dan meningkatkan pendapatan petani.",
  ],
  about_image_main: "/images/field-training.jpg",
  about_image_secondary: "/images/field-mentoring.jpg",
  about_image_tertiary: "/images/field-consortium.jpg",
  show_about: true,
  programs_eyebrow: "PROGRAM KAMI",
  programs_title: "Lima Program Utama Pemulihan Lanskap & Petani",
  programs_description:
    "Lima program terstruktur Yayasan Wanatani Sejahtera Indonesia (Wanatera) dalam memulihkan kawasan hutan, memperkuat kelembagaan tani, dan meningkatkan pendapatan petani kecil.",
  show_programs: true,
  wanatani_eyebrow: "AGROFORESTRI / WANATERA",
  wanatani_title: "Wanatera: Harmoni Antara Alam dan Kehidupan.",
  wanatani_paragraphs: [
    "Agroforestri merupakan pendekatan pengelolaan lahan yang mengintegrasikan pepohonan dengan tanaman pertanian dan komponen lingkungan lainnya.",
    "Sistem ini mendukung produktivitas lahan, menjaga kesuburan tanah, tahan terhadap perubahan iklim, serta membantu meningkatkan pendapatan petani secara berkelanjutan.",
  ],
  wanatani_image: "/images/field-cocoa.jpg",
  wanatani_diagram: "",
  show_wanatani: true,
  farmer_eyebrow: "OUR WORKS • PEMBERDAYAAN PETANI",
  farmer_title: "Petani Berdaya, Lingkungan Terjaga.",
  farmer_paragraphs: [
    "Wanatera, bersama para mitra konsorsiumnya, melaksanakan inisiatif pemberdayaan masyarakat bagi petani hutan.",
    "Melalui pelatihan (Training), pendampingan (Mentoring), pengembangan kapasitas (Capacity Building), serta sistem offtake dan akses pasar yang adil, petani didorong mengelola lahan secara produktif dan ramah lingkungan.",
  ],
  farmer_images: [
    "/images/field-mentoring.jpg",
    "/images/field-training.jpg",
    "/images/field-consortium.jpg",
    "/images/field-cocoa.jpg",
  ],
  show_farmer: true,
  gallery_eyebrow: "DOKUMENTASI LAPANGAN",
  gallery_title: "Jejak Karya di Berbagai Lanskap Indonesia",
  gallery_description:
    "Rekam visual kegiatan pendampingan petani, pengembangan kebun agroforestri, penanaman pohon asli, dan edukasi lapangan bersama komunitas.",
  show_gallery: true,
  articles_eyebrow: "PUBLIKASI & BERITA",
  articles_title: "Wawasan, Catatan Lapangan & Kabar Terbaru",
  articles_description:
    "Artikel riset terapan, kisah keberhasilan petani mitra, serta perkembangan program pelestarian lingkungan dari seluruh wilayah pendampingan.",
  show_articles: true,
  cta_eyebrow: "KOLABORASI BERKELANJUTAN",
  cta_title: "Mari Tumbuh Bersama untuk Masa Depan yang Lebih Hijau.",
  cta_description:
    "Bersama pemerintah, donor, sektor swasta, komunitas, dan petani lokal, mari membangun lanskap Indonesia yang lestari dan sejahtera.",
  cta_image: "/images/cta-forest.jpg",
  cta_primary_text: "Hubungi Kami",
  cta_primary_href: "/kontak",
  cta_secondary_text: "Bergabung dalam Kolaborasi",
  cta_secondary_href: "/customer-service",
  show_cta: true,
};

export const DEFAULT_ABOUT_CONTENT: AboutPageContent = {
  profile_title: "Wanatani Sejahtera Indonesia (Wanatera)",
  profile_intro:
    "Wanatera adalah organisasi nirlaba yang bekerja berdampingan dengan petani kecil di Indonesia melalui program-program terstruktur.",
  profile_body: [
    "Wanatera menjalankan kegiatan non-komersial, seperti pelatihan (training), pendampingan (mentoring), dan pengembangan kapasitas (capacity building), yang melengkapi kegiatan offtake komersial dan penanaman yang dilakukan oleh petani lokal.",
    "Berpegang pada semboyan “Empowering People Restoring Landscapes”, Wanatera bersama mitra konsorsiumnya telah melaksanakan berbagai inisiatif pemberdayaan masyarakat bagi petani hutan.",
    "Melalui kemitraan multipihak bersama pemerintah, donor, sektor swasta, dan kelompok tani lokal, Wanatera mendorong praktik agroforestri yang tahan perubahan iklim sekaligus membuka akses sumber daya, pembiayaan, dan pasar yang adil.",
  ],
  profile_image: "/images/field-training.jpg",
  history_title: "Our Works — Inisiatif Pemberdayaan Petani Hutan",
  history_intro:
    "Wanatera, bersama para mitra konsorsiumnya, melaksanakan inisiatif pemberdayaan masyarakat bagi petani hutan.",
  history_milestones: [
    {
      year: "01",
      title: "Penanaman untuk Pemulihan Kawasan Hutan",
      description:
        "Planting for forest areas restoration — mendukung penanaman pohon asli bersama petani lokal untuk memulihkan kawasan hutan dan lahan terdegradasi.",
    },
    {
      year: "02",
      title: "Peningkatan Kapasitas Petani",
      description:
        "Capacity building for farmers — pelatihan teknis (training), pendampingan (mentoring), dan berbagi pengetahuan bagi petani kecil.",
    },
    {
      year: "03",
      title: "Penguatan Kelembagaan Kelompok Tani",
      description:
        "Institutional strengthening for farmer groups — memperkuat tata kelola kelompok tani agar siap mengakses sumber daya dan pembiayaan.",
    },
    {
      year: "04",
      title: "Fasilitasi Akses Pasar Komoditas",
      description:
        "Facilitation of commodity market access — menjembatani hasil panen petani lokal ke pasar yang adil melalui sistem offtake.",
    },
    {
      year: "05",
      title: "Mendorong Praktik Agroforestri Berkelanjutan",
      description:
        "Promoting sustainable agroforestry practices — menerapkan sistem wanatani yang tahan terhadap perubahan iklim dan meningkatkan pendapatan lahan.",
    },
  ],
  vision:
    "Memastikan pembelian hasil panen yang terjamin melalui sistem offtake dan fasilitasi agroforestri bagi petani, sehingga pada akhirnya meningkatkan pendapatan dari lahan yang mereka kelola.",
  missions: [
    "Memperkuat kelembagaan kelompok tani melalui pengembangan kapasitas.",
    "Memfasilitasi akses petani terhadap sumber daya, pembiayaan, dan pasar yang adil.",
    "Mendorong praktik agroforestri yang tahan terhadap perubahan iklim.",
    "Memfasilitasi berbagi pengetahuan kepada petani melalui pelatihan dan pendampingan.",
    "Membangun kemitraan multipihak dengan pemerintah, donor, dan sektor swasta.",
  ],
  objectives: [
    "Memastikan kepastian serapan hasil panen petani melalui sistem offtake yang transparan dan adil.",
    "Memulihkan kawasan hutan dan lahan terdegradasi melalui kegiatan penanaman terstruktur.",
    "Meningkatkan kapasitas teknis dan kelembagaan kelompok tani di Indonesia.",
    "Memperluas akses komoditas petani lokal ke pasar yang menghargai keberlanjutan.",
  ],
  structure_title: "Organizational Structure (Struktur Organisasi)",
  structure_intro:
    "Struktur tata kelola Yayasan Wanatani Sejahtera Indonesia (Wanatera) disusun untuk memastikan akuntabilitas, integritas, dan efektivitas pelaksanaan program.",
  structure_nodes: [
    {
      level: "01",
      title: "Board of Patrons (Pembina)",
      names: "Dewan Pembina Yayasan",
      description:
        "Menetapkan arah strategis jangka panjang, nilai inti organisasi, dan kebijakan umum Yayasan Wanatani Sejahtera Indonesia.",
    },
    {
      level: "02",
      title: "Board of Supervisors (Pengawas)",
      names: "Dewan Pengawas Yayasan",
      description:
        "Mengawasi kepatuhan tata kelola, akuntabilitas keuangan, serta pelaksanaan program sesuai visi dan misi yayasan.",
    },
    {
      level: "03",
      title: "Board of Executives (Pengurus)",
      names: "Eufrasia Bianca A. (CEO) • Ari Marwa Nur Setyaningrum (Secretary) • Marchel Ameylia Selvi (Treasurer)",
      description:
        "Memimpin operasional harian, pengembangan program, kemitraan lintas sektor, administrasi, dan pengelolaan keuangan organisasi.",
    },
  ],
};

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  email: "team@wanatera.org",
  whatsapp: "+62 812-3456-7890",
  phone: "(021) —",
  address: "Jl. Letjen M.T. Haryono No. 27, Jakarta Selatan, Indonesia.",
  city: "Jakarta Selatan, Indonesia",
  office_hours: "Senin – Jumat, 08.30 – 16.30 WIB",
  maps_embed_url:
    "https://www.openstreetmap.org/export/embed.html?bbox=106.842%2C-6.254%2C106.868%2C-6.234&layer=mapnik&marker=-6.2442%2C106.8548",
  maps_link_url:
    "https://maps.google.com/?q=Jl.+Letjen+M.T.+Haryono+No.+27,+Jakarta+Selatan,+Indonesia",
  cs_title: "Layanan Informasi & Customer Service",
  cs_description:
    "Tim Wanatera siap menjawab pertanyaan seputar program agroforestri, kemitraan pemerintah/donor/sektor swasta, pelatihan petani, maupun informasi organisasi.",
  cs_response_time: "Maksimal 1–2 hari kerja",
  cs_widget_enabled: true,
  faqs: [
    {
      question: "Bagaimana cara bermitra atau berkolaborasi dengan Wanatera?",
      answer:
        "Pemerintah, donor, sektor swasta, dan komunitas dapat mengirimkan pesan atau proposal penjajakan melalui formulir Customer Service atau email resmi team@wanatera.org.",
    },
    {
      question: "Apa saja kegiatan utama Wanatani Sejahtera Indonesia (Wanatera)?",
      answer:
        "Kami menjalankan program terstruktur bersama petani kecil meliputi Pelatihan (Training), Pendampingan (Mentoring), Pengembangan kapasitas (Capacity Building), penanaman pemulihan hutan, serta pemasaran hasil pertanian petani lokal.",
    },
    {
      question: "Di mana alamat resmi kantor Wanatera?",
      answer:
        "Kantor kami beralamat di Jl. Letjen M.T. Haryono No. 27, Jakarta Selatan, Indonesia. Instagram resmi: @wanatera.id dan email: team@wanatera.org.",
    },
    {
      question: "Bagaimana saya dapat mengakses dokumen kebijakan yayasan?",
      answer:
        "Seluruh dokumen kebijakan publik yang telah diterbitkan tersedia pada halaman Kebijakan Organisasi dan dapat dibaca atau diunduh secara terbuka.",
    },
  ],
};

export const OFFICIAL_PROGRAMS = [
  [
    "planting-for-forest-areas-restoration",
    "01",
    "Penanaman untuk Pemulihan Kawasan Hutan",
    "Pemulihan Kawasan Hutan",
    "Penanaman untuk pemulihan kawasan hutan melalui spesies pohon lokal dan pendampingan perawatan berkelanjutan bersama masyarakat.",
    `Program Penanaman untuk Pemulihan Kawasan Hutan (Planting for Forest Areas Restoration) merupakan komitmen Wanatera dalam memulihkan kawasan hutan dan lahan terdegradasi bersama petani lokal dan komunitas setempat.\n\nMelalui perencanaan lokasi yang tepat, pemilihan bibit pohon asli yang adaptif terhadap kondisi ekosistem, serta pelibatan aktif masyarakat dalam perawatan pasca-tanam, program ini mendukung pulihnya tutupan vegetasi, tata air, dan keanekaragaman hayati.`,
    "Kawasan Hutan & Lahan Mitra, Indonesia",
    JSON.stringify([
      "Penanaman spesies pohon asli untuk pemulihan kawasan hutan",
      "Keterlibatan aktif petani kecil dan masyarakat desa sekitar hutan",
      "Pemeliharaan dan pemantauan pertumbuhan bibit berkelanjutan",
      "Pemulihan daya dukung ekosistem dan fungsi resapan air",
    ]),
    "/images/field-cocoa.jpg",
    1,
  ],
  [
    "capacity-building-for-farmers",
    "02",
    "Peningkatan Kapasitas Petani",
    "Peningkatan Kapasitas Petani",
    "Peningkatan kapasitas petani melalui pelatihan (Training), pendampingan (Mentoring), dan berbagi pengetahuan praktis di lapangan.",
    `Program Peningkatan Kapasitas Petani (Capacity Building for Farmers) dirancang untuk membekali petani kecil di Indonesia dengan keterampilan teknis budidaya berkelanjutan, pengelolaan lahan cerdas iklim, dan pemahaman manajemen usaha tani.\n\nDengan menggabungkan sesi pelatihan terstruktur (Training) dan pendampingan langsung (Mentoring), petani didorong meningkatkan produktivitas sekaligus menjaga kesehatan ekosistem lahan mereka.`,
    "Wilayah Dampingan Petani Kecil, Indonesia",
    JSON.stringify([
      "Pelatihan teknis (Training) pertanian ramah lingkungan",
      "Pendampingan berkelanjutan (Mentoring) di tingkat kebun",
      "Berbagi pengetahuan dan praktik terbaik antar petani",
      "Peningkatan kesiapan petani menghadapi perubahan iklim",
    ]),
    "/images/field-training.jpg",
    2,
  ],
  [
    "institutional-strengthening-for-farmer-groups",
    "03",
    "Penguatan Kelembagaan Kelompok Tani",
    "Penguatan Kelembagaan",
    "Penguatan kelembagaan kelompok tani agar lebih mandiri, terorganisasi, dan siap mengakses sumber daya maupun pembiayaan.",
    `Kelembagaan kelompok tani yang kuat merupakan fondasi keberlanjutan program di tingkat masyarakat. Melalui Penguatan Kelembagaan Kelompok Tani (Institutional Strengthening for Farmer Groups), Wanatera mendampingi penataan organisasi kelompok, kepemimpinan kolektif, pencatatan administrasi, serta perencanaan usaha bersama.\n\nKelompok tani yang solid memiliki posisi tawar lebih baik dalam menjalin kemitraan, mengakses pembiayaan, serta menjaga komitmen konservasi jangka panjang.`,
    "Kelompok Tani Mitra, Indonesia",
    JSON.stringify([
      "Penguatan tata kelola dan manajemen kelompok tani",
      "Fasilitasi akses sumber daya dan skema pembiayaan",
      "Pengembangan kepemimpinan dan kolaborasi anggota kelompok",
      "Peningkatan posisi tawar kolektif petani kecil",
    ]),
    "/images/field-consortium.jpg",
    3,
  ],
  [
    "facilitation-of-commodity-market-access",
    "04",
    "Fasilitasi Akses Pasar Komoditas",
    "Akses Pasar & Offtake",
    "Fasilitasi akses pasar komoditas dan kepastian pembelian hasil panen melalui sistem offtake untuk meningkatkan pendapatan petani.",
    `Selaras dengan visi Wanatera untuk memastikan pembelian hasil panen melalui sistem offtake, program Fasilitasi Akses Pasar Komoditas (Facilitation of Commodity Market Access) menjembatani petani lokal dengan pasar yang adil dan bertanggung jawab.\n\nPendampingan mencakup peningkatan mutu pascapanen, penghubungan langsung dengan mitra pembeli dan sektor swasta, serta penguatan transparansi harga agar petani memperoleh manfaat ekonomi optimal dari lahan yang mereka kelola.`,
    "Rantai Nilai Komoditas Lokal, Indonesia",
    JSON.stringify([
      "Pengembangan sistem offtake untuk kepastian pembelian hasil panen",
      "Peningkatan standar mutu dan penanganan pascapanen komoditas",
      "Penghubungan langsung dengan pasar adil dan mitra sektor swasta",
      "Peningkatan pendapatan berkelanjutan bagi keluarga petani",
    ]),
    "/images/field-mentoring.jpg",
    4,
  ],
  [
    "promoting-sustainable-agroforestry-practices",
    "05",
    "Mendorong Praktik Agroforestri Berkelanjutan",
    "Agroforestri Berkelanjutan",
    "Mendorong praktik agroforestri berkelanjutan yang tahan terhadap perubahan iklim dan memadukan produktivitas lahan dengan kelestarian alam.",
    `Program Mendorong Praktik Agroforestri Berkelanjutan (Promoting Sustainable Agroforestry Practices) mendorong penerapan sistem wanatani yang mengintegrasikan pepohonan dengan komoditas pertanian bernilai ekonomi tinggi.\n\nPendekatan ini menciptakan ekosistem kebun yang lebih tahan terhadap perubahan iklim, memperbaiki kesuburan tanah, menjaga keanekaragaman hayati, serta menghadirkan diversifikasi sumber pendapatan sepanjang tahun bagi petani kecil.`,
    "Lanskap Agroforestri Mitra, Indonesia",
    JSON.stringify([
      "Integrasi pohon pelindung dan komoditas pertanian produktif",
      "Penerapan praktik agroforestri yang tahan perubahan iklim",
      "Pemeliharaan kesuburan tanah dan keanekaragaman hayati",
      "Optimalisasi pendapatan jangka pendek dan panjang dari lahan",
    ]),
    "/images/field-cocoa.jpg",
    5,
  ],
];

export const OFFICIAL_TEAM = [
  [
    "Eufrasia Bianca A.",
    "Chief Executive Officer",
    "Board of Executives",
    "Memimpin arah strategis, kemitraan multipihak bersama pemerintah, donor, dan sektor swasta, serta pelaksanaan visi dan misi Yayasan Wanatani Sejahtera Indonesia (Wanatera).",
    "/images/team/team-eufrasia.jpg",
    1,
  ],
  [
    "Ari Marwa Nur Setyaningrum",
    "Secretary",
    "Board of Executives",
    "Mengelola administrasi kelembagaan, tata kelola organisasi, dokumentasi resmi, serta koordinasi internal dan eksternal Yayasan Wanatani Sejahtera Indonesia (Wanatera).",
    "/images/team/team-ari-marwa.jpg",
    2,
  ],
  [
    "Marchel Ameylia Selvi",
    "Treasurer",
    "Board of Executives",
    "Bertanggung jawab atas pengelolaan keuangan, akuntabilitas anggaran, serta transparansi pelaporan sumber daya Yayasan Wanatani Sejahtera Indonesia (Wanatera).",
    "/images/team/team-marchel.jpg",
    3,
  ],
];

async function getCount(db: SeedDbExecutor, table: string): Promise<number> {
  const row = await db.get<{ count: number | string }>(`SELECT COUNT(*) as count FROM ${table}`);
  return Number(row?.count ?? 0);
}

export const DEFAULT_STATISTICS: [string, string, number, number, string, string, number][] = [
  [
    "farmers",
    "Petani yang Dijangkau",
    500,
    1,
    "+",
    "Petani kecil dan anggota kelompok tani dalam jaringan edukasi agroforestri.",
    1,
  ],
  [
    "governance",
    "Tata Kelola Organisasi",
    10,
    0,
    "+",
    "Tata kelola kelembagaan yang terstruktur melalui Pembina, Pengawas, dan Pengurus.",
    2,
  ],
  [
    "programs",
    "Program dan Kegiatan",
    25,
    0,
    "+",
    "Inisiatif agroforestri, konservasi, pelatihan, dan penguatan ekonomi komunitas.",
    3,
  ],
  [
    "recognition",
    "Pengakuan & Apresiasi",
    1000,
    0,
    "+",
    "Penghargaan, sertifikasi, dan apresiasi kelembagaan atas program Wanatera.",
    4,
  ],
  [
    "achievement",
    "Pencapaian",
    0,
    0,
    "",
    "Capaian utama dan hasil terukur bersama petani serta mitra konsorsium.",
    5,
  ],
  [
    "outreach",
    "Jangkauan",
    0,
    0,
    "",
    "Komunitas, jaringan mitra, dan pemangku kepentingan yang dijangkau melalui program.",
    6,
  ],
];

export async function migrateStatisticsIfNeeded(db: SeedDbExecutor): Promise<void> {
  const renames: {
    oldKey: string;
    newKey: string;
    label: string;
    description: string;
    sortOrder: number;
  }[] = [
    {
      oldKey: "regions",
      newKey: "governance",
      label: "Tata Kelola Organisasi",
      description:
        "Tata kelola kelembagaan yang terstruktur melalui Pembina, Pengawas, dan Pengurus.",
      sortOrder: 2,
    },
    {
      oldKey: "trees",
      newKey: "recognition",
      label: "Pengakuan & Apresiasi",
      description: "Penghargaan, sertifikasi, dan apresiasi kelembagaan atas program Wanatera.",
      sortOrder: 4,
    },
  ];

  for (const r of renames) {
    const oldRow = await db.get<{ id: number }>("SELECT id FROM statistics WHERE key = ? LIMIT 1", [
      r.oldKey,
    ]);
    const newRow = await db.get<{ id: number }>("SELECT id FROM statistics WHERE key = ? LIMIT 1", [
      r.newKey,
    ]);
    if (oldRow && !newRow) {
      await db.run(
        `UPDATE statistics
         SET key = ?, label = ?, description = ?, sort_order = ?
         WHERE key = ?`,
        [r.newKey, r.label, r.description, r.sortOrder, r.oldKey]
      );
    }
  }

  for (const s of DEFAULT_STATISTICS.filter((item) =>
    ["achievement", "outreach"].includes(item[0])
  )) {
    await db.run(
      `INSERT INTO statistics (key, label, value, start_value, suffix, description, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(key) DO NOTHING`,
      s
    );
  }
}

export async function seedDatabaseIfNeeded(
  db: SeedDbExecutor,
  hashPassword: (pw: string) => string
): Promise<void> {
  if ((await getCount(db, "admins")) === 0) {
    const username = process.env.ADMIN_USERNAME || "Wanatera";
    const email = (process.env.ADMIN_EMAIL || "team@wanatera.org").toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD;
    const password = envPassword || crypto.randomBytes(18).toString("base64url");
    await db.run(
      `INSERT INTO admins (name, email, password_hash, role, is_active)
       VALUES (?, ?, ?, 'super_admin', 1)`,
      [username, email, hashPassword(password)]
    );
    if (!envPassword) {
      console.warn(
        `[WANATERA] Initial admin created (${username} / ${email}). Set ADMIN_PASSWORD in .env for predictable credentials. Generated password: ${password}`
      );
    }
  }

  if ((await getCount(db, "site_settings")) === 0) {
    const now = new Date().toISOString();
    const pairs: [string, unknown][] = [
      ["site", DEFAULT_SITE_SETTINGS],
      ["home", DEFAULT_HOME_CONTENT],
      ["about", DEFAULT_ABOUT_CONTENT],
      ["contact", DEFAULT_CONTACT_SETTINGS],
    ];
    for (const [k, v] of pairs) {
      await db.run(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(key) DO NOTHING`,
        [k, JSON.stringify(v), now]
      );
    }
  }

  if ((await getCount(db, "nav_items")) === 0) {
    await db.run(
      `INSERT INTO nav_items (label, href, parent_id, sort_order, is_active, is_dropdown)
       VALUES (?, ?, NULL, ?, 1, ?)`,
      ["BERANDA", "/", 1, 0]
    );
    await db.run(
      `INSERT INTO nav_items (label, href, parent_id, sort_order, is_active, is_dropdown)
       VALUES (?, ?, NULL, ?, 1, ?)`,
      ["TENTANG", "/tentang", 2, 0]
    );
    await db.run(
      `INSERT INTO nav_items (label, href, parent_id, sort_order, is_active, is_dropdown)
       VALUES (?, ?, NULL, ?, 1, ?)`,
      ["PROGRAM", "/program", 3, 0]
    );
    await db.run(
      `INSERT INTO nav_items (label, href, parent_id, sort_order, is_active, is_dropdown)
       VALUES (?, ?, NULL, ?, 1, ?)`,
      ["KEBIJAKAN", "/kebijakan", 4, 0]
    );
    const forYouResult = await db.run(
      `INSERT INTO nav_items (label, href, parent_id, sort_order, is_active, is_dropdown)
       VALUES (?, ?, NULL, ?, 1, ?)`,
      ["LAIN-LAIN", "#", 5, 1]
    );
    const forYouId = forYouResult.lastInsertRowid;

    const children: [string, string, number][] = [
      ["Dokumentasi", "/dokumentasi", 1],
      ["Kontak", "/kontak", 2],
      ["Sosial Media", "/sosial-media", 3],
      ["Customer Service", "/customer-service", 4],
    ];
    for (const [label, href, sort] of children) {
      await db.run(
        `INSERT INTO nav_items (label, href, parent_id, sort_order, is_active, is_dropdown)
         VALUES (?, ?, ?, ?, 1, 0)`,
        [label, href, forYouId, sort]
      );
    }
  }

  if ((await getCount(db, "statistics")) === 0) {
    for (const s of DEFAULT_STATISTICS) {
      await db.run(
        `INSERT INTO statistics (key, label, value, start_value, suffix, description, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(key) DO NOTHING`,
        s
      );
    }
  }

  if ((await getCount(db, "programs")) === 0) {
    for (const p of OFFICIAL_PROGRAMS) {
      await db.run(
        `INSERT INTO programs (slug, number_label, title, category, summary, content, location, impact_points, image_url, is_featured, is_active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?)
         ON CONFLICT(slug) DO NOTHING`,
        p
      );
    }
  }

  if ((await getCount(db, "policies")) === 0) {
    const policies = [
      [
        "Kebijakan Umum Organisasi",
        "Kebijakan Organisasi",
        "Kerangka prinsip kerja, nilai integritas, standar perilaku pengurus dan relawan, serta pedoman pelaksanaan program Yayasan Wanatani Sejahtera Indonesia (Wanatera).",
        "2026-01-15",
        "",
        "Pedoman-Kebijakan-Organisasi-Wanatera-2026.pdf",
        1,
      ],
      [
        "Kebijakan Perlindungan Lingkungan & Biodiversitas",
        "Kebijakan Perlindungan Lingkungan",
        "Komitmen nol pembukaan hutan primer, penggunaan spesies pohon asli dalam rehabilitasi, perlindungan daerah aliran sungai, serta pencegahan dampak negatif ekologis pada seluruh intervensi lapangan.",
        "2026-02-01",
        "",
        "Kebijakan-Perlindungan-Lingkungan-2026.pdf",
        2,
      ],
      [
        "Kebijakan Keberlanjutan Program & Iklim",
        "Kebijakan Keberlanjutan",
        "Standar desain program jangka panjang yang memastikan kemandirian kelompok tani setelah masa pendampingan berakhir, adaptasi perubahan iklim, serta pengurangan jejak karbon operasional.",
        "2026-02-18",
        "",
        "Kebijakan-Keberlanjutan-Wanatera-2026.pdf",
        3,
      ],
      [
        "Kebijakan Pemberdayaan & Perlindungan Petani",
        "Kebijakan Pemberdayaan Petani",
        "Prinsip persetujuan bebas didahulukan dan diinformasikan (FPIC), kesetaraan gender, keamanan kerja lapangan, serta penguatan posisi tawar petani kecil dalam kemitraan rantai nilai.",
        "2026-03-05",
        "",
        "Kebijakan-Pemberdayaan-Petani-2026.pdf",
        4,
      ],
      [
        "Kebijakan Transparansi & Akuntabilitas Publik",
        "Kebijakan Transparansi",
        "Pedoman keterbukaan laporan kegiatan, mekanisme umpan balik masyarakat, verifikasi data dampak sebelum publikasi, serta standar pelaporan keuangan nirlaba.",
        "2026-03-20",
        "",
        "Kebijakan-Transparansi-Publik-2026.pdf",
        5,
      ],
      [
        "Pedoman & Tata Kelola Yayasan",
        "Tata Kelola Yayasan",
        "Struktur pengawasan, pencegahan benturan kepentingan, kebijakan anti-korupsi, dan mekanisme pengambilan keputusan kolektif di tingkat Board of Patrons, Board of Supervisors, dan Board of Executives.",
        "2026-04-10",
        "",
        "Tata-Kelola-Yayasan-Wanatera-2026.pdf",
        6,
      ],
    ];
    for (const pol of policies) {
      await db.run(
        `INSERT INTO policies (title, category, description, published_date, document_url, document_name, status, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, 'published', ?)`,
        pol
      );
    }
  }

  if ((await getCount(db, "documentation")) === 0) {
    const docs = [
      [
        "Diskusi & Pendampingan Lapangan Petani Hutan",
        "Kegiatan Petani",
        "Sesi pendampingan teknis langsung bersama petani lokal di lapangan dalam program Wanatera.",
        "/images/field-mentoring.jpg",
        "/images/field-mentoring.jpg",
        "2026-11-12",
        "Lanskap Mitra Wanatera",
        0,
      ],
      [
        "Pelatihan & Sosialisasi Bersama Petani",
        "Pelatihan dan Edukasi",
        "Kegiatan pelatihan, mentoring, dan capacity building yang dipimpin tim Wanatera bersama masyarakat.",
        "/images/field-training.jpg",
        "/images/field-training.jpg",
        "2026-11-18",
        "Wilayah Pendampingan Wanatera",
        0,
      ],
      [
        "Kolaborasi Tim Wanatera & Mitra Konsorsium",
        "Kegiatan Organisasi",
        "Implementasi inisiatif pemberdayaan masyarakat petani hutan bersama mitra konsorsium.",
        "/images/field-consortium.jpg",
        "/images/field-consortium.jpg",
        "2026-11-24",
        "Lokasi Program Wanatera",
        0,
      ],
      [
        "Monitoring Buah Kakao di Kebun Agroforestri",
        "Agroforestri",
        "Pemeriksaan kesehatan tanaman kakao dan kualitas hasil panen langsung di kebun petani mitra.",
        "/images/field-cocoa.jpg",
        "/images/field-cocoa.jpg",
        "2026-12-01",
        "Kebun Mitra Wanatera",
        0,
      ],
      [
        "Pendampingan Kebun Kopi Agroforestri Multi-Strata",
        "Agroforestri",
        "Dokumentasi pola tanam bertingkat yang memadukan pohon penaung lokal dengan tanaman kopi rakyat di kawasan pegunungan.",
        "/images/program-agroforestry.jpg",
        "/images/program-agroforestry.jpg",
        "2026-05-12",
        "Lanskap Dampingan Wanatera",
        1,
      ],
      [
        "Inspeksi Panen Bersama Petani Mitra",
        "Kegiatan Petani",
        "Kegiatan pemantauan kematangan buah kopi dan diskusi kesehatan tanaman bersama petani lokal di lahan binaan.",
        "/images/program-farmers.jpg",
        "/images/program-farmers.jpg",
        "2026-06-04",
        "Kawasan Penyangga Hutan",
        2,
      ],
      [
        "Penanaman Bibit Pohon Asli di Lereng Kritis",
        "Penanaman Pohon",
        "Aksi gotong royong pemulihan kawasan hutan dengan bibit pohon asli untuk memperkuat struktur tanah dan tata air.",
        "/images/program-rehabilitation.jpg",
        "/images/program-rehabilitation.jpg",
        "2026-06-21",
        "Kawasan Restorasi Hutan",
        3,
      ],
      [
        "Pemantauan Kanopi & Aliran Air Hutan Lindung",
        "Konservasi Lingkungan",
        "Observasi kondisi hutan tropis, keragaman tumbuhan bawah, dan kejernihan aliran sungai di koridor konservasi.",
        "/images/program-conservation.jpg",
        "/images/program-conservation.jpg",
        "2026-07-09",
        "Zona Konservasi",
        4,
      ],
      [
        "Pelatihan & Capacity Building Pertanian Berkelanjutan",
        "Pelatihan dan Edukasi",
        "Sesi berbagi pengetahuan praktis pengolahan tanah organik dan pengendalian hama terpadu bersama kelompok tani.",
        "/images/program-education.jpg",
        "/images/program-education.jpg",
        "2026-08-15",
        "Balai Belajar Desa Mitra",
        5,
      ],
      [
        "Koordinasi Rumah Bibit & Perencanaan Musim Tanam",
        "Kegiatan Organisasi",
        "Pertemuan tim pendamping bersama pengurus kelompok tani di rumah bibit untuk menyepakati distribusi bibit pohon.",
        "/images/about-community.jpg",
        "/images/about-community.jpg",
        "2026-09-02",
        "Nursery Komunitas Wanatera",
        6,
      ],
      [
        "Sortasi Komoditas & Fasilitasi Akses Pasar",
        "Kegiatan Petani",
        "Penguatan rantai nilai hasil kebun agroforestri untuk mendukung sistem offtake dan akses pasar yang adil.",
        "/images/program-economy.jpg",
        "/images/program-economy.jpg",
        "2026-09-19",
        "Koperasi Tani Mitra",
        7,
      ],
      [
        "Lanskap Hutan Terpulihkan Saat Fajar",
        "Agroforestri",
        "Pemandangan udara pertemuan antara kawasan hutan tropis lebat dan lahan pertanian agroforestri yang hijau.",
        "/images/cta-forest.jpg",
        "/images/cta-forest.jpg",
        "2026-10-08",
        "Lanskap Percontohan Wanatera",
        8,
      ],
    ];
    for (const d of docs) {
      await db.run(
        `INSERT INTO documentation (title, category, description, media_type, source_type, media_url, thumbnail_url, event_date, location, sort_order)
         VALUES (?, ?, ?, 'image', 'url', ?, ?, ?, ?, ?)`,
        d
      );
    }
  }

  if ((await getCount(db, "articles")) === 0) {
    const articles = [
      [
        "mengapa-agroforestri-kunci-ketahanan-lahan-indonesia",
        "Mengapa Agroforestri Menjadi Kunci Ketahanan Lahan dan Ekonomi Petani Indonesia",
        "Riset & Wawasan",
        "Integrasi pohon penaung dengan komoditas pertanian terbukti mampu memulihkan kesuburan tanah sekaligus menjaga stabilitas pendapatan rumah tangga petani.",
        `Perubahan iklim menghadirkan tantangan nyata bagi petani kecil di Indonesia. Curah hujan yang semakin tidak menentu, meningkatnya suhu lokal, serta degradasi tanah membuat sistem pertanian monokultur rentan mengalami gagal panen.\n\nPendekatan agroforestri menawarkan jalan keluar yang berbasis alam. Dengan menggabungkan pohon berkayu asli, tanaman buah, dan komoditas bawah seperti kopi atau kakao, petani menciptakan ekosistem mikro yang lebih teduh, lembap, dan kaya bahan organik.\n\nYayasan Wanatani Sejahtera Indonesia (Wanatera) mendorong perluasan praktik ini melalui pelatihan (Training), pendampingan (Mentoring), penguatan kapasitas, serta kepastian akses pasar melalui sistem offtake.`,
        "/images/program-agroforestry.jpg",
        "Tim Redaksi Wanatera",
        "2026-10-18",
        248,
      ],
      [
        "sekolah-lapang-kesehatan-tanah-untuk-generasi-petani-muda",
        "Capacity Building & Mentoring: Menumbuhkan Praktik Pertanian Tahan Iklim",
        "Edukasi & Pelatihan",
        "Melalui berbagi pengetahuan di lapangan, kelompok tani mempelajari siklus hara alami, kompos lokal, dan praktik agroforestri tahan perubahan iklim.",
        `Kesehatan tanah adalah fondasi dari setiap keberhasilan pertanian jangka panjang.\n\nDalam rangkaian pelatihan dan pendampingan Yayasan Wanatani Sejahtera Indonesia (Wanatera), para petani belajar langsung mengelola kesuburan tanah alami, membangun kelembagaan kelompok yang solid, serta mempersiapkan kualitas hasil panen agar siap terserap pasar.`,
        "/images/program-education.jpg",
        "Tim Redaksi Wanatera",
        "2026-11-04",
        184,
      ],
      [
        "pemulihan-lahan-kritis-berbasis-spesies-pohon-asli",
        "Planting for Forest Areas Restoration: Pemulihan Hutan Bersama Petani Lokal",
        "Konservasi",
        "Memilih jenis pohon yang sesuai dengan ekologi lokal meningkatkan keberhasilan restorasi hutan serta melindungi cadangan air desa.",
        `Kunci keberhasilan pemulihan kawasan hutan terletak pada pemilihan spesies asli yang tahan terhadap karakter iklim lokal serta keterlibatan aktif warga dalam perawatannya.\n\nWanatera mendukung kegiatan penanaman terstruktur bersama petani kecil sehingga pemulihan tutupan hijau berjalan seiring dengan penguatan ekonomi desa.`,
        "/images/program-rehabilitation.jpg",
        "Tim Redaksi Wanatera",
        "2026-11-19",
        162,
      ],
      [
        "nilai-tambah-komoditas-agroforestri-melalui-offtake",
        "Memperluas Akses Pasar Komoditas Petani Lokal Melalui Sistem Offtake yang Adil",
        "Ekonomi Masyarakat",
        "Kepastian pembelian hasil panen melalui sistem offtake dan pendampingan mutu membantu meningkatkan pendapatan petani dari lahan yang dikelola.",
        `Ketika petani menghasilkan komoditas dengan menjaga kelestarian hutan, pasar seharusnya ikut menghargai upaya tersebut.\n\nMelalui fasilitasi akses pasar komoditas dan kemitraan dengan pemerintah, donor, serta sektor swasta, Wanatera mendorong sistem offtake yang memberikan kepastian serapan dan pendapatan lebih adil bagi petani kecil.`,
        "/images/program-economy.jpg",
        "Tim Redaksi Wanatera",
        "2026-12-02",
        139,
      ],
    ];
    for (const a of articles) {
      await db.run(
        `INSERT INTO articles (slug, title, category, excerpt, content, thumbnail_url, author, published_date, status, views)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)
         ON CONFLICT(slug) DO NOTHING`,
        a
      );
    }
  }

  if ((await getCount(db, "team_members")) === 0) {
    for (const m of OFFICIAL_TEAM) {
      await db.run(
        `INSERT INTO team_members (name, role, division, bio, photo_url, sort_order)
         VALUES (?, ?, ?, ?, ?, ?)`,
        m
      );
    }
  }

  if ((await getCount(db, "social_links")) === 0) {
    const socials = [
      [
        "instagram",
        "Instagram",
        "@wanatera.id",
        "https://instagram.com/wanatera.id",
        "Kanal resmi Instagram Wanatera: cerita harian petani mitra, agroforestri, kegiatan penanaman, dan edukasi lingkungan.",
        1,
        1,
      ],
      [
        "facebook",
        "Facebook",
        "Wanatani Sejahtera Indonesia (Wanatera)",
        "https://facebook.com/wanatera.id",
        "Forum komunitas, pembaruan kegiatan pelatihan, album dokumentasi lapangan, dan pengumuman resmi yayasan.",
        1,
        2,
      ],
      [
        "tiktok",
        "TikTok",
        "@wanatera.id",
        "https://tiktok.com/@wanatera.id",
        "Video singkat edukatif seputar agroforestri berkelanjutan, pendampingan petani, dan pemulihan kawasan hutan.",
        1,
        3,
      ],
      [
        "youtube",
        "YouTube",
        "Wanatera — Wanatani Sejahtera Indonesia",
        "https://youtube.com/@wanatera",
        "Film dokumenter pendek, rekaman berbagi pengetahuan, serta kisah dampak bersama petani kecil di Indonesia.",
        1,
        4,
      ],
      [
        "linkedin",
        "LinkedIn",
        "",
        "",
        "Halaman resmi LinkedIn Yayasan Wanatani Sejahtera Indonesia (Wanatera): kabar kelembagaan, kemitraan, dan dampak program.",
        0,
        5,
      ],
    ];
    for (const s of socials) {
      await db.run(
        `INSERT INTO social_links (platform, label, handle, url, description, is_active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(platform) DO NOTHING`,
        s
      );
    }
  }

  if ((await getCount(db, "messages")) === 0) {
    await db.run(
      `INSERT INTO messages (ticket_code, source, name, email, phone, subject, message, is_read, is_starred, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(ticket_code) DO NOTHING`,
      [
        "WNT-2026-0001",
        "customer_service",
        "Siti Aminah",
        "siti.aminah@contoh-komunitas.id",
        "081298765432",
        "Permohonan Penjajakan Kemitraan Pelatihan Kelompok Tani",
        "Salam lestari, kami dari komunitas pemuda tani ingin mengetahui mekanisme kerja sama pelatihan (Training) dan pendampingan agroforestri bersama Wanatera.",
        0,
        1,
        "2026-12-26 09:15:00",
      ]
    );
  }

  if ((await getCount(db, "page_views")) === 0) {
    const counts = [28, 35, 31, 46, 52, 41, 63, 58, 72, 68, 84, 79, 95, 62];
    const paths = ["/", "/program", "/tentang", "/dokumentasi", "/artikel", "/kebijakan"];
    const now = new Date();
    const values: string[] = [];
    const params: unknown[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const n = counts[13 - i];
      for (let j = 0; j < n; j++) {
        values.push("(?, ?, ?)");
        params.push(paths[j % paths.length], dateStr, `seed-${dateStr}-${j}`);
      }
    }
    if (values.length > 0) {
      await db.run(
        `INSERT INTO page_views (path, visit_date, visitor_hash) VALUES ${values.join(", ")}`,
        params
      );
    }
  }
}
