# Restu Production

Website sewa perlengkapan event berbasis **Vue 3 + Vite** di frontend dan **Node.js + Express** di backend.

## Fitur

- Beranda dengan sistem desain editorial, carousel perlengkapan scroll-snap, dan animasi masuk yang ringan.
- Halaman **`/project`** + detail proyek bergaya artikel dengan galeri dan lightbox.
- Panel admin **`/admin`** untuk kelola proyek, upload media (JPG/PNG/WebP/GIF/AVIF/HEIC/SVG dikompres otomatis ke WebP), editor konten rich text (tebal, miring, tautan, daftar, kutipan), mengubah nomor telepon dan media sosial, mengelola **pricelist**, **testimoni klien**, serta melihat **statistik klik WhatsApp**.
- Media mendukung unggah banyak file sekaligus, **unggah folder** (termasuk drag & drop folder beserta subfoldernya), **buat folder** (termasuk folder kosong), **pindah media antar-folder** (pilih banyak item lalu tarik ke folder seperti Google Drive), breadcrumb folder, serta **ganti nama file/folder** dan hapus folder kosong. Folder hanyalah path virtual di database, jadi tautan `/media/:filename` tetap stabil.
- Semua konfirmasi dan input memakai **dialog bertema** di dalam aplikasi (bukan `window.confirm`/`prompt` bawaan browser). Pemilih media di editor proyek dan pemilih sampul juga menelusuri folder yang sama dengan panel Media.
- Proyek baru/ubah dibuka di **halaman editor penuh** (`/admin/projects/new` dan `/admin/projects/:id/edit`) dengan kolom tulis lebar, panel detail di samping, dan pemilih media — bukan lagi drawer.
- Penyimpanan memakai **MySQL** (database `restupro`): pengaturan, proyek, media sebagai blob, **dan akun admin**.
- SEO: halaman dirender **SSR** oleh Express (`dist/ssr`) sehingga judul, meta, JSON-LD, katalog, area layanan, dan FAQ sudah ada di HTML pertama; canonical + OpenGraph/Twitter per rute, `robots.txt`, dan `sitemap.xml` dinamis (halaman statis + semua halaman layanan/wilayah + proyek published).
- Halaman layanan regional: sound system, tenda & alat pesta, perlengkapan event/panggung/lighting, dekorasi custom, dan **EO/event organizer** — lengkap dengan area layanan Wonosobo, Barlingmascakeb, Kedu, serta Jawa Tengah/Solo Raya.
- **120 halaman SEO item** (`src/data/rental-items.js` + `server/src/seo-pages.js`): 12 halaman induk perlengkapan (`/layanan/sewa-sound-system`, `/layanan/sewa-lighting`, `/layanan/sewa-rigging`, `/layanan/sewa-tenda`, `/layanan/sewa-kursi-futura`, `/layanan/sewa-alat-pesta`, `/layanan/sewa-panggung`, `/layanan/sewa-led-screen`, `/layanan/sewa-genset`, `/layanan/sewa-barikade`, `/layanan/jasa-dekorasi`, `/layanan/event-organizer`) dan **108 halaman item × wilayah** (`/layanan/<itemSlug>/<areaSlug>`, mis. `/layanan/sewa-sound-system/banjarnegara`) untuk 9 kabupaten/kota. Semuanya saling tertaut lewat `/layanan`, halaman wilayah, halaman induk item, dan footer, serta otomatis masuk `sitemap.xml`.
- **Canonical & anti soft-404**: alias populer (`/layanan/rental-sound-system/banjarnegara`, `sewa-truss`, `sewa-videotron`, dst.), huruf kapital, dan trailing slash dijawab **301** ke slug canonical `sewa-*`. URL tidak dikenal atau kombinasi item×area tidak valid dijawab **HTTP 404 + `noindex`** (bukan diarahkan ke beranda). `/admin` tetap HTTP 200 dengan `noindex`.
- Halaman **`/wilayah`** dan halaman per kota/kabupaten (`/wilayah/wonosobo`, `/wilayah/banjarnegara`, `/wilayah/purwokerto`, dst.) untuk SEO lokal: kata kunci seperti _sewa sound system Wonosobo_, _sewa kursi futura Wonosobo_, dan _EO Wonosobo_ terhubung ke halaman item × wilayah terkait dan kembali ke beranda. Daftar area ada di `src/data/areas.js` dan setiap halaman punya FAQ + schema Breadcrumb/Service sendiri.
- Mode gelap, navigasi responsif, lazy loading gambar, dan fallback bila API belum tersedia.
- **`/pricelist`**: daftar paket & harga per kategori (sound system, tenda, kursi, alat pesta, lighting, panggung, LED, rigging, genset, barikade, dekorasi, EO) yang diedit di **Admin → Pricelist**. Harga kosong menampilkan “Sesuai kebutuhan” + tombol minta penawaran WA, dan tersedia **simulator paket 3 langkah** (jenis acara → jumlah tamu & venue → kota) yang menghasilkan brief WhatsApp siap kirim.
- **Testimoni klien** dikelola di **Admin → Testimoni**: tampil di halaman layanan/item/wilayah sesuai layanan & kota, dengan bintang HTML biasa (tanpa `AggregateRating`/`Review` self-serving di schema) dan tombol “Beri Ulasan di Google”.
- **Statistik klik WhatsApp** di **Admin → Statistik WA**: halaman, posisi tombol, item/wilayah, kategori referrer, dan perangkat — **tanpa PII** (tidak ada IP, nama, nomor HP, atau URL referrer lengkap).
- **Blok “Proyek yang Pernah Kami Kerjakan”** otomatis di halaman layanan/item/wilayah, memilih proyek yang relevan dan memberi label jujur bila belum ada dokumentasi untuk kota/item tersebut.
- **Google Business Profile**: jam buka (format `Mo-Sa 08:00-17:00` atau `Senin-Sabtu 08.00-17.00`) ikut ke JSON-LD hanya bila valid, tombol ulasan Google, serta peta Google Maps yang baru dimuat setelah pengunjung menekan tombol (click-to-load, ramah privasi & performa).
- **Sticky bar WhatsApp** khusus layar kecil yang muncul setelah pengunjung menggulir dan menyesuaikan konteks halaman (paket yang dilihat, kota, dll.).

