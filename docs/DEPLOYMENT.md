# Catatan deploy

## Mode satu origin (direkomendasikan)

Jalankan `npm run build`, lalu `npm start`. Express menyajikan hasil **SSR** dari `dist/ssr` sekaligus
aset `dist/` dan API `/api` serta `/media`, sehingga tidak perlu CORS dan cookie serta CSRF bekerja
optimal. `npm run build` wajib dijalankan sebelum upload/deploy karena `npm start` hanya menjalankan
server.

Reverse proxy (Nginx/Cloudflare) harus meneruskan header `Host`, `X-Forwarded-Proto`, dan
`X-Forwarded-For`. Set `TRUST_PROXY=true` dan `NODE_ENV=production`.

## Environment production

```env
PORT=3510
NODE_ENV=production
SITE_URL=https://restuproduction.com
TRUST_PROXY=true

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=restupro
DB_PASSWORD=password-mysql-yang-kuat
DB_NAME=restupro

# Hanya untuk bootstrap admin pertama; hapus setelah tabel admins terisi.
ADMIN_USERNAME=yogaa
ADMIN_PASSWORD_HASH=scrypt$...
```

Database dan tabel (`settings`, `projects`, `media`, `media_folders`, `admins`, `wa_clicks`,
`testimonials`) dibuat otomatis saat server pertama kali berjalan. Kolom `media.folder` dan tabel
`media_folders` (untuk folder kosong) juga ditambahkan otomatis pada instalasi lama tanpa menghapus
data. User MySQL harus punya hak `CREATE DATABASE`, `CREATE TABLE`, `ALTER`, `SELECT`, `INSERT`,
`UPDATE`, dan `DELETE`.

Akun admin tersimpan di tabel `admins` dan login memakai **username** (bukan email). Saat tabel masih
kosong, server memindahkan kredensial dari `ADMIN_USERNAME` + `ADMIN_PASSWORD_HASH` ke database, lalu
variabel tersebut tidak dipakai lagi. Kelola akun dengan:

```bash
npm run admin -- list
npm run admin -- add yogaa
npm run admin -- password yogaa
npm run admin -- rename yogaa yogaa2
```

## Shared hosting (cPanel / hPanel)

Shared hosting **hanya bisa dipakai kalau ada fitur Node.js** (mis. _Setup Node.js App_ di cPanel
atau _Node.js_ di hPanel). Kalau host hanya menyediakan PHP/static, aplikasi Express ini tidak bisa
berjalan — `dist/` saja tidak cukup karena API, admin, dan media butuh Node + MySQL.

Langkah umum:

1. Buat database MySQL lewat panel dengan nama `restupro`, lalu buat user dan beri hak pada database
   itu (`CREATE`, `SELECT`, `INSERT`, `UPDATE`, `DELETE`). Hak `CREATE DATABASE` dan `REFERENCES`
   **tidak diperlukan**; aplikasi sudah menangani keduanya.
