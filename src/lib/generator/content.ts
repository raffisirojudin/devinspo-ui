import type { CategoryId } from "../types";

export interface Feature {
  icon: string;
  title: string;
  desc: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface Plan {
  name: string;
  price: string;
  period: string;
  desc: string;
  features: string[];
  cta: string;
  popular?: boolean;
  note?: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  initials: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface ShowcaseItem {
  title: string;
  desc: string;
  tag: string;
  meta?: string;
  highlight?: string;
  icon?: string;
}

export interface SectionIntro {
  eyebrow: string;
  title: string;
  sub: string;
}

export interface ProcessStep {
  title: string;
  desc: string;
}

export interface TeamMember {
  name: string;
  role: string;
  initials: string;
}

export interface CategoryContent {
  brands: string[];
  heroEyebrows: string[];
  headlines: string[];
  subs: string[];
  ctaPrimary: string;
  ctaSecondary: string;
  heroNote: string;
  logosTitle: string;
  logos: string[];
  featuresIntro: SectionIntro;
  features: Feature[];
  statsIntro: SectionIntro;
  stats: Stat[];
  showcaseIntro: SectionIntro;
  showcase: ShowcaseItem[];
  processIntro: SectionIntro;
  process: ProcessStep[];
  teamIntro: SectionIntro;
  team: TeamMember[];
  pricingIntro: SectionIntro;
  plans: Plan[];
  pricingFootnote: string;
  testimonialsIntro: SectionIntro;
  testimonials: Testimonial[];
  faqIntro: SectionIntro;
  faqs: Faq[];
  ctaTitle: string;
  ctaSub: string;
  ctaPrimaryLabel: string;
  ctaNote: string;
  footerTagline: string;
  footerCols: { title: string; links: string[] }[];
}

/** Replace {brand} placeholder with the brand name. */
export function fill(text: string, brand: string): string {
  return text.replace(/\{brand\}/g, brand);
}

const YEAR = "2027";

const SAAS: CategoryContent = {
  brands: ["Nimbus", "Alur", "RuangKerja", "Pijar", "Kolektif"],
  heroEyebrows: ["Baru · AI Workflow 2.0", "Dipercaya 2.400+ tim", "Workspace all-in-one"],
  headlines: [
    "Kerja tim jadi lebih cepat, tanpa *ribet*.",
    "Satu workspace untuk semua *pekerjaan* tim.",
    "Otomatiskan rutinitas, fokus ke *hal besar*.",
    "Rapat lebih sedikit. *Progres* lebih banyak.",
    "Semua pekerjaan tim, dalam *satu alur*.",
  ],
  subs: [
    "{brand} menyatukan tugas, dokumen, dan diskusi dalam satu tempat yang rapi. Kurangi rapat, perbanyak progres.",
    "Tinggalkan aplikasi yang berserakan. {brand} membuat setiap orang tahu apa yang harus dikerjakan dan kapan selesai.",
    "Papan tugas, dokumen, dan otomatisasi dalam satu kanvas. {brand} memangkas pekerjaan administratif agar tim fokus ke pelanggan.",
    "Tim tidak perlu alat baru lagi. {brand} merapikan alur kerja dari brief sampai rilis, lengkap dengan laporan yang bisa langsung dibaca.",
  ],
  ctaPrimary: "Coba gratis 14 hari",
  ctaSecondary: "Lihat demo",
  heroNote: "Tanpa kartu kredit · Setup 2 menit",
  logosTitle: "Dipercaya tim produk dan operasional di",
  logos: ["Pijar", "Northwind", "Lumina", "Kala", "Sagara", "Binar"],
  featuresIntro: {
    eyebrow: "Fitur unggulan",
    title: "Semua yang tim butuhkan, dalam *satu tempat*",
    sub: "Tanpa tab berserakan: tiap fitur memangkas satu langkah manual dari rutinitas tim.",
  },
  features: [
    {
      icon: "zap",
      title: "Otomatisasi alur kerja",
      desc: "Buat aturan sederhana untuk memindahkan tugas, mengirim notifikasi, dan merapikan data tanpa menulis kode.",
    },
    {
      icon: "users",
      title: "Kolaborasi real-time",
      desc: "Lihat perubahan tim secara langsung, komentari dokumen, dan ambil keputusan tanpa bola liar.",
    },
    {
      icon: "chart",
      title: "Laporan instan",
      desc: "Dashboard yang tersaji otomatis. Pantau progres, beban kerja, dan target dalam satu layar.",
    },
    {
      icon: "blocks",
      title: "100+ integrasi",
      desc: "Hubungkan alat favorit tim Anda dalam hitungan menit — dari chat, repositori, sampai penyimpanan cloud.",
    },
    {
      icon: "shield",
      title: "Keamanan enterprise",
      desc: "Enkripsi data, SSO, dan kontrol akses berbasis peran. Standar keamanan yang siap audit.",
    },
    {
      icon: "globe",
      title: "Akses dari mana saja",
      desc: "Web, desktop, dan mobile selalu tersinkron. Kerja tetap jalan walau koneksi naik-turun.",
    },
  ],
  statsIntro: {
    eyebrow: "Angka yang berbicara",
    title: "Hasil nyata dari tim yang *konsisten*",
    sub: "Data internal dari ribuan tim yang menggunakan {brand} setiap hari.",
  },
  stats: [
    { value: "2.400+", label: "Tim aktif setiap hari" },
    { value: "98%", label: "Uptime selama setahun" },
    { value: "4,9/5", label: "Rating dari 1.200 ulasan" },
    { value: "40%", label: "Lebih sedikit rapat" },
  ],
  showcaseIntro: {
    eyebrow: "Sekilas produk",
    title: "Satu tampilan untuk semua yang *penting*",
    sub: "Tugas, dokumen, dan automasi hidup berdampingan — tanpa perlu pindah tab.",
  },
  showcase: [
    {
      icon: "blocks",
      title: "Papan tugas fleksibel",
      desc: "Tampilan list, board, dan timeline untuk proyek dengan ritme kerja yang berbeda-beda.",
      tag: "Tasks",
      highlight: "4 tampilan",
    },
    {
      icon: "layers",
      title: "Dokumen yang hidup",
      desc: "Catatan, spesifikasi, dan basis pengetahuan tim tersambung langsung ke pekerjaan.",
      tag: "Docs",
      highlight: "Real-time",
    },
    {
      icon: "zap",
      title: "Automasi pintar",
      desc: "Bangun alur kerja berulang dengan blok visual — selesai dalam hitungan menit.",
      tag: "Automation",
      highlight: "Tanpa kode",
    },
  ],
  pricingIntro: {
    eyebrow: "Harga",
    title: "Pilih paket yang sesuai *ritme* tim",
    sub: "Mulai gratis, upgrade saat tim bertumbuh. Tidak ada biaya tersembunyi.",
  },
  plans: [
    {
      name: "Starter",
      price: "Rp0",
      period: "/bulan",
      desc: "Untuk tim kecil yang baru mulai rapi.",
      features: ["Hingga 5 anggota", "Proyek tanpa batas", "Penyimpanan 2 GB", "Dukungan komunitas"],
      cta: "Mulai gratis",
    },
    {
      name: "Growth",
      price: "Rp249rb",
      period: "/bulan",
      desc: "Untuk tim yang sedang bertumbuh cepat.",
      features: [
        "Semua fitur Starter",
        "Anggota tanpa batas",
        "Otomatisasi alur kerja",
        "Laporan & dashboard lanjutan",
        "Penyimpanan 100 GB",
        "Dukungan prioritas",
      ],
      cta: "Coba 14 hari gratis",
      popular: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "",
      desc: "Untuk organisasi dengan kebutuhan khusus.",
      features: [
        "SSO & SAML",
        "Kontrol akses lanjutan",
        "Audit log & SLA 99,9%",
        "Manajer akun khusus",
        "Pelatihan onboarding",
      ],
      cta: "Hubungi sales",
    },
  ],
  pricingFootnote: "Semua paket berbayar termasuk uji coba gratis 14 hari. Batal kapan saja.",
  testimonialsIntro: {
    eyebrow: "Testimoni",
    title: "Dicintai oleh tim yang *bekerja cepat*",
    sub: "Cerita langsung dari orang-orang yang memakai {brand} setiap hari.",
  },
  testimonials: [
    {
      quote:
        "Sejak pakai {brand}, rapat status mingguan kami hilang. Semua orang tahu harus mengerjakan apa tanpa perlu ditanya.",
      name: "Rani Kusuma",
      role: "Head of Operations, Pijar",
      initials: "RK",
    },
    {
      quote:
        "Otomasinya simpel tapi dampaknya besar. Waktu onboarding klien baru turun dari 3 hari jadi 4 jam.",
      name: "Dimas Anggara",
      role: "COO, Northwind",
      initials: "DA",
    },
    {
      quote:
        "Akhirnya tools yang dipakai tim beneran dipakai. Tampilannya bersih dan cepat dipelajari.",
      name: "Sarah Wijaya",
      role: "Product Lead, Lumina",
      initials: "SW",
    },
  ],
  faqIntro: {
    eyebrow: "FAQ",
    title: "Pertanyaan yang sering *diajukan*",
    sub: "Belum menemukan jawaban? Tim kami siap membantu lewat chat atau email.",
  },
  faqs: [
    {
      q: "Apakah ada masa uji coba gratis?",
      a: "Ada. Semua paket berbayar bisa dicoba gratis selama 14 hari tanpa perlu kartu kredit.",
    },
    {
      q: "Bisakah saya upgrade atau downgrade kapan saja?",
      a: "Tentu. Perubahan paket langsung berlaku dan tagihan disesuaikan secara prorata.",
    },
    {
      q: "Apakah data saya aman?",
      a: "Data dienkripsi saat disimpan maupun dikirim. Paket Enterprise menyediakan SSO, audit log, dan kontrol akses lanjutan.",
    },
    {
      q: "Apakah cocok untuk tim remote?",
      a: "Ya. Semua fitur dirancang untuk kerja remote dan lintas zona waktu, termasuk komentar asinkron dan notifikasi pintar.",
    },
    {
      q: "Apakah tersedia pelatihan untuk tim?",
      a: "Kami menyediakan sesi onboarding gratis untuk paket Growth dan pelatihan khusus untuk pelanggan Enterprise.",
    },
  ],
  ctaTitle: "Siap memangkas *kerja manual*?",
  ctaSub: "Mulai gratis hari ini. Tidak perlu kartu kredit, tidak perlu bantuan tim IT.",
  ctaPrimaryLabel: "Coba gratis sekarang",
  ctaNote: "Gratis 14 hari · Batal kapan saja",
  footerTagline: "Workspace yang membuat kerja tim terasa lebih ringan.",
  processIntro: {
    eyebrow: "Cara kerja",
    title: "Dari undangan sampai *rutinitas* dalam satu sore",
    sub: "Tidak perlu konsultan implementasi. Empat langkah ini sudah cukup untuk mulai rapi.",
  },
  process: [
    { title: "Buat workspace", desc: "Undang tim dan impor tugas dari spreadsheet atau alat yang sedang dipakai." },
    { title: "Susun alur kerja", desc: "Kelompokkan proyek ke papan, tetapkan status, dan tentukan siapa penanggung jawabnya." },
    { title: "Otomatiskan rutinitas", desc: "Buat aturan pengingat dan perpindahan status agar tidak ada pekerjaan yang terlupa." },
    { title: "Pantau progres", desc: "Baca laporan mingguan dan atur ulang prioritas berdasarkan beban kerja nyata." },
  ],
  teamIntro: {
    eyebrow: "Tim kami",
    title: "Orang di balik *kerja yang lebih ringan*",
    sub: "Tim kecil yang membangun, memakai, dan mendampingi {brand} setiap hari.",
  },
  team: [
    { name: "Arka Mahendra", role: "Co-founder & CEO", initials: "AM" },
    { name: "Sinta Larasati", role: "Head of Product", initials: "SL" },
    { name: "Bayu Nugroho", role: "Lead Engineer", initials: "BN" },
    { name: "Dewi Anggraini", role: "Customer Success Lead", initials: "DA" },
  ],
  footerCols: [
    { title: "Produk", links: ["Fitur", "Harga", "Integrasi", "Changelog"] },
    { title: "Perusahaan", links: ["Tentang kami", "Karier", "Blog", "Kontak"] },
    { title: "Sumber Daya", links: ["Dokumentasi", "Panduan", "Status", "Komunitas"] },
  ],
};

const PORTFOLIO: CategoryContent = {
  brands: ["Raka Pratama", "Nadia Putri", "Bima Arya", "Sekar Ayu"],
  heroEyebrows: ["Terbuka untuk proyek baru", "Portfolio 2027 — sekarang", "Product Designer & Developer"],
  headlines: [
    "Merancang produk digital yang *enak dipakai* dan berkesan.",
    "Dari ide mentah jadi produk yang *siap rilis*.",
    "Desain yang rapi, kode yang cepat, *hasil yang nyata*.",
    "Antarmuka yang *jelas*, produk yang dipercaya.",
    "Desain bukan hiasan — ini cara produk *bekerja*.",
  ],
  subs: [
    "Halo, saya {brand}. Product designer & frontend developer yang membantu startup dan brand membangun pengalaman digital yang rapi, cepat, dan berkarakter.",
    "Saya menggabungkan rasa desain dengan disiplin engineering untuk mengubah masalah rumit menjadi antarmuka yang sederhana.",
    "{brand} membantu tim produk mengubah riset yang berantakan menjadi alur yang jelas, dari wireframe pertama sampai rilis terakhir.",
    "Spesialis antarmuka produk: riset singkat, prototipe cepat, dan sistem desain yang dipakai tim engineering tanpa drama.",
  ],
  ctaPrimary: "Lihat karya",
  ctaSecondary: "Hubungi saya",
  heroNote: "Berbasis di Jakarta · Bekerja remote ke seluruh dunia",
  logosTitle: "Tools yang saya gunakan setiap hari",
  logos: ["Figma", "Framer", "React", "Next.js", "Tailwind", "TypeScript"],
  featuresIntro: {
    eyebrow: "Layanan",
    title: "Yang bisa saya *bantu*",
    sub: "Dari riset awal sampai produk rilis — satu orang, satu visi, hasil yang utuh.",
  },
  features: [
    {
      icon: "pen",
      title: "Product Design",
      desc: "Riset pengguna, wireframe, hingga UI final yang siap dikembangkan tanpa banyak revisi.",
    },
    {
      icon: "code",
      title: "Frontend Development",
      desc: "Implementasi pixel-perfect dengan React, Next.js, dan Tailwind CSS yang cepat dan aksesibel.",
    },
    {
      icon: "layers",
      title: "Design System",
      desc: "Komponen, token, dan panduan yang membuat tim bergerak cepat tanpa kehilangan konsistensi.",
    },
    {
      icon: "lightbulb",
      title: "Ide & Prototyping",
      desc: "Validasi konsep dengan prototipe interaktif sebelum menulis satu baris kode pun.",
    },
    {
      icon: "search",
      title: "UX Audit",
      desc: "Evaluasi alur dan antarmuka untuk menemukan hambatan yang menurunkan konversi.",
    },
    {
      icon: "smartphone",
      title: "Responsive Web",
      desc: "Tampilan yang konsisten dan cepat di ponsel, tablet, maupun desktop beresolusi tinggi.",
    },
  ],
  statsIntro: {
    eyebrow: "Tentang saya",
    title: "Delapan tahun membangun *produk digital*",
    sub: "Saya percaya desain yang baik bukan sekadar terlihat indah, tapi menyelesaikan masalah dengan cara paling sederhana.",
  },
  stats: [
    { value: "8+", label: "Tahun pengalaman" },
    { value: "60+", label: "Proyek selesai" },
    { value: "24", label: "Klien dari 7 negara" },
    { value: "4,9/5", label: "Rating kepuasan klien" },
  ],
  showcaseIntro: {
    eyebrow: "Karya terpilih",
    title: "Proyek yang saya *banggakan*",
    sub: "Beberapa kolaborasi terbaru bersama startup dan brand yang saya hormati.",
  },
  showcase: [
    {
      title: "Lumina — Aplikasi Keuangan",
      desc: "Desain ulang aplikasi mobile untuk pengelolaan keuangan pribadi generasi muda.",
      tag: "Product Design",
      meta: "2027",
      highlight: "+38% aktivasi",
    },
    {
      title: "Northwind — Dasbor B2B",
      desc: "Dasbor analitik real-time untuk tim operasional logistik lintas pulau.",
      tag: "Web App",
      meta: "2027",
      highlight: "2,1× lebih cepat",
    },
    {
      title: "Pijar — Landing Page SaaS",
      desc: "Website peluncuran produk dengan cerita yang fokus pada manfaat, bukan fitur.",
      tag: "Web Design",
      meta: "2025",
      highlight: "+64% konversi",
    },
    {
      title: "Kopi Kala — Identitas Digital",
      desc: "Sistem identitas dan situs pemesanan untuk jaringan kedai kopi lokal.",
      tag: "Brand & Web",
      meta: "2025",
      highlight: "3.500+ pesanan",
    },
  ],
  pricingIntro: {
    eyebrow: "Cara kerja sama",
    title: "Paket kolaborasi yang *fleksibel*",
    sub: "Pilih cara yang paling nyaman untuk memulai. Semua paket bisa disesuaikan.",
  },
  plans: [
    {
      name: "Konsultasi",
      price: "Rp750rb",
      period: "/sesi",
      desc: "Sesi diskusi dan audit singkat untuk memetakan masalah.",
      features: ["Sesi 60 menit", "Audit UX singkat", "Rekomendasi prioritas", "Rekaman sesi"],
      cta: "Pesan sesi",
    },
    {
      name: "Proyek",
      price: "Mulai Rp15jt",
      period: "/proyek",
      desc: "Untuk desain atau pengembangan produk dari awal sampai rilis.",
      features: [
        "Riset & desain lengkap",
        "Implementasi frontend",
        "Revisi tanpa batas wajar",
        "Serah terima file & kode",
        "Pendampingan 30 hari",
      ],
      cta: "Diskusikan proyek",
      popular: true,
    },
    {
      name: "Retainer",
      price: "Rp12jt",
      period: "/bulan",
      desc: "Akses reguler ke saya untuk kebutuhan jangka panjang.",
      features: ["Jam kerja fleksibel", "Permintaan berurutan", "Meeting mingguan", "Prioritas respons"],
      cta: "Mulai retainer",
    },
  ],
  pricingFootnote: "Harga belum termasuk pajak. Butuh cakupan khusus? Ajukan penawaran kustom.",
  testimonialsIntro: {
    eyebrow: "Kata klien",
    title: "Kolaborasi yang *berkesan*",
    sub: "Beberapa cerita dari orang-orang yang pernah bekerja sama dengan saya.",
  },
  testimonials: [
    {
      quote:
        "{brand} bukan sekadar mendesain — ia memahami masalah bisnis kami lalu memberi solusi yang tepat. Hasilnya melampaui ekspektasi.",
      name: "Andini Larasati",
      role: "Head of Product, Lumina",
      initials: "AL",
    },
    {
      quote:
        "Komunikasinya jelas, tenggat selalu tepat, dan kualitas kodenya rapi. Sudah tiga proyek kami kerjakan bersama.",
      name: "Kevin Tanuwijaya",
      role: "Founder, Northwind",
      initials: "KT",
    },
    {
      quote:
        "Landing page-nya bukan cuma cantik, tapi benar-benar meningkatkan konversi kami dalam dua minggu pertama.",
      name: "Maria Hartono",
      role: "Growth Lead, Pijar",
      initials: "MH",
    },
  ],
  faqIntro: {
    eyebrow: "FAQ",
    title: "Pertanyaan yang sering *diajukan*",
    sub: "Masih ada hal lain yang ingin kamu tanyakan? Kirim pesan saja.",
  },
  faqs: [
    {
      q: "Bagaimana proses kerja Anda?",
      a: "Dimulai dari sesi diskusi untuk memahami tujuan dan lingkup, dilanjutkan riset singkat, desain bertahap dengan feedback rutin, lalu implementasi dan serah terima.",
    },
    {
      q: "Berapa lama satu proyek biasanya selesai?",
      a: "Landing page biasanya 1–2 minggu, sedangkan produk yang lebih kompleks 4–8 minggu tergantung lingkup.",
    },
    {
      q: "Apakah Anda bekerja secara remote?",
      a: "Ya. Saya bekerja remote dengan klien dari berbagai zona waktu. Komunikasi utama lewat email dan video call terjadwal.",
    },
    {
      q: "Apakah kode dan file desain menjadi milik saya?",
      a: "Betul. Setelah pelunasan, seluruh file desain, kode sumber, dan dokumentasi menjadi milik Anda sepenuhnya.",
    },
  ],
  ctaTitle: "Punya ide proyek? Mari *ngobrol*.",
  ctaSub: "Ceritakan kebutuhanmu, saya bantu petakan langkah berikutnya. Biasanya saya membalas dalam 1×24 jam.",
  ctaPrimaryLabel: "Kirim email",
  ctaNote: "Gratis sesi diskusi 30 menit · tanpa komitmen",
  footerTagline: "Product designer & frontend developer yang peduli pada detail.",
  processIntro: {
    eyebrow: "Cara saya bekerja",
    title: "Proses yang *jelas*, tanpa kejutan",
    sub: "Empat tahap singkat agar Anda tahu kapan feedback dibutuhkan dan kapan hasil siap ditinjau.",
  },
  process: [
    { title: "Diskusi lingkup", desc: "Kita sepakati tujuan, pengguna, dan batasan proyek dalam satu sesi singkat." },
    { title: "Riset & kerangka", desc: "Saya petakan alur utama dan mengumpulkan referensi sebelum menyentuh desain detail." },
    { title: "Desain bertahap", desc: "Mockup ditinjau per layar, bukan sekali jadi, sehingga revisi tetap terkendali." },
    { title: "Serah terima", desc: "Anda menerima file, kode, dan dokumentasi komponen yang siap dipakai tim." },
  ],
  teamIntro: {
    eyebrow: "Kolaborator",
    title: "Orang yang biasa saya *ajak bekerja sama*",
    sub: "Untuk proyek yang butuh keahlian di luar desain dan frontend, saya bekerja dengan rekan yang sudah teruji.",
  },
  team: [
    { name: "Raka Pratama", role: "Product Designer & Developer", initials: "RP" },
    { name: "Nadia Putri", role: "UX Researcher", initials: "NP" },
    { name: "Bima Arya", role: "Backend Engineer", initials: "BA" },
    { name: "Sekar Ayu", role: "Copywriter & Content Strategist", initials: "SA" },
  ],
  footerCols: [
    { title: "Navigasi", links: ["Karya", "Layanan", "Tentang", "Kontak"] },
    { title: "Sosial", links: ["Dribbble", "Instagram", "LinkedIn", "GitHub"] },
    { title: "Lainnya", links: ["Unduh CV", "Blog", "Newsletter", "Kolaborasi"] },
  ],
};

const ECOMMERCE: CategoryContent = {
  brands: ["Nara", "Loka", "Rumah Kayu", "Sagara", "Kayu & Co"],
  heroEyebrows: ["Koleksi baru musim ini", "Gratis ongkir di atas Rp300rb", "Dikurasi untuk harian"],
  headlines: [
    "Barang harian yang bikin harimu *terasa lebih baik*.",
    "Pilihan terkurasi untuk gaya hidup yang *lebih ringan*.",
    "Fungsional, jujur, dan *awet* dipakai bertahun-tahun.",
    "Dibuat untuk dipakai, *bukan* sekadar tren.",
    "Barang yang *dipakai tiap hari*, bukan cuma dipajang.",
  ],
  subs: [
    "Dari tas kanvas sampai lilin aromaterapi — {brand} menghadirkan produk fungsional dengan material jujur dan desain yang tak lekang waktu.",
    "{brand} memilih setiap produk dengan teliti: bahan berkualitas, dibuat bertanggung jawab, dan dirancang untuk menemani rutinitasmu.",
    "Koleksi terbatas dengan bahan pilihan dan jahitan rapi. Dikirim dari Jakarta dalam 1–2 hari kerja, bebas plastik sekali pakai.",
    "Setiap produk diuji pemakaian berbulan-bulan sebelum masuk katalog. Kalau tidak awet, tidak kami jual.",
  ],
  ctaPrimary: "Belanja sekarang",
  ctaSecondary: "Cerita kami",
  heroNote: "Gratis ongkir di atas Rp300rb · Retur 30 hari",
  logosTitle: "Dipercaya 12.000+ pelanggan dan diliput oleh",
  logos: ["Ruang Gaya", "Harian Kita", "Majalah Loka", "Pagi TV", "Sorot.id"],
  featuresIntro: {
    eyebrow: "Kenapa {brand}",
    title: "Belanja tanpa *khawatir*",
    sub: "Kami menjaga standar di setiap langkah — dari pemilihan bahan sampai paket tiba di tanganmu.",
  },
  features: [
    {
      icon: "truck",
      title: "Gratis ongkir",
      desc: "Gratis biaya pengiriman ke seluruh Indonesia untuk pembelian di atas Rp300.000.",
    },
    {
      icon: "refresh",
      title: "Retur 30 hari",
      desc: "Ukuran atau warna tidak pas? Tukar atau kembalikan dengan mudah dalam 30 hari.",
    },
    {
      icon: "credit-card",
      title: "Pembayaran aman",
      desc: "Transfer bank, kartu kredit, QRIS, dan e-wallet — semuanya diproses lewat gateway terenkripsi.",
    },
    {
      icon: "clock",
      title: "Dikirim di hari yang sama",
      desc: "Pesan sebelum pukul 14.00 WIB dan pesananmu langsung kami kemas hari itu juga.",
    },
    {
      icon: "shield",
      title: "Kualitas terkurasi",
      desc: "Setiap produk melewati pemeriksaan kualitas sebelum masuk ke koleksi kami.",
    },
    {
      icon: "heart",
      title: "Kemasan ramah bumi",
      desc: "Paket dikirim tanpa plastik sekali pakai, menggunakan material daur ulang yang kokoh.",
    },
  ],
  statsIntro: {
    eyebrow: "Angka kami",
    title: "Dipercaya ribuan *pelanggan setia*",
    sub: "Kepuasan pelanggan adalah ukuran keberhasilan kami yang paling penting.",
  },
  stats: [
    { value: "12.000+", label: "Pelanggan puas" },
    { value: "4,9/5", label: "Rating rata-rata produk" },
    { value: "48 jam", label: "Pengiriman Jabodetabek" },
    { value: "98%", label: "Pesanan tepat waktu" },
  ],
  showcaseIntro: {
    eyebrow: "Koleksi unggulan",
    title: "Paling *dicari* minggu ini",
    sub: "Stok terbatas, kualitas tanpa kompromi. Pilih favoritmu sebelum kehabisan.",
  },
  showcase: [
    {
      title: "Totebag Kanvas Loka",
      desc: "Katun 12 oz dengan lapisan dalam dan saku laptop.",
      tag: "Best Seller",
      highlight: "Rp189.000",
      meta: "4,9 · 214 ulasan",
    },
    {
      title: "Lilin Aroma Senja",
      desc: "Soy wax dengan wangi kayu manis, amber, dan vanilla.",
      tag: "Baru",
      highlight: "Rp149.000",
      meta: "4,8 · 96 ulasan",
    },
    {
      title: "Tumbler Bambu 450ml",
      desc: "Tahan panas 8 jam, bebas BPA, ringan dibawa.",
      tag: "Favorit",
      highlight: "Rp165.000",
      meta: "4,9 · 158 ulasan",
    },
    {
      title: "Sepatu Kanvas Harian",
      desc: "Ringan dan lentur dengan sol karet daur ulang.",
      tag: "Hemat 20%",
      highlight: "Rp319.000",
      meta: "4,7 · 132 ulasan",
    },
    {
      title: "Pouch Serbaguna",
      desc: "Muat tablet 11 inci dan perlengkapan harian.",
      tag: "Baru",
      highlight: "Rp129.000",
      meta: "4,8 · 74 ulasan",
    },
    {
      title: "Sweater Rajut Pagi",
      desc: "Benang katun organik yang adem dipakai seharian.",
      tag: "Eksklusif",
      highlight: "Rp289.000",
      meta: "4,9 · 61 ulasan",
    },
  ],
  pricingIntro: {
    eyebrow: "Paket bundling",
    title: "Lebih hemat dengan *paket pilihan*",
    sub: "Kombinasi produk terlaris dengan harga spesial — cocok untuk kamu atau untuk hadiah.",
  },
  plans: [
    {
      name: "Paket Kenalan",
      price: "Rp299rb",
      period: "/paket",
      desc: "Dua produk favorit untuk mulai mencoba.",
      features: ["Totebag Kanvas Loka", "Pouch Serbaguna", "Gratis ongkir", "Kartu ucapan"],
      cta: "Pilih paket",
    },
    {
      name: "Paket Favorit",
      price: "Rp549rb",
      period: "/paket",
      desc: "Kombinasi paling laris dengan hemat hingga 20%.",
      features: ["Totebag Kanvas Loka", "Tumbler Bambu 450ml", "Lilin Aroma Senja", "Gratis ongkir", "Kemasan hadiah"],
      cta: "Pilih paket",
      popular: true,
    },
    {
      name: "Paket Lengkap",
      price: "Rp899rb",
      period: "/paket",
      desc: "Semua kebutuhan harian dalam satu kotak.",
      features: ["5 produk best seller", "Gratis ongkir", "Kemasan hadiah premium", "Voucher 15% pembelian berikutnya"],
      cta: "Pilih paket",
    },
  ],
  pricingFootnote: "Harga paket sudah termasuk diskon bundling. Berlaku selama persediaan masih ada.",
  testimonialsIntro: {
    eyebrow: "Ulasan pembeli",
    title: "Kata mereka yang sudah *memakainya*",
    sub: "Ulasan asli dari pelanggan yang telah menerima pesanan mereka.",
  },
  testimonials: [
    {
      quote:
        "Totebag-nya kuat banget, muat laptop 14 inci dan masih banyak ruang. Kemasan rapi, pengiriman cepat.",
      name: "Ayu Lestari",
      role: "Pelanggan dari Jakarta",
      initials: "AL",
    },
    {
      quote:
        "Lilin aromanya bikin kamar terasa hangat. Sudah repeat order tiga kali dan tidak pernah kecewa.",
      name: "Bagas Prakoso",
      role: "Pelanggan dari Bandung",
      initials: "BP",
    },
    {
      quote:
        "Awalnya ragu belanja online, tapi proses tukar ukuran gampang dan CS-nya ramah. Sekarang jadi langganan.",
      name: "Citra Maharani",
      role: "Pelanggan dari Surabaya",
      initials: "CM",
    },
  ],
  faqIntro: {
    eyebrow: "Bantuan",
    title: "Pertanyaan yang sering *diajukan*",
    sub: "Informasi seputar pengiriman, retur, dan pembayaran.",
  },
  faqs: [
    {
      q: "Berapa lama waktu pengiriman?",
      a: "Pesanan sebelum pukul 14.00 WIB dikirim di hari yang sama. Estimasi tiba 1–3 hari kerja untuk Jabodetabek dan 2–5 hari untuk luar pulau.",
    },
    {
      q: "Apakah bisa retur atau tukar ukuran?",
      a: "Bisa dalam 30 hari setelah produk diterima, selama produk belum dipakai dan label masih terpasang.",
    },
    {
      q: "Metode pembayaran apa saja yang tersedia?",
      a: "Transfer bank, kartu kredit/debit, QRIS, dan e-wallet. Semua pembayaran diproses lewat gateway yang aman.",
    },
    {
      q: "Apakah tersedia gratis ongkir?",
      a: "Gratis ongkir otomatis diterapkan untuk pembelian di atas Rp300.000 ke seluruh Indonesia.",
    },
  ],
  ctaTitle: "Dapatkan *diskon 10%* untuk pesanan pertamamu.",
  ctaSub:
    "Berlangganan surat kabar mingguan: produk baru, tips gaya hidup, dan promo yang tidak diumumkan di tempat lain.",
  ctaPrimaryLabel: "Berlangganan",
  ctaNote: "Tanpa spam. Bisa berhenti berlangganan kapan saja.",
  footerTagline: "Barang harian dengan material jujur dan desain yang awet.",
  processIntro: {
    eyebrow: "Cara belanja",
    title: "Dari keranjang sampai *rumahmu*",
    sub: "Empat langkah sederhana, dengan kabar status di setiap tahap.",
  },
  process: [
    { title: "Pilih produk", desc: "Cek ukuran, bahan, dan ketersediaan stok di halaman produk." },
    { title: "Bayar dengan aman", desc: "Pilih transfer, QRIS, kartu, atau e-wallet — semua lewat gateway terenkripsi." },
    { title: "Dikemas di hari yang sama", desc: "Pesanan sebelum pukul 14.00 WIB langsung kami periksa dan kemas." },
    { title: "Lacak pengiriman", desc: "Nomor resi dikirim lewat email dan WhatsApp begitu paket diserahkan ke kurir." },
  ],
  teamIntro: {
    eyebrow: "Di balik layar",
    title: "Orang yang menyiapkan *pesananmu*",
    sub: "Tim kecil yang mengurasi produk, mengemas paket, dan menjawab pertanyaanmu.",
  },
  team: [
    { name: "Nara Wijaya", role: "Founder & Kurator Produk", initials: "NW" },
    { name: "Gilang Ramadhan", role: "Kepala Operasional", initials: "GR" },
    { name: "Putri Maharani", role: "Layanan Pelanggan", initials: "PM" },
    { name: "Yoga Pratama", role: "Gudang & Pengiriman", initials: "YP" },
  ],
  footerCols: [
    { title: "Belanja", links: ["Semua produk", "Koleksi baru", "Paket bundling", "Kartu hadiah"] },
    { title: "Bantuan", links: ["Lacak pesanan", "Pengiriman & retur", "Panduan ukuran", "Hubungi kami"] },
    { title: "Perusahaan", links: ["Tentang kami", "Cerita brand", "Karier", "Kebijakan privasi"] },
  ],
};

const AGENCY: CategoryContent = {
  brands: ["Studio Arah", "Kolektif", "Ruang Ide", "Biro Kreatif", "Gelombang"],
  heroEyebrows: ["Studio kreatif independen · Est. 2018", "Strategi · Desain · Teknologi", "Partner pertumbuhan brand"],
  headlines: [
    "Kami bantu brand tumbuh lewat desain yang *bekerja*.",
    "Ide berani, eksekusi rapi, hasil yang *bisa diukur*.",
    "Brand yang relevan tidak terjadi kebetulan — kami *merancangnya*.",
    "Strategi tajam, desain yang *berbicara*.",
    "Brand bagus tidak cukup dikenali — harus *diingat*.",
  ],
  subs: [
    "{brand} adalah studio kreatif yang menggabungkan strategi, desain, dan teknologi untuk membangun brand yang relevan dengan konversi yang jelas.",
    "Kami bekerja sebagai perpanjangan tim Anda: memahami tujuan bisnis, merancang pengalaman yang tepat, lalu mengukur dampaknya.",
    "Dari riset pasar sampai peluncuran situs, {brand} mengerjakan strategi, identitas, dan pengalaman digital dalam satu tim yang sama.",
    "Kami tidak mulai dari template. Setiap proyek dimulai dari masalah bisnis, lalu diwujudkan jadi identitas dan situs yang khas.",
  ],
  ctaPrimary: "Mulai proyek",
  ctaSecondary: "Lihat studi kasus",
  heroNote: "Berbasis di Jakarta · Melayani klien global",
  logosTitle: "Dipercaya tim pemasaran dan produk di",
  logos: ["Pijar", "Northwind", "Lumina", "Kala", "Sagara", "Binar"],
  featuresIntro: {
    eyebrow: "Layanan",
    title: "Satu studio, *semua* kebutuhan brand",
    sub: "Kami bekerja cepat, kolaboratif, dan selalu berorientasi pada hasil bisnis.",
  },
  features: [
    {
      icon: "pen",
      title: "Brand Identity",
      desc: "Logo, sistem visual, tone of voice, dan brand guideline yang konsisten di semua kanal.",
    },
    {
      icon: "code",
      title: "Web Experience",
      desc: "Situs dan landing page yang cepat, aksesibel, dan dirancang untuk mengonversi.",
    },
    {
      icon: "megaphone",
      title: "Digital Campaign",
      desc: "Strategi konten dan kampanye terpadu yang menjangkau audiens yang tepat.",
    },
    {
      icon: "play",
      title: "Motion & Content",
      desc: "Video pendek, animasi, dan aset konten yang membuat brand Anda mudah diingat.",
    },
    {
      icon: "chart",
      title: "Growth Strategy",
      desc: "Riset pasar, positioning, dan pengukuran yang memastikan setiap rupiah bekerja.",
    },
    {
      icon: "search",
      title: "UX Auditing",
      desc: "Bedah pengalaman pengguna dan temukan peluang peningkatan konversi.",
    },
  ],
  statsIntro: {
    eyebrow: "Angka kami",
    title: "Hasil yang *berbicara*",
    sub: "Kami mengukur keberhasilan dari pertumbuhan klien, bukan sekadar piala di rak.",
  },
  stats: [
    { value: "120+", label: "Proyek diluncurkan" },
    { value: "9", label: "Tahun pengalaman" },
    { value: "32", label: "Penghargaan desain" },
    { value: "94%", label: "Klien kembali lagi" },
  ],
  showcaseIntro: {
    eyebrow: "Studi kasus",
    title: "Hasil yang *bisa diukur*",
    sub: "Bukan sekadar portofolio cantik — ini dampak nyata yang kami ciptakan bersama klien.",
  },
  showcase: [
    {
      title: "Kopi Kala — Rebranding",
      desc: "Identitas baru dan situs pemesanan untuk jaringan kedai kopi lokal.",
      tag: "Brand Identity",
      meta: "2027",
      highlight: "+182% engagement",
    },
    {
      title: "Northwind — Situs B2B",
      desc: "Situs perusahaan dan pusat sumber daya untuk calon klien enterprise.",
      tag: "Web Experience",
      meta: "2027",
      highlight: "2,4× leads masuk",
    },
    {
      title: "Lumina — Kampanye Peluncuran",
      desc: "Kampanye multi-kanal untuk peluncuran fitur investasi otomatis.",
      tag: "Campaign",
      meta: "2025",
      highlight: "18rb pengguna baru",
    },
    {
      title: "Sagara — E-Commerce",
      desc: "Desain ulang toko online dengan fokus pada kecepatan dan kemudahan checkout.",
      tag: "E-Commerce",
      meta: "2025",
      highlight: "+47% konversi",
    },
  ],
  pricingIntro: {
    eyebrow: "Paket kerja sama",
    title: "Pilih cara kita *bekerja bersama*",
    sub: "Transparan sejak awal. Semua paket mencakup strategi, desain, dan dukungan implementasi.",
  },
  plans: [
    {
      name: "Lite",
      price: "Rp8jt",
      period: "/proyek",
      desc: "Untuk kebutuhan desain yang fokus dan cepat.",
      features: ["1 landing page atau brand kit", "2× revisi per tahap", "Pengerjaan 2 minggu", "Konsultasi via chat"],
      cta: "Mulai paket Lite",
    },
    {
      name: "Growth",
      price: "Rp25jt",
      period: "/proyek",
      desc: "Paket lengkap untuk peluncuran brand atau produk.",
      features: [
        "Brand identity + website",
        "Copywriting & SEO dasar",
        "Revisi wajar tanpa batas",
        "Pengerjaan 4–6 minggu",
        "Pendampingan 30 hari",
      ],
      cta: "Pilih Growth",
      popular: true,
    },
    {
      name: "Partner",
      price: "Rp18jt",
      period: "/bulan",
      desc: "Tim kreatif on-demand untuk kebutuhan jangka panjang.",
      features: ["Dedicated creative team", "Antrean permintaan fleksibel", "Laporan performa bulanan", "Meeting strategi mingguan"],
      cta: "Ngobrol dulu",
    },
  ],
  pricingFootnote: "Butuh lingkup berbeda? Kami menyusun penawaran khusus sesuai tujuan dan tenggat Anda.",
  testimonialsIntro: {
    eyebrow: "Kata klien",
    title: "Hubungan yang *bertahan lama*",
    sub: "Kepercayaan klien adalah aset terbesar kami.",
  },
  testimonials: [
    {
      quote:
        "{brand} memahami brand kami lebih dalam dari dugaan kami. Hasilnya bukan cuma bagus dilihat, tapi penjualan ikut naik.",
      name: "Reza Mahendra",
      role: "CEO, Kopi Kala",
      initials: "RM",
    },
    {
      quote:
        "Prosesnya terstruktur dan menyenangkan. Setiap keputusan desain selalu dijelaskan dengan alasan yang jelas.",
      name: "Clara Wijaya",
      role: "Marketing Director, Northwind",
      initials: "CW",
    },
    {
      quote:
        "Tim yang cepat tanggap dan punya selera bagus. Kampanye peluncuran kami berjalan mulus dan melampaui target.",
      name: "Fajar Nugroho",
      role: "Head of Growth, Lumina",
      initials: "FN",
    },
  ],
  faqIntro: {
    eyebrow: "FAQ",
    title: "Pertanyaan yang sering *diajukan*",
    sub: "Belum yakin paket mana yang cocok? Kami siap membantu memilih.",
  },
  faqs: [
    {
      q: "Berapa lama proses pengerjaan proyek?",
      a: "Rata-rata 2 minggu untuk paket Lite dan 4–6 minggu untuk paket Growth, tergantung kompleksitas dan kecepatan feedback.",
    },
    {
      q: "Apakah saya mendapatkan file sumber?",
      a: "Ya. Anda mendapatkan file desain, aset, dan kode (jika ada) beserta panduan penggunaannya.",
    },
    {
      q: "Bagaimana skema pembayaran?",
      a: "50% di awal sebagai tanda jadi dan 50% saat proyek selesai. Untuk paket Partner ditagihkan setiap bulan.",
    },
    {
      q: "Apakah bisa lanjut ke pengembangan website?",
      a: "Bisa. Kami mengerjakan frontend dengan React/Next.js atau bekerja sama dengan tim developer Anda.",
    },
  ],
  ctaTitle: "Punya brief? Mari kita *mulai*.",
  ctaSub:
    "Ceritakan tujuan, tenggat, dan kisaran anggaran Anda. Kami membalas dengan rencana kerja yang jelas dalam 1×24 jam.",
  ctaPrimaryLabel: "Kirim brief",
  ctaNote: "Gratis sesi discovery 30 menit",
  footerTagline: "Studio kreatif yang membuat brand terlihat lebih baik dan bekerja lebih keras.",
  processIntro: {
    eyebrow: "Proses kerja",
    title: "Dari brief sampai *peluncuran*",
    sub: "Tahapan yang sama kami pakai untuk setiap klien — jelas, terukur, tanpa kerja ulang.",
  },
  process: [
    { title: "Discovery & strategi", desc: "Riset pasar, wawancara pemangku kepentingan, dan rumusan posisi brand." },
    { title: "Konsep & arah seni", desc: "Dua hingga tiga arah visual dengan alasan yang jelas, bukan sekadar moodboard." },
    { title: "Desain & produksi", desc: "Eksplorasi terpilih dikembangkan menjadi identitas dan situs siap tayang." },
    { title: "Peluncuran & evaluasi", desc: "Kami temani rilis, pantau metrik awal, dan susun rekomendasi perbaikan." },
  ],
  teamIntro: {
    eyebrow: "Tim inti",
    title: "Orang-orang di balik *Studio Arah*",
    sub: "Tim kecil dengan peran jelas: strategi, desain, dan teknologi duduk di meja yang sama.",
  },
  team: [
    { name: "Arya Pradana", role: "Creative Director", initials: "AP" },
    { name: "Salsabila Putri", role: "Brand Strategist", initials: "SP" },
    { name: "Rizky Hidayat", role: "Design Lead", initials: "RH" },
    { name: "Maya Kusuma", role: "Frontend Engineer", initials: "MK" },
  ],
  footerCols: [
    { title: "Studio", links: ["Tentang kami", "Tim", "Karier", "Kontak"] },
    { title: "Layanan", links: ["Brand Identity", "Web Experience", "Campaign", "Motion"] },
    { title: "Terhubung", links: ["Instagram", "LinkedIn", "Behance", "Newsletter"] },
  ],
};

const EVENT: CategoryContent = {
  brands: [`Katalis Fest ${YEAR}`, `Punai Summit ${YEAR}`, `Ruang Rasa ${YEAR}`, `Majelis Kreatif ${YEAR}`],
  heroEyebrows: [`12–14 Oktober ${YEAR} · Jakarta Convention Center`, `Early bird dibuka · ${YEAR}`, `3 hari · 40+ pembicara · 24 sesi`],
  headlines: [
    "Tiga hari bertemu orang-orang yang membangun *masa depan*.",
    "Belajar, terhubung, dan pulang dengan *ide baru*.",
    "Tempat ide besar bertemu dengan *orang yang tepat*.",
    "Belajar dari orang yang *sudah* membangunnya.",
    "Satu akhir pekan, *setahun* ide baru.",
  ],
  subs: [
    "{brand} mempertemukan 40+ praktisi produk, desain, dan teknologi untuk berbagi cara mereka membangun karya yang berdampak.",
    "Dua panggung utama, satu ruang workshop, dan ribuan percakapan bermakna. Semua dirancang agar kamu pulang dengan bekal nyata.",
    "Tiga hari penuh sesi praktis, lokakarya kecil, dan ruang bertemu founder, desainer, serta engineer dari seluruh Asia Tenggara.",
    "Bukan sekadar panggung. Di {brand}, kamu bisa membongkar proses kerja para pembicara dan membawa pulang catatan yang langsung bisa dipakai.",
  ],
  ctaPrimary: "Daftar sekarang",
  ctaSecondary: "Lihat speaker",
  heroNote: "Early bird berakhir 30 September · 1.200 kursi terbatas",
  logosTitle: "Didukung oleh",
  logos: ["Pijar", "Northwind", "Lumina", "Katalis", "Sagara", "Binar", "Loka"],
  featuresIntro: {
    eyebrow: "Kenapa hadir",
    title: "Lebih dari sekadar *konferensi*",
    sub: "Tiga hari penuh inspirasi, jaringan, dan pengalaman yang akan kamu bawa pulang.",
  },
  features: [
    {
      icon: "mic",
      title: "40+ pembicara pilihan",
      desc: "Belajar langsung dari praktisi yang membangun produk di perusahaan terkemuka.",
    },
    {
      icon: "users",
      title: "1.200+ peserta",
      desc: "Bertemu founder, desainer, engineer, dan calon kolaborator dari seluruh Indonesia.",
    },
    {
      icon: "layers",
      title: "24 sesi & workshop",
      desc: "Dari keynote, diskusi panel, sampai workshop praktik yang membawa pulang keterampilan baru.",
    },
    {
      icon: "heart",
      title: "Afterparty & komunitas",
      desc: "Tutup hari dengan musik, kopi, dan obrolan santai bersama komunitas kreatif lokal.",
    },
    {
      icon: "award",
      title: "Sertifikat kehadiran",
      desc: "Dapatkan sertifikat digital yang bisa kamu lampirkan di profil profesional.",
    },
    {
      icon: "bookmark",
      title: "Akses rekaman sesi",
      desc: "Ketinggalan sesi favorit? Rekaman tersedia untuk peserta setelah acara selesai.",
    },
  ],
  statsIntro: {
    eyebrow: "Sekilas acara",
    title: "Tiga hari yang *padat makna*",
    sub: "Dirancang untuk kamu yang ingin berkembang bersama komunitas.",
  },
  stats: [
    { value: "40+", label: "Pembicara" },
    { value: "1.200", label: "Kursi terbatas" },
    { value: "24", label: "Sesi & workshop" },
    { value: "3", label: "Hari penuh inspirasi" },
  ],
  showcaseIntro: {
    eyebrow: "Lineup",
    title: "Temui para *pembicaranya*",
    sub: "Praktisi yang akan berbagi pengalaman nyata — tanpa teori kosong.",
  },
  showcase: [
    { title: "Nadia Pratama", desc: "CTO, Payload — Membangun sistem pembayaran untuk 10 juta pengguna.", tag: "Keynote", meta: "Hari 1" },
    { title: "Adrian Wibowo", desc: "VP of Design, Lumina — Desain yang tumbuh bersama bisnis.", tag: "Design", meta: "Hari 1" },
    { title: "Sinta Maharani", desc: "Founder, Studio Arah — Brand yang tak terlupakan.", tag: "Branding", meta: "Hari 2" },
    { title: "Yoga Saputra", desc: "Principal Engineer, Northwind — Arsitektur yang siap skala.", tag: "Engineering", meta: "Hari 2" },
    { title: "Maya Kartika", desc: "Head of Product, Pijar — Dari riset jadi rilis dalam 6 minggu.", tag: "Product", meta: "Hari 3" },
    { title: "Rizky Ramadhan", desc: "Creator & Podcaster — Bercerita lewat media digital.", tag: "Creator", meta: "Hari 3" },
  ],
  pricingIntro: {
    eyebrow: "Tiket",
    title: "Amankan kursimu sebelum *kehabisan*",
    sub: "Harga early bird berlaku terbatas. Semua tiket mencakup akses penuh selama tiga hari.",
  },
  plans: [
    {
      name: "Early Bird",
      price: "Rp450rb",
      period: "/orang",
      desc: "Harga spesial hingga 30 September.",
      features: ["Akses 3 hari penuh", "Kursi reguler", "Kopi pagi & makan siang", "Akses komunitas peserta"],
      cta: "Ambil early bird",
      popular: true,
    },
    {
      name: "Regular",
      price: "Rp750rb",
      period: "/orang",
      desc: "Berlaku mulai 1 Oktober.",
      features: ["Semua akses 3 hari", "Kursi pilihan", "Makan siang & coffee break", "Tas konferensi"],
      cta: "Beli tiket regular",
    },
    {
      name: "VIP",
      price: "Rp1,5jt",
      period: "/orang",
      desc: "Pengalaman terbaik bersama para pembicara.",
      features: ["Semua akses 3 hari", "Kursi baris depan", "Akses semua rekaman sesi", "Workshop eksklusif", "Dinner bersama pembicara"],
      cta: "Ambil tiket VIP",
    },
  ],
  pricingFootnote: "Harga sudah termasuk pajak. Tiket dapat di-refund penuh hingga 30 hari sebelum acara.",
  testimonialsIntro: {
    eyebrow: "Kata mereka",
    title: "Cerita dari *peserta sebelumnya*",
    sub: "Mereka datang sendiri, pulang membawa komunitas.",
  },
  testimonials: [
    {
      quote:
        "Ini konferensi paling bernilai yang pernah saya ikuti. Dalam satu hari saya dapat tiga ide yang langsung saya terapkan di tim.",
      name: "Andini Prameswari",
      role: "Product Manager, Lumina",
      initials: "AP",
    },
    {
      quote:
        "Sesi workshop-nya praktis banget, bukan cuma mendengar. Pulang bawa wawasan baru dan jaringan yang masih aktif sampai sekarang.",
      name: "Bayu Setiawan",
      role: "Frontend Engineer, Northwind",
      initials: "BS",
    },
    {
      quote:
        "Energinya luar biasa. Ketemu banyak teman baru di bidang kreatif dan langsung diajak kolaborasi.",
      name: "Tasya Amelia",
      role: "Freelance Designer",
      initials: "TA",
    },
  ],
  faqIntro: {
    eyebrow: "FAQ",
    title: "Pertanyaan yang sering *diajukan*",
    sub: "Semua yang perlu kamu tahu sebelum mendaftar.",
  },
  faqs: [
    {
      q: "Apakah tiket bisa di-refund?",
      a: "Tiket dapat di-refund penuh hingga 30 hari sebelum acara. Setelah itu, tiket masih bisa dialihkan ke orang lain.",
    },
    {
      q: "Apakah tersedia harga khusus pelajar?",
      a: "Ya, tersedia kuota tiket pelajar dengan harga spesial. Hubungi kami dengan email kampus untuk mendapatkan kode promo.",
    },
    {
      q: "Apakah sesi direkam?",
      a: "Rekaman keynote dan panel dapat diakses peserta Regular dan VIP setelah acara. Peserta VIP mendapat akses semua rekaman sesi.",
    },
    {
      q: "Apakah makan siang disediakan?",
      a: "Ya, makan siang dan coffee break tersedia untuk semua peserta selama tiga hari acara, termasuk opsi vegetarian.",
    },
    {
      q: "Di mana lokasi acaranya?",
      a: "Acara berlangsung di Jakarta Convention Center, Hall B. Dekat dengan akses transportasi umum dan tersedia area parkir.",
    },
  ],
  ctaTitle: "Kursi terbatas. *Amankan* tempatmu.",
  ctaSub: "Bergabung dengan 1.200+ kreator, engineer, dan founder di tiga hari penuh inspirasi.",
  ctaPrimaryLabel: "Daftar sekarang",
  ctaNote: "Early bird berakhir 30 September 2027",
  footerTagline: "Tiga hari untuk belajar, terhubung, dan pulang dengan ide baru.",
  processIntro: {
    eyebrow: "Cara mendaftar",
    title: "Dari tiket sampai *e-ticket* dalam 5 menit",
    sub: "Tidak perlu antre. Semua langkah bisa diselesaikan dari ponsel.",
  },
  process: [
    { title: "Pilih tiket", desc: "Pilih kategori tiket dan jumlah peserta sesuai kebutuhan tim." },
    { title: "Isi data peserta", desc: "Lengkapi nama, email, dan info khusus untuk konferensi." },
    { title: "Terima e-ticket", desc: "E-ticket dikirim ke email, lengkap dengan QR untuk check-in." },
    { title: "Datang & scan QR", desc: "Check-in cepat di lokasi dan klaim badge serta goodie bag." },
  ],
  teamIntro: {
    eyebrow: "Pembicara",
    title: "Pembicara yang *tidak hanya* bercerita",
    sub: "Praktisi yang membuka proses kerja nyata — lengkap dengan angka, kegagalan, dan pelajaran.",
  },
  team: [
    { name: "Nadia Putri", role: "Product Lead · Lumina", initials: "NP" },
    { name: "Kevin Tanuwijaya", role: "Founder · Northwind", initials: "KT" },
    { name: "Sekar Ayu", role: "Design Director · Ruang Ide", initials: "SA" },
    { name: "Bima Arya", role: "Staff Engineer · Sagara", initials: "BA" },
  ],
  footerCols: [
    { title: "Acara", links: ["Jadwal", "Speaker", "Tiket", "Lokasi"] },
    { title: "Ikuti", links: ["Instagram", "LinkedIn", "YouTube", "Newsletter"] },
    { title: "Informasi", links: ["FAQ", "Kode etik", "Kemitraan", "Kontak"] },
  ],
};

export const CONTENT: Record<CategoryId, CategoryContent> = {
  saas: SAAS,
  portfolio: PORTFOLIO,
  ecommerce: ECOMMERCE,
  agency: AGENCY,
  event: EVENT,
};

export const CATEGORY_DEFAULTS: Record<CategoryId, { brand: string; title: string }> = {
  saas: { brand: "Nimbus", title: "Nimbus — Workspace tim yang ringan" },
  portfolio: { brand: "Raka Pratama", title: "Raka Pratama — Product Designer & Developer" },
  ecommerce: { brand: "Nara", title: "Nara — Barang harian yang lebih baik" },
  agency: { brand: "Studio Arah", title: "Studio Arah — Studio Kreatif" },
  event: { brand: `Katalis Fest ${YEAR}`, title: `Katalis Fest ${YEAR}` },
};
