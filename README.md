# DevInspo UI

Platform inspirasi desain sekaligus generator landing page: tulis brief dalam bahasa sehari-hari, pilih gaya/kategori/palet, lihat **live preview** di iframe tersandbox, lalu salin atau unduh kodenya sebagai **HTML + Tailwind CSS (CDN)** atau **React JSX**.

> Berjalan **tanpa API key**. Generator lokal bawaan langsung menghasilkan landing page lengkap. **Mode AI** (Gemini → Groq → fallback lokal) bersifat opsional, dilindungi password, dibatasi kuota harian, dan otomatis kembali ke mesin lokal jika gagal atau terkunci.

## Fitur

- **Split-screen workspace** — panel kiri berisi tab `Prompt` / `Mode Inspirasi`, preview/kode di kanan; di layar kecil berganti lewat tab `Prompt` / `Hasil` (label tab kiri mengikuti mode aktif).
- **Prompt + quick selectors** — 16 gaya visual (Minimalist, Glassmorphism, Brutalism, Corporate, Modern Dark, Retro, Aurora, Editorial, Synthwave, Clay, Terminal, Risograph, Memphis, Blueprint, Solarpunk, 3D Immersive), 5 kategori (SaaS, Portfolio, E-Commerce, Agency, Event), 10 palet + warna hex kustom, dan kolom referensi gaya.
  - Kata kunci di prompt mengalahkan selector, kecuali selector yang diklik manual (terkunci sampai prompt diubah).
- **Mode Inspirasi** — tempel kode HTML/Tailwind situs atau template open source, unggah file `.html`, atau ubah desain aktif menjadi sumber inspirasi. Pengguna bisa mengganti tone warna (8 preset, asli, atau dua warna hex kustom), geometri sudut (tajam, lembut, bulat, kapsul, brutal), font (modern, editorial, tech, elegan, ramah), menampilkan/menyembunyikan bagian yang terdeteksi, menambah 10 jenis bagian baru (fitur, statistik, harga, testimoni, FAQ, CTA, proses, tim, galeri, kontak), serta menghapusnya — semuanya diproses di browser dan langsung tampil di kanvas tanpa reload iframe.
  - **Perintah lokal yang luas** — selain kontrol panel, ketik perintah di kolom refine: tema (`buat tema gelap`, `tema terang`, `tema asli`), ukuran (`perbesar judul`, `perkecil teks`), kepadatan & lebar (`tampilan lebih lega`, `konten lebih lebar`), gaya judul (`judul kapital`, `judul lebih tebal`, `judul rata tengah`), spasi huruf (`huruf lebih rapat`), tombol (`tombol jadi kapsul/kotak/outline/lebih besar`), bayangan (`tanpa bayangan`, `bayangan lembut/keras`), animasi (`matikan animasi`), warna aksen & hex/rgb (`warna aksen #f97316`), bagian (`tambah bagian harga dan FAQ`, `hapus bagian kedua`, `tampilkan lagi`, `sembunyikan semua bagian`, `duplikat bagian hero`, `pindah bagian testimoni ke atas`), bahasa konten (`bahasa inggris`, `bahasa indonesia`), edit teks (`ganti judul menjadi …`, `ubah deskripsi menjadi …`, `ganti tombol utama menjadi …`, `ganti teks 'Mulai' menjadi 'Coba'`), serta reset (`reset edit teks`, `reset warna`, `reset semua`). Beberapa perintah bisa digabung dengan `dan`/`lalu`/koma; perintah yang tidak dikenali selalu dijawab dengan saran, dan `bantuan` menampilkan daftar lengkap. Penyesuaian aktif tampil sebagai chip di panel Mode Inspirasi dan bisa dihapus satu per satu.
