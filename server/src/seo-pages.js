/**
 * Konstanta URL SEO bersama (frontend + Express + sitemap).
 *
 * Sengaja dibuat sebagai modul ESM murni TANPA import apa pun (tidak ada fs/db/config)
 * supaya:
 * - bisa di-bundle Vite ke client maupun `dist/ssr/entry-server.js`, dan
 * - aman diimpor dari `server/src/sitemap.js` di shared hosting tanpa butuh folder `src/`.
 *
 * Sumber data lengkap konten ada di `src/data/rental-items.js` dan `src/data/areas.js`.
 * Sinkronisasi slug dijaga oleh unit test `src/data/__tests__/rental-items.spec.js`.
 */

export const RENTAL_ITEM_SLUGS = [
  'sewa-sound-system',
  'sewa-lighting',
  'sewa-rigging',
  'sewa-tenda',
  'sewa-kursi-futura',
  'sewa-alat-pesta',
  'sewa-panggung',
  'sewa-led-screen',
  'sewa-genset',
  'sewa-barikade',
  'jasa-dekorasi',
  'event-organizer',
]

/* Alias URL populer (mis. orang mengetik /layanan/rental-sound-system/banjarnegara)
   diarahkan 301 ke slug canonical agar tidak membuat konten duplikat.
   Jangan tambahkan slug layanan lama (*-wonosobo) ke sini. */
export const RENTAL_ITEM_ALIASES = {
  'rental-sound-system': 'sewa-sound-system',
  'sewa-sound': 'sewa-sound-system',
  'rental-sound': 'sewa-sound-system',
  'rental-lighting': 'sewa-lighting',
  'sewa-lampu-panggung': 'sewa-lighting',
  'rental-lampu-panggung': 'sewa-lighting',
  'rental-rigging': 'sewa-rigging',
  'sewa-truss': 'sewa-rigging',
  'rental-truss': 'sewa-rigging',
  'sewa-rigging-truss': 'sewa-rigging',
  'rental-tenda': 'sewa-tenda',
  'sewa-tenda-roder': 'sewa-tenda',
  'sewa-tenda-sarnafil': 'sewa-tenda',
  'sewa-tenda-pernikahan': 'sewa-tenda',
  'rental-kursi-futura': 'sewa-kursi-futura',
  'sewa-kursi': 'sewa-kursi-futura',
  'rental-kursi': 'sewa-kursi-futura',
  'rental-alat-pesta': 'sewa-alat-pesta',
  'sewa-meja-kursi': 'sewa-alat-pesta',
  'rental-meja-kursi': 'sewa-alat-pesta',
  'sewa-perlengkapan-pesta': 'sewa-alat-pesta',
  'rental-panggung': 'sewa-panggung',
  'sewa-panggung-modular': 'sewa-panggung',
  'rental-panggung-modular': 'sewa-panggung',
  'rental-led-screen': 'sewa-led-screen',
  'sewa-videotron': 'sewa-led-screen',
  'rental-videotron': 'sewa-led-screen',
  'sewa-led': 'sewa-led-screen',
  'rental-genset': 'sewa-genset',
  'sewa-generator': 'sewa-genset',
  'rental-generator': 'sewa-genset',
  'rental-barikade': 'sewa-barikade',
  'dekorasi-custom': 'jasa-dekorasi',
  'sewa-dekorasi': 'jasa-dekorasi',
  'dekorasi-wedding': 'jasa-dekorasi',
  eo: 'event-organizer',
  'jasa-eo': 'event-organizer',
  'rental-eo': 'event-organizer',
}

export const AREA_SLUGS = [
  'wonosobo',
  'banjarnegara',
  'purwokerto',
  'purbalingga',
  'kebumen',
  'cilacap',
  'temanggung',
  'magelang',
  'purworejo',
]

/** 5 halaman layanan regional lama yang tetap dipertahankan URL-nya. */
export const LEGACY_SERVICE_SLUGS = [
  'sewa-sound-system-wonosobo',
  'sewa-tenda-alat-pesta-wonosobo',
  'sewa-perlengkapan-event-wonosobo',
  'dekorasi-custom-wonosobo',
  'event-organizer-wonosobo',
]

export const STATIC_PUBLIC_PATHS = [
  '/',
  '/layanan',
  '/pricelist',
  '/wilayah',
  '/project',
  '/about',
  '/invoice',
]

const AREA_SLUG_SET = new Set(AREA_SLUGS)
const ITEM_SLUG_SET = new Set(RENTAL_ITEM_SLUGS)
const LEGACY_SERVICE_SLUG_SET = new Set(LEGACY_SERVICE_SLUGS)
const STATIC_PUBLIC_SET = new Set(STATIC_PUBLIC_PATHS)