2. Upload **folder `dist/` apa adanya** dan folder `server/` (struktur tetap, **tidak dibongkar**):

   ```
   public_html/
     .htaccess
     dist/
       index.html               # template SSR saja — jangan diakses langsung sebagai halaman
       assets/
       images/
       robots.txt
       ssr/
         entry-server.js        # bundle SSR (hanya JS, tanpa kopi public/)
     server/
       app.js                   # startup CommonJS wrapper
       package.json             # { "type": "commonjs", dependencies: ... }
       src/
         package.json           # { "type": "module" } — WAJIB ikut ter-upload!
         app.js                 # Express + static dist/ + 301 canonical + 404 status
         seo-pages.js           # daftar slug item/area + redirect + status HTTP
         sitemap.js             # sitemap.xml dinamis (141 URL statis/SEO + proyek published)
         pricelist-data.js      # default & validasi pricelist (dipakai server + frontend)
         business-hours.js      # parser jam buka untuk schema & tampilan
         wa-tracking-rules.js   # aturan tracking klik WA tanpa PII (pure, tanpa import luar)
         wa-analytics.js        # penyimpanan & agregasi statistik klik WA
         testimonials.js        # CRUD testimoni klien
         ssr.js                 # render SSR dari dist/index.html + dist/ssr/entry-server.js
         ...
   ```

   Aplikasi **selalu** memakai `public_html/dist/` sebagai satu-satunya root aset dan
   `public_html/dist/index.html` sebagai template SSR. Server tidak lagi membaca `index.html` yang
   dibongkar ke `public_html/` karena file bongkar lama berisi `<title>` dan canonical beranda.
   Isi `dist/` cukup di-upload **apa adanya** — tidak perlu dibongkar atau dipindahkan.
   - Salin `docs/public_html.htaccess` ke **`public_html/.htaccess`**. File ini:
     - menyajikan `/assets/...`, `/images/...` (termasuk `.webp`), `/favicon.ico`,
       `/robots.txt` **langsung dari `dist/` oleh Apache**, tanpa mengubah URL dan tanpa
       membongkar folder `dist/`;
     - menambahkan cache panjang untuk aset ber-hash + kompresi teks, dan `no-cache` untuk HTML SSR;
     - memblokir HTTP untuk `dist/ssr`, `server/`, `.env`, dump SQL, arsip, dan `package.json`;
     - meneruskan semua halaman (`/`, `/layanan/...`, `/wilayah/...`, `/project/...`, `/pricelist`),
       `/api`, `/media`, dan `/sitemap.xml` ke Passenger/Express (SSR).
       Gabungkan dengan blok "CLOUDLINUX PASSENGER CONFIGURATION" yang sudah ada; jangan hapus blok
       tersebut. **Hapus** aturan SPA catch-all lama (`RewriteRule . /index.html [L]`) bila ada.
   - `docs/public_html-static.htaccess` disediakan **hanya untuk preview tanpa Node**. Mode itu
     menghilangkan SSR (HTML pertama kosong, metadata per halaman hilang) dan mematikan `/api` +
     `/admin`, jadi jangan dipakai di produksi.
   - **Wajib bersih-bersih sisa bongkar lama** di `/home/restupro/public_html/`:
     hapus `index.html`, `assets/`, `images/`, `ssr/`, `sitemap.xml` (file statis lama), serta file
     build lama lain di root `public_html/`. Kalau `public_html/index.html` masih ada, web server bisa
     menyajikannya untuk `/` atau URL direktori sehingga halaman tampil dengan title/canonical beranda.
   - Jangan upload `node_modules/` dari komputer Windows ke Linux dan jangan upload `server/.env`
     produksi tanpa sengaja menimpa konfigurasi hosting.
   - **Penting untuk SSR:** pastikan `public_html/dist/ssr/entry-server.js` ikut ter-upload.

3. Di panel Node.js: app root = folder **`server`** (`public_html/server`), startup file = **`app.js`**
   (satu level dengan `server/package.json`), versi Node 20+.
   Panel biasanya menyuntik variabel `PORT`; nilai ini menang atas `server/.env`.
   `STATIC_DIR` tidak perlu diisi (default otomatis `public_html/dist`).
4. Isi environment variables lewat panel: `NODE_ENV=production`, `SITE_URL=https://restuproduction.com`,
   `TRUST_PROXY=true`, `DB_*`, dan `ADMIN_USERNAME` + `ADMIN_PASSWORD_HASH` untuk bootstrap pertama.
5. Jalankan **NPM Install di folder `server/`** (atau `npm install --omit=dev` setelah `cd server`),
   lalu restart app dan cek `/api/health`. Pastikan respons JSON `capabilities` memuat
   `"ssr"`, `"sitemap-dynamic"`, `"seo-item-area"`, `"wa-tracking"`, `"pricelist"`,
   `"testimonials"`, dan `"gbp-extras"`.

Catatan khusus shared hosting:

- `server/app.js` sengaja CommonJS karena LiteSpeed/cPanel memuat startup file dengan `require()`.
  Kode aplikasi tetap ESM di `server/src/` (folder ini punya `package.json` sendiri bertipe `module`).
- Wajib HTTPS: saat `NODE_ENV=production`, cookie admin memakai atribut `Secure`.
- Panel bisa me-restart proses kapan saja. Sesi admin disimpan di memory, jadi admin mungkin perlu
  login ulang setelah restart. Pakai satu instance saja (session belum bersama antar instance).
- `max_allowed_packet` MySQL di shared hosting sering kecil. Kalau upload video gagal, turunkan
  `MAX_VIDEO_MB` atau minta host menaikkannya.