- **Edit teks langsung di pratinjau** — klik dua kali teks apa pun di pratinjau (semua versi, termasuk hasil generator lokal/AI) untuk langsung mengetik, menghapus, atau mengosongkan teks di tempat; tombol `Edit teks` mengaktifkan mode klik-sekali untuk mengedit banyak teks berturut-turut. Editor membungkus simpul teks yang diklik saja sehingga markup bersarang (span berwarna, bold, dll.) tetap utuh. `Enter`/blur menyimpan, `Esc` membatalkan. Pada Mode Inspirasi hasil tersimpan sebagai `textEdits` semantik (bisa di-reset, ikut ke HTML/JSX/refine); pada versi biasa hasil disimpan sebagai versi riwayat baru (JSX lama dihapus agar tidak basi).
- **Direct edit elemen di pratinjau** — tombol `Pilih elemen` mengubah klik di kanvas menjadi pemilih elemen. Toolbar melayang lalu menampilkan identitas elemen dan kontrol **warna teks**, **warna latar**, **ukuran huruf (6–220 px)**, **ketebalan (300–900)**, **perataan (kiri/tengah/kanan)**, serta `Reset gaya`. Untuk `<img>` tersedia ganti gambar lewat **URL** atau **unggah file** (base64, maks. 1,5 MB) plus teks `alt`. Tombol bagian (`↑`, `↓`, duplikat, hapus) memindahkan, menduplikasi, atau menghapus section tempat elemen berada. Pada Mode Inspirasi semua edit disimpan semantik (`elementStyles`, `imageEdits`, `blockOrder`, `sectionClones`) dan dipulihkan saat render; pada versi biasa edit ditulis langsung ke HTML sebagai versi riwayat baru.
- **Ekspor proyek siap pakai** — menu `Ekspor` di panel hasil menyediakan:
  - **Proyek `.zip`** — berisi `index.html` (tanpa CDN; runtime Tailwind lokal disertakan lewat `/api/tailwind-runtime` bila tersedia, fallback ke CSS hasil build), `tailwind.config.js`, `src/input.css`, `package.json` dengan skrip build, `react/LandingPage.jsx` + `react/content.js` (props konten terpisah: brand, judul, deskripsi, headline, subtitle, label CTA, warna primer/aksen), dan `README.md`. Atribut marker preview dibersihkan dari hasil ekspor.
  - **Komponen React `.jsx`** — satu file `LandingPage` siap tempel dengan objek `defaultContent` terpisah untuk props teks dan warna.
- **Audit otomatis (SEO + aksesibilitas + performa)** — tombol `Gauge` di header panel hasil membuka laporan skor 0–100 (bobot SEO 30%, aksesibilitas 50%, performa 20%) beserta grade dan rincian pemeriksaan: meta title/description, `lang`, viewport, H1 tunggal, hierarki heading, `alt` gambar, kontras warna (≥ 4.5:1, membaca inline style, CSS, dan kelas Tailwind), label kontrol, ukuran font minimum, ukuran halaman, skrip blocking, `loading="lazy"`, dan jumlah DOM. Tombol **Perbaiki otomatis** memperbaiki temuan yang memungkinkan (title, description, lang, viewport, hierarki heading, alt, lazy, kontras, ukuran font minimum, defer script) lalu menyimpan hasilnya sebagai versi baru. Semua diproses lokal di browser.
- **Backup / restore workspace** — tombol `Backup` di kanan atas mengunduh file JSON berisi input, lock, riwayat versi (termasuk state Mode Inspirasi lengkap), chat, galeri, viewport, format, dan mode panel. Tombol `Pulihkan` membaca file backup JSON dengan validasi ketat (format, versi, batas ukuran 12 MB, maks. 8 versi/12 galeri) lalu memulihkan workspace.
- **Galeri template bawaan** — lima sampel orisinal siap pakai (SaaS, Toko, Portofolio, Acara, Agensi) tampil sebagai galeri di panel Mode Inspirasi dengan kategori, deskripsi, dan swatch warna; satu klik memuat template sebagai sumber Mode Inspirasi.
- **Multi-bahasa konten bagian tambahan** — toggle `ID`/`EN` di bagian Tambah Bagian mengatur bahasa seluruh section tambahan (10 jenis bagian dwibahasa). Bisa juga lewat perintah `bahasa inggris` / `bahasa indonesia`.
- **Live preview tersandbox** — iframe `srcDoc` dengan `sandbox="allow-scripts"`, toggle viewport **Desktop / Tablet / Mobile**, skeleton saat generasi.
- **Refine / follow-up chat** — minta revisi spesifik ("perbesar hero", "ganti warna utama ke biru", "tambah section FAQ", dst.) dengan balasan asisten dan riwayat percakapan. Untuk versi Mode Inspirasi, refine memakai AI bila aktif (konteks HTML kanvas dikirim ke AI) atau parser instruksi lokal (tema, warna, sudut, font, skala teks, kepadatan, tombol, bayangan, animasi, bagian, edit teks, reset, dan multi-perintah) tanpa memanggil generator ulang.
- **Undo / Redo / Riwayat versi** — hingga 8 versi terakhir, bisa dikembalikan kapan saja (tombol atau `Ctrl/⌘+Z`, `Ctrl/⌘+Shift+Z`).
- **Code viewer** — syntax highlighting Prism (HTML & JSX), nomor baris, streaming kode saat proses berjalan.
- **Copy & Download** — salin/unduh `.html` atau `.jsx` sesuai tab & format yang aktif, atau ekspor proyek `.zip` / komponen `.jsx` dari menu `Ekspor`.
- **Galeri inspirasi lokal** — simpan desain favorit (maks. 12) ke `localStorage`, muat kembali ke kanvas, atau hapus.
- **Persistensi** — input, riwayat versi, chat, galeri, mode panel aktif, dan preferensi viewport tersimpan di browser. State Mode Inspirasi (kode sumber, tone, geometri, font, bagian tersembunyi/tambahan/urutan/duplikat, bahasa konten, edit teks, edit elemen semantik, gaya elemen, edit gambar, dan penyesuaian tampilan) ikut tersimpan per versi dan di galeri; draf textarea tidak dipersist.
- **Mode AI aman (opsional)** — dibuka dengan password lewat badge di kanan atas; sesi cookie HttpOnly + Secure + SameSite=Strict bertanda tangan HMAC, rate limit login per IP, kuota harian per sesi/IP/global di Upstash Redis, failover provider otomatis, dan fallback ke mesin lokal saat terkunci, kuota habis, atau AI gagal.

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