## Menjalankan

```bash
npm install
npm run setup:server          # install dependency Express

cp server/.env.example server/.env
# isi DB_USER / DB_PASSWORD
# database `restupro` beserta tabelnya dibuat otomatis saat server pertama kali jalan
# akun admin dibuat dari ADMIN_USERNAME + ADMIN_PASSWORD_HASH saat tabel admins masih kosong

npm run migrate --prefix server  # opsional: pindahkan data lama dari server/data/content.json
npm run dev:full                 # Vite :5173 + Express :3510
```

Buka http://localhost:5173. Panel admin di http://localhost:5173/admin.

Mode terpisah:

```bash
npm run dev        # hanya frontend (butuh API berjalan untuk data proyek)
npm run dev:api    # hanya backend
```

### Akun admin

Akun admin disimpan di tabel MySQL `admins`, bukan lagi di `.env`, dan login memakai **username**
(bukan email). Variabel `ADMIN_USERNAME` dan `ADMIN_PASSWORD_HASH`/`ADMIN_PASSWORD` hanya dipakai
**sekali** saat tabel masih kosong (bootstrap).

```bash
cd server
npm run admin -- list                          # lihat daftar admin
npm run admin -- add yogaa                     # tambah admin (password ditanyakan)
npm run admin -- password                      # ganti password (auto pilih satu-satunya admin)
npm run admin -- password yogaa                # ganti password admin tertentu
npm run admin -- rename yogaa yogaa2           # ganti username
npm run admin -- remove yogaa                  # tidak bisa menghapus admin terakhir
```

Hash scrypt juga bisa dibuat terpisah dengan `npm run hash-password`, lalu disalin ke kolom
`password_hash`. Password minimal 12 karakter. Sesi aktif tetap berlaku hingga kedaluwarsa atau
server di-restart setelah ganti password.

## Build & produksi

```bash
npm run build                  # build client ke dist/ + bundle SSR ke dist/ssr/
npm start                      # Express menyajikan dist/ (SSR + API) di satu origin
# Untuk shared hosting wajib yang punya fitur Node.js — lihat docs/DEPLOYMENT.md
```

Untuk shared hosting Passenger/LiteSpeed, upload folder `dist/` apa adanya ke `public_html/dist/`
(**tanpa dibongkar**) beserta folder `server/` ke `public_html/server/`, lalu pasang
`docs/public_html.htaccess` sebagai `public_html/.htaccess` (pertahankan blok `CLOUDLINUX PASSENGER
CONFIGURATION` bawaan cPanel dan hapus SPA catch-all `RewriteRule . /index.html`).

- Server Express **hanya** memakai `public_html/dist/` sebagai root aset dan `dist/index.html` sebagai
  template SSR — tidak lagi membaca `index.html` hasil bongkar di root `public_html/`. Hapus sisa
  bongkar lama di `public_html/` (`index.html`, `assets/`, `images/`, `ssr/`, `sitemap.xml` statis, dst.).
- `.htaccess` me-rewrite file statis yang ada di `dist/` secara internal (URL tetap `/assets/...`,
  `/images/...`, `/robots.txt`) dan meneruskan semua halaman, `/api`, `/media`, serta `/sitemap.xml` ke
  Express untuk SSR. Jangan rewrite halaman ke `/dist/index.html` secara statis.