- Pastikan ukuran/memori plan cukup untuk `sharp` saat mengompres gambar. HEIC/HEIF memakai
  `heic-convert` (libheif-js) sebelum dikompres, dan SVG dirasterisasi ke WebP.
- Isi proyek berupa HTML yang sudah dibersihkan dengan whitelist; editor hanya mengizinkan format
  teks, tautan, daftar, dan kutipan. Tidak perlu `'unsafe-inline'` tambahan di CSP.

## Migrasi dari penyimpanan JSON lama

Jika masih punya `server/data/content.json` dan `server/data/uploads/`:

```bash
npm run migrate --prefix server
```

Skrip ini menyalin pengaturan, proyek, dan blob media ke MySQL. File lama sengaja tidak dihapus
sebagai backup.

## Yang perlu diperhatikan

- Seluruh data runtime ada di MySQL. Backup cukup dengan `mysqldump -u restupro -p restupro > backup.sql`.
- File upload disimpan sebagai `LONGBLOB` di tabel `media`, jadi tidak perlu volume/filesystem persisten untuk upload.
- Folder media hanya metadata path (`media.folder`, mis. `Event/Wedding 2026`), bukan folder fisik. Folder kosong disimpan di `media_folders`. Ganti nama folder memakai `UPDATE ... CONCAT/SUBSTRING` sehingga URL file tidak berubah.
- `server/data/` hanya berisi backup legacy dan sudah masuk `.gitignore`.
- Perbarui `SITE_URL`, canonical default, dan `public/robots.txt` jika domain berubah, lalu jalankan
  `npm run build` ulang agar template HTML ikut diperbarui.
- `/sitemap.xml` disajikan **dinamis** oleh Express (`server/src/sitemap.js`) dengan cache 1 jam:
  beranda + `/layanan` + `/pricelist` + 5 layanan lama + 12 halaman induk item
  (`/layanan/<itemSlug>`) + `/wilayah` + 9 halaman wilayah (`/wilayah/<areaSlug>`) +
  **108 halaman item × wilayah** (`/layanan/<itemSlug>/<areaSlug>`) + `/project` + `/about` +
  `/invoice` (= 141 URL statis) + semua proyek berstatus `published` otomatis masuk
  (produksi saat ini: 145 URL). Proyek baru tidak perlu ditambahkan manual.
- Daftar slug item, alias URL (`rental-*`, `sewa-truss`, dll.), dan slug area ada di
  **`server/src/seo-pages.js`** (dari situ router Vue, redirect 301, status HTTP, dan sitemap membaca
  sumber yang sama). Saat menambah area atau item baru, tambahkan slug di file itu dan data kontennya
  di `src/data/rental-items.js` / `src/data/areas.js`, lalu jalankan `npm run build` dan upload ulang
  `dist/` + `server/src/seo-pages.js`.
- **Canonical & status HTTP:**
  - URL canonical selalu `sewa-*` untuk item rental (mis. `/layanan/sewa-sound-system/banjarnegara`).
  - Alias populer seperti `/layanan/rental-sound-system/banjarnegara`, `/layanan/sewa-truss/banjarnegara`,
    trailing slash (`/layanan/.../`), atau huruf kapital dijawab **301** ke URL canonical.
  - URL tidak dikenal (`/layanan/salah`, `/wilayah/jakarta`, kombinasi item×area tidak valid, proyek
    dihapus) dijawab **HTTP 404** dengan `<meta name="robots" content="noindex, nofollow">` sehingga
    tidak menjadi _soft-404_ di Search Console.
  - `/dist/index.html` dan `/index.html` di-redirect **301 ke `/`**. `dist/ssr/` diblokir dari HTTP.