## Mode AI aman (opsional)

Mode AI **fail-closed**: bila `AI_ACCESS_PASSWORD_HASH` (atau `AI_ACCESS_PASSWORD`), `AUTH_SECRET` (min. 16 karakter), atau kredensial Upstash Redis belum lengkap, mode AI tidak tersedia dan generator lokal tetap berjalan normal. Tidak ada dependency tambahan — Redis diakses lewat REST `fetch` dan provider AI lewat `fetch` streaming.

### Rantai provider (default `AI_PROVIDER=auto`)

1. **Google Gemini** (utama) — `GEMINI_API_KEY`, model default `gemini-3.5-flash-lite`
2. **Groq** (failover pertama) — `GROQ_API_KEY`, model default `openai/gpt-oss-120b`
3. **OpenAI / OpenAI-compatible** (opsional) — `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`
4. **Anthropic** (opsional) — `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`
5. **Mesin lokal** (fallback terakhir)

`AI_PROVIDER=gemini|groq|openai|openai-compatible|anthropic|local` mengunci ke satu provider tertentu; `DISABLE_AI=1` memaksa mesin lokal.

### Variabel lingkungan penting

| Variabel | Fungsi | Default |
| --- | --- | --- |
| `AI_ACCESS_PASSWORD_HASH` | Hash scrypt password akses AI (disarankan) | — |
| `AI_ACCESS_PASSWORD` | Alternatif plaintext (hanya untuk uji lokal) | — |
| `AUTH_SECRET` | Kunci HMAC cookie sesi AI, min. 16 karakter | — |
| `AI_SESSION_TTL_HOURS` | Lama sesi AI | `8` |
| `AI_SESSION_VERSION` | Ubah nilai untuk mencabut semua sesi sekaligus | `1` |
| `AI_LOGIN_MAX_ATTEMPTS` / `AI_LOGIN_WINDOW_MINUTES` | Rate limit percobaan login per IP | `5` / `15` |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Kuota & rate limit (kompatibel `KV_REST_API_URL` / `KV_REST_API_TOKEN`) | — |
| `AI_DAILY_GLOBAL_LIMIT` / `AI_DAILY_IP_LIMIT` / `AI_DAILY_SESSION_LIMIT` | Plafon harian (UTC) | `60` / `15` / `10` |
| `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_MAX_TOKENS` | Provider utama | model `gemini-3.5-flash-lite`, `8192` token |
| `GROQ_API_KEY`, `GROQ_MODEL`, `GROQ_MAX_TOKENS` | Provider failover | model `openai/gpt-oss-120b`, `4096` token |
| `AI_REQUEST_TIMEOUT_MS` | Timeout satu panggilan provider | `60000` |

### Perilaku saat dipakai

