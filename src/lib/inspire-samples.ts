/**
 * Built-in sample sources for Mode Inspirasi ("Contoh"). They are original
 * DevInspo demo pages (not third-party templates) so users can try every
 * control before pasting their own open-source code.
 */
export interface InspireSample {
  id: string;
  label: string;
  fileName: string;
  category: string;
  description: string;
  /** Two color pair used for the mini preview swatch in the sample gallery. */
  accent: [string, string];
  html: string;
}

const SAAS_SAMPLE = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nimbus — Ruang kerja tim yang lebih ringan</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
    body { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; background: #ffffff; color: #0f172a; }
    .mesh { background: radial-gradient(circle at 20% 15%, rgba(99, 102, 241, 0.18), transparent 46%), radial-gradient(circle at 85% 30%, rgba(236, 72, 153, 0.14), transparent 42%); }
  </style>
</head>
<body class="antialiased">
  <header class="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur">
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
      <a href="#beranda" class="flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900">
        <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-sm text-white">N</span>
        Nimbus
      </a>
      <nav class="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
        <a href="#fitur" class="hover:text-indigo-600">Fitur</a>
        <a href="#harga" class="hover:text-indigo-600">Harga</a>
        <a href="#testimoni" class="hover:text-indigo-600">Testimoni</a>
        <a href="#faq" class="hover:text-indigo-600">FAQ</a>
      </nav>
      <div class="flex items-center gap-2">
        <a href="#harga" class="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 sm:inline-flex">Masuk</a>
        <a href="#harga" class="inline-flex h-9 items-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700">Coba Gratis</a>
      </div>
    </div>
  </header>

  <section id="beranda" class="mesh relative overflow-hidden">
    <div class="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
      <div>
        <span class="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          Baru · Otomasi laporan mingguan
        </span>
        <h1 class="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl">
          Ruang kerja tim yang <span class="text-indigo-600">lebih ringan</span> dan menyenangkan
        </h1>
        <p class="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
          Kelola proyek, dokumen, dan komunikasi dalam satu tempat. Nimbus membantu tim kecil bergerak secepat tim besar.
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <a href="#harga" class="inline-flex h-12 items-center rounded-xl bg-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700">Mulai gratis 14 hari</a>
          <a href="#fitur" class="inline-flex h-12 items-center rounded-xl border border-slate-200 bg-white px-6 text-sm font-bold text-slate-700 hover:border-slate-300">Lihat fitur</a>
        </div>
        <p class="mt-8 text-sm font-medium text-slate-500">Dipercaya 2.400+ tim · Tanpa kartu kredit</p>
      </div>
      <div class="relative">
        <div class="rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-indigo-500/10">
          <div class="flex items-center justify-between">
            <span class="text-sm font-bold text-slate-800">Proyek · Peluncuran Q3</span>
            <span class="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Aktif</span>
          </div>
          <div class="mt-5 grid grid-cols-3 gap-3">
            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-3"><p class="text-xs text-slate-500">Tugas</p><p class="mt-1 text-xl font-bold text-slate-900">24</p></div>
            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-3"><p class="text-xs text-slate-500">Selesai</p><p class="mt-1 text-xl font-bold text-slate-900">18</p></div>
            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-3"><p class="text-xs text-slate-500">Anggota</p><p class="mt-1 text-xl font-bold text-slate-900">7</p></div>
          </div>
          <div class="mt-5 space-y-3">
            <div class="flex items-center gap-3 rounded-2xl border border-slate-200 p-3">
              <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-sm font-bold text-indigo-700">A</span>
              <div class="min-w-0 flex-1"><p class="truncate text-sm font-semibold text-slate-800">Rancang halaman harga</p><div class="mt-1.5 h-1.5 rounded-full bg-slate-100"><div class="h-1.5 w-3/4 rounded-full bg-indigo-500"></div></div></div>
            </div>
            <div class="flex items-center gap-3 rounded-2xl border border-slate-200 p-3">
              <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-100 text-sm font-bold text-pink-700">S</span>
              <div class="min-w-0 flex-1"><p class="truncate text-sm font-semibold text-slate-800">Tulis ulang onboarding</p><div class="mt-1.5 h-1.5 rounded-full bg-slate-100"><div class="h-1.5 w-2/5 rounded-full bg-pink-500"></div></div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="border-y border-slate-100 bg-white py-10">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-4 px-5 text-sm font-bold tracking-wide text-slate-400">
      <span>Dipercaya oleh</span><span>Arunika</span><span>Kopi Nusantara</span><span>Dekat Studio</span><span>Loka Travel</span><span>Bumi Tech</span>
    </div>
  </section>

  <section id="fitur" class="bg-slate-50 py-20">
    <div class="mx-auto max-w-6xl px-5">
      <div class="mx-auto max-w-2xl text-center">
        <p class="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Fitur Unggulan</p>
        <h2 class="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Semua yang tim butuhkan, tanpa kerumitan</h2>
        <p class="mt-4 text-slate-600">Tiga pilar utama yang membuat pekerjaan harian terasa jauh lebih ringan.</p>
      </div>
      <div class="mt-12 grid gap-5 md:grid-cols-3">
        <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">01</div>
          <h3 class="mt-5 text-lg font-bold text-slate-900">Papan tugas visual</h3>
          <p class="mt-2 text-sm leading-relaxed text-slate-600">Lihat progres setiap pekerjaan dalam satu pandangan dan pindahkan kartu dengan sekali seret.</p>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-500 text-white">02</div>
          <h3 class="mt-5 text-lg font-bold text-slate-900">Dokumen kolaboratif</h3>
          <p class="mt-2 text-sm leading-relaxed text-slate-600">Tulis catatan rapat, spesifikasi, dan panduan tim tanpa berpindah aplikasi.</p>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-white">03</div>
          <h3 class="mt-5 text-lg font-bold text-slate-900">Otomasi laporan</h3>
          <p class="mt-2 text-sm leading-relaxed text-slate-600">Ringkasan mingguan dikirim otomatis ke email dan ruang obrolan favoritmu.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="bg-slate-900 py-16 text-white">
    <div class="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 text-center sm:grid-cols-4">
      <div><p class="text-4xl font-extrabold text-indigo-400">2.400+</p><p class="mt-2 text-sm text-slate-400">Tim aktif</p></div>
      <div><p class="text-4xl font-extrabold text-pink-400">98%</p><p class="mt-2 text-sm text-slate-400">Kepuasan pengguna</p></div>
      <div><p class="text-4xl font-extrabold text-amber-400">36%</p><p class="mt-2 text-sm text-slate-400">Lebih cepat selesai</p></div>
      <div><p class="text-4xl font-extrabold text-emerald-400">24/7</p><p class="mt-2 text-sm text-slate-400">Dukungan tim</p></div>
    </div>
  </section>

  <section id="harga" class="py-20">
    <div class="mx-auto max-w-6xl px-5">
      <div class="mx-auto max-w-2xl text-center">
        <p class="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Paket Harga</p>
        <h2 class="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Harga sederhana, tanpa kejutan</h2>
        <p class="mt-4 text-slate-600">Pilih paket yang paling pas. Bisa berhenti kapan saja.</p>
      </div>
      <div class="mt-12 grid gap-6 lg:grid-cols-3">
        <div class="rounded-2xl border border-slate-200 bg-white p-7">
          <h3 class="text-lg font-bold text-slate-900">Starter</h3>
          <p class="mt-1 text-sm text-slate-500">Untuk proyek pribadi.</p>
          <p class="mt-5 text-4xl font-extrabold text-slate-900">Rp149 rb<span class="text-sm font-medium text-slate-500">/bulan</span></p>
          <ul class="mt-6 space-y-2.5 text-sm text-slate-600">
            <li>✓ 5 proyek aktif</li><li>✓ Anggota tanpa batas</li><li>✓ Dukungan email</li>
          </ul>
          <a href="#" class="mt-7 inline-flex h-11 w-full items-center justify-center rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:border-slate-300">Mulai Starter</a>
        </div>
        <div class="relative rounded-2xl border-2 border-indigo-600 bg-white p-7 shadow-xl shadow-indigo-600/10">
          <span class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-bold text-white">Paling Populer</span>
          <h3 class="text-lg font-bold text-slate-900">Profesional</h3>
          <p class="mt-1 text-sm text-slate-500">Untuk tim bertumbuh.</p>
          <p class="mt-5 text-4xl font-extrabold text-slate-900">Rp399 rb<span class="text-sm font-medium text-slate-500">/bulan</span></p>
          <ul class="mt-6 space-y-2.5 text-sm text-slate-600">
            <li>✓ 20 proyek aktif</li><li>✓ Otomasi laporan</li><li>✓ Analitik lanjutan</li><li>✓ Dukungan prioritas</li>
          </ul>
          <a href="#" class="mt-7 inline-flex h-11 w-full items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white hover:bg-indigo-700">Coba Gratis</a>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-7">
          <h3 class="text-lg font-bold text-slate-900">Enterprise</h3>
          <p class="mt-1 text-sm text-slate-500">Untuk organisasi besar.</p>
          <p class="mt-5 text-4xl font-extrabold text-slate-900">Custom</p>
          <ul class="mt-6 space-y-2.5 text-sm text-slate-600">
            <li>✓ Proyek tanpa batas</li><li>✓ SSO &amp; audit log</li><li>✓ Manajer akun khusus</li>
          </ul>
          <a href="#" class="mt-7 inline-flex h-11 w-full items-center justify-center rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:border-slate-300">Hubungi Sales</a>
        </div>
      </div>
    </div>
  </section>

  <section id="testimoni" class="bg-slate-50 py-20">
    <div class="mx-auto max-w-6xl px-5">
      <div class="mx-auto max-w-2xl text-center">
        <p class="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Testimoni</p>
        <h2 class="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Kata mereka yang sudah mencoba</h2>
      </div>
      <div class="mt-12 grid gap-5 md:grid-cols-3">
        <figure class="rounded-2xl border border-slate-200 bg-white p-6">
          <div class="text-sm tracking-widest text-amber-500">★★★★★</div>
          <blockquote class="mt-4 text-sm leading-relaxed text-slate-700">“Tim kami jadi jauh lebih teratur. Rapat mingguan sekarang hanya 15 menit karena semuanya sudah tercatat.”</blockquote>
          <figcaption class="mt-5 text-sm font-bold text-slate-900">Raka Pratama <span class="block text-xs font-medium text-slate-500">Founder, Kopi Nusantara</span></figcaption>
        </figure>
        <figure class="rounded-2xl border border-slate-200 bg-white p-6">
          <div class="text-sm tracking-widest text-amber-500">★★★★★</div>
          <blockquote class="mt-4 text-sm leading-relaxed text-slate-700">“Pindah ke Nimbus terasa seperti melepas beban. Semua orang langsung paham cara pakainya di hari pertama.”</blockquote>
          <figcaption class="mt-5 text-sm font-bold text-slate-900">Sinta Maharani <span class="block text-xs font-medium text-slate-500">Product Lead, Arunika</span></figcaption>
        </figure>
        <figure class="rounded-2xl border border-slate-200 bg-white p-6">
          <div class="text-sm tracking-widest text-amber-500">★★★★★</div>
          <blockquote class="mt-4 text-sm leading-relaxed text-slate-700">“Fitur otomasinya menghemat waktu saya hampir 4 jam setiap minggu. Sangat layak untuk tim kecil.”</blockquote>
          <figcaption class="mt-5 text-sm font-bold text-slate-900">Dimas Anggara <span class="block text-xs font-medium text-slate-500">Pemilik, Dekat Studio</span></figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section id="faq" class="py-20">
    <div class="mx-auto max-w-3xl px-5">
      <div class="text-center">
        <p class="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">FAQ</p>
        <h2 class="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Pertanyaan yang sering diajukan</h2>
      </div>
      <div class="mt-10 space-y-3">
        <details class="group rounded-2xl border border-slate-200 bg-white p-5" open>
          <summary class="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-900">Apakah ada uji coba gratis?<span class="text-indigo-600 group-open:rotate-45 transition">+</span></summary>
          <p class="mt-3 text-sm leading-relaxed text-slate-600">Ada. Semua paket mendapat uji coba gratis 14 hari tanpa perlu kartu kredit.</p>
        </details>
        <details class="group rounded-2xl border border-slate-200 bg-white p-5">
          <summary class="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-900">Bisakah paket diubah kapan saja?<span class="text-indigo-600 group-open:rotate-45 transition">+</span></summary>
          <p class="mt-3 text-sm leading-relaxed text-slate-600">Bisa. Upgrade atau downgrade langsung berlaku dan tagihan disesuaikan secara prorata.</p>
        </details>
        <details class="group rounded-2xl border border-slate-200 bg-white p-5">
          <summary class="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-900">Apakah data kami aman?<span class="text-indigo-600 group-open:rotate-45 transition">+</span></summary>
          <p class="mt-3 text-sm leading-relaxed text-slate-600">Ya. Data dienkripsi saat disimpan maupun dikirim, dengan cadangan harian otomatis.</p>
        </details>
      </div>
    </div>
  </section>

  <section class="pb-20">
    <div class="mx-auto max-w-6xl px-5">
      <div class="rounded-3xl bg-indigo-600 px-8 py-14 text-center text-white">
        <h2 class="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">Siap membuat pekerjaan tim lebih ringan?</h2>
        <p class="mx-auto mt-4 max-w-xl text-indigo-100">Mulai hari ini dan rasakan perbedaannya dalam seminggu pertama.</p>
        <a href="#" class="mt-8 inline-flex h-12 items-center rounded-xl bg-white px-7 text-sm font-bold text-indigo-700 hover:bg-indigo-50">Coba Gratis Sekarang</a>
      </div>
    </div>
  </section>

  <footer class="border-t border-slate-200 bg-white py-10">
    <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-sm text-slate-500 sm:flex-row">
      <span class="font-bold text-slate-800">Nimbus</span>
      <nav class="flex flex-wrap justify-center gap-6">
        <a href="#fitur" class="hover:text-slate-800">Fitur</a>
        <a href="#harga" class="hover:text-slate-800">Harga</a>
        <a href="#faq" class="hover:text-slate-800">FAQ</a>
      </nav>
      <span>© 2026 Nimbus. Contoh sampel DevInspo.</span>
    </div>
  </footer>
</body>
</html>`;

const SHOP_SAMPLE = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Racik — Kopi rumahan yang segar</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800&family=Nunito+Sans:wght@400;600;700&display=swap');
    body { font-family: 'Nunito Sans', ui-sans-serif, system-ui, sans-serif; background: #fffbf5; color: #2b1a10; }
    h1, h2, h3 { font-family: 'Nunito', ui-sans-serif, system-ui, sans-serif; }
  </style>
</head>
<body class="antialiased">
  <header class="border-b border-amber-900/10 bg-[#fffbf5]/90 backdrop-blur">
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
      <a href="#" class="flex items-center gap-2 text-lg font-extrabold text-amber-900"><span class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-600 text-white">R</span>Racik</a>
      <nav class="hidden items-center gap-7 text-sm font-semibold text-amber-900/70 md:flex"><a href="#produk">Produk</a><a href="#cerita">Cerita</a><a href="#ulasan">Ulasan</a><a href="#faq">Bantuan</a></nav>
      <a href="#produk" class="inline-flex h-9 items-center rounded-full bg-amber-700 px-4 text-sm font-bold text-white">Belanja</a>
    </div>
  </header>

  <section class="overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-emerald-50">
    <div class="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-2">
      <div>
        <span class="inline-flex rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-bold text-emerald-700">100% biji pilihan</span>
        <h1 class="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-amber-950 sm:text-5xl">Kopi rumahan yang <span class="text-amber-700">segar</span> setiap pagi</h1>
        <p class="mt-5 max-w-lg text-lg leading-relaxed text-amber-900/70">Biji kopi disangrai dalam batch kecil dan dikirim dalam 48 jam setelah disangrai. Wangi, segar, dan jujur.</p>
        <div class="mt-8 flex flex-wrap gap-3">
          <a href="#produk" class="inline-flex h-12 items-center rounded-full bg-amber-700 px-7 text-sm font-bold text-white shadow-lg shadow-amber-700/20">Lihat produk</a>
          <a href="#cerita" class="inline-flex h-12 items-center rounded-full border border-amber-900/15 bg-white px-7 text-sm font-bold text-amber-900">Cerita kami</a>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div class="rounded-3xl bg-amber-700 p-6 text-white shadow-xl"><p class="text-xs font-bold uppercase tracking-widest text-amber-200">Best seller</p><p class="mt-16 text-2xl font-extrabold">Gayo Natural</p><p class="mt-1 text-sm text-amber-100">Rp95 rb · 200 gr</p></div>
        <div class="mt-8 rounded-3xl bg-emerald-700 p-6 text-white shadow-xl"><p class="text-xs font-bold uppercase tracking-widest text-emerald-200">Baru</p><p class="mt-16 text-2xl font-extrabold">Kintamani</p><p class="mt-1 text-sm text-emerald-100">Rp105 rb · 200 gr</p></div>
      </div>
    </div>
  </section>

  <section id="cerita" class="py-20">
    <div class="mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-2">
      <div class="rounded-3xl bg-amber-100 p-10">
        <p class="text-6xl font-extrabold text-amber-700">12</p>
        <p class="mt-2 text-lg font-bold text-amber-950">petani mitra di seluruh Nusantara</p>
        <p class="mt-3 text-sm leading-relaxed text-amber-900/70">Kami membeli langsung dari petani dengan harga yang adil, lalu menyangrai setiap minggu di dapur kecil kami.</p>
      </div>
      <div>
        <p class="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">Cerita Kami</p>
        <h2 class="mt-3 text-3xl font-extrabold tracking-tight text-amber-950 sm:text-4xl">Dari kebun kecil, untuk cangkir di rumahmu</h2>
        <p class="mt-4 leading-relaxed text-amber-900/70">Racik dimulai dari kecintaan pada kopi yang jujur. Kami percaya kopi terbaik lahir dari hubungan baik dengan petani dan proses yang tidak terburu-buru.</p>
      </div>
    </div>
  </section>

  <section id="produk" class="bg-white py-20">
    <div class="mx-auto max-w-6xl px-5">
      <div class="mx-auto max-w-2xl text-center">
        <p class="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">Produk</p>
        <h2 class="mt-3 text-3xl font-extrabold tracking-tight text-amber-950 sm:text-4xl">Pilihan kopi favorit pelanggan</h2>
      </div>
      <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <article class="overflow-hidden rounded-3xl border border-amber-900/10 bg-amber-50">
          <div class="flex h-44 items-center justify-center bg-gradient-to-br from-amber-600 to-orange-700 text-5xl font-extrabold text-white/90">G</div>
          <div class="p-6"><h3 class="text-lg font-extrabold text-amber-950">Gayo Natural</h3><p class="mt-1 text-sm text-amber-900/65">Cokelat, rempah hangat, body tebal.</p><p class="mt-4 text-xl font-extrabold text-amber-800">Rp95 rb</p></div>
        </article>
        <article class="overflow-hidden rounded-3xl border border-amber-900/10 bg-amber-50">
          <div class="flex h-44 items-center justify-center bg-gradient-to-br from-emerald-600 to-teal-700 text-5xl font-extrabold text-white/90">K</div>
          <div class="p-6"><h3 class="text-lg font-extrabold text-amber-950">Kintamani Honey</h3><p class="mt-1 text-sm text-amber-900/65">Jeruk segar, aroma bunga, manis lembut.</p><p class="mt-4 text-xl font-extrabold text-amber-800">Rp105 rb</p></div>
        </article>
        <article class="overflow-hidden rounded-3xl border border-amber-900/10 bg-amber-50">
          <div class="flex h-44 items-center justify-center bg-gradient-to-br from-rose-600 to-pink-700 text-5xl font-extrabold text-white/90">T</div>
          <div class="p-6"><h3 class="text-lg font-extrabold text-amber-950">Toraja Sapan</h3><p class="mt-1 text-sm text-amber-900/65">Rempah gelap, herbal, aftertaste panjang.</p><p class="mt-4 text-xl font-extrabold text-amber-800">Rp110 rb</p></div>
        </article>
      </div>
    </div>
  </section>

  <section id="ulasan" class="bg-amber-50/70 py-20">
    <div class="mx-auto max-w-6xl px-5">
      <div class="mx-auto max-w-2xl text-center">
        <p class="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">Ulasan</p>
        <h2 class="mt-3 text-3xl font-extrabold tracking-tight text-amber-950 sm:text-4xl">Apa kata pelanggan</h2>
      </div>
      <div class="mt-12 grid gap-5 md:grid-cols-3">
        <figure class="rounded-3xl border border-amber-900/10 bg-white p-6"><div class="text-sm tracking-widest text-amber-500">★★★★★</div><blockquote class="mt-4 text-sm leading-relaxed text-amber-900/80">“Wanginya langsung tercium saat paket dibuka. Jadi langganan tiap bulan.”</blockquote><figcaption class="mt-4 text-sm font-bold text-amber-950">Nadia <span class="block text-xs font-medium text-amber-900/60">Bandung</span></figcaption></figure>
        <figure class="rounded-3xl border border-amber-900/10 bg-white p-6"><div class="text-sm tracking-widest text-amber-500">★★★★★</div><blockquote class="mt-4 text-sm leading-relaxed text-amber-900/80">“Kintamani-nya juara. Asamnya pas, tidak pahit berlebihan.”</blockquote><figcaption class="mt-4 text-sm font-bold text-amber-950">Yoga <span class="block text-xs font-medium text-amber-900/60">Yogyakarta</span></figcaption></figure>
        <figure class="rounded-3xl border border-amber-900/10 bg-white p-6"><div class="text-sm tracking-widest text-amber-500">★★★★★</div><blockquote class="mt-4 text-sm leading-relaxed text-amber-900/80">“Pengiriman cepat dan kemasannya rapi. Cocok untuk hadiah.”</blockquote><figcaption class="mt-4 text-sm font-bold text-amber-950">Laras <span class="block text-xs font-medium text-amber-900/60">Jakarta</span></figcaption></figure>
      </div>
    </div>
  </section>

  <section id="faq" class="py-20">
    <div class="mx-auto max-w-3xl px-5">
      <div class="text-center"><p class="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">Bantuan</p><h2 class="mt-3 text-3xl font-extrabold tracking-tight text-amber-950 sm:text-4xl">Pertanyaan umum</h2></div>
      <div class="mt-10 space-y-3">
        <details class="rounded-2xl border border-amber-900/10 bg-white p-5" open><summary class="cursor-pointer text-sm font-bold text-amber-950">Berapa lama pengiriman?</summary><p class="mt-3 text-sm leading-relaxed text-amber-900/70">Pesanan dikirim dalam 1×24 jam kerja dan tiba dalam 2–4 hari tergantung kota tujuan.</p></details>
        <details class="rounded-2xl border border-amber-900/10 bg-white p-5"><summary class="cursor-pointer text-sm font-bold text-amber-950">Apakah biji bisa digiling?</summary><p class="mt-3 text-sm leading-relaxed text-amber-900/70">Bisa. Pilih tingkat gilingan saat checkout: biji utuh, espresso, atau tubruk.</p></details>
        <details class="rounded-2xl border border-amber-900/10 bg-white p-5"><summary class="cursor-pointer text-sm font-bold text-amber-950">Bagaimana cara menyimpan kopi?</summary><p class="mt-3 text-sm leading-relaxed text-amber-900/70">Simpan di wadah kedap udara pada suhu ruang, jauh dari sinar matahari langsung.</p></details>
      </div>
    </div>
  </section>

  <section class="pb-20">
    <div class="mx-auto max-w-6xl px-5">
      <div class="rounded-3xl bg-gradient-to-r from-amber-700 to-orange-700 px-8 py-14 text-center text-white">
        <h2 class="text-3xl font-extrabold tracking-tight sm:text-4xl">Dapatkan promo 10% untuk pesanan pertama</h2>
        <p class="mx-auto mt-3 max-w-lg text-amber-100">Masukkan emailmu dan kami kirim kode promo plus tips menyeduh.</p>
        <div class="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row">
          <input type="email" placeholder="email@kamu.com" class="h-12 flex-1 rounded-full border-0 px-5 text-sm text-amber-950 outline-none" />
          <button class="h-12 rounded-full bg-white px-6 text-sm font-bold text-amber-800">Kirim kode</button>
        </div>
      </div>
    </div>
  </section>

  <footer class="border-t border-amber-900/10 py-10 text-center text-sm text-amber-900/60">
    <p><span class="font-extrabold text-amber-900">Racik</span> · Contoh sampel DevInspo UI</p>
  </footer>
</body>
</html>`;


const PORTFOLIO_SAMPLE = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Karya — Portofolio Desainer Produk &amp; Web</title>
  <meta name="description" content="Portofolio orisinal contoh DevInspo UI: karya pilihan, proses kerja, dan kontak untuk proyek desain produk digital." />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap');
    body { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; background: #08080f; color: #e7e7f2; }
    .display { font-family: 'Space Grotesk', 'Inter', sans-serif; }
    .glow { background: radial-gradient(circle at 75% 15%, rgba(56, 189, 248, 0.22), transparent 45%), radial-gradient(circle at 15% 85%, rgba(168, 85, 247, 0.18), transparent 45%); }
    .grid-lines { background-image: linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px); background-size: 56px 56px; }
  </style>
</head>
<body class="antialiased">
  <header class="sticky top-0 z-30 border-b border-white/10 bg-[#08080f]/80 backdrop-blur">
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
      <a href="#beranda" class="display text-lg font-bold tracking-tight text-white">Karya<span class="text-sky-400">.</span></a>
      <nav class="hidden items-center gap-7 text-sm text-zinc-400 md:flex">
        <a class="transition hover:text-white" href="#karya">Karya</a>
        <a class="transition hover:text-white" href="#proses">Proses</a>
        <a class="transition hover:text-white" href="#tentang">Tentang</a>
      </nav>
      <a href="#kontak" class="rounded-full bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-300">Hubungi saya</a>
    </div>
  </header>

  <section id="beranda" class="glow relative overflow-hidden">
    <div class="grid-lines absolute inset-0 opacity-60"></div>
    <div class="relative mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[1.1fr_0.9fr] md:py-28">
      <div>
        <span class="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-medium text-sky-200">Tersedia untuk proyek baru · 2026</span>
        <h1 class="display mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl">Mendesain produk digital yang terasa <span class="text-sky-400">sederhana</span>.</h1>
        <p class="mt-5 max-w-xl text-base leading-relaxed text-zinc-400">Saya Arka, desainer produk &amp; web yang membantu tim kecil mengubah ide rumit menjadi antarmuka yang jelas, cepat, dan enak dipakai.</p>
        <div class="mt-8 flex flex-wrap gap-3">
          <a href="#karya" class="rounded-xl bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300">Lihat karya pilihan</a>
          <a href="#kontak" class="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:border-sky-400/50 hover:text-sky-200">Ceritakan proyekmu</a>
        </div>
        <dl class="mt-10 grid max-w-md grid-cols-3 gap-4">
          <div><dt class="text-xs text-zinc-500">Pengalaman</dt><dd class="display mt-1 text-2xl font-bold text-white">8 thn</dd></div>
          <div><dt class="text-xs text-zinc-500">Proyek rilis</dt><dd class="display mt-1 text-2xl font-bold text-white">42+</dd></div>
          <div><dt class="text-xs text-zinc-500">Tim dilayani</dt><dd class="display mt-1 text-2xl font-bold text-white">17</dd></div>
        </dl>
      </div>
      <div class="relative hidden md:block">
        <div class="absolute -inset-6 rounded-[2rem] bg-sky-500/10 blur-2xl"></div>
        <div class="relative rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl">
          <div class="flex items-center gap-2">
            <span class="h-2.5 w-2.5 rounded-full bg-rose-400"></span>
            <span class="h-2.5 w-2.5 rounded-full bg-amber-300"></span>
            <span class="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
            <span class="ml-auto font-mono text-[10px] text-zinc-500">case-study.fig</span>
          </div>
          <div class="mt-4 rounded-2xl bg-gradient-to-br from-sky-500/25 via-violet-500/15 to-transparent p-5">
            <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-sky-200">Ringkasan proyek</p>
            <p class="display mt-2 text-2xl font-bold text-white">Alur onboarding 3 langkah</p>
            <div class="mt-5 space-y-2.5">
              <div class="h-2.5 w-4/5 rounded-full bg-white/25"></div>
              <div class="h-2.5 w-3/5 rounded-full bg-white/15"></div>
              <div class="h-2.5 w-2/3 rounded-full bg-white/10"></div>
            </div>
            <div class="mt-6 grid grid-cols-2 gap-3">
              <div class="rounded-xl border border-white/10 bg-black/20 p-3"><p class="text-[10px] text-zinc-400">Aktivasi</p><p class="display mt-1 text-xl font-bold text-emerald-300">+38%</p></div>
              <div class="rounded-xl border border-white/10 bg-black/20 p-3"><p class="text-[10px] text-zinc-400">Waktu tugas</p><p class="display mt-1 text-xl font-bold text-sky-300">-52%</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="karya" class="border-t border-white/10 py-20">
    <div class="mx-auto max-w-6xl px-5">
      <div class="max-w-2xl">
        <p class="font-mono text-xs uppercase tracking-[0.2em] text-sky-300">Karya pilihan</p>
        <h2 class="display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">Tiga proyek yang paling saya banggakan</h2>
        <p class="mt-3 text-sm leading-relaxed text-zinc-400">Setiap proyek dimulai dari masalah nyata pengguna, bukan dari tren visual semata.</p>
      </div>
      <div class="mt-10 grid gap-5 md:grid-cols-3">
        <article class="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-sky-400/40 hover:bg-white/[0.05]">
          <div class="flex h-36 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/30 to-indigo-500/10 font-mono text-xs text-sky-100">fintech · dashboard</div>
          <h3 class="display mt-4 text-lg font-semibold text-white">Lumbung — kas usaha kecil</h3>
          <p class="mt-2 text-sm leading-relaxed text-zinc-400">Aplikasi pencatatan kas untuk warung dengan alur satu tangan dan laporan mingguan otomatis.</p>
          <p class="mt-3 text-xs text-zinc-500">Riset pengguna · UI kit · Prototipe</p>
        </article>
        <article class="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-violet-400/40 hover:bg-white/[0.05]">
          <div class="flex h-36 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/30 to-fuchsia-500/10 font-mono text-xs text-violet-100">edtech · web app</div>
          <h3 class="display mt-4 text-lg font-semibold text-white">Pijar — kelas mikro</h3>
          <p class="mt-2 text-sm leading-relaxed text-zinc-400">Platform belajar berbasis potongan video lima menit dengan pengingat yang tidak mengganggu.</p>
          <p class="mt-3 text-xs text-zinc-500">Desain produk · Design system</p>
        </article>
        <article class="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-emerald-400/40 hover:bg-white/[0.05]">
          <div class="flex h-36 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/30 to-teal-500/10 font-mono text-xs text-emerald-100">kesehatan · mobile</div>
          <h3 class="display mt-4 text-lg font-semibold text-white">Sela — jurnal tidur</h3>
          <p class="mt-2 text-sm leading-relaxed text-zinc-400">Aplikasi jurnal tidur yang ramah aksesibilitas untuk pengguna lanjut usia dan keluarganya.</p>
          <p class="mt-3 text-xs text-zinc-500">Audit aksesibilitas · Mobile UI</p>
        </article>
      </div>
    </div>
  </section>

  <section id="proses" class="border-t border-white/10 py-20">
    <div class="mx-auto max-w-6xl px-5">
      <h2 class="display text-3xl font-bold tracking-tight text-white sm:text-4xl">Cara saya bekerja</h2>
      <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <span class="font-mono text-xs text-sky-300">01</span>
          <h3 class="display mt-3 text-base font-semibold text-white">Pahami masalah</h3>
          <p class="mt-2 text-sm leading-relaxed text-zinc-400">Wawancara singkat dengan pengguna dan pemangku kepentingan untuk menyepakati tujuan.</p>
        </div>
        <div class="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <span class="font-mono text-xs text-sky-300">02</span>
          <h3 class="display mt-3 text-base font-semibold text-white">Sketsa alur</h3>
          <p class="mt-2 text-sm leading-relaxed text-zinc-400">Eksplorasi cepat beberapa arah alur sebelum masuk ke detail visual.</p>
        </div>
        <div class="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <span class="font-mono text-xs text-sky-300">03</span>
          <h3 class="display mt-3 text-base font-semibold text-white">Bangun prototipe</h3>
          <p class="mt-2 text-sm leading-relaxed text-zinc-400">Komponen nyata yang bisa diuji dan diserahterimakan ke tim engineering.</p>
        </div>
        <div class="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <span class="font-mono text-xs text-sky-300">04</span>
          <h3 class="display mt-3 text-base font-semibold text-white">Uji &amp; poles</h3>
          <p class="mt-2 text-sm leading-relaxed text-zinc-400">Pengujian kegunaan singkat, perbaikan detail, lalu rilis bersama tim.</p>
        </div>
      </div>
    </div>
  </section>

  <section id="tentang" class="border-t border-white/10 py-20">
    <div class="mx-auto grid max-w-6xl items-center gap-10 px-5 md:grid-cols-[0.8fr_1.2fr]">
      <div class="rounded-3xl border border-white/10 bg-gradient-to-br from-sky-500/20 to-violet-500/10 p-8">
        <div class="display flex h-20 w-20 items-center justify-center rounded-2xl bg-sky-400 text-2xl font-bold text-slate-950">AK</div>
        <p class="display mt-5 text-xl font-semibold text-white">Arka Kurnia</p>
        <p class="mt-1 text-sm text-zinc-400">Desainer produk &amp; web · Jakarta</p>
      </div>
      <div>
        <p class="font-mono text-xs uppercase tracking-[0.2em] text-sky-300">Tentang</p>
        <h2 class="display mt-2 text-3xl font-bold tracking-tight text-white">Desain yang berpihak pada kejelasan</h2>
        <p class="mt-4 text-base leading-relaxed text-zinc-400">Delapan tahun terakhir saya bekerja bersama startup tahap awal dan tim produk internal. Saya percaya antarmuka yang baik tidak harus ramai — ia cukup jelas, konsisten, dan menghormati waktu penggunanya.</p>
        <ul class="mt-6 space-y-2.5 text-sm text-zinc-300">
          <li class="flex items-start gap-2"><span class="mt-1.5 h-1.5 w-1.5 rounded-full bg-sky-400"></span>Riset pengguna &amp; pemetaan alur</li>
          <li class="flex items-start gap-2"><span class="mt-1.5 h-1.5 w-1.5 rounded-full bg-sky-400"></span>Design system &amp; komponen React</li>
          <li class="flex items-start gap-2"><span class="mt-1.5 h-1.5 w-1.5 rounded-full bg-sky-400"></span>Audit aksesibilitas WCAG AA</li>
        </ul>
      </div>
    </div>
  </section>

  <section id="kontak" class="border-t border-white/10 py-20">
    <div class="mx-auto max-w-3xl px-5 text-center">
      <h2 class="display text-3xl font-bold tracking-tight text-white sm:text-4xl">Punya proyek yang ingin diwujudkan?</h2>
      <p class="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">Ceritakan tantangan dan tenggat waktumu. Saya biasanya membalas dalam satu hari kerja.</p>
      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <a href="mailto:halo@karya.example" class="rounded-xl bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300">Kirim email</a>
        <a href="#beranda" class="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:border-sky-400/50 hover:text-sky-200">Kembali ke atas</a>
      </div>
    </div>
  </section>

  <footer class="border-t border-white/10 py-10">
    <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-sm text-zinc-500 sm:flex-row">
      <p><span class="display font-semibold text-white">Karya.</span> Portofolio contoh DevInspo UI</p>
      <p>© 2026 Arka Kurnia</p>
    </div>
  </footer>
</body>
</html>`;

const EVENT_SAMPLE = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Rangkaian 2026 — Konferensi Kreator Digital</title>
  <meta name="description" content="Rangkaian 2026 adalah konferensi satu hari untuk desainer, developer, dan kreator: 12 sesi, 4 lokakarya, dan jaringan lintas disiplin." />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=Inter:wght@400;500;600&display=swap');
    body { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; background: #fffaf2; color: #1f1a14; }
    .display { font-family: 'Sora', 'Inter', sans-serif; }
    .sun { background: radial-gradient(circle at 80% 10%, rgba(249, 115, 22, 0.28), transparent 42%), radial-gradient(circle at 10% 80%, rgba(234, 88, 12, 0.16), transparent 45%); }
  </style>
</head>
<body class="antialiased">
  <header class="sticky top-0 z-30 border-b border-orange-900/10 bg-[#fffaf2]/85 backdrop-blur">
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
      <a href="#beranda" class="display text-lg font-extrabold tracking-tight text-orange-950">Rangkaian<span class="text-orange-500">/26</span></a>
      <nav class="hidden items-center gap-7 text-sm font-medium text-orange-950/70 md:flex">
        <a class="transition hover:text-orange-600" href="#pembicara">Pembicara</a>
        <a class="transition hover:text-orange-600" href="#jadwal">Jadwal</a>
        <a class="transition hover:text-orange-600" href="#tiket">Tiket</a>
        <a class="transition hover:text-orange-600" href="#faq">FAQ</a>
      </nav>
      <a href="#tiket" class="rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600">Ambil tiket</a>
    </div>
  </header>

  <section id="beranda" class="sun relative overflow-hidden">
    <div class="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-[1.15fr_0.85fr] md:py-28">
      <div>
        <span class="inline-flex items-center gap-2 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-700">Sabtu, 14 November 2026 · Bandung</span>
        <h1 class="display mt-6 text-4xl font-extrabold leading-[1.06] tracking-tight text-orange-950 sm:text-6xl">Temu kreator, temukan <span class="text-orange-500">ide berikutnya</span>.</h1>
        <p class="mt-5 max-w-xl text-base leading-relaxed text-orange-950/70">Satu hari penuh belajar bersama desainer, developer, penulis, dan pembuat konten yang membangun karya dari nol.</p>
        <div class="mt-8 flex flex-wrap gap-3">
          <a href="#tiket" class="rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600">Beli tiket sekarang</a>
          <a href="#jadwal" class="rounded-xl border border-orange-900/15 bg-white/60 px-5 py-3 text-sm font-semibold text-orange-950 transition hover:border-orange-500/50">Lihat jadwal sesi</a>
        </div>
        <div class="mt-10 grid max-w-lg grid-cols-3 gap-4">
          <div class="rounded-2xl border border-orange-900/10 bg-white/70 p-4"><p class="display text-2xl font-extrabold text-orange-950">12</p><p class="text-xs text-orange-950/60">sesi kurasi</p></div>
          <div class="rounded-2xl border border-orange-900/10 bg-white/70 p-4"><p class="display text-2xl font-extrabold text-orange-950">4</p><p class="text-xs text-orange-950/60">lokakarya praktik</p></div>
          <div class="rounded-2xl border border-orange-900/10 bg-white/70 p-4"><p class="display text-2xl font-extrabold text-orange-950">600</p><p class="text-xs text-orange-950/60">kursi tersedia</p></div>
        </div>
      </div>
      <div class="rounded-3xl border border-orange-900/10 bg-white/80 p-6 shadow-xl shadow-orange-900/10 backdrop-blur">
        <p class="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-orange-600">Hitungan mundur</p>
        <div class="mt-4 grid grid-cols-4 gap-2 text-center">
          <div class="rounded-xl bg-orange-500/10 py-4"><span class="display block text-2xl font-extrabold text-orange-950">42</span><span class="text-[10px] text-orange-950/60">hari</span></div>
          <div class="rounded-xl bg-orange-500/10 py-4"><span class="display block text-2xl font-extrabold text-orange-950">08</span><span class="text-[10px] text-orange-950/60">jam</span></div>
          <div class="rounded-xl bg-orange-500/10 py-4"><span class="display block text-2xl font-extrabold text-orange-950">27</span><span class="text-[10px] text-orange-950/60">menit</span></div>
          <div class="rounded-xl bg-orange-500/10 py-4"><span class="display block text-2xl font-extrabold text-orange-950">15</span><span class="text-[10px] text-orange-950/60">detik</span></div>
        </div>
        <div class="mt-6 border-t border-orange-900/10 pt-5">
          <p class="text-sm font-semibold text-orange-950">Lokakarya sudah termasuk</p>
          <p class="mt-1.5 text-sm leading-relaxed text-orange-950/65">Pilih satu dari empat lokakarya: desain antarmuka, motion, penulisan produk, atau arsitektur frontend.</p>
        </div>
      </div>
    </div>
  </section>

  <section id="pembicara" class="border-t border-orange-900/10 py-20">
    <div class="mx-auto max-w-6xl px-5">
      <p class="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange-600">Pembicara</p>
      <h2 class="display mt-2 text-3xl font-extrabold tracking-tight text-orange-950 sm:text-4xl">Belajar dari praktisi yang masih aktif berkarya</h2>
      <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <article class="rounded-2xl border border-orange-900/10 bg-white/70 p-5">
          <div class="display flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-lg font-bold text-white">NA</div>
          <h3 class="display mt-4 text-base font-bold text-orange-950">Nadia Ardhani</h3>
          <p class="text-xs font-medium text-orange-600">Product Designer</p>
          <p class="mt-2 text-sm leading-relaxed text-orange-950/65">Membangun design system lintas platform untuk aplikasi kesehatan.</p>
        </article>
        <article class="rounded-2xl border border-orange-900/10 bg-white/70 p-5">
          <div class="display flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-950 text-lg font-bold text-orange-100">BS</div>
          <h3 class="display mt-4 text-base font-bold text-orange-950">Bayu Saputra</h3>
          <p class="text-xs font-medium text-orange-600">Frontend Engineer</p>
          <p class="mt-2 text-sm leading-relaxed text-orange-950/65">Optimasi performa web untuk jutaan kunjungan bulanan.</p>
        </article>
        <article class="rounded-2xl border border-orange-900/10 bg-white/70 p-5">
          <div class="display flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-400 text-lg font-bold text-orange-950">ML</div>
          <h3 class="display mt-4 text-base font-bold text-orange-950">Maya Lestari</h3>
          <p class="text-xs font-medium text-orange-600">Content Designer</p>
          <p class="mt-2 text-sm leading-relaxed text-orange-950/65">Menulis mikro-kopi yang membuat antarmuka terasa manusiawi.</p>
        </article>
        <article class="rounded-2xl border border-orange-900/10 bg-white/70 p-5">
          <div class="display flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500 text-lg font-bold text-white">RP</div>
          <h3 class="display mt-4 text-base font-bold text-orange-950">Raka Pratama</h3>
          <p class="text-xs font-medium text-orange-600">Motion Designer</p>
          <p class="mt-2 text-sm leading-relaxed text-orange-950/65">Gerak mikro yang memperjelas, bukan sekadar mempercantik.</p>
        </article>
      </div>
    </div>
  </section>

  <section id="jadwal" class="border-t border-orange-900/10 py-20">
    <div class="mx-auto max-w-4xl px-5">
      <h2 class="display text-3xl font-extrabold tracking-tight text-orange-950 sm:text-4xl">Jadwal hari ini</h2>
      <ol class="mt-10 space-y-4">
        <li class="flex flex-col gap-2 rounded-2xl border border-orange-900/10 bg-white/70 p-5 sm:flex-row sm:items-center sm:gap-6">
          <span class="font-mono text-sm font-semibold text-orange-600 sm:w-24">08.30</span>
          <div><h3 class="display text-base font-bold text-orange-950">Registrasi &amp; kopi pagi</h3><p class="text-sm text-orange-950/65">Ambil lanyard, cek lokasi lokakarya, dan kenalan dengan peserta lain.</p></div>
        </li>
        <li class="flex flex-col gap-2 rounded-2xl border border-orange-900/10 bg-white/70 p-5 sm:flex-row sm:items-center sm:gap-6">
          <span class="font-mono text-sm font-semibold text-orange-600 sm:w-24">09.15</span>
          <div><h3 class="display text-base font-bold text-orange-950">Pembukaan: merancang untuk skala kecil</h3><p class="text-sm text-orange-950/65">Sesi utama bersama Nadia Ardhani tentang tim produk ramping.</p></div>
        </li>
        <li class="flex flex-col gap-2 rounded-2xl border border-orange-900/10 bg-white/70 p-5 sm:flex-row sm:items-center sm:gap-6">
          <span class="font-mono text-sm font-semibold text-orange-600 sm:w-24">11.00</span>
          <div><h3 class="display text-base font-bold text-orange-950">Paralel: 4 lokakarya praktik</h3><p class="text-sm text-orange-950/65">Pilih satu topik dan bawa pulang hasil kerja nyata dalam 90 menit.</p></div>
        </li>
        <li class="flex flex-col gap-2 rounded-2xl border border-orange-900/10 bg-white/70 p-5 sm:flex-row sm:items-center sm:gap-6">
          <span class="font-mono text-sm font-semibold text-orange-600 sm:w-24">14.15</span>
          <div><h3 class="display text-base font-bold text-orange-950">Sesi lintas disiplin</h3><p class="text-sm text-orange-950/65">Diskusi terbuka antara desain, engineering, dan konten.</p></div>
        </li>
        <li class="flex flex-col gap-2 rounded-2xl border border-orange-900/10 bg-white/70 p-5 sm:flex-row sm:items-center sm:gap-6">
          <span class="font-mono text-sm font-semibold text-orange-600 sm:w-24">17.00</span>
          <div><h3 class="display text-base font-bold text-orange-950">Pameran karya &amp; penutupan</h3><p class="text-sm text-orange-950/65">Peserta memamerkan hasil lokakarya dan berbagi umpan balik.</p></div>
        </li>
      </ol>
    </div>
  </section>

  <section id="tiket" class="border-t border-orange-900/10 py-20">
    <div class="mx-auto max-w-6xl px-5">
      <h2 class="display text-center text-3xl font-extrabold tracking-tight text-orange-950 sm:text-4xl">Pilih tiketmu</h2>
      <p class="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-orange-950/65">Harga sudah termasuk makan siang, kopi sepanjang hari, dan rekaman sesi utama.</p>
      <div class="mt-10 grid gap-5 md:grid-cols-3">
        <div class="rounded-2xl border border-orange-900/10 bg-white/70 p-6">
          <h3 class="display text-lg font-bold text-orange-950">Reguler</h3>
          <p class="mt-2"><span class="display text-3xl font-extrabold text-orange-950">Rp 275k</span><span class="text-sm text-orange-950/60"> / orang</span></p>
          <ul class="mt-5 space-y-2 text-sm text-orange-950/70">
            <li>Akses semua sesi utama</li>
            <li>Makan siang &amp; kopi</li>
            <li>Rekaman sesi</li>
          </ul>
          <a href="#faq" class="mt-6 block rounded-xl border border-orange-500/40 px-4 py-2.5 text-center text-sm font-semibold text-orange-700 transition hover:bg-orange-500/10">Pilih Reguler</a>
        </div>
        <div class="relative rounded-2xl border-2 border-orange-500 bg-orange-500/[0.06] p-6 shadow-xl shadow-orange-900/10">
          <span class="absolute -top-3 left-6 rounded-full bg-orange-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">Paling populer</span>
          <h3 class="display text-lg font-bold text-orange-950">Lokakarya</h3>
          <p class="mt-2"><span class="display text-3xl font-extrabold text-orange-950">Rp 425k</span><span class="text-sm text-orange-950/60"> / orang</span></p>
          <ul class="mt-5 space-y-2 text-sm text-orange-950/70">
            <li>Semua fasilitas Reguler</li>
            <li>1 lokakarya praktik pilihan</li>
            <li>Konsultasi karya 15 menit</li>
          </ul>
          <a href="#faq" class="mt-6 block rounded-xl bg-orange-500 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-orange-600">Pilih Lokakarya</a>
        </div>
        <div class="rounded-2xl border border-orange-900/10 bg-white/70 p-6">
          <h3 class="display text-lg font-bold text-orange-950">Tim</h3>
          <p class="mt-2"><span class="display text-3xl font-extrabold text-orange-950">Rp 1.5jt</span><span class="text-sm text-orange-950/60"> / 4 orang</span></p>
          <ul class="mt-5 space-y-2 text-sm text-orange-950/70">
            <li>Semua fasilitas Lokakarya</li>
            <li>Meja tim di area pameran</li>
            <li>Sesi foto tim</li>
          </ul>
          <a href="#faq" class="mt-6 block rounded-xl border border-orange-500/40 px-4 py-2.5 text-center text-sm font-semibold text-orange-700 transition hover:bg-orange-500/10">Pilih Tim</a>
        </div>
      </div>
    </div>
  </section>

  <section id="faq" class="border-t border-orange-900/10 py-20">
    <div class="mx-auto max-w-3xl px-5">
      <h2 class="display text-3xl font-extrabold tracking-tight text-orange-950 sm:text-4xl">Pertanyaan yang sering diajukan</h2>
      <div class="mt-8 space-y-3">
        <details class="group rounded-2xl border border-orange-900/10 bg-white/70 p-5" open>
          <summary class="display cursor-pointer text-base font-bold text-orange-950">Apakah tiket bisa dipindahkan?</summary>
          <p class="mt-2 text-sm leading-relaxed text-orange-950/70">Bisa. Nama peserta dapat diubah sampai 3 hari sebelum acara tanpa biaya tambahan.</p>
        </details>
        <details class="group rounded-2xl border border-orange-900/10 bg-white/70 p-5">
          <summary class="display cursor-pointer text-base font-bold text-orange-950">Apakah tersedia kelas untuk pemula?</summary>
          <p class="mt-2 text-sm leading-relaxed text-orange-950/70">Ya. Semua lokakarya punya jalur pemula dengan pendampingan langsung dari fasilitator.</p>
        </details>
        <details class="group rounded-2xl border border-orange-900/10 bg-white/70 p-5">
          <summary class="display cursor-pointer text-base font-bold text-orange-950">Bagaimana kebijakan pengembalian dana?</summary>
          <p class="mt-2 text-sm leading-relaxed text-orange-950/70">Pengembalian penuh tersedia hingga 7 hari sebelum acara. Setelah itu tiket dapat dialihkan.</p>
        </details>
      </div>
    </div>
  </section>

  <section class="border-t border-orange-900/10 py-20">
    <div class="mx-auto max-w-3xl px-5 text-center">
      <h2 class="display text-3xl font-extrabold tracking-tight text-orange-950 sm:text-4xl">Kursi terbatas — 600 peserta saja</h2>
      <p class="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-orange-950/65">Amankan tempatmu lebih awal dan dapatkan harga early bird hingga akhir bulan ini.</p>
      <a href="#tiket" class="mt-8 inline-flex rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-600">Ambil tiket sekarang</a>
    </div>
  </section>

  <footer class="border-t border-orange-900/10 py-10 text-center text-sm text-orange-950/60">
    <p><span class="display font-extrabold text-orange-950">Rangkaian/26</span> · Contoh sampel DevInspo UI</p>
  </footer>
</body>
</html>`;

const STUDIO_SAMPLE = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Loka Studio — Mitra Desain &amp; Pengembangan Web</title>
  <meta name="description" content="Loka Studio adalah studio digital kecil yang membantu merek tumbuh lewat identitas, situs web, dan produk digital yang terukur." />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Inter:wght@400;500;600&display=swap');
    body { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; background: #f7f6f2; color: #171717; }
    .display { font-family: 'Manrope', 'Inter', sans-serif; }
    .noise { background: radial-gradient(circle at 85% 10%, rgba(16, 185, 129, 0.2), transparent 42%), radial-gradient(circle at 5% 90%, rgba(20, 184, 166, 0.14), transparent 40%); }
  </style>
</head>
<body class="antialiased">
  <header class="sticky top-0 z-30 border-b border-black/[0.08] bg-[#f7f6f2]/85 backdrop-blur">
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
      <a href="#beranda" class="display flex items-center gap-2 text-lg font-extrabold tracking-tight text-zinc-900">
        <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">L</span>
        Loka Studio
      </a>
      <nav class="hidden items-center gap-7 text-sm font-medium text-zinc-600 md:flex">
        <a class="transition hover:text-emerald-700" href="#layanan">Layanan</a>
        <a class="transition hover:text-emerald-700" href="#karya">Karya</a>
        <a class="transition hover:text-emerald-700" href="#proses">Proses</a>
        <a class="transition hover:text-emerald-700" href="#kontak">Kontak</a>
      </nav>
      <a href="#kontak" class="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700">Mulai proyek</a>
    </div>
  </header>

  <section id="beranda" class="noise relative overflow-hidden">
    <div class="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <div class="max-w-3xl">
        <span class="inline-flex items-center gap-2 rounded-full border border-emerald-700/20 bg-emerald-600/10 px-3 py-1 text-xs font-semibold text-emerald-800">Studio digital independen · sejak 2019</span>
        <h1 class="display mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight text-zinc-900 sm:text-6xl">Merek yang jelas, situs yang bekerja untuk <span class="text-emerald-600">pertumbuhan</span>.</h1>
        <p class="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600">Kami tim kecil berisi lima orang — desainer, penulis, dan engineer — yang bekerja dekat dengan pendiri merek untuk merancang identitas dan situs web yang mudah dirawat.</p>
        <div class="mt-8 flex flex-wrap gap-3">
          <a href="#kontak" class="rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700">Jadwalkan diskusi</a>
          <a href="#karya" class="rounded-xl border border-black/10 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition hover:border-emerald-600/40 hover:text-emerald-800">Pelajari cara kerja kami</a>
        </div>
      </div>
      <div class="mt-16 grid gap-4 sm:grid-cols-3">
        <div class="rounded-2xl border border-black/[0.07] bg-white p-5">
          <p class="display text-3xl font-extrabold text-zinc-900">48</p>
          <p class="mt-1 text-sm text-zinc-500">merek dibantu sejak 2019</p>
        </div>
        <div class="rounded-2xl border border-black/[0.07] bg-white p-5">
          <p class="display text-3xl font-extrabold text-zinc-900">2,4×</p>
          <p class="mt-1 text-sm text-zinc-500">rata-rata kenaikan konversi</p>
        </div>
        <div class="rounded-2xl border border-black/[0.07] bg-white p-5">
          <p class="display text-3xl font-extrabold text-zinc-900">6–8</p>
          <p class="mt-1 text-sm text-zinc-500">minggu per proyek utama</p>
        </div>
      </div>
    </div>
  </section>

  <section id="layanan" class="border-t border-black/[0.07] py-20">
    <div class="mx-auto max-w-6xl px-5">
      <p class="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">Layanan</p>
      <h2 class="display mt-2 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">Tiga cara kami membantu merek tumbuh</h2>
      <div class="mt-10 grid gap-5 md:grid-cols-3">
        <article class="rounded-2xl border border-black/[0.07] bg-white p-6">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600/10 font-mono text-sm font-bold text-emerald-700">01</div>
          <h3 class="display mt-4 text-lg font-bold text-zinc-900">Identitas merek</h3>
          <p class="mt-2 text-sm leading-relaxed text-zinc-600">Nama, nada bicara, logo, warna, dan panduan visual yang konsisten di semua titik sentuh.</p>
        </article>
        <article class="rounded-2xl border border-black/[0.07] bg-white p-6">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600/10 font-mono text-sm font-bold text-emerald-700">02</div>
          <h3 class="display mt-4 text-lg font-bold text-zinc-900">Situs &amp; landing page</h3>
          <p class="mt-2 text-sm leading-relaxed text-zinc-600">Desain dan pengembangan situs cepat, ramah SEO, dan siap diperbarui tim internal.</p>
        </article>
        <article class="rounded-2xl border border-black/[0.07] bg-white p-6">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600/10 font-mono text-sm font-bold text-emerald-700">03</div>
          <h3 class="display mt-4 text-lg font-bold text-zinc-900">Produk digital</h3>
          <p class="mt-2 text-sm leading-relaxed text-zinc-600">Perancangan antarmuka aplikasi web custom beserta komponen desain yang terdokumentasi.</p>
        </article>
      </div>
    </div>
  </section>

  <section id="karya" class="border-t border-black/[0.07] py-20">
    <div class="mx-auto max-w-6xl px-5">
      <h2 class="display text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">Karya terbaru</h2>
      <div class="mt-10 grid gap-5 md:grid-cols-2">
        <article class="overflow-hidden rounded-2xl border border-black/[0.07] bg-white">
          <div class="flex h-44 items-center justify-center bg-gradient-to-br from-emerald-600 to-teal-500 font-mono text-xs font-semibold uppercase tracking-widest text-white/90">ruang kopi · situs</div>
          <div class="p-5">
            <h3 class="display text-lg font-bold text-zinc-900">Ruang Kopi — menu &amp; reservasi</h3>
            <p class="mt-2 text-sm leading-relaxed text-zinc-600">Situs kedai kopi dengan katalog menu digital dan pemesanan meja tanpa aplikasi tambahan.</p>
            <p class="mt-3 text-xs font-medium text-emerald-700">Konversi reservasi naik 31%</p>
          </div>
        </article>
        <article class="overflow-hidden rounded-2xl border border-black/[0.07] bg-white">
          <div class="flex h-44 items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-700 font-mono text-xs font-semibold uppercase tracking-widest text-white/90">arsip · identitas</div>
          <div class="p-5">
            <h3 class="display text-lg font-bold text-zinc-900">Arsip Nusantara — identitas baru</h3>
            <p class="mt-2 text-sm leading-relaxed text-zinc-600">Pembaruan identitas untuk platform arsip budaya dengan sistem tipografi dwibahasa.</p>
            <p class="mt-3 text-xs font-medium text-emerald-700">Peluncuran ulang dalam 7 minggu</p>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section id="proses" class="border-t border-black/[0.07] py-20">
    <div class="mx-auto max-w-6xl px-5">
      <div class="grid gap-10 md:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p class="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">Proses</p>
          <h2 class="display mt-2 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">Terstruktur, transparan, tanpa kejutan</h2>
          <p class="mt-4 text-sm leading-relaxed text-zinc-600">Setiap fase punya keluaran yang jelas dan jadwal demo mingguan bersama tim kamu.</p>
        </div>
        <ol class="space-y-4">
          <li class="flex gap-4 rounded-2xl border border-black/[0.07] bg-white p-5">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 font-mono text-xs font-bold text-white">1</span>
            <div><h3 class="display text-base font-bold text-zinc-900">Penemuan &amp; strategi</h3><p class="mt-1 text-sm leading-relaxed text-zinc-600">Workshop 2 jam untuk memetakan audiens, pesaing, dan tujuan bisnis.</p></div>
          </li>
          <li class="flex gap-4 rounded-2xl border border-black/[0.07] bg-white p-5">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 font-mono text-xs font-bold text-white">2</span>
            <div><h3 class="display text-base font-bold text-zinc-900">Desain &amp; validasi</h3><p class="mt-1 text-sm leading-relaxed text-zinc-600">Arah visual, wireframe, lalu prototipe klik yang diuji ke pengguna nyata.</p></div>
          </li>
          <li class="flex gap-4 rounded-2xl border border-black/[0.07] bg-white p-5">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 font-mono text-xs font-bold text-white">3</span>
            <div><h3 class="display text-base font-bold text-zinc-900">Bangun &amp; serah terima</h3><p class="mt-1 text-sm leading-relaxed text-zinc-600">Pengembangan situs, pelatihan tim, dan dokumentasi agar mudah dirawat.</p></div>
          </li>
        </ol>
      </div>
    </div>
  </section>

  <section class="border-t border-black/[0.07] py-20">
    <div class="mx-auto max-w-6xl px-5">
      <h2 class="display text-center text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">Kata klien kami</h2>
      <div class="mt-10 grid gap-5 md:grid-cols-2">
        <figure class="rounded-2xl border border-black/[0.07] bg-white p-6">
          <blockquote class="text-base leading-relaxed text-zinc-700">“Tim Loka memahami bisnis kami lebih dalam daripada agensi besar yang pernah kami pakai. Hasilnya situs yang benar-benar dipakai pelanggan.”</blockquote>
          <figcaption class="mt-4 text-sm font-semibold text-zinc-900">Sinta Rahmawati <span class="font-normal text-zinc-500">· Pendiri Ruang Kopi</span></figcaption>
        </figure>
        <figure class="rounded-2xl border border-black/[0.07] bg-white p-6">
          <blockquote class="text-base leading-relaxed text-zinc-700">“Komunikasinya jelas, tenggat tepat, dan serah terima rapi. Tim kami bisa memperbarui halaman sendiri tanpa bantuan developer.”</blockquote>
          <figcaption class="mt-4 text-sm font-semibold text-zinc-900">Dimas Prasetyo <span class="font-normal text-zinc-500">· Kepala Operasi Arsip Nusantara</span></figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section id="kontak" class="border-t border-black/[0.07] py-20">
    <div class="mx-auto max-w-3xl px-5 text-center">
      <h2 class="display text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">Siap memulai proyek berikutnya?</h2>
      <p class="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-600">Kami hanya menerima dua proyek utama per bulan agar setiap klien mendapat perhatian penuh.</p>
      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <a href="mailto:halo@loka.example" class="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700">Kirim brief singkat</a>
        <a href="#beranda" class="rounded-xl border border-black/10 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition hover:border-emerald-600/40 hover:text-emerald-800">Kembali ke atas</a>
      </div>
    </div>
  </section>

  <footer class="border-t border-black/[0.07] py-10">
    <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-sm text-zinc-500 sm:flex-row">
      <p><span class="display font-bold text-zinc-900">Loka Studio</span> · Contoh sampel DevInspo UI</p>
      <p>© 2026 Loka Studio</p>
    </div>
  </footer>
</body>
</html>`;

export const INSPIRE_SAMPLES: InspireSample[] = [
  {
    id: "saas",
    label: "Contoh SaaS",
    fileName: "nimbus-saas.html",
    category: "SaaS",
    description: "Landing page produk SaaS dengan hero bersih, fitur, harga, dan testimoni.",
    accent: ["#6366f1", "#ec4899"],
    html: SAAS_SAMPLE,
  },
  {
    id: "toko",
    label: "Contoh Toko",
    fileName: "racik-kopi.html",
    category: "E-commerce",
    description: "Etalase kedai kopi hangat lengkap dengan katalog menu dan cerita brand.",
    accent: ["#92400e", "#f59e0b"],
    html: SHOP_SAMPLE,
  },
  {
    id: "portofolio",
    label: "Contoh Portofolio",
    fileName: "karya-portofolio.html",
    category: "Portofolio",
    description: "Portofolio desainer bertema gelap: karya pilihan, proses, dan CTA kontak.",
    accent: ["#0ea5e9", "#a855f7"],
    html: PORTFOLIO_SAMPLE,
  },
  {
    id: "acara",
    label: "Contoh Acara",
    fileName: "rangkaian-event.html",
    category: "Acara",
    description: "Halaman konferensi dengan pembicara, jadwal, tiket bertingkat, dan FAQ.",
    accent: ["#f97316", "#f59e0b"],
    html: EVENT_SAMPLE,
  },
  {
    id: "studio",
    label: "Contoh Agensi",
    fileName: "loka-studio.html",
    category: "Agensi",
    description: "Profil studio digital: layanan, karya, proses kerja, dan testimoni klien.",
    accent: ["#059669", "#0f766e"],
    html: STUDIO_SAMPLE,
  },
];
