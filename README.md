# Restu Production

Website sewa perlengkapan event berbasis **Vue 3 + Vite** di frontend dan **Node.js + Express** di backend.

## Fitur

- Beranda dengan sistem desain editorial, carousel perlengkapan scroll-snap, dan animasi masuk yang ringan.
- Halaman **`/project`** + detail proyek bergaya artikel dengan galeri dan lightbox.
- Panel admin **`/admin`** untuk kelola proyek, upload media (JPG/PNG/WebP/GIF/AVIF/HEIC/SVG dikompres otomatis ke WebP), editor konten rich text (tebal, miring, tautan, daftar, kutipan), serta mengubah nomor telepon dan media sosial.
- Media mendukung unggah banyak file sekaligus, **unggah folder** (termasuk drag & drop folder beserta subfoldernya), **buat folder** (termasuk folder kosong), **pindah media antar-folder** (pilih banyak item lalu tarik ke folder seperti Google Drive), breadcrumb folder, serta **ganti nama file/folder** dan hapus folder kosong. Folder hanyalah path virtual di database, jadi tautan `/media/:filename` tetap stabil.
- Semua konfirmasi dan input memakai **dialog bertema** di dalam aplikasi (bukan `window.confirm`/`prompt` bawaan browser). Pemilih media di editor proyek dan pemilih sampul juga menelusuri folder yang sama dengan panel Media.
- Proyek baru/ubah dibuka di **halaman editor penuh** (`/admin/projects/new` dan `/admin/projects/:id/edit`) dengan kolom tulis lebar, panel detail di samping, dan pemilih media — bukan lagi drawer.
- Penyimpanan memakai **MySQL** (database `restupro`): pengaturan, proyek, media sebagai blob, **dan akun admin**.
- SEO: halaman dirender **SSR** oleh Express (`dist/ssr`) sehingga judul, meta, JSON-LD, katalog, area layanan, dan FAQ sudah ada di HTML pertama; canonical + OpenGraph/Twitter per rute, `robots.txt`, dan `sitemap.xml`.
- Halaman layanan regional: sound system, tenda & alat pesta, perlengkapan event/panggung/lighting, dekorasi custom, dan **EO/event organizer** — lengkap dengan area layanan Wonosobo, Barlingmascakeb, Kedu, serta Jawa Tengah/Solo Raya.
- Halaman **`/wilayah`** dan halaman per kota/kabupaten (`/wilayah/wonosobo`, `/wilayah/banjarnegara`, `/wilayah/purwokerto`, dst.) untuk SEO lokal: kata kunci seperti *sewa sound system Wonosobo*, *sewa kursi futura Wonosobo*, dan *EO Wonosobo* diarahkan ke layanan lalu kembali ke beranda. Daftar area ada di `src/data/areas.js` dan setiap halaman punya FAQ + schema Breadcrumb/Service sendiri.
- Mode gelap, navigasi responsif, lazy loading gambar, dan fallback bila API belum tersedia.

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
src/            frontend Vue (components, views, router, utils)
server/         Express API, auth, MySQL, upload & kompresi
  src/db.js     pool koneksi + skema tabel MySQL
  data/         backup legacy content.json + uploads/ (tidak dipakai runtime, gitignore)
scripts/dev.js  menjalankan Vite + Express bersamaan
public/         favicon, robots.txt, sitemap.xml, gambar statis
```

## Keamanan (ringkas)

- Sesi httpOnly + `SameSite=Strict` + `Secure` di production, token disimpan ter-hash di memory.
- CSRF: header khusus, pemeriksaan Origin/Referer, dan token CSRF per sesi.
- Rate limiting login & API, `scrypt` untuk kata sandi, timing-safe comparison.
- Upload: validasi magic bytes, batas ukuran, nama acak, kompresi WebP, metadata dihapus; HEIC/HEIF didekode dulu, SVG dirasterisasi agar tidak menyimpan script.
- Konten proyek disimpan sebagai HTML yang dibersihkan dengan whitelist (`strong`, `em`, `a`, daftar, kutipan, dsb.) sebelum disimpan dan saat dibaca.
- Header: CSP, nosniff, frame-ancestors none, Referrer-Policy, Permissions-Policy, HSTS.
- Data admin dan blob media tidak pernah disajikan langsung sebagai file sistem; akses media hanya lewat endpoint `/media/:filename` yang tervalidasi.
- Query MySQL memakai prepared statement; nama database divalidasi sebelum dipakai dalam DDL.

## Dokumentasi tambahan

- [`docs/ASSETS_NEEDED.md`](./docs/ASSETS_NEEDED.md) — daftar gambar yang perlu Anda sediakan sendiri.
- [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) — catatan deploy & environment.

## Warna brand

Biru `#4081f2`, merah `#f23d4c`, font Inter (teks) dan Poppins (judul).
