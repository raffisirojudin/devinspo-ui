import type { CategoryId } from "../types";
import {
  CONTENT,
  type CategoryContent,
  type Faq,
  type Feature,
  type Plan,
  type ProcessStep,
  type ShowcaseItem,
  type Stat,
  type TeamMember,
  type Testimonial,
} from "./content";

/**
 * Brief extractor for the local engine.
 *
 * A complex prompt or PRD often carries its own feature list, pricing tiers,
 * metrics, FAQs, process steps, team, or product catalog. Instead of ignoring
 * those and falling back to category boilerplate, we pull out whatever matches
 * a set of predictable patterns (labeled blocks, bullet lists, inline lists,
 * Q/A pairs, prices, metrics) and let the renderer use it. Anything missing
 * keeps the category defaults.
 */
export interface Brief {
  headline?: string;
  sub?: string;
  features?: Feature[];
  stats?: Stat[];
  plans?: Plan[];
  faqs?: Faq[];
  showcase?: ShowcaseItem[];
  testimonials?: Testimonial[];
  logos?: string[];
  process?: ProcessStep[];
  team?: TeamMember[];
}

type BlockKind =
  | "features"
  | "stats"
  | "plans"
  | "faq"
  | "process"
  | "team"
  | "showcase"
  | "testimonials"
  | "logos"
  | "headline"
  | "sub";

const BLOCK_LABELS: Record<string, BlockKind> = {
  // features
  fitur: "features",
  "fitur utama": "features",
  "fitur unggulan": "features",
  "fitur penting": "features",
  "fitur produk": "features",
  features: "features",
  feature: "features",
  "key features": "features",
  layanan: "features",
  "layanan utama": "features",
  keunggulan: "features",
  "keunggulan utama": "features",
  modul: "features",
  kemampuan: "features",
  // process
  proses: "process",
  "proses kerja": "process",
  "cara kerja": "process",
  langkah: "process",
  "langkah-langkah": "process",
  tahapan: "process",
  alur: "process",
  "alur kerja": "process",
  "how it works": "process",
  steps: "process",
  process: "process",
  workflow: "process",
  timeline: "process",
  // stats
  statistik: "stats",
  angka: "stats",
  "angka kunci": "stats",
  pencapaian: "stats",
  metrik: "stats",
  metrics: "stats",
  stats: "stats",
  hasil: "stats",
  dampak: "stats",
  impact: "stats",
  numbers: "stats",
  // plans
  paket: "plans",
  "paket harga": "plans",
  "paket langganan": "plans",
  "daftar harga": "plans",
  harga: "plans",
  pricing: "plans",
  prices: "plans",
  plans: "plans",
  plan: "plans",
  tier: "plans",
  tiers: "plans",
  langganan: "plans",
  subscription: "plans",
  // faq
  faq: "faq",
  faqs: "faq",
  "tanya jawab": "faq",
  "pertanyaan umum": "faq",
  "pertanyaan yang sering diajukan": "faq",
  pertanyaan: "faq",
  "q&a": "faq",
  qa: "faq",
  // team
  tim: "team",
  team: "team",
  "tim kami": "team",
  "team kami": "team",
  "tim inti": "team",
  "profil tim": "team",
  "struktur tim": "team",
  pengurus: "team",
  mentor: "team",
  pembicara: "team",
  speaker: "team",
  speakers: "team",
  narasumber: "team",
  // showcase
  showcase: "showcase",
  produk: "showcase",
  "produk unggulan": "showcase",
  "produk kami": "showcase",
  katalog: "showcase",
  "katalog produk": "showcase",
  koleksi: "showcase",
  menu: "showcase",
  karya: "showcase",
  "karya terbaru": "showcase",
  portofolio: "showcase",
  "studi kasus": "showcase",
  "case study": "showcase",
  "case studies": "showcase",
  projects: "showcase",
  // testimonials
  testimoni: "testimonials",
  testimonial: "testimonials",
  testimonials: "testimonials",
  ulasan: "testimonials",
  "ulasan pelanggan": "testimonials",
  review: "testimonials",
  reviews: "testimonials",
  "kata klien": "testimonials",
  "kata mereka": "testimonials",
  // logos
  klien: "logos",
  "klien kami": "logos",
  partner: "logos",
  partners: "logos",
  mitra: "logos",
  "mitra kami": "logos",
  "dipercaya oleh": "logos",
  "diliput oleh": "logos",
  logos: "logos",
  // hero copy
  headline: "headline",
  "judul utama": "headline",
  "judul hero": "headline",
  "judul halaman": "headline",
  "hero title": "headline",
  tagline: "headline",
  slogan: "headline",
  subjudul: "sub",
  subheadline: "sub",
  "sub-judul": "sub",
  deskripsi: "sub",
  "deskripsi singkat": "sub",
  ringkasan: "sub",
  tentang: "sub",
  "tentang produk": "sub",
};

const STRUCTURAL_WORDS = new Set([
  "navbar",
  "hero",
  "footer",
  "cta",
  "call to action",
  "testimoni",
  "faq",
  "pricing",
  "harga",
  "section",
  "halaman",
]);

