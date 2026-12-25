# DevInspo UI

Platform inspirasi desain sekaligus generator landing page: tulis brief dalam bahasa sehari-hari, pilih gaya/kategori/palet, lihat **live preview** di iframe tersandbox, lalu salin atau unduh kodenya sebagai **HTML + Tailwind CSS (CDN)** atau **React JSX**.

> Berjalan **tanpa API key**. Generator lokal bawaan langsung menghasilkan landing page lengkap; integrasi AI (OpenAI/OpenAI-compatible, Gemini, Anthropic) bersifat opsional dan otomatis fallback ke mesin lokal jika gagal.

## Fitur

- **Split-screen workspace** — panel prompt di kiri, preview/kode di kanan; di layar kecil berganti lewat tab `Prompt` / `Hasil`.
- **Prompt + quick selectors** — 6 gaya visual (Minimalist, Glassmorphism, Brutalism, Corporate, Modern Dark, Retro), 5 kategori (SaaS, Portfolio, E-Commerce, Agency, Event), 10 palet + warna hex kustom, dan kolom referensi gaya.
  - Kata kunci di prompt mengalahkan selector, kecuali selector yang diklik manual (terkunci sampai prompt diubah).
- **Live preview tersandbox** — iframe `srcDoc` dengan `sandbox="allow-scripts"`, toggle viewport **Desktop / Tablet / Mobile**, skeleton saat generasi.
- **Refine / follow-up chat** — minta revisi spesifik ("perbesar hero", "ganti warna utama ke biru", "tambah section FAQ", dst.) dengan balasan asisten dan riwayat percakapan.
- **Undo / Redo / Riwayat versi** — hingga 8 versi terakhir, bisa dikembalikan kapan saja (tombol atau `Ctrl/⌘+Z`, `Ctrl/⌘+Shift+Z`).
- **Code viewer** — syntax highlighting Prism (HTML & JSX), nomor baris, streaming kode saat proses berjalan.
- **Copy & Download** — salin/unduh `.html` atau `.jsx` sesuai tab & format yang aktif.
- **Galeri inspirasi lokal** — simpan desain favorit (maks. 12) ke `localStorage`, muat kembali ke kanvas, atau hapus.
- **Persistensi** — input, riwayat versi, chat, galeri, dan preferensi viewport tersimpan di browser.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:3000
```

Build produksi:

```bash
npm run build
npm run start
```

Pemeriksaan kualitas:

```bash
npm run lint
npx tsc --noEmit
```

## Integrasi AI (opsional)

Salin `.env.example` menjadi `.env.local`, lalu isi salah satu provider:

| Provider | Variabel wajib | Opsional |
| --- | --- | --- |
| OpenAI | `OPENAI_API_KEY` | `OPENAI_MODEL` (default `gpt-4.1-mini`) |
| OpenAI-compatible (OpenRouter, Groq, DeepSeek, dll.) | `OPENAI_API_KEY`, `OPENAI_BASE_URL` | `OPENAI_MODEL` |
| Google Gemini | `GEMINI_API_KEY` atau `GOOGLE_API_KEY` | `GEMINI_MODEL`, `GEMINI_MAX_TOKENS` |
| Anthropic | `ANTHROPIC_API_KEY` | `ANTHROPIC_MODEL`, `ANTHROPIC_MAX_TOKENS` |

Kontrol tambahan: `AI_PROVIDER=auto|openai|openai-compatible|gemini|anthropic` dan `DISABLE_AI=1` untuk memaksa mesin lokal.

Badge di pojok kanan atas menampilkan mesin aktif (`Mesin Lokal` atau `AI · <model>`). Jika AI gagal saat koneksi, limit, atau mengembalikan kode tidak lengkap, permintaan otomatis diulang memakai generator lokal dan pengguna mendapat notifikasi.

## Arsitektur singkat

```
src/
├─ app/
│  ├─ page.tsx                 # render Workspace
│  ├─ layout.tsx               # font (Inter, Space Grotesk, JetBrains Mono) + metadata
│  ├─ globals.css              # Tailwind v4 + tema gelap + token Prism + animasi
│  └─ api/
│     ├─ config/route.ts       # GET: mesin aktif (ai/local, provider, model)
│     └─ generate/route.ts     # POST: generate | refine | convert (streaming teks + metadata di header)
├─ components/workspace/       # TopBar, PromptPanel, ResultPanel, PreviewPane, CodePane,
│                              # RefineBar, HistoryDrawer, GalleryDrawer, Toast, Drawer, ui
├─ lib/
│  ├─ types.ts / presets.ts / labels.ts / colors.ts
│  ├─ parser.ts                # parsePrompt -> DesignSpec, applyRefine(spec, instruksi)
│  ├─ generator/               # mesin lokal: VNode tree -> HTML (Tailwind CDN) + JSX
│  ├─ prompt.ts                # system prompt & builder untuk mode AI, extractCode, isCompleteCode
│  ├─ ai.ts / ai-types.ts      # konfigurasi provider & streaming SSE + parser metadata
│  ├─ store.ts                 # Zustand + persist: inputs, locks, versions, chat, gallery, streaming
│  └─ highlight.ts / clipboard.ts / download.ts / format.ts / cx.ts
├─ types/                      # deklarasi modul komponen Prism
scripts/preview-generate.ts    # utilitas QA: hasilkan sampel HTML ke /tmp (npx tsx scripts/preview-generate.ts)
```

### Kontrak `/api/generate`

Request JSON: `{ mode: "generate" | "refine" | "convert", engine?: "auto" | "local" | "ai", ... }`.

Respons berupa **stream teks** (`text/plain`) berisi kode final (tanpa penjelasan). Metadata dikirim lewat header URL-encoded:

- `X-Engine` (`local` / `ai`), `X-Provider`, `X-Model`, `X-Format` (`html` / `jsx`)
- `X-Design-Spec` (JSON `DesignSpec`), `X-Design-Title`
- `X-Refine-Reply`, `X-Refine-Changed` (`0` bila tidak ada perubahan)
- `X-Fallback` (`1` bila AI gagal dan memakai mesin lokal)

### Mesin lokal

`parsePrompt` memetakan prompt + selector + lock menjadi `DesignSpec` (gaya, kategori, warna, brand, section, radius, skala hero, font, seed), lalu `generateDesign` merender pohon VNode menjadi satu file HTML dengan Tailwind Play CDN + konfigurasi brand, dan `generateJsx` mengonversinya menjadi komponen React. Refine lokal menafsirkan instruksi umum (warna, style, section tambah/hapus, ukuran hero, radius, font, tema gelap/terang, brand) lalu merender ulang secara deterministik.

## Batasan yang diketahui

- **Direct Visual Edit** (klik elemen di preview untuk mengubah teks/warna) dari Phase 3 PRD belum diimplementasikan.
- Mesin lokal deterministik dan berbasis aturan — variasi copy/layout terbatas pada preset; kualitas desain bebas terbuka saat memakai provider AI.
- Tailwind di HTML hasil memakai Play CDN, jadi pratinjau dan file hasil membutuhkan koneksi internet untuk memuat `cdn.tailwindcss.com`.
- Riwayat versi dan galeri disimpan di `localStorage` browser (maks. 8 versi, 12 galeri) dan bisa terhapus jika kuota/penyimpanan dibersihkan.
- Refine lokal hanya memahami instruksi yang dikenali; instruksi lain dibalas dengan penjelasan tanpa membuat versi baru.

## Lisensi

Proyek internal — silakan sesuaikan sesuai kebutuhan.
