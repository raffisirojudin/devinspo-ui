/**
 * Self-contained HTML snippets for sections added through Mode Inspirasi.
 * Each snippet ships its own scoped CSS so it renders correctly even when the
 * imported template does not use Tailwind CSS. Copy is available in Indonesian
 * and English (toggled via `contentLang`).
 */
import type { InspireAddKind, InspireContentLang } from "../inspire-types";

interface SectionColors {
  primary: string;
  accent: string;
}

function scopeId(id: string): string {
  const clean = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(-18);
  return `insp-add-${clean || "section"}`;
}

export function buildAddedSection(
  kind: InspireAddKind,
  id: string,
  colors: SectionColors,
  isDark: boolean,
  lang: InspireContentLang = "id",
): string {
  const scope = scopeId(id);
  const p = colors.primary;
  const a = colors.accent;
  const bg = isDark ? "#0b0d14" : "#ffffff";
  const card = isDark ? "rgba(255,255,255,.045)" : "#f8fafc";
  const fg = isDark ? "#f8fafc" : "#0f172a";
  const mut = isDark ? "#94a3b8" : "#64748b";
  const line = isDark ? "rgba(255,255,255,.12)" : "rgba(15,23,42,.1)";
  const t = (idText: string, enText: string): string => (lang === "en" ? enText : idText);
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "");

  const css = [
    `.${scope}{--p:${p};--a:${a};--bg:${bg};--card:${card};--fg:${fg};--mut:${mut};--line:${line};background:var(--bg);color:var(--fg);padding:88px 20px;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.55;box-sizing:border-box}`,
    `.${scope} *{box-sizing:border-box}`,
    `.${scope} .ia-wrap{max-width:1120px;margin:0 auto}`,
    `.${scope} .ia-center{text-align:center}`,
    `.${scope} .ia-eyebrow{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;background:color-mix(in srgb,var(--p) 14%,transparent);color:var(--p);font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}`,
    `.${scope} .ia-h2{margin:16px 0 0;font-size:clamp(26px,4vw,40px);line-height:1.15;letter-spacing:-.02em;font-weight:800;max-width:720px}`,
    `.${scope} .ia-center .ia-h2,.${scope} .ia-center .ia-lead{margin-left:auto;margin-right:auto}`,
    `.${scope} .ia-lead{margin:14px 0 0;color:var(--mut);font-size:16px;max-width:620px}`,
    `.${scope} .ia-grid{display:grid;gap:18px;margin-top:40px}`,
    `.${scope} .ia-3{grid-template-columns:repeat(3,minmax(0,1fr))}`,
    `.${scope} .ia-4{grid-template-columns:repeat(4,minmax(0,1fr))}`,
    `.${scope} .ia-card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:26px}`,
    `.${scope} .ia-icon{width:44px;height:44px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--p),var(--a));color:#fff;font-weight:800;font-size:17px;margin-bottom:18px}`,
    `.${scope} .ia-card h3{margin:0 0 8px;font-size:18px;font-weight:700}`,
    `.${scope} .ia-card p{margin:0;color:var(--mut);font-size:14.5px}`,
    `.${scope} .ia-num{font-size:clamp(30px,4vw,44px);font-weight:800;letter-spacing:-.03em;background:linear-gradient(135deg,var(--p),var(--a));-webkit-background-clip:text;background-clip:text;color:transparent;line-height:1.1}`,
    `.${scope} .ia-label{margin-top:8px;color:var(--mut);font-size:14px}`,
    `.${scope} .ia-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 22px;border-radius:999px;background:var(--p);color:#fff;font-weight:700;font-size:14.5px;text-decoration:none;border:0;cursor:pointer}`,
    `.${scope} .ia-btn.alt{background:transparent;color:var(--fg);border:1.5px solid var(--line)}`,
    `.${scope} .ia-price{display:flex;align-items:baseline;gap:6px;margin:18px 0 6px;font-size:38px;font-weight:800;letter-spacing:-.02em}`,
    `.${scope} .ia-price small{font-size:14px;font-weight:500;color:var(--mut)}`,
    `.${scope} .ia-list{list-style:none;padding:0;margin:18px 0 24px;display:grid;gap:10px;font-size:14.5px;color:var(--mut)}`,
    `.${scope} .ia-list li{display:flex;gap:10px;align-items:flex-start}`,
    `.${scope} .ia-list li:before{content:"\\2713";color:var(--p);font-weight:800}`,
    `.${scope} .ia-featured{border-color:var(--p);box-shadow:0 22px 60px -28px color-mix(in srgb,var(--p) 65%,transparent);position:relative}`,
    `.${scope} .ia-badge{position:absolute;top:-12px;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,var(--p),var(--a));color:#fff;font-size:11px;font-weight:700;padding:5px 12px;border-radius:999px;white-space:nowrap}`,
    `.${scope} .ia-quote{font-size:15px;line-height:1.65;margin:0}`,
    `.${scope} .ia-person{display:flex;align-items:center;gap:12px;margin-top:20px}`,
    `.${scope} .ia-avatar{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--p),var(--a));color:#fff;font-weight:700;font-size:13px;flex-shrink:0}`,
    `.${scope} .ia-stars{color:var(--a);font-size:13px;letter-spacing:2px;margin-bottom:14px}`,
    `.${scope} details{border:1px solid var(--line);border-radius:16px;background:var(--card);padding:0 20px}`,
    `.${scope} details+details{margin-top:12px}`,
    `.${scope} summary{cursor:pointer;padding:18px 0;font-weight:700;font-size:15.5px;list-style:none;display:flex;justify-content:space-between;gap:16px}`,
    `.${scope} summary::-webkit-details-marker{display:none}`,
    `.${scope} summary:after{content:"+";color:var(--p);font-size:20px;line-height:1}`,
    `.${scope} details[open] summary:after{content:"\\2212"}`,
    `.${scope} details p{margin:0 0 18px;color:var(--mut);font-size:14.5px}`,
    `.${scope} .ia-cta{background:linear-gradient(120deg,var(--p),var(--a));border-radius:28px;padding:56px 32px;text-align:center;color:#fff}`,
    `.${scope} .ia-cta h2{margin:0 auto;max-width:640px;font-size:clamp(26px,4vw,40px);line-height:1.15;letter-spacing:-.02em}`,
    `.${scope} .ia-cta p{margin:14px auto 26px;max-width:520px;opacity:.92;font-size:15.5px}`,
    `.${scope} .ia-cta .ia-btn{background:#fff;color:#0f172a}`,
    `.${scope} .ia-cta .ia-btn.alt{background:transparent;color:#fff;border-color:rgba(255,255,255,.55)}`,
    `.${scope} .ia-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}`,
    `.${scope} .ia-center .ia-actions{justify-content:center}`,
    `.${scope} .ia-tile{aspect-ratio:4/3;border-radius:20px;display:flex;align-items:flex-end;padding:18px;color:#fff;font-weight:700;border:1px solid var(--line);overflow:hidden;font-size:15px}`,
    `.${scope} .ia-form{display:grid;gap:12px}`,
    `.${scope} input,.${scope} textarea{width:100%;padding:13px 15px;border-radius:13px;border:1px solid var(--line);background:var(--card);color:var(--fg);font:inherit;font-size:14.5px}`,
    `.${scope} .ia-two{display:grid;grid-template-columns:1.05fr .95fr;gap:36px;align-items:start}`,
    `@media(max-width:860px){.${scope}{padding:64px 16px}.${scope} .ia-3,.${scope} .ia-4,.${scope} .ia-two{grid-template-columns:1fr}.${scope} .ia-cta{padding:44px 22px}}`,
  ].join("");

  let body = "";
  switch (kind) {
    case "features": {
      const cards = [
        [
          "⚡",
          t("Cepat & ringan", "Fast & lightweight"),
          t(
            "Halaman dimuat dalam sekejap dengan struktur bersih dan pengalaman yang mulus.",
            "Pages load in an instant with clean structure and a smooth experience.",
          ),
        ],
        [
          "🛡️",
          t("Aman sejak awal", "Secure by default"),
          t(
            "Data dan proses bisnismu terlindungi dengan praktik terbaik standar industri.",
            "Your data and workflows are protected with industry-standard best practices.",
          ),
        ],
        [
          "✨",
          t("Fleksibel tanpa batas", "Limitless flexibility"),
          t(
            "Sesuaikan tampilan dan alur kerja sesuai kebutuhan tim yang terus berkembang.",
            "Tailor the look and workflow to your team's evolving needs.",
          ),
        ],
      ]
        .map(
          ([icon, title, text]) =>
            `<div class="ia-card"><div class="ia-icon">${icon}</div><h3>${title}</h3><p>${text}</p></div>`,
        )
        .join("");
      body = `<div class="ia-wrap"><div class="ia-center"><span class="ia-eyebrow">${t("Fitur Unggulan", "Key Features")}</span><h2 class="ia-h2">${t("Semua yang kamu butuhkan untuk bergerak lebih cepat", "Everything you need to move faster")}</h2><p class="ia-lead">${t("Dirancang rapi agar tim bisa fokus pada hal yang paling penting: hasil terbaik untuk pelanggan.", "Thoughtfully designed so your team can focus on what matters most: great results for customers.")}</p></div><div class="ia-grid ia-3">${cards}</div></div>`;
      break;
    }
    case "stats": {
      const stats = [
        ["12 rb+", t("Pengguna aktif setiap bulan", "Active users every month")],
        ["98%", t("Tingkat kepuasan pelanggan", "Customer satisfaction rate")],
        ["40+", t("Integrasi siap pakai", "Ready-made integrations")],
        ["24/7", t("Dukungan nyata dari tim kami", "Real support from our team")],
      ]
        .map(([num, label]) => `<div><div class="ia-num">${num}</div><div class="ia-label">${label}</div></div>`)
        .join("");
      body = `<div class="ia-wrap"><div class="ia-grid ia-4" style="margin-top:0">${stats}</div></div>`;
      break;
    }
    case "pricing": {
      const plans: { name: string; price: string; unit: string; desc: string; perks: string[]; featured?: boolean }[] = [
        {
          name: "Starter",
          price: "Rp149 rb",
          unit: t("/bulan", "/month"),
          desc: t("Cocok untuk proyek pribadi dan tim kecil.", "Great for personal projects and small teams."),
          perks: [
            t("5 proyek aktif", "5 active projects"),
            t("Analitik dasar", "Basic analytics"),
            t("Dukungan via email", "Email support"),
          ],
        },
        {
          name: "Profesional",
          price: "Rp399 rb",
          unit: t("/bulan", "/month"),
          desc: t("Paling populer untuk tim yang sedang bertumbuh.", "Most popular for growing teams."),
          perks: [
            t("20 proyek aktif", "20 active projects"),
            t("Analitik lanjutan", "Advanced analytics"),
            t("Kolaborasi tanpa batas", "Unlimited collaboration"),
            t("Dukungan prioritas", "Priority support"),
          ],
          featured: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          unit: "",
          desc: t("Solusi khusus untuk organisasi besar.", "Tailored solution for large organizations."),
          perks: [
            t("Proyek tanpa batas", "Unlimited projects"),
            t("Keamanan lanjutan (SSO)", "Advanced security (SSO)"),
            t("Manajer akun khusus", "Dedicated account manager"),
          ],
        },
      ];
      const cards = plans
        .map(
          (plan) =>
            `<div class="ia-card${plan.featured ? " ia-featured" : ""}">${
              plan.featured ? `<span class="ia-badge">${t("Paling Populer", "Most Popular")}</span>` : ""
            }<h3>${plan.name}</h3><p>${plan.desc}</p><div class="ia-price">${plan.price}<small>${plan.unit}</small></div><ul class="ia-list">${plan.perks
              .map((perk) => `<li>${perk}</li>`)
              .join("")}</ul><a class="ia-btn${plan.featured ? "" : " alt"}" href="#kontak" style="width:100%">${t(`Pilih ${plan.name}`, `Choose ${plan.name}`)}</a></div>`,
        )
        .join("");
      body = `<div class="ia-wrap"><div class="ia-center"><span class="ia-eyebrow">${t("Paket Harga", "Pricing Plans")}</span><h2 class="ia-h2">${t("Pilih paket yang sesuai dengan kebutuhanmu", "Choose the plan that fits your needs")}</h2><p class="ia-lead">${t("Mulai gratis, lalu tingkatkan kapan saja. Tanpa biaya tersembunyi, bisa dibatalkan kapan pun.", "Start for free and upgrade anytime. No hidden fees, cancel whenever you like.")}</p></div><div class="ia-grid ia-3">${cards}</div></div>`;
      break;
    }
    case "testimonials": {
      const quotes = [
        [
          "Raka Pratama",
          t("Founder, Kopi Nusantara", "Founder, Kopi Nusantara"),
          "RP",
          t(
            "Sejak pakai layanan ini, konversi halaman kami naik hampir dua kali lipat. Timnya responsif dan hasilnya rapi.",
            "Since using this service, our page conversions have nearly doubled. The team is responsive and the results are polished.",
          ),
        ],
        [
          "Sinta Maharani",
          t("Product Lead, Arunika", "Product Lead, Arunika"),
          "SM",
          t(
            "Prosesnya cepat dan menyenangkan. Kami bisa fokus ke pelanggan tanpa direpotkan urusan teknis.",
            "The process is fast and enjoyable. We can focus on customers without worrying about technical details.",
          ),
        ],
        [
          "Dimas Anggara",
          t("Pemilik Studio Dekat", "Owner, Studio Dekat"),
          "DA",
          t(
            "Tampilan barunya terasa lebih profesional dan mudah diakses dari ponsel. Klien langsung memberi apresiasi.",
            "The new look feels more professional and works great on mobile. Clients noticed right away.",
          ),
        ],
      ]
        .map(
          ([name, role, initials, quote]) =>
            `<div class="ia-card"><div class="ia-stars">★★★★★</div><p class="ia-quote">“${quote}”</p><div class="ia-person"><div class="ia-avatar">${initials}</div><div><div style="font-weight:700;font-size:14.5px">${name}</div><div style="color:var(--mut);font-size:13px">${role}</div></div></div></div>`,
        )
        .join("");
      body = `<div class="ia-wrap"><div class="ia-center"><span class="ia-eyebrow">${t("Testimoni", "Testimonials")}</span><h2 class="ia-h2">${t("Dipercaya oleh tim yang peduli pada hasil", "Trusted by teams who care about results")}</h2><p class="ia-lead">${t("Cerita nyata dari pelanggan yang sudah merasakan manfaatnya.", "Real stories from customers who have felt the difference.")}</p></div><div class="ia-grid ia-3">${quotes}</div></div>`;
      break;
    }
    case "faq": {
      const faqs = [
        [
          t("Apakah saya butuh kemampuan coding?", "Do I need coding skills?"),
          t(
            "Tidak. Semua bisa diatur langsung dari tampilan: warna, bentuk, font, dan bagian halaman.",
            "No. Everything can be adjusted right from the visual editor: colors, shapes, fonts, and page sections.",
          ),
        ],
        [
          t("Bisakah saya mengubah teks sendiri?", "Can I edit the text myself?"),
          t(
            "Bisa. Klik teks di pratinjau untuk mengeditnya langsung, atau minta revisi lewat kolom revisi.",
            "Yes. Click any text in the preview to edit it directly, or ask for changes in the refine box.",
          ),
        ],
        [
          t("Apakah kode hasilnya bisa diunduh?", "Can I download the result?"),
          t(
            "Tentu. Salin atau unduh kode HTML dan React JSX kapan saja untuk dipakai di proyekmu.",
            "Absolutely. Copy or download the HTML and React JSX code anytime to use in your project.",
          ),
        ],
        [
          t("Apakah ada biaya tersembunyi?", "Are there any hidden fees?"),
          t(
            "Tidak ada. Harga yang tertera sudah termasuk semua fitur di paket yang kamu pilih.",
            "None. The listed price includes every feature in your chosen plan.",
          ),
        ],
      ]
        .map(
          ([q, a], index) =>
            `<details${index === 0 ? " open" : ""}><summary>${q}</summary><p>${a}</p></details>`,
        )
        .join("");
      body = `<div class="ia-wrap" style="max-width:820px"><div class="ia-center"><span class="ia-eyebrow">FAQ</span><h2 class="ia-h2">${t("Pertanyaan yang sering diajukan", "Frequently asked questions")}</h2><p class="ia-lead">${t("Belum menemukan jawabannya? Hubungi tim kami kapan saja.", "Didn't find what you need? Reach out to our team anytime.")}</p></div><div style="margin-top:36px">${faqs}</div></div>`;
      break;
    }
    case "cta":
      body = `<div class="ia-wrap"><div class="ia-cta"><h2>${t("Siap membangun sesuatu yang hebat?", "Ready to build something great?")}</h2><p>${t("Mulai hari ini tanpa perlu pengalaman koding. Wujudkan ide menjadi halaman nyata dalam hitungan menit.", "Start today with no coding experience. Turn your idea into a real page in minutes.")}</p><div class="ia-actions" style="justify-content:center"><a class="ia-btn" href="#kontak">${t("Mulai Sekarang", "Get Started")}</a><a class="ia-btn alt" href="#faq">${t("Pelajari Dulu", "Learn More")}</a></div></div></div>`;
      break;
    case "team": {
      const members = [
        ["Alya Putri", t("Creative Director", "Creative Director"), "AP"],
        ["Bima Santoso", t("Lead Developer", "Lead Developer"), "BS"],
        ["Citra Lestari", t("Product Designer", "Product Designer"), "CL"],
        ["Eko Wibowo", t("Growth Strategist", "Growth Strategist"), "EW"],
      ]
        .map(
          ([name, role, initials]) =>
            `<div class="ia-card ia-center"><div class="ia-avatar" style="width:64px;height:64px;font-size:18px;margin:0 auto 16px">${initials}</div><h3>${name}</h3><p>${role}</p></div>`,
        )
        .join("");
      body = `<div class="ia-wrap"><div class="ia-center"><span class="ia-eyebrow">${t("Tim Kami", "Our Team")}</span><h2 class="ia-h2">${t("Orang-orang di balik karya terbaik", "The people behind great work")}</h2><p class="ia-lead">${t("Tim kecil yang berpengalaman dan peduli pada setiap detail.", "A small, experienced team that cares about every detail.")}</p></div><div class="ia-grid ia-4">${members}</div></div>`;
      break;
    }
    case "process": {
      const steps = [
        [
          "01",
          t("Riset & tujuan", "Research & goals"),
          t(
            "Kami memahami kebutuhan, audiens, dan tujuan utama sebelum menyusun rencana.",
            "We understand your needs, audience, and main goals before making a plan.",
          ),
        ],
        [
          "02",
          t("Rancang & susun", "Design & structure"),
          t(
            "Struktur konten dan tampilan disusun agar pesan tersampaikan dengan jelas.",
            "Content and visual structure are arranged so your message lands clearly.",
          ),
        ],
        [
          "03",
          t("Bangun & uji", "Build & test"),
          t(
            "Setiap bagian dibangun rapi, diuji di berbagai perangkat, dan disempurnakan.",
            "Every section is built cleanly, tested across devices, and refined.",
          ),
        ],
        [
          "04",
          t("Luncurkan & evaluasi", "Launch & evaluate"),
          t(
            "Halaman diluncurkan, dipantau, lalu dioptimalkan berdasarkan data nyata.",
            "The page is launched, monitored, and optimized using real data.",
          ),
        ],
      ]
        .map(
          ([num, title, text]) =>
            `<div class="ia-card"><div class="ia-num" style="font-size:26px">${num}</div><h3 style="margin-top:14px">${title}</h3><p>${text}</p></div>`,
        )
        .join("");
      body = `<div class="ia-wrap"><div class="ia-center"><span class="ia-eyebrow">${t("Cara Kerja", "How It Works")}</span><h2 class="ia-h2">${t("Empat langkah sederhana menuju hasil terbaik", "Four simple steps to a great result")}</h2><p class="ia-lead">${t("Proses yang jelas dan transparan di setiap tahap.", "A clear, transparent process at every stage.")}</p></div><div class="ia-grid ia-4">${steps}</div></div>`;
      break;
    }
    case "showcase": {
      const labels = [
        t("Identitas Merek", "Brand Identity"),
        t("Aplikasi Mobile", "Mobile App"),
        t("Situs Perusahaan", "Company Website"),
        t("Kemasan Produk", "Product Packaging"),
        t("Kampanye Digital", "Digital Campaign"),
        t("Platform Edukasi", "Learning Platform"),
      ];
      const tiles = labels
        .map((label, index) => {
          const angle = 120 + index * 24;
          const background = `linear-gradient(${angle}deg, color-mix(in srgb, var(--p) ${88 - index * 6}%, #000), color-mix(in srgb, var(--a) ${70 + index * 4}%, #000))`;
          return `<div class="ia-tile" style="background:${background}">${label}</div>`;
        })
        .join("");
      body = `<div class="ia-wrap"><div class="ia-center"><span class="ia-eyebrow">${t("Galeri Karya", "Selected Work")}</span><h2 class="ia-h2">${t("Beberapa karya pilihan yang kami banggakan", "A few selected projects we're proud of")}</h2><p class="ia-lead">${t("Setiap proyek dikerjakan dengan pendekatan yang disesuaikan.", "Every project is approached with a tailored strategy.")}</p></div><div class="ia-grid ia-3">${tiles}</div></div>`;
      break;
    }
    case "contact":
    default: {
      body = `<div class="ia-wrap"><div class="ia-two"><div><span class="ia-eyebrow">${t("Kontak", "Contact")}</span><h2 class="ia-h2">${t("Ada pertanyaan? Kami siap membantu", "Have a question? We're here to help")}</h2><p class="ia-lead">${t("Ceritakan kebutuhanmu, tim kami akan membalas dalam 1×24 jam kerja.", "Tell us what you need and our team will reply within one business day.")}</p><div style="margin-top:26px;display:grid;gap:12px;color:var(--mut);font-size:14.5px"><div>✉️ halo@contoh.id</div><div>📞 +62 812-3456-7890</div><div>📍 Jakarta, Indonesia</div></div></div><div class="ia-card"><div class="ia-form"><input type="text" placeholder="${t("Nama lengkap", "Full name")}" aria-label="${t("Nama lengkap", "Full name")}" /><input type="email" placeholder="Email" aria-label="Email" /><textarea rows="4" placeholder="${t("Ceritakan kebutuhanmu…", "Tell us what you need…")}" aria-label="${t("Pesan", "Message")}"></textarea><button type="button" class="ia-btn" style="width:100%">${t("Kirim Pesan", "Send Message")}</button></div></div></div></div>`;
      break;
    }
  }

  return `<style>${css}</style>\n<section class="${scope}" data-inspire-added="true" data-inspire-id="${safeId}">${body}</section>`;
}