function normLabel(label: string): string {
  return label
    .toLowerCase()
    .replace(/[#*_`]/g, "")
    .replace(/[():]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function labelKind(label: string): BlockKind | null {
  const cleaned = normLabel(label);
  if (!cleaned) return null;
  return BLOCK_LABELS[cleaned] ?? null;
}

function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim();
}

function capFirst(text: string): string {
  const t = text.trim();
  if (!t) return t;
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function ensurePeriod(text: string): string {
  const t = text.trim();
  if (!t) return t;
  if (/[.!?…]$/.test(t)) return t;
  return `${t}.`;
}

function cleanTitle(text: string): string {
  return capFirst(text.replace(/\s+/g, " ").replace(/^["“'`]+|["”'`]+$/g, "").replace(/[.:;,–—-]+$/g, "").trim());
}

function cleanDesc(text: string): string {
  const t = text.replace(/\s+/g, " ").trim();
  return t ? ensurePeriod(capFirst(t)) : "";
}

function initialOf(name: string): string {
  const words = name
    .replace(/[^A-Za-zÀ-ÿ0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/* ------------------------------------------------------------------ */
/* Block splitting                                                     */
/* ------------------------------------------------------------------ */

const BULLET_RE = /^(?:[-*•–—▪◦·]+|\d+[.)])\s+(.*)$/;
const LABEL_LINE_RE =
  /^(?:#{1,4}\s*)?(?:\*\*|__)?([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9 /&()+.-]{1,34}?)(?:\*\*|__)?\s*[:：]\s*(.*)$/;
const HEADING_LINE_RE = /^#{1,4}\s*(.+?)\s*#*$/;

type BlockMap = Partial<Record<BlockKind | "general", string[]>>;

function pushBlock(map: BlockMap, kind: BlockKind | "general", raw: string): void {
  const text = stripMarkdown(raw).trim();
  if (!text) return;
  const list = map[kind] ?? [];
  list.push(text);
  map[kind] = list;
}

function readBlocks(text: string): { blocks: BlockMap; paragraphs: string[]; inline: Partial<Record<BlockKind, string>> } {
  const blocks: BlockMap = {};
  const paragraphs: string[] = [];
  const inline: Partial<Record<BlockKind, string>> = {};
  let current: BlockKind | "general" | null = null;

  for (const rawLine of text.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.trim();
    if (!line) continue;

    // Q/A lines belong to the FAQ block even when they are not bulleted or labeled as "FAQ:".
    const qaQuestion = line.match(/^(?:[-*•]\s*)?(?:q|tanya|pertanyaan)\s*[:.-]\s*(.+)$/i);
    if (qaQuestion) {
      current = "faq";
      pushBlock(blocks, "faq", `Q: ${qaQuestion[1]}`);
      continue;
    }
    const qaAnswer = line.match(/^(?:[-*•]\s*)?(?:a|jawab|jawaban|answer)\s*[:.-]\s*(.+)$/i);
    if (qaAnswer) {
      current = "faq";
      pushBlock(blocks, "faq", `A: ${qaAnswer[1]}`);
      continue;
    }

    const bullet = line.match(BULLET_RE);
    if (bullet) {
      pushBlock(blocks, current ?? "general", bullet[1]);
      continue;
    }

    const label = line.match(LABEL_LINE_RE);
    if (label) {
      const kind = labelKind(label[1]);
      if (kind) {
        current = kind;
        const rest = label[2].trim();
        if (rest) {
          const existing = inline[kind];
          inline[kind] = existing ? `${existing}\n${stripMarkdown(rest)}` : stripMarkdown(rest);
          pushBlock(blocks, kind, rest);
        }
        continue;
      }
    }

    const heading = line.match(HEADING_LINE_RE);
    if (heading) {
      const kind = labelKind(heading[1]);
      current = kind;
      continue;
    }

    // Plain paragraph ends the current block but stays available for hero copy extraction.
    current = null;
    paragraphs.push(stripMarkdown(line));
  }

  return { blocks, paragraphs, inline };
}

function splitInlineList(text: string): string[] {
  return text
    .split(/\s*(?:,|;|•|\||·)\s*|\s+(?:dan|serta|and)\s+/i)
    .map((s) => s.trim().replace(/^[-–—*]\s*/, ""))
    .filter((s) => s.length >= 2);
}

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

const ICON_RULES: [RegExp, string][] = [
  [/kasir|pos\b|pembayaran|bayar|payment|transaksi|qris|kartu|tagihan|invoice|checkout|billing/i, "credit-card"],
  [/stok|gudang|inventaris|inventory|katalog|koleksi|produk/i, "shopping-bag"],
  [/laporan|analitik|analytics|dashboard|statistik|grafik|chart|insight|data/i, "chart"],
  [/keamanan|aman|privasi|security|enkripsi|audit|permission|hak akses/i, "shield"],
  [/cepat|otomatis|otomasi|real-?time|kilat|instan|ai\b|kecerdasan/i, "zap"],
  [/kolaborasi|tim|team|komunitas|diskusi|komentar|chat|bagi tugas/i, "users"],
  [/integrasi|api\b|plugin|koneksi|sinkron|terhubung/i, "blocks"],
  [/pengiriman|ongkir|kurir|delivery|logistik|ekspedisi/i, "truck"],
  [/retur|tukar|refund|pengembalian/i, "refresh"],
  [/cari|pencarian|search|filter/i, "search"],
  [/desain|branding|visual|tampilan|tema/i, "palette"],
  [/kode|developer|engineering|teknis|deploy/i, "code"],
  [/pemasaran|marketing|promosi|kampanye|iklan|konten/i, "megaphone"],
  [/jadwal|booking|reservasi|tiket|acara|event|kalender/i, "calendar"],
  [/lokasi|alamat|peta|area|cabang/i, "map-pin"],
  [/email|newsletter|pesan|kontak|surat/i, "mail"],
  [/mobile|android|\bios\b|ponsel|smartphone/i, "smartphone"],
  [/notifikasi|pengingat|reminder|broadcast/i, "send"],
  [/rilis|launch|peluncuran|skala|growth/i, "rocket"],
  [/sertifikat|penghargaan|award|juara|unggulan/i, "award"],
  [/suara|musik|podcast|voice/i, "mic"],
  [/waktu|jam|24\/7|selalu tersedia/i, "clock"],
  [/global|internasional|bahasa|multi/i, "globe"],
  [/favorit|wishlist|favorit/i, "heart"],
  [/panduan|tips|ide|inovasi|rekomendasi/i, "lightbulb"],
];

const FALLBACK_ICONS = ["zap", "chart", "shield", "layers", "users", "blocks", "clock", "star"];

function iconFor(text: string, index: number): string {
  for (const [re, name] of ICON_RULES) {
    if (re.test(text)) return name;
  }
  return FALLBACK_ICONS[index % FALLBACK_ICONS.length];
}

/* ------------------------------------------------------------------ */
/* Feature / showcase item parsing                                     */
/* ------------------------------------------------------------------ */

interface ParsedItem {
  title: string;
  desc: string;
}

function parseTitledItem(raw: string): ParsedItem {
  const text = stripMarkdown(raw).replace(/\s+/g, " ").trim();
  const titled =
    text.match(/^([^:–—]{2,46}?)\s*[:–—]\s+(.{6,})$/) || text.match(/^(.{2,46}?)\s+-\s+(.{6,})$/);
  if (titled) {
    return { title: cleanTitle(titled[1]), desc: cleanDesc(titled[2]) };
  }
  // Long single-line sentences: use the first clause as a title when it reads like one.
  if (text.length > 62) {
    const cut = text.search(/[,.;]/);
    if (cut >= 14 && cut <= 46) {
      const title = cleanTitle(text.slice(0, cut));
      const desc = cleanDesc(text.slice(cut + 1).trim());
      if (title.split(/\s+/).length <= 7 && desc.length > 8) return { title, desc };
    }
  }
  return { title: cleanTitle(text), desc: "" };
}

function parseFeatureItems(items: string[]): Feature[] {
  const out: Feature[] = [];
  const seen = new Set<string>();
  for (const raw of items) {
    const parsed = parseTitledItem(raw);
    if (!parsed.title || parsed.title.length < 2) continue;
    const key = parsed.title.toLowerCase();
    if (seen.has(key) || STRUCTURAL_WORDS.has(key)) continue;
    seen.add(key);
    out.push({ icon: iconFor(`${parsed.title} ${parsed.desc}`, out.length), title: parsed.title, desc: parsed.desc });
  }
  return out.slice(0, 8);
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

const METRIC_LABEL_RE =
  /\b(klien|pelanggan|pengguna|user|unduhan|download|proyek|transaksi|uptime|rating|ulasan|review|kepuasan|peserta|anggota|mitra|partner|negara|kota|bisnis|toko|perusahaan|siswa|mahasiswa|pesanan|order|install|pembicara|speaker|sesi|produk|artikel|modul|fitur)\b/i;
const TIME_LABEL_RE = /^(hari|minggu|bulan|tahun|jam|menit|detik)\b/i;
const TIME_CONTEXT_RE = /\b(pengalaman|berdiri|beroperasi|melayani|sejak|track record|rekam jejak)\b/i;

function compactStatValue(value: string): string {
  return value
    .replace(/\s+/g, " ")
    .replace(/\s*([+%x×/])\s*/g, "$1")
    .trim();
}

function statFromItem(item: string): Stat | null {
  const text = stripMarkdown(item).trim();
  const parts = text.split(/\s+[–—]\s+|\s+-\s+|\s*[:=]\s+/);
  if (parts.length >= 2) {
    const numIdx = parts.findIndex((part) => /\d/.test(part));
    if (numIdx >= 0 && parts.length <= 3) {
      const value = parts[numIdx].trim();
      const label = parts.filter((_, i) => i !== numIdx).join(" ").trim();
      if (value && label) return { value: compactStatValue(value), label: cleanTitle(label) };
    }
  }
  const m = text.match(/^([<>~]?\d[\d.,]*\s*(?:\+|%|x|×|k|jt|rb|m)?(?:\s*\/\s*\d[\d.,]*)?)\s+(.+)$/i);
  if (m) {
    const label = m[2].replace(/\b(yang|untuk|di|dan|dengan|dari|dalam|pada)\b.*$/i, "").trim();
    if (label && label.length <= 40) return { value: compactStatValue(m[1]), label: cleanTitle(label) };
  }
  return null;
}

function extractStats(blockItems: string[], fullText: string): Stat[] {
  const out: Stat[] = [];
  const seen = new Set<string>();
  const add = (stat: Stat | null) => {
    if (!stat) return;
    const key = `${stat.value}|${stat.label}`.toLowerCase();
    if (seen.has(key) || stat.label.length < 2 || stat.label.length > 44) return;
    seen.add(key);
    out.push(stat);
  };

  if (blockItems.length > 0) {
    for (const item of blockItems) add(statFromItem(item));
  }

  if (out.length < 4) {
    const re = /(\d[\d.,]*\s*(?:\+|%|x|×|jt|rb|k|m)?)\s+(?:lebih\s+)?([A-Za-zÀ-ÿ]+(?:\s+[A-Za-zÀ-ÿ]+){0,3})/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(fullText)) !== null) {
      const rawLabel = m[2].trim();
      if (!METRIC_LABEL_RE.test(rawLabel)) continue;
      if (TIME_LABEL_RE.test(rawLabel)) {
        const around = fullText.slice(Math.max(0, m.index - 60), m.index + m[0].length + 40);
        if (!TIME_CONTEXT_RE.test(around)) continue;
      }
      const value = compactStatValue(m[1]);
      const label = cleanTitle(rawLabel.replace(/\b(yang|untuk|di|dan|dengan|dari|dalam|pada)\b.*$/i, "").trim());
      add({ value, label });
      if (out.length >= 4) break;
    }
  }
  return out.slice(0, 4);
}

/* ------------------------------------------------------------------ */
/* Pricing                                                             */
/* ------------------------------------------------------------------ */

const PRICE_SRC =
  "(?:(?:Rp|IDR|\\$)\\s?[\\d][\\d.,]*(?:\\s?(?:rb|ribu|jt|juta|k))?(?:\\s*(?:\\/|per)\\s*(?:bulan|tahun|proyek|pengguna|user|orang|hari|event))?|Gratis|Free|Custom|Kustom|Hubungi kami|Hubungi sales|Nego)";

function normalizePrice(raw: string): { price: string; period: string } {
  let text = raw.replace(/\s+/g, " ").trim();
  const periodMatch = text.match(/\s*(?:\/|per)\s*(bulan|tahun|proyek|pengguna|user|orang|hari|event)\b/i);
  const period = periodMatch ? `/ ${periodMatch[1].toLowerCase()}` : "";
  if (periodMatch) text = text.slice(0, periodMatch.index).trim();
  const price = text.replace(/^(Rp|IDR|\$)\s+/i, "$1").replace(/^Rp(\d)/i, "Rp$1");
  return { price, period };
}

function parsePlanItem(raw: string, index: number, featuresTitles: string[], defaults: CategoryContent): Plan | null {
  const text = stripMarkdown(raw).replace(/\s+/g, " ").trim();
  const priceRe = new RegExp(PRICE_SRC, "i");
  const priceMatch = text.match(priceRe);
  if (!priceMatch || priceMatch.index === undefined) return null;

  const before = text
    .slice(0, priceMatch.index)
    .replace(/[\s–—:=,-]+$/g, "")
    .replace(/^(?:paket|plan|tier|tiket)\s+/i, "")
    .trim();
  const after = text
    .slice(priceMatch.index + priceMatch[0].length)
    .replace(/^[\s–—:=,|/-]+/g, "")
    .trim();
  if (!before || before.length > 30 || before.split(/\s+/).length > 4) return null;

  const { price, period } = normalizePrice(priceMatch[0]);
  const name = cleanTitle(before);
  const fallback = defaults.plans[Math.min(index, defaults.plans.length - 1)];
  const desc = after && after.length >= 6 ? cleanDesc(after) : fallback.desc;
  return {
    name,
    price,
    period,
    desc,
    features: featuresTitles.slice(0, 5),
    cta: /gratis|free/i.test(price) ? "Mulai gratis" : fallback.cta || "Pilih paket",
    popular: false,
  };
}

function extractPlans(blockItems: string[], fullText: string, featuresTitles: string[], defaults: CategoryContent): Plan[] | undefined {
  let items = blockItems;

  if (items.length === 0 && /paket|pricing|harga|price|\bplan|\btier|langganan|subscription/i.test(fullText)) {
    // Inline form: "Paket: Basic Rp99rb/bulan, Pro Rp299rb/bulan, Enterprise custom"
    const priceReG = new RegExp(PRICE_SRC, "gi");
    const names: { name: string; start: number }[] = [];
    let m: RegExpExecArray | null;
    while ((m = priceReG.exec(fullText)) !== null) {
      const before = fullText.slice(Math.max(0, m.index - 32), m.index);
      const nameMatch = before.match(/([A-Z][A-Za-z0-9]+(?:\s+[A-Z][A-Za-z0-9]+){0,2})\s*[:=–—-]\s*$/);
      if (nameMatch) names.push({ name: nameMatch[1], start: m.index - nameMatch[0].length });
    }
    if (names.length >= 2) items = names.map((n) => fullText.slice(n.start));
    const labelLine = fullText.match(/(?:paket|pricing|harga|plans?|tiers?)\s*[:=]\s*([^\n]+)/i);
    if (items.length === 0 && labelLine && (labelLine[1].match(new RegExp(PRICE_SRC, "gi")) ?? []).length >= 2) {
      items = splitInlineList(labelLine[1]);
    }
  }

  const parsed: Plan[] = [];
  for (const item of items) {
    const plan = parsePlanItem(item, parsed.length, featuresTitles, defaults);
    if (plan && !parsed.some((p) => p.name.toLowerCase() === plan.name.toLowerCase())) parsed.push(plan);
    if (parsed.length >= 3) break;
  }
  if (parsed.length < 2) return undefined;

  // Spread brief features across tiers when the brief only lists plans and prices.
  if (featuresTitles.length > 0) {
    parsed.forEach((plan, i) => {
      if (i === 0) plan.features = featuresTitles.slice(0, Math.min(3, featuresTitles.length));
      else plan.features = featuresTitles.slice(0, 5);
    });
    if (parsed.length >= 3) {
      const extras = parsed[parsed.length - 1].features.slice();
      if (extras.length < 5) extras.push("Dukungan prioritas");
      parsed[parsed.length - 1].features = extras;
    }
  } else {
    parsed.forEach((plan, i) => {
      plan.features = defaults.plans[Math.min(i, defaults.plans.length - 1)].features;
    });
  }
  if (parsed.length >= 3) parsed[1].popular = true;
  if (parsed.length === 2) parsed[1].popular = false;
  return parsed;
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

function extractFaqs(items: string[]): Faq[] | undefined {
  const pairs: Faq[] = [];
  for (let i = 0; i < items.length && pairs.length < 5; i++) {
    const text = stripMarkdown(items[i]).replace(/\s+/g, " ").trim();
    const latter = text.match(/^(?:q|tanya|pertanyaan)\s*[:.-]\s*(.+?)[?\s]*$/i);
    if (latter) {
      const answerRaw = i + 1 < items.length ? items[i + 1] : "";
      const answer = answerRaw.replace(/^(?:a|jawab|jawaban|answer)\s*[:.-]\s*/i, "").trim();
      if (answer) {
        pairs.push({ q: ensureQuestion(capFirst(latter[1].trim())), a: ensurePeriod(capFirst(answer)) });
        i += 1;
      }
      continue;
    }
    const marked = text.match(/^(?:a|jawab|jawaban|answer)\s*[:.-]\s*/i);
    if (marked) continue;

    const qIndex = text.indexOf("?");
    if (qIndex >= 6) {
      const q = text.slice(0, qIndex + 1).trim();
      let a = text.slice(qIndex + 1).replace(/^[\s–—:-]+/, "").trim();
      if (!a && i + 1 < items.length) {
        const next = stripMarkdown(items[i + 1]).replace(/^(?:a|jawab|jawaban|answer)\s*[:.-]\s*/i, "").trim();
        if (next && !next.includes("?")) {
          a = next;
          i += 1;
        }
      }
      if (a.length >= 8) {
        pairs.push({ q: capFirst(q), a: ensurePeriod(capFirst(a)) });
      }
    }
  }
  return pairs.length >= 1 ? pairs : undefined;
}

function ensureQuestion(text: string): string {
  const t = text.trim();
  return t.endsWith("?") ? t : `${t.replace(/[.:;,]+$/, "")}?`;
}

/* ------------------------------------------------------------------ */
/* Process, team, showcase, testimonials, logos                        */
/* ------------------------------------------------------------------ */

function extractProcess(items: string[]): ProcessStep[] | undefined {
  const steps: ProcessStep[] = [];
  for (const item of items) {
    const parsed = parseTitledItem(item);
    if (parsed.title && parsed.title.length >= 2) steps.push({ title: parsed.title, desc: parsed.desc });
    if (steps.length >= 5) break;
  }
  return steps.length >= 2 ? steps : undefined;
}

function memberFromItem(raw: string): TeamMember | null {
  const text = stripMarkdown(raw).replace(/\s+/g, " ").trim();
  let name = "";
  let role = "";
  const paren = text.match(/^(.{2,42}?)\s*\(([^)]{2,60})\)\s*$/);
  const dashed = text.match(/^(.{2,42}?)\s*[–—:]\s*(.{2,60})$/) || text.match(/^(.{2,42}?)\s+-\s+(.{2,60})$/);
  const comma = text.match(/^(.{2,42}?),\s*(.{2,60})$/);
  if (paren) {
    name = paren[1];
    role = paren[2];
  } else if (dashed) {
    name = dashed[1];
    role = dashed[2];
  } else if (comma) {
    name = comma[1];
    role = comma[2];
  } else {
    return null;
  }
  name = cleanTitle(name);
  role = role.replace(/^[\s–—:-]+|[\s.,]+$/g, "");
  if (!name || name.split(/\s+/).length > 5 || role.length < 2) return null;
  return { name, role: capFirst(role), initials: initialOf(name) };
}

function extractTeam(items: string[]): TeamMember[] | undefined {
  const members: TeamMember[] = [];
  for (const item of items) {
    const member = memberFromItem(item);
    if (member && !members.some((m) => m.name.toLowerCase() === member.name.toLowerCase())) members.push(member);
    if (members.length >= 6) break;
  }
  return members.length >= 2 ? members : undefined;
}

const SHOWCASE_TAGS: Record<CategoryId, string> = {
  saas: "Solusi",
  portfolio: "Proyek",
  ecommerce: "Produk",
  agency: "Studi Kasus",
  event: "Pembicara",
};

const CATALOG_HINT_RE = /produk|katalog|koleksi|menu|karya|portofolio|studi kasus|showcase|case study|speaker/i;

function extractShowcase(items: string[], category: CategoryId, labelHintUsed: boolean): ShowcaseItem[] | undefined {
  const out: ShowcaseItem[] = [];
  for (const raw of items) {
    const parsed = parseTitledItem(raw);
    if (!parsed.title || parsed.title.length < 2) continue;
    let desc = parsed.desc;
    let highlight: string | undefined;
    let meta: string | undefined;
    const price = raw.match(new RegExp(PRICE_SRC, "i"));
    if (price) {
      highlight = normalizePrice(price[0]).price;
      desc = desc.replace(price[0], "").replace(/^[\s–—:,-]+/g, "").trim();
      if (desc) desc = ensurePeriod(capFirst(desc));
    }
    const year = raw.match(/\b20\d{2}\b/);
    if (year && category !== "ecommerce") meta = year[0];
    if (!desc && !highlight && !meta) desc = "";
    out.push({
      title: parsed.title,
      desc,
      tag: SHOWCASE_TAGS[category],
      meta,
      highlight,
      icon: iconFor(`${parsed.title} ${desc}`, out.length),
    });
    if (out.length >= 6) break;
  }
  if (out.length < 2) return undefined;
  // A plain "produk" mention without catalog-like items is usually just a section request, not a list.
  if (labelHintUsed && out.length < 2) return undefined;
  return out;

}

function extractTestimonials(items: string[]): Testimonial[] | undefined {
  const out: Testimonial[] = [];
  for (const raw of items) {
    const text = stripMarkdown(raw).replace(/\s+/g, " ").trim();
    const m =
      text.match(/^["“'](.+?)["”']\s*[–—:-]\s*([^,]{2,40})(?:,\s*(.{2,60}))?$/) ||
      text.match(/^(.{12,300}?)\s+[–—]\s+([^,]{2,40})(?:,\s*(.{2,60}))?$/);
    if (!m) continue;
    const quote = m[1].replace(/^["“']|["”']$/g, "").trim();
    const name = cleanTitle(m[2]);
    const role = m[3] ? capFirst(m[3].replace(/[.]$/, "")) : "Klien";
    if (quote.length < 12 || name.length > 36) continue;
    out.push({ quote, name, role, initials: initialOf(name) });
    if (out.length >= 4) break;
  }
  return out.length >= 2 ? out : undefined;
}

function extractLogos(items: string[]): string[] | undefined {
  const names = items
    .flatMap((item) => item.split(/\s*(?:,|;|•|\||·)\s*|\s+(?:dan|serta|and)\s+/i))
    .map((s) => stripMarkdown(s).replace(/^[-–—*]\s*/, "").replace(/[.]$/, "").trim())
    .filter((s) => s.length >= 2 && s.length <= 28 && s.split(/\s+/).length <= 4);
  const unique = [...new Set(names)];
  return unique.length >= 2 ? unique.slice(0, 6) : undefined;
}

/* ------------------------------------------------------------------ */
/* Hero copy                                                           */
/* ------------------------------------------------------------------ */

function autoHighlight(text: string): string {
  if (text.includes("*")) return text;
  const m = text.match(/^(.*?)([.,!?]+)?$/);
  const body = (m?.[1] ?? text).trim();
  const punc = m?.[2] ?? "";
  const words = body.split(/\s+/);
  if (words.length < 3) return `${body}${punc}`;
  const take = words.length >= 6 ? 2 : 1;
  const head = words.slice(0, -take).join(" ");
  const tail = words.slice(-take).join(" ");
  if (!head || tail.length > 26) return `${body}${punc}`;
  return `${head} *${tail}*${punc}`;
}

function extractHeadline(blockItems: string[], inlineText: string | undefined, paragraphs: string[]): string | undefined {
  const raw = inlineText ?? blockItems[0];
  if (raw) {
    const text = stripMarkdown(raw).replace(/^["“']|["”']$/g, "").trim();
    if (text.length >= 4 && text.length <= 110) return autoHighlight(text);
  }
  for (const line of paragraphs) {
    const m = line.match(/\b(?:headline|judul utama|judul hero|tagline|slogan)\s*[:=]\s*["“']?([^"”']{4,90})/i);
    if (m) return autoHighlight(m[1].trim());
  }
  return undefined;
}

function extractSub(blockItems: string[], inlineText: string | undefined, paragraphs: string[], fullText: string): string | undefined {
  const raw = inlineText ?? blockItems[0];
  if (raw) {
    const text = stripMarkdown(raw).replace(/^["“']|["”']$/g, "").trim();
    if (text.length >= 24 && text.length <= 320) return cleanDesc(text);
  }
  const m = fullText.match(
    /\b(?:subjudul|subheadline|deskripsi singkat|deskripsi|ringkasan)\s*[:=]\s*["“']?([^\n"”']{24,300})/i,
  );
  if (m) return cleanDesc(m[1]);

  // Fall back to a descriptive paragraph from the brief.
  for (const line of paragraphs) {
    let text = line.replace(/^["“']|["”']$/g, "").trim();
    text = text.replace(
      /^(?:tolong\s+|saya\s+(?:ingin|mau|butuh)\s+)?(?:buat(?:kan)?|bikin(?:kan)?|desain(?:kan)?|rancang(?:kan)?|create|build|make|design)\s+(?:saya\s+|aku\s+|kami\s+)?(?:sebuah\s+|satu\s+)?(?:landing\s*page|website|web|situs|halaman|portfolio|portofolio|toko\s+online|company\s+profile)?\s*(?:untuk\s+|tentang\s+|mengenai\s+)?/i,
      "",
    );
    text = text.split(/\b(?:dengan\s+gaya|bergaya|nuansa|bertema|berwarna|warna\s+\w+|ada\s+section|lengkapi|tampilkan|gunakan\s+gaya|pakai\s+gaya|tema\s+\w+)\b/i)[0].trim();
    text = text.replace(/["“”]/g, "").replace(/[,;:\s]+$/g, "").replace(/\s+/g, " ");
    // "SaaS untuk Kasirku — aplikasi kasir untuk UMKM" → keep the descriptive half.
    const dashParts = text.split(/\s+[—–]\s+/);
    if (dashParts.length === 2) {
      const [left, right] = dashParts;
      if (left.split(/\s+/).length <= 7 && right.length >= 25) text = right.trim();
    }
    // Descriptive paragraphs only — reject request-like sentences that still tell us what to build.
    const looksLikeRequest =
      /\b(?:buat(?:kan)?|bikin(?:kan)?|desain(?:kan)?|rancang(?:kan)?|landing\s*page|website|web|situs|toko\s+online|portfolio|portofolio|gaya|warna|section|halaman|minimalis|brutalist|modern|retro|dark|neon)\b/i.test(
        text,
      );
    if (
      !looksLikeRequest &&
      text.length >= 45 &&
      text.length <= 260 &&
      !/^(?:ya|tidak|apakah)\b/i.test(text) &&
      text.split(/\s+/).length >= 7
    ) {
      return cleanDesc(text);
    }
  }
  return undefined;
}

/* ------------------------------------------------------------------ */
/* Entry point                                                         */
/* ------------------------------------------------------------------ */

export function extractBrief(prompt: string, category: CategoryId): Brief {
  const text = (prompt ?? "").trim();
  if (!text) return {};
  const defaults = CONTENT[category];
  const { blocks, paragraphs, inline } = readBlocks(text);
  const general = blocks.general ?? [];

  const brief: Brief = {};

  // Hero copy
  const headline = extractHeadline(blocks.headline ?? [], inline.headline, paragraphs);
  if (headline) brief.headline = headline;
  const sub = extractSub(blocks.sub ?? [], inline.sub, paragraphs, text);
  if (sub) brief.sub = sub;

  // Features: labeled block, inline list, or unlabeled bullets.
  let featureItems: string[] = [];
  if ((blocks.features ?? []).length > 0) {
    featureItems = blocks.features ?? [];
    // "Fitur: A, B, C" sits on the label line, so commas separate items.
    if (featureItems.length === 1 && !/[:–—]/.test(featureItems[0]) && featureItems[0].includes(",")) {
      featureItems = splitInlineList(featureItems[0]);
    }
  } else if (inline.features) {
    featureItems = splitInlineList(inline.features);
  } else {
    const inlineMatch = text.match(
      /\b(?:fitur(?:[\s-]+(?:utama|unggulan|penting))?|features?|layanan(?: utama)?|keunggulan(?: utama)?)\s*[:=]\s*([^\n]+)/i,
    );
    if (inlineMatch) featureItems = splitInlineList(inlineMatch[1]);
  }

  // Generic bullets (no label) become features unless they clearly belong elsewhere.
  if (featureItems.length === 0 && general.length >= 2) {
    featureItems = general.filter((line) => !/\?\s*$/.test(line) && !/^https?:\/\//.test(line));
  }
  const features = parseFeatureItems(featureItems);
  if (features && features.length >= 2) brief.features = features;

  const featuresTitles = (brief.features ?? defaults.features).map((f) => f.title);

  // Stats
  const stats = extractStats(blocks.stats ?? [], text);
  if (stats.length >= 1) brief.stats = stats;

  // Plans
  const plans = extractPlans(blocks.plans ?? [], text, featuresTitles, defaults);
  if (plans) brief.plans = plans;

  // FAQ
  const faqs = extractFaqs(blocks.faq ?? []);
  if (faqs) brief.faqs = faqs;

  // Process
  const process = extractProcess(blocks.process ?? []);
  if (process) brief.process = process;

  // Team
  const team = extractTeam(blocks.team ?? []);
  if (team) brief.team = team;

  // Showcase (only explicit catalog-like blocks)
  const showcaseItems = blocks.showcase ?? [];
  const showcase = extractShowcase(showcaseItems, category, CATALOG_HINT_RE.test(text) && showcaseItems.length > 0);
  if (showcase) brief.showcase = showcase;

  // Testimonials
  const testimonials = extractTestimonials(blocks.testimonials ?? []);
  if (testimonials) brief.testimonials = testimonials;

  // Logos
  const logos = extractLogos(blocks.logos ?? []);
  if (logos) brief.logos = logos;

  return brief;
}

const BRIEF_FEATURE_INTRO: Record<CategoryId, { eyebrow: string; title: string; sub: string }> = {
  saas: {
    eyebrow: "Fitur",
    title: "Semua fitur yang Anda butuhkan di *{brand}*",
    sub: "Fitur utama yang tersedia sejak hari pertama, dirancang untuk kerja sehari-hari.",
  },
  portfolio: {
    eyebrow: "Layanan",
    title: "Yang bisa saya *bantu*",
    sub: "Keahlian utama yang bisa Anda pakai untuk proyek berikutnya.",
  },
  ecommerce: {
    eyebrow: "Keunggulan",
    title: "Kenapa belanja di *{brand}*",
    sub: "Layanan dan keunggulan yang Anda dapatkan di setiap pesanan.",
  },
  agency: {
    eyebrow: "Layanan",
    title: "Layanan yang bisa *kami* kerjakan",
    sub: "Lingkup kerja utama yang bisa Anda ambil untuk kebutuhan brand.",
  },
  event: {
    eyebrow: "Sorotan",
    title: "Pengalaman yang kamu *dapatkan*",
    sub: "Yang kamu bawa pulang setelah mengikuti rangkaian acara ini.",
  },
};

const BRIEF_PROCESS_SUB: Record<CategoryId, string> = {
  saas: "Ikuti tahapan berikut untuk mulai memakai {brand}.",
  portfolio: "Alur kerja yang saya pakai di setiap proyek, dari diskusi sampai serah terima.",
  ecommerce: "Tahapan yang dilalui pesanan Anda, dari checkout sampai tiba di rumah.",
  agency: "Tahapan yang kami jalankan bersama klien di setiap proyek.",
  event: "Langkah mudah agar tiket dan jadwal Anda siap sebelum hari-H.",
};

const BRIEF_PRICING: Record<CategoryId, { eyebrow: string; title: string; sub: string }> = {
  saas: {
    eyebrow: "Harga",
    title: "Paket yang *sesuai* kebutuhan",
    sub: "Mulai dari pilihan paling ringan, upgrade saat kebutuhan bertambah.",
  },
  portfolio: {
    eyebrow: "Paket kerja",
    title: "Cara kami *bekerja sama*",
    sub: "Pilih lingkup kerja yang paling dekat dengan kebutuhan proyek Anda.",
  },
  ecommerce: {
    eyebrow: "Pilihan",
    title: "Pilihan paket *yang tersedia*",
    sub: "Bandingkan isi setiap paket sebelum menyelesaikan pesanan.",
  },
  agency: {
    eyebrow: "Paket",
    title: "Paket kerja yang *jelas*",
    sub: "Setiap paket punya lingkup dan hasil yang terukur sejak awal.",
  },
  event: {
    eyebrow: "Tiket",
    title: "Pilih tiket yang *sesuai*",
    sub: "Tersedia beberapa kategori tiket untuk kebutuhan yang berbeda.",
  },
};

const BRIEF_SHOWCASE: Record<CategoryId, { title: string; sub: string }> = {
  saas: { title: "Yang bisa Anda *bangun* dengan {brand}", sub: "Pilihan unggulan yang bisa langsung Anda pakai." },
  portfolio: { title: "Karya yang *baru saja* selesai", sub: "Proyek pilihan lengkap dengan konteks dan hasilnya." },
  ecommerce: { title: "Produk yang *tersedia* di {brand}", sub: "Pilihan unggulan yang bisa langsung Anda pesan." },
  agency: { title: "Studi kasus yang *berbicara*", sub: "Sebagian pekerjaan yang menunjukkan cara kami bekerja." },
  event: { title: "Pembicara yang *hadir* tahun ini", sub: "Praktisi yang akan berbagi pengalaman langsung di panggung." },
};

const TEAM_INTRO: Record<CategoryId, { eyebrow: string; title: string; sub: string }> = {
  saas: {
    eyebrow: "Tim kami",
    title: "Orang di balik *{brand}*",
    sub: "Tim yang membangun dan mendampingi pengguna {brand} setiap hari.",
  },
  portfolio: {
    eyebrow: "Kolaborator",
    title: "Orang yang *biasa saya ajak* bekerja sama",
    sub: "Rekan yang saya libatkan saat proyek butuh keahlian tambahan.",
  },
  ecommerce: {
    eyebrow: "Di balik layar",
    title: "Orang yang menyiapkan *pesananmu*",
    sub: "Tim yang mengurasi produk, mengemas paket, dan menjawab pertanyaanmu.",
  },
  agency: {
    eyebrow: "Tim inti",
    title: "Orang-orang di balik *{brand}*",
    sub: "Strategi, desain, dan teknologi duduk di meja yang sama.",
  },
  event: {
    eyebrow: "Pembicara",
    title: "Pembicara yang *hadir* tahun ini",
    sub: "Praktisi yang berbagi pengalaman nyata, bukan sekadar teori.",
  },
};

const BRIEF_TESTIMONIAL: { eyebrow: string; title: string; sub: string } = {
  eyebrow: "Testimoni",
  title: "Apa kata *pelanggan*",
  sub: "Pengalaman nyata dari orang yang sudah mencoba {brand}.",
};

/** Merge extracted brief overrides over the category defaults. */
export function applyBrief(content: CategoryContent, brief: Brief, category: CategoryId): CategoryContent {
  const hasFeatures = !!brief.features;
  const hasProcess = !!brief.process;
  const hasStats = !!brief.stats;
  const hasShowcase = !!brief.showcase;
  const hasTeam = !!brief.team;
  const hasPlans = !!brief.plans;
  const hasTestimonials = !!brief.testimonials;

  // Use the opening clause of a brief description as the hero eyebrow instead of canned badges.
  let heroEyebrows = content.heroEyebrows;
  if (brief.sub) {
    const lead = brief.sub
      .replace(/[.!?]+$/, "")
      .split(/\s+(?:untuk|bagi|dari|dengan|yang)\s+/i)[0]
      .trim();
    if (lead.length >= 6 && lead.length <= 46) heroEyebrows = [lead];
  }

  return {
    ...content,
    heroEyebrows,
    headlines: brief.headline ? [brief.headline] : content.headlines,
    subs: brief.sub ? [brief.sub] : content.subs,
    features: brief.features ?? content.features,
    stats: brief.stats ?? content.stats,
    plans: brief.plans ?? content.plans,
    faqs: brief.faqs ?? content.faqs,
    showcase: brief.showcase ?? content.showcase,
    testimonials: brief.testimonials ?? content.testimonials,
    logos: brief.logos ?? content.logos,
    process: brief.process ?? content.process,
    team: brief.team ?? content.team,
    featuresIntro: hasFeatures ? BRIEF_FEATURE_INTRO[category] : content.featuresIntro,
    processIntro: hasProcess
      ? {
          eyebrow: category === "event" ? "Cara mendaftar" : "Cara kerja",
          title: `Mulai dalam *${brief.process!.length} langkah*`,
          sub: BRIEF_PROCESS_SUB[category],
        }
      : content.processIntro,
    statsIntro: hasStats
      ? {
          eyebrow: "Angka kunci",
          title: "Angka yang *berbicara*",
          sub: "Ringkasan pencapaian {brand} sejauh ini.",
        }
      : content.statsIntro,
    showcaseIntro: hasShowcase
      ? {
          eyebrow: content.showcaseIntro.eyebrow,
          title: BRIEF_SHOWCASE[category].title,
          sub: BRIEF_SHOWCASE[category].sub,
        }
      : content.showcaseIntro,
    teamIntro: hasTeam ? TEAM_INTRO[category] : content.teamIntro,
    pricingIntro: hasPlans ? BRIEF_PRICING[category] : content.pricingIntro,
    testimonialsIntro: hasTestimonials ? BRIEF_TESTIMONIAL : content.testimonialsIntro,
  };
}
