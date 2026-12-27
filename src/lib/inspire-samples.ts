/**
 * Built-in sample sources for Mode Inspirasi ("Contoh"). They are original
 * DevInspo demo pages (not third-party templates) so users can try every
 * control before pasting their own open-source code.
 */
export interface InspireSample {
  id: string;
  label: string;
  fileName: string;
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

export const INSPIRE_SAMPLES: InspireSample[] = [
  { id: "saas", label: "Contoh SaaS", fileName: "nimbus-saas.html", html: SAAS_SAMPLE },
  { id: "toko", label: "Contoh Toko", fileName: "racik-kopi.html", html: SHOP_SAMPLE },
];