- Klik badge di pojok kanan atas untuk membuka dialog password. Setelah benar, badge berubah menjadi `AI · <model>` dan dialog menampilkan provider cadangan serta pemakaian kuota sesi/IP/global.
- `engine: "auto"` (default UI) otomatis memakai mesin lokal saat AI terkunci, kuota habis, belum dikonfigurasi, atau semua provider gagal; alasan dikirim lewat header `X-AI-Reason` (`locked`, `quota`, `unavailable`, `not_configured`, `failed`) dan ditampilkan sebagai toast.
- `engine: "ai"` eksplisit mengembalikan error JSON ber-`code`: `AI_LOCKED` (401), `AI_NOT_CONFIGURED` (503), `AI_UNAVAILABLE` (503), `AI_QUOTA_EXCEEDED` (429, plus `scope`), `AI_FAILED` (502), atau `INVALID_INPUT` (400).
- Kuota direservasi atomik sebelum memanggil AI dan di-refund bila semua provider gagal sebelum stream dimulai.
- `X-AI-Quota-Scope` (`session` / `ip` / `global`) menyertai fallback karena kuota.

### Setup lokal

```bash
# 1. Buat hash password (min. 12 karakter, disarankan 16+)
npm run hash-password -- "password-panjang-anda"

# 2. Salin .env.example -> .env.local lalu isi:
#    AI_ACCESS_PASSWORD_HASH, AUTH_SECRET (mis. openssl rand -base64 48),
#    GEMINI_API_KEY, GROQ_API_KEY, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN

# 3. Jalankan
npm run dev
```

### Panduan mengisi kredensial di Vercel (produksi)

1. **Google Gemini (utama):** buka Google AI Studio → *Get API key* → buat API key → salin ke `GEMINI_API_KEY` (project Vercel: Settings → Environment Variables → tab **Production**).
2. **Groq (failover):** buka console.groq.com → *API Keys* → buat key → salin ke `GROQ_API_KEY`.
3. **Password Mode AI:** jalankan `npm run hash-password -- "password-panjang-anda"` di komputer. Salin satu baris `scrypt:...` hasilnya ke `AI_ACCESS_PASSWORD_HASH`. Jangan pernah mengisi `AI_ACCESS_PASSWORD` plaintext di produksi.
4. **Sesi cookie:** buat string acak minimal 16 karakter (disarankan 32+ byte) dengan `openssl rand -base64 48` → isi `AUTH_SECRET`.
5. **Upstash Redis (kuota & rate limit):** buat database gratis di console.upstash.com (atau lewat Vercel Marketplace → Upstash Redis) → salin `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN`. Jika memakai integrasi Vercel, variabel `KV_REST_API_URL` / `KV_REST_API_TOKEN` juga didukung.
6. **(Opsional)** atur `AI_PROVIDER=auto`, `AI_DAILY_GLOBAL_LIMIT`, `AI_DAILY_IP_LIMIT`, `AI_DAILY_SESSION_LIMIT`, `AI_LOGIN_MAX_ATTEMPTS`, `GEMINI_MODEL`, `GROQ_MODEL` sesuai kuota free tier Anda.
7. **Redeploy wajib:** env baru tidak aktif pada deployment lama. Jalankan **Redeploy** pada deployment terakhir (atau `vercel --prod`), atau lewat CLI:
   ```bash
   npx vercel env add GEMINI_API_KEY production
   npx vercel env add GROQ_API_KEY production
   npx vercel env add AI_ACCESS_PASSWORD_HASH production
   npx vercel env add AUTH_SECRET production
   npx vercel env add UPSTASH_REDIS_REST_URL production
   npx vercel env add UPSTASH_REDIS_REST_TOKEN production
   npx vercel --prod
   ```
8. **Verifikasi:** buka `https://devinspo-ui.vercel.app/api/config`. Jika semua env terisi, hasilnya memuat `"configured": true, "available": true, "unlocked": false, "reason": "locked"` (provider tidak dibocorkan saat terkunci). Buka aplikasi → klik badge **Buka Mode AI** → masukkan password → badge berubah menjadi `AI · <model>` dan generate memakai AI.
9. **Amankan biaya:** pada Google AI Studio / Google Cloud dan Groq pastikan memakai key free tier tanpa billing; pasang hard spend limit / budget alert bila billing aktif. Untuk mencabut semua sesi AI yang beredar, ubah `AI_SESSION_VERSION` lalu redeploy.

> Catatan free tier: data free tier Gemini dapat digunakan Google untuk meningkatkan produk dan kuota model dapat berubah; Groq free tier memiliki batas RPM/RPD. Plafon kuota aplikasi (`AI_DAILY_*`) melindungi agar pemakaian tidak melampaui kuota gratis.