/** Kembalikan slug item canonical dari slug atau alias; kosong bila tidak dikenal. */
export function canonicalRentalItemSlug(value) {
  const slug = String(value || '')
    .trim()
    .toLowerCase()
  if (ITEM_SLUG_SET.has(slug)) return slug
  return RENTAL_ITEM_ALIASES[slug] || ''
}

/** URL canonical halaman induk item, mis. /layanan/sewa-sound-system. */
export function canonicalItemHubPath(itemSlug) {
  const canonical = canonicalRentalItemSlug(itemSlug)
  return canonical ? `/layanan/${canonical}` : ''
}

/** URL canonical halaman item per daerah, mis. /layanan/sewa-sound-system/banjarnegara. */
export function canonicalRentalAreaPath(itemSlug, areaSlug) {
  const canonical = canonicalRentalItemSlug(itemSlug)
  const area = String(areaSlug || '')
    .trim()
    .toLowerCase()
  if (!canonical || !AREA_SLUG_SET.has(area)) return ''
  return `/layanan/${canonical}/${area}`
}

/**
 * Bila pathname `/layanan/...` menggunakan alias atau format non-canonical,
 * kembalikan URL canonical untuk redirect 301. Mengembalikan '' bila tidak perlu.
 */
export function canonicalServiceRedirect(pathname) {
  const clean = String(pathname || '').replace(/\/+$/, '')
  if (!clean) return ''
  const parts = clean.split('/').filter(Boolean)
  if (String(parts[0] || '').toLowerCase() !== 'layanan') return ''

  if (parts.length === 2) {
    const lower = parts[1].toLowerCase()
    // Slug layanan lama tetap di URL-nya sendiri (hanya normalisasi huruf besar).
    if (LEGACY_SERVICE_SLUG_SET.has(lower)) {
      const target = `/layanan/${lower}`
      return target !== clean ? target : ''
    }
    const hub = canonicalItemHubPath(lower)
    return hub && hub !== clean ? hub : ''
  }

  if (parts.length === 3) {
    const target = canonicalRentalAreaPath(parts[1], parts[2])
    return target && target !== clean ? target : ''
  }

  return ''
}

/**
 * Normalisasi URL publik umum (trailing slash, index.html, kapitalisasi path
 * konten, dan alias /layanan) untuk redirect 301 di Express maupun router SPA.
 * Mengembalikan '' bila URL sudah canonical.
 */
export function canonicalPublicRedirect(pathname) {
  const raw = String(pathname || '')
  if (!raw.startsWith('/')) return ''
  if (raw.startsWith('/api/') || raw.startsWith('/media/')) return ''

  const clean = raw.replace(/\/+$/, '') || '/'
  const lastSegment = clean.split('/').pop() || ''
  if (lastSegment.includes('.') && lastSegment !== 'index.html') return ''
  if (clean === '/index.html' || clean === '/dist' || clean === '/dist/index.html') return '/'

  if (/^\/(layanan|wilayah)(\/|$)/i.test(clean)) {
    const lowered = clean.toLowerCase()
    const serviceTarget = canonicalServiceRedirect(lowered)
    const target = serviceTarget || lowered
    return target !== raw ? target : ''
  }

  if (clean !== raw) return clean
  return ''
}

/**
 * Status HTTP yang tepat untuk halaman SSR publik:
 * - 200 untuk rute valid (termasuk /admin yang memang noindex),
 * - 404 untuk slug tidak dikenal, kombinasi item×area tidak valid, proyek yang
 *   tidak ditemukan, atau path sembarang (mencegah soft-404 di Google Search Console).
 */
export function resolvePublicRouteStatus(pathname, { projectMissing = false } = {}) {
  const clean = String(pathname || '/').replace(/\/+$/, '') || '/'
  if (clean === '/admin' || clean.startsWith('/admin/')) return 200
  if (STATIC_PUBLIC_SET.has(clean)) return 200

  if (clean.startsWith('/layanan/')) {
    const parts = clean.slice('/layanan/'.length).split('/')
    if (parts.length === 1) {
      return LEGACY_SERVICE_SLUG_SET.has(parts[0]) || ITEM_SLUG_SET.has(parts[0]) ? 200 : 404
    }
    if (parts.length === 2) {
      return canonicalRentalAreaPath(parts[0], parts[1]) === clean ? 200 : 404
    }
    return 404
  }

  if (clean.startsWith('/wilayah/')) {
    const slug = clean.slice('/wilayah/'.length)
    return AREA_SLUG_SET.has(slug) ? 200 : 404
  }

  if (clean.startsWith('/project/')) {
    return clean.slice('/project/'.length) && !projectMissing ? 200 : 404
  }

  return 404
}