- **Fitur baru pasca-deploy (Batch 2 & 3):**
  - **Statistik klik WhatsApp.** Klik tombol WA dari situs dicatat ke tabel `wa_clicks` lewat
    `POST /api/track/wa`. Yang disimpan **hanya** halaman (tanpa query/hash), posisi tombol, item,
    wilayah, kategori referrer (`google`/`internal`/`social`/`direct`/`other`), dan jenis perangkat.
    **Tidak ada IP, nama, nomor HP, atau URL referrer lengkap** yang disimpan. Data dibaca di
    `/admin` → tab **Statistik WA** (`GET /api/admin/analytics/wa`), otomatis dibersihkan setelah
    180 hari. Route ini memakai rate limit sendiri (30 request / 10 menit / IP) di atas rate limit
    `/api` global.
  - **Pricelist.** `/pricelist` menampilkan paket per kategori yang diedit di `/admin` → tab
    **Pricelist** (disimpan di `settings.pricelist`). Harga default sengaja kosong sehingga
    tampil “Sesuai kebutuhan” + tombol minta penawaran — isi nominal hanya bila benar-benar
    ditetapkan. Halaman ini juga memuat simulator paket 3 langkah (jenis acara → jumlah tamu &
    venue → kota) yang menghasilkan brief WhatsApp.
  - **Testimoni.** Dikelola di `/admin` → tab **Testimoni** (tabel `testimonials`). Hanya testimoni
    asli yang boleh diinput; bintang pada kartu adalah HTML biasa dan **tidak** ada
    `AggregateRating`/`Review` self-serving di schema `LocalBusiness`.
  - **Google Business Profile.** Isi **Jam buka** (`Mo-Sa 08:00-17:00` atau
    `Senin-Sabtu 08.00-17.00`) dan **tautan ulasan Google** di `/admin` → tab **Kontak**. Jam hanya
    dimasukkan ke JSON-LD bila formatnya valid; biarkan kosong bila belum dipastikan. Peta di
    bagian kontak dimuat **setelah** pengunjung menekan tombol (click-to-load) — CSP `frame-src`
    sudah mengizinkan `maps.google.com`.
- `public/sitemap.xml` sudah dihapus agar request `/sitemap.xml` masuk ke Express, bukan ditangkap
  web server sebagai file statis. Saat deploy, **hapus juga `public_html/sitemap.xml` lama** di
  hosting; kalau tidak, file lama itu bisa menutupi route dinamis.
- `robots.txt` sudah memblokir `/admin`, `/api/`, `/data/`, `/server/`, `/ssr/`, dan `dist/ssr`.

## Checklist verifikasi setelah deploy (curl / browser)

```bash
# 1. Server jalan & kode versi terbaru termuat
curl -s https://restuproduction.com/api/health

# 2. Sitemap dinamis aktif (berisi URL item × area baru, bukan file lama)
curl -s https://restuproduction.com/sitemap.xml | head -n 20

# 3. SSR per halaman: title & canonical harus spesifik (BUKAN canonical "/" atau title beranda)
curl -s https://restuproduction.com/project | grep -E "<title>|canonical"
curl -s https://restuproduction.com/layanan/sewa-sound-system/banjarnegara | grep -E "<title>|canonical|<h1"

# 4. Alias & non-canonical -> 301 ke canonical
curl -I https://restuproduction.com/layanan/rental-sound-system/banjarnegara

# 5. Halaman tidak dikenal -> 404 + noindex (bukan 200)
curl -i https://restuproduction.com/layanan/sewa-sound-system/yogyakarta | head -n 20
```

### Masalah yang pernah terjadi di shared hosting (dan solusinya)

- **`Cannot use import statement outside a module` pada `server/src/app.js`**:
  file `server/src/package.json` berisi `{"type":"module"}` tidak ikut ter-upload. Upload file itu ke
  `/home/restupro/public_html/server/src/package.json`, lalu `touch server/tmp/restart.txt`.
- **`Cannot find package 'sanitize-html' imported from ...`**:
  dependency Node belum terpasang di folder `server`. Jalankan:
  `cd /home/restupro/public_html/server && npm install --omit=dev`, lalu restart Passenger.
- **`/project` (atau halaman dalam lain) menampilkan title & canonical beranda dengan konten kosong**:
  penyebabnya hampir selalu salah satu dari:
  1. `public_html/index.html` atau `assets/` hasil bongkar lama masih ada → hapus.
  2. `.htaccess` masih memiliki SPA catch-all `RewriteRule . /index.html [L]` atau rewrite halaman ke
     `/dist/index.html` → ganti dengan `docs/public_html.htaccess` terbaru.
  3. `dist/ssr/entry-server.js` belum ter-upload atau server lama belum di-restart → pastikan file ada
     dan jalankan `touch server/tmp/restart.txt`.
- Sesuaikan `max_allowed_packet` MySQL bila ingin mengunggah video besar (bawaan MySQL umumnya
  64 MB; batas aplikasi saat ini 60 MB per video).