## Arsitektur singkat

```
src/
├─ app/
│  ├─ page.tsx                 # render Workspace
│  ├─ layout.tsx               # font (Inter, Space Grotesk, JetBrains Mono) + metadata
│  ├─ globals.css              # Tailwind v4 + tema gelap + token Prism + animasi
│  └─ api/
│     ├─ config/route.ts       # GET: status mode AI (available/unlocked/quota, provider hanya saat terbuka)
│     ├─ generate/route.ts     # POST: generate | refine | convert (gate, kuota, failover, streaming)
│     ├─ tailwind-runtime/route.ts # GET: runtime Tailwind lokal (cache) untuk ekspor proyek tanpa CDN
│     └─ ai/
│        ├─ unlock/route.ts    # POST: verifikasi password + rate limit + set cookie sesi HMAC
│        └─ lock/route.ts      # POST: hapus cookie sesi AI
├─ components/workspace/       # TopBar, AiAccessDialog, SidePanel, PromptPanel, InspirePanel, ResultPanel,
│                              # PreviewPane, CodePane, RefineBar, HistoryDrawer, GalleryDrawer, Toast, Drawer, ui
├─ lib/
│  ├─ types.ts / presets.ts / labels.ts / colors.ts
│  ├─ inspire-types.ts         # tipe & preset Mode Inspirasi (tone, geometri, font, bagian, saran refine)
│  ├─ inspire-samples.ts       # 5 sampel statis orisinal (SaaS, Toko, Portofolio, Acara, Agensi)
│  ├─ audit.ts                 # audit HTML lokal (SEO, aksesibilitas, performa) + auto-fix
│  ├─ backup.ts                # ekspor/impor backup workspace JSON dengan validasi ketat
│  ├─ export-project.ts        # ekspor proyek .zip + komponen React (props terpisah)
│  ├─ zip.ts                   # pembuat arsip ZIP store-only (tanpa dependency)
│  ├─ inspire/                 # engine Mode Inspirasi (client-side):
│  │  ├─ analysis.ts           # parser pohon HTML, deteksi section, normalisasi, analisis warna/font, spec
│  │  ├─ transform.ts          # render HTML (tone/geometri/font/bagian/edit teks & elemen/tweaks visual), inject editor teks
│  │  ├─ sections.ts           # 10 generator bagian tambahan dwibahasa (ID/EN) dengan CSS scoped
│  │  ├─ element-edits.ts      # edit gaya/gambar elemen + operasi section (pindah/duplikat/hapus)
│  │  ├─ commands.ts           # parser instruksi refine lokal Mode Inspirasi (multi-perintah, tweak, bahasa, section ops, bantuan)
│  │  └─ jsx.ts                # konversi HTML Mode Inspirasi -> React JSX
│  ├─ parser.ts                # parsePrompt -> DesignSpec, applyRefine(spec, instruksi)
│  ├─ generator/               # mesin lokal: VNode tree -> HTML (Tailwind CDN) + JSX
│  ├─ prompt.ts                # system prompt & builder untuk mode AI, extractCode, isCompleteCode
│  ├─ ai.ts                    # provider registry, streaming SSE, redaksi secret
│  ├─ ai-security.ts           # hash password scrypt, cookie sesi HMAC, gate state, IP hash
│  ├─ ai-store.ts              # kuota harian + rate limit login via Upstash REST (Lua atomik)
│  ├─ ai-types.ts              # ApiError, parser metadata header stream
│  ├─ store.ts                 # Zustand + persist: inputs, locks, versions, chat, gallery, streaming
│  └─ highlight.ts / clipboard.ts / download.ts / format.ts / cx.ts
├─ types/                      # deklarasi modul komponen Prism
scripts/hash-ai-password.mjs   # generator AI_ACCESS_PASSWORD_HASH (npm run hash-password -- "...")
scripts/preview-generate.ts    # utilitas QA: hasilkan sampel HTML ke /tmp (npx tsx scripts/preview-generate.ts)
```

### Kontrak `/api/generate`

Request JSON: `{ mode: "generate" | "refine" | "convert", engine?: "auto" | "local" | "ai", ... }`.

Respons berupa **stream teks** (`text/plain`) berisi kode final (tanpa penjelasan). Metadata dikirim lewat header URL-encoded:

