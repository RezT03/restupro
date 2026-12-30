import { publicApi } from './api'
import {
  AREA_SLUGS,
  RENTAL_ITEM_SLUGS,
  canonicalRentalItemSlug,
} from '../../server/src/seo-pages.js'
import { classifyReferrer, validateWaClick } from '../../server/src/wa-tracking-rules.js'

const AREA_SET = new Set(AREA_SLUGS)
const ITEM_SET = new Set(RENTAL_ITEM_SLUGS)

/** Tebak placement dari struktur DOM bila anchor tidak punya data-wa-placement. */
export function inferPlacementFromElement(anchor) {
  if (!anchor || typeof anchor.closest !== 'function') return 'other'
  const explicit = anchor.getAttribute('data-wa-placement')
  if (explicit) return explicit
  if (anchor.closest('.sticky-wa')) return 'sticky'
  if (anchor.closest('footer')) return 'footer'
  if (anchor.closest('#contact, .contact')) return 'contact'
  if (anchor.closest('.hero')) return 'hero'
  if (anchor.closest('.service-packages, .packages')) return 'paket'
  return 'content'
}

/** Ekstrak konteks item & wilayah dari pathname halaman (tanpa query string). */
export function contextFromPathname(pathname) {
  const clean = String(pathname || '/').split(/[?#]/)[0]
  const parts = clean.split('/').filter(Boolean)
  let itemSlug = ''
  let areaSlug = ''

  if (parts[0] === 'layanan' && parts[1]) {
    const canonical = canonicalRentalItemSlug(parts[1])
    itemSlug = ITEM_SET.has(canonical) ? canonical : ''
    if (parts[2]) {
      const area = parts[2].toLowerCase()
      if (AREA_SET.has(area)) areaSlug = area
    }
  } else if (parts[0] === 'wilayah' && parts[1]) {
    const area = parts[1].toLowerCase()
    if (AREA_SET.has(area)) areaSlug = area
  }

  return { itemSlug, areaSlug }
}

/**
 * Bentuk payload tracking murni — referrer URL mentah diklasifikasikan di browser
 * sehingga tidak pernah dikirim ke server. Tanpa IP/nama/nomor HP pengunjung.
 */
export function buildWaTrackPayload({
  pathname = '/',
  placement = '',
  referrer = '',
  origin = 'https://restuproduction.com',
  width = 1280,
} = {}) {
  const { itemSlug, areaSlug } = contextFromPathname(pathname)
  const device = width < 768 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop'
  const referrerType = classifyReferrer(referrer, origin)
  const result = validateWaClick({
    placement: placement || 'other',
    path: pathname,
    itemSlug,
    areaSlug,
    referrerType,
    device,
  })
  return result.ok ? result.value : null
}

/** Daftarkan delegated listener sekali untuk seluruh situs (bukan di /admin). Kembalikan cleanup. */
export function initWaTracking() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {}

  const onClick = (event) => {
    try {
      if (window.location.pathname.startsWith('/admin')) return
      const originEl = event.target?.nodeType === 3 ? event.target.parentElement : event.target
      const anchor = originEl?.closest?.(
        'a[href*="wa.me"], a[href*="api.whatsapp.com"], a[data-wa-track]',
      )
      if (!anchor) return

      const payload = buildWaTrackPayload({
        pathname: window.location.pathname,
        placement: inferPlacementFromElement(anchor),
        referrer: document.referrer || '',
        origin: window.location.origin,
        width: window.innerWidth || 1280,
      })
      if (!payload) return
      publicApi.trackWa(payload).catch(() => {})
    } catch {
      // Tracking tidak boleh mengganggu klik WhatsApp pengunjung.
    }
  }

  document.addEventListener('click', onClick, { passive: true })
  return () => document.removeEventListener('click', onClick)
}