- Pastikan `server/src/package.json` (`{"type":"module"}`) ikut ter-upload, jalankan
  `npm install --omit=dev` di dalam folder `server/`, lalu restart Passenger
  (`touch server/tmp/restart.txt`). Detail lengkap & checklist verifikasi ada di `docs/DEPLOYMENT.md`.

`npm run build` menjalankan `vite build` lalu `vite build --config vite.ssr.config.js`. Jika bundle
SSR tidak ada atau gagal dimuat, Express otomatis kembali menyajikan shell SPA dari `dist/index.html`
sehingga situs tetap hidup. Untuk memastikan SSR aktif, cek bahwa HTML awal (mis. `curl`) sudah berisi
teks layanan/FAQ, bukan hanya `<div id="app"></div>`.

Pastikan `NODE_ENV=production`, `SITE_URL=https://restuproduction.com`, `TRUST_PROXY=true` bila
di belakang reverse proxy, kredensial `DB_*` benar, dan sudah ada minimal satu baris di tabel
`admins`. Untuk bootstrap pertama, isi `ADMIN_USERNAME` + `ADMIN_PASSWORD_HASH` di `.env`, jalankan
server sekali, lalu hapus keduanya.

## Struktur singkat

```
src/                    frontend Vue (components, views, router, utils)
  data/rental-items.js  konten 12 item & generator halaman item × wilayah (108 URL)
  data/areas.js         9 wilayah layanan & jangkauan kecamatan
  utils/simulator.js    mesin rekomendasi paket 3 langkah (murni, teruji)
  utils/related-projects.js  pemilihan proyek relevan + label jujur saat fallback
  utils/testimonials.js pemilihan testimoni per layanan/wilayah
  utils/track-wa.js     listener klik WhatsApp (kirim payload tanpa PII ke /api/track/wa)
server/                 Express API, auth, MySQL, upload & kompresi
  src/db.js             pool koneksi + skema tabel MySQL (settings, projects, media, wa_clicks, testimonials)
  src/seo-pages.js      slug canonical/alias, redirect 301, & status HTTP bersama (client + server)
  src/sitemap.js        sitemap.xml dinamis (141 URL statis/SEO + proyek published)
  src/pricelist-data.js default & validasi pricelist (dipakai server & frontend)
  src/business-hours.js parser jam buka → JSON-LD `openingHoursSpecification` + teks Indonesia
  src/wa-tracking-rules.js  aturan tracking klik WA tanpa PII (pure, tanpa import luar)
  src/wa-analytics.js   penyimpanan & agregasi statistik klik WA
  src/testimonials.js   CRUD testimoni klien
  data/                 backup legacy content.json + uploads/ (tidak dipakai runtime, gitignore)
scripts/dev.js          menjalankan Vite + Express bersamaan
public/                 favicon, robots.txt, gambar statis .png + .webp (sitemap.xml dilayani Express)
```

## Keamanan (ringkas)

- Sesi httpOnly + `SameSite=Strict` + `Secure` di production, token disimpan ter-hash di memory.
- CSRF: header khusus, pemeriksaan Origin/Referer, dan token CSRF per sesi.
- Rate limiting login & API, `scrypt` untuk kata sandi, timing-safe comparison.
- Upload: validasi magic bytes, batas ukuran, nama acak, kompresi WebP, metadata dihapus; HEIC/HEIF didekode dulu, SVG dirasterisasi agar tidak menyimpan script.
- Konten proyek disimpan sebagai HTML yang dibersihkan dengan whitelist (`strong`, `em`, `a`, daftar, kutipan, dsb.) sebelum disimpan dan saat dibaca.
- Header: CSP, nosniff, frame-ancestors none, Referrer-Policy, Permissions-Policy, HSTS.
- Data admin dan blob media tidak pernah disajikan langsung sebagai file sistem; akses media hanya lewat endpoint `/media/:filename` yang tervalidasi.
- Analitik WhatsApp **tanpa PII**: hanya path (tanpa query/hash), posisi tombol, slug item/wilayah, kategori referrer kasar, dan jenis perangkat; tidak ada IP, nama, nomor HP, atau URL referrer lengkap. Rate limit 30 klik / 10 menit / IP disimpan di memory saja.
- Query MySQL memakai prepared statement; nama database divalidasi sebelum dipakai dalam DDL.

## Dokumentasi tambahan

- [`docs/ASSETS_NEEDED.md`](./docs/ASSETS_NEEDED.md) — daftar gambar yang perlu Anda sediakan sendiri.
- [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) — catatan deploy & environment.

## Warna brand

Biru `#4081f2`, merah `#f23d4c`, font Inter (teks) dan Poppins (judul).