- `X-Engine` (`local` / `ai`), `X-Provider`, `X-Model`, `X-Format` (`html` / `jsx`)
- `X-Design-Spec` (JSON `DesignSpec`), `X-Design-Title`
- `X-Refine-Reply`, `X-Refine-Changed` (`0` bila tidak ada perubahan)
- `X-Fallback` (`1` bila AI gagal dan memakai mesin lokal), `X-AI-Reason`, `X-AI-Quota-Scope`
- Error JSON: `{ error, code?, scope?, attemptsRemaining?, retryAfterSeconds? }` dengan `Cache-Control: no-store`

### Mesin lokal

`parsePrompt` memetakan prompt + selector + lock menjadi `DesignSpec` (gaya, kategori, warna, brand, section, radius, skala hero, font, seed), lalu `generateDesign` merender pohon VNode menjadi satu file HTML dengan Tailwind Play CDN + konfigurasi brand, dan `generateJsx` mengonversinya menjadi komponen React. Refine lokal menafsirkan instruksi umum (warna, style, section tambah/hapus, ukuran hero, radius, font, tema gelap/terang, brand) lalu merender ulang secara deterministik.

## Batasan yang diketahui

- **Direct edit elemen** mencakup warna teks/latar, ukuran huruf, ketebalan, perataan, ganti gambar/logo (URL atau unggahan base64), serta pindah/duplikat/hapus section. Bentuk sudut, font keluarga, bayangan, dan animasi tetap diatur lewat panel Mode Inspirasi atau perintah refine. Mengosongkan seluruh teks akan membiarkan elemen kosong (bisa di-reset lewat `Reset edit teks` di Mode Inspirasi atau riwayat versi). Gambar hasil unggahan disimpan sebagai data URL di localStorage sehingga ikut memakan kuota penyimpanan browser.
- **Audit otomatis** berjalan heuristik di browser (bukan Lighthouse); kontras dihitung dari gaya inline, aturan CSS, dan kelas Tailwind yang dikenali, sehingga gradient/gambar latar dan warna dari stylesheet eksternal tidak dapat dinilai. Perbaikan otomatis pada versi Mode Inspirasi menghasilkan versi HTML baru (state Mode Inspirasi versi lama tetap ada di riwayat), bukan mengubah `baseHtml`.
- **Ekspor proyek `.zip`** menyertakan runtime Tailwind lokal bila route `/api/tailwind-runtime` dapat menjangkau CDN saat build/cache; jika tidak, arsip memakai `dist/styles.css` dan pengguna perlu menjalankan `npm run build:css` sekali (butuh jaringan untuk `npx tailwindcss`). Font Google dan gambar eksternal pada HTML tetap membutuhkan koneksi internet.
- **Backup workspace** hanya mencakup data yang dipersist di browser (bukan file `.env`, preferensi Mode AI, atau kuota).
- Deteksi bagian Mode Inspirasi mengandalkan tag semantik (`header`, `section`, `footer`) dan heading; halaman dengan struktur `<div>` datar atau berbasis framework SPA bisa memiliki bagian terdeteksi lebih sedikit.
- Kode sumber di Mode Inspirasi diproses dan dirender di browser (iframe sandbox tanpa `allow-same-origin`); skrip eksternal atau aset dari situs asal tetap dimuat oleh iframe sesuai URL aslinya, dan CSP/referrer situs asal dapat memblokirnya. Gambar di luar HTML tempelan tidak diunduh atau disimpan.
- Mesin lokal deterministik dan berbasis aturan — variasi copy/layout terbatas pada preset; kualitas desain bebas terbuka saat memakai provider AI.
- Tailwind di HTML hasil memakai Play CDN, jadi pratinjau dan file `.html` hasil unduhan biasa membutuhkan koneksi internet untuk memuat `cdn.tailwindcss.com` (ekspor proyek `.zip` menyertakan opsi runtime lokal).
- Riwayat versi dan galeri disimpan di `localStorage` browser (maks. 8 versi, 12 galeri) dan bisa terhapus jika kuota/penyimpanan dibersihkan.
- Refine lokal Mode Inspirasi hanya memahami instruksi yang dikenali (ketik `bantuan` untuk daftar perintah); instruksi lain dibalas dengan saran perintah tanpa membuat versi baru. Perintah teks yang tidak persis sama dengan satu simpul teks akan diterapkan sebagai penggantian sebagian (case-insensitive) di seluruh teks halaman.

## Lisensi

Proyek internal — silakan sesuaikan sesuai kebutuhan.
