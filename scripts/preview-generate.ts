/**
 * Dev helper: generate sample designs into /tmp/devinspo-samples for visual QA.
 * Usage: npx tsx scripts/preview-generate.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { generateDesign } from "../src/lib/generator";
import { applyRefine, parsePrompt } from "../src/lib/parser";
import type { CategoryId, StyleId } from "../src/lib/types";

const outDir = "/tmp/devinspo-samples";
mkdirSync(outDir, { recursive: true });

const combos: { style: StyleId; category: CategoryId; paletteId: string }[] = [
  { style: "minimalist", category: "portfolio", paletteId: "stone" },
  { style: "glassmorphism", category: "saas", paletteId: "violet" },
  { style: "brutalism", category: "agency", paletteId: "amber" },
  { style: "corporate", category: "saas", paletteId: "sky" },
  { style: "modern-dark", category: "saas", paletteId: "indigo" },
  { style: "retro", category: "ecommerce", paletteId: "orange" },
  { style: "glassmorphism", category: "event", paletteId: "violet" },
  { style: "brutalism", category: "ecommerce", paletteId: "lime" },
  { style: "minimalist", category: "saas", paletteId: "stone" },
  { style: "modern-dark", category: "portfolio", paletteId: "lime" },
  { style: "corporate", category: "event", paletteId: "sky" },
  { style: "retro", category: "portfolio", paletteId: "emerald" },
  { style: "retro", category: "agency", paletteId: "rose" },
  { style: "corporate", category: "ecommerce", paletteId: "emerald" },
  { style: "brutalism", category: "portfolio", paletteId: "amber" },
  { style: "glassmorphism", category: "portfolio", paletteId: "sky" },
  { style: "minimalist", category: "event", paletteId: "indigo" },
  { style: "modern-dark", category: "ecommerce", paletteId: "rose" },
  { style: "glassmorphism", category: "agency", paletteId: "indigo" },
  { style: "minimalist", category: "agency", paletteId: "mono" },
  { style: "brutalism", category: "saas", paletteId: "amber" },
  { style: "modern-dark", category: "event", paletteId: "lime" },
  { style: "retro", category: "event", paletteId: "amber" },
  { style: "corporate", category: "agency", paletteId: "indigo" },
  { style: "modern-dark", category: "agency", paletteId: "violet" },
];

const prompts = [
  "Buat landing page SaaS dengan gaya modern dark, nuansa gelap neon, ada section pricing 3 kolom dan testimoni.",
  "Portfolio minimalis untuk product designer, bersih ala editorial, warna netral, lengkapi dengan karya terbaru dan testimoni klien.",
  "Landing page toko online fashion lokal dengan gaya retro hangat, warna oranye, tampilkan produk unggulan, ulasan pembeli, dan FAQ.",
];

for (let i = 0; i < combos.length; i++) {
  const c = combos[i];
  const spec = parsePrompt({
    prompt: prompts[i % prompts.length],
    style: c.style,
    category: c.category,
    paletteId: c.paletteId,
    customColor: "",
    reference: "",
  });
  // Force combo so we test every style × category pairing regardless of prompt parsing
  spec.style = c.style;
  spec.category = c.category;
  if (i >= prompts.length) {
    // recompute defaults for forced category, keep prompt refinements minimal
    const parsed = parsePrompt({
      prompt: "",
      style: c.style,
      category: c.category,
      paletteId: c.paletteId,
      customColor: "",
      reference: "",
    });
    spec.sections = parsed.sections;
    spec.brandName = parsed.brandName;
    spec.headline = undefined;
    spec.heroScale = 1;
    spec.radius = "default";
    spec.fontMood = "default";
  }
  const out = generateDesign(spec);
  const name = `${String(i).padStart(2, "0")}-${c.style}-${c.category}-${c.paletteId}`;
  writeFileSync(`${outDir}/${name}.html`, out.html);
  writeFileSync(`${outDir}/${name}.jsx`, out.jsx);
  console.log(`${name}: html ${out.html.length}b, jsx ${out.jsx.length}b, sections ${spec.sections.join(",")}`);
}

// Refine smoke test
const base = parsePrompt({
  prompt: "Landing page SaaS modern dark warna neon, ada pricing dan testimoni",
  style: "modern-dark",
  category: "saas",
  paletteId: "indigo",
  customColor: "",
  reference: "",
});
console.log("\nBase spec:", JSON.stringify({ ...base, sections: base.sections.join(",") }));
let spec = base;
for (const instruction of [
  "Ganti tombol CTA jadi warna biru dan besarkan ukuran font hero",
  "tambah section showcase",
  "hapus section pricing",
  "buat sudut lebih tegas",
  "ganti font ke serif elegan",
  "ganti warna aksen ke ungu",
  "ganti style ke brutalism",
  "ganti headline jadi Solusi tim yang *lebih cepat*",
  "ganti nama brand jadi Aurora",
  "perkecil hero",
  "tambah section FAQ",
  "sesuatu yang tidak dikenali",
]) {
  const res = applyRefine(spec, instruction);
  console.log(`\n> ${instruction}\n  → ${res.reply} (changed=${res.changed})`);
  spec = res.spec;
}
const finalOut = generateDesign(spec);
writeFileSync(`${outDir}/99-refined.html`, finalOut.html);
writeFileSync(`${outDir}/99-refined.jsx`, finalOut.jsx);
console.log("\nFinal spec:", JSON.stringify({ ...spec, sections: spec.sections.join(",") }));
