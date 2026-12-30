import {
  AREA_SLUGS,
  RENTAL_ITEM_SLUGS,
  canonicalRentalItemSlug,
} from './seo-pages.js'

/**
 * Aturan pelacakan klik WhatsApp — PURE & tanpa import eksternal/DB.
 *
 * Prinsip privasi:
 * - TIDAK menyimpan IP, nomor HP pengunjung, user-agent lengkap, maupun URL referrer mentah.
 * - Path disimpan TANPA query string dan hash (sehingga ?utm=/token tidak ikut tersimpan).
 * - Referrer diklasifikasikan menjadi 5 kategori kasar saja.
 */
export const WA_REFERRER_TYPES = ['google', 'internal', 'social', 'direct', 'other']
export const WA_DEVICES = ['mobile', 'tablet', 'desktop']

const ITEM_SLUG_SET = new Set(RENTAL_ITEM_SLUGS)
const AREA_SLUG_SET = new Set(AREA_SLUGS)
const REFERRER_SET = new Set(WA_REFERRER_TYPES)
const DEVICE_SET = new Set(WA_DEVICES)

const SOCIAL_DOMAINS = [
  'instagram.com',
  'facebook.com',
  'fb.com',
  'fb.watch',
  'tiktok.com',
  'twitter.com',
  'x.com',
  't.co',
  'youtube.com',
  'youtu.be',
  'wa.me',
  'whatsapp.com',
  'linkedin.com',
  'lnkd.in',
  'threads.net',
  't.me',
  'telegram.me',
]

/**
 * Klasifikasikan URL referrer menjadi kategori kasar.
 * Fungsi ini bisa dipakai di browser (sehingga URL referrer mentah bahkan tidak perlu dikirim).
 */
export function classifyReferrer(referrer, currentOrigin = 'https://restuproduction.com') {
  const raw = String(referrer || '').trim()
  if (!raw) return 'direct'
  try {
    const url = new URL(raw)
    if (!['http:', 'https:'].includes(url.protocol)) return 'other'
    const host = url.hostname.toLowerCase().replace(/^www\./, '')

    const ownHosts = new Set(['restuproduction.com', 'localhost', '127.0.0.1'])
    try {
      const ownHost = new URL(currentOrigin).hostname.toLowerCase().replace(/^www\./, '')
      if (ownHost) ownHosts.add(ownHost)
    } catch {
      /* abaikan origin tidak valid */
    }
    if (ownHosts.has(host)) return 'internal'
    if (/(^|\.)google\.[a-z.]+$/.test(host)) return 'google'
    if (SOCIAL_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`))) return 'social'
    return 'other'
  } catch {
    return 'other'
  }
}

/** Ambil kategori referrer & tebakan placement dari elemen <a> (dipakai client). */
export function normalizePlacement(value, fallback = 'other') {
  const clean = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  return clean || fallback
}

/** Bersihkan path agar hanya pathname tanpa query/hash. */
export function cleanTrackedPath(value) {
  const raw = String(value ?? '').trim()
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('://')) return ''
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(raw)) return ''
  const withoutQuery = raw.split(/[?#]/)[0].replace(/\/{2,}/g, '/') || '/'
  if (withoutQuery.length > 200) return ''
  return withoutQuery
}

/**
 * Validasi payload POST /api/track/wa.
 * Mengembalikan { ok: true, value } atau { ok: false, error } (tanpa melempar).
 */
export function validateWaClick(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, error: 'Payload tracking tidak valid.' }
  }

  const path = cleanTrackedPath(input.path)
  if (!path) return { ok: false, error: 'Path halaman tidak valid.' }

  if (input.referrerType !== undefined && input.referrerType !== '' && !REFERRER_SET.has(input.referrerType)) {
    return { ok: false, error: 'Kategori referrer tidak valid.' }
  }
  if (input.device !== undefined && input.device !== '' && !DEVICE_SET.has(input.device)) {
    return { ok: false, error: 'Kategori perangkat tidak valid.' }
  }

  let itemSlug = String(input.itemSlug || '').trim().toLowerCase()
  if (itemSlug) {
    itemSlug = canonicalRentalItemSlug(itemSlug) || ''
    if (!ITEM_SLUG_SET.has(itemSlug)) itemSlug = ''
  }

  const rawArea = String(input.areaSlug || '').trim().toLowerCase()
  const areaSlug = AREA_SLUG_SET.has(rawArea) ? rawArea : ''

  return {
    ok: true,
    value: {
      placement: normalizePlacement(input.placement, 'other'),
      path,
      itemSlug,
      areaSlug,
      referrerType: input.referrerType || 'direct',
      device: input.device || 'desktop',
    },
  }
}
