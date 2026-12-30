import { inject, ref } from 'vue'
import { publicApi } from './api'
import { defaultPricelist, normalizePricelist } from '../../server/src/pricelist-data.js'

export const SETTINGS_KEY = Symbol('restupro-settings')

export const defaultSettings = {
  email: 'info@restuproduction.com',
  location: 'Wonosobo, Jawa Tengah',
  mapsUrl: 'https://maps.app.goo.gl/aFf2C6yFZsrveVeS9?g_st=ac',
  whatsappMessage:
    'Hai Restu Production, saya ingin konsultasi perlengkapan event atau dekorasi custom. Bisa dibantu?',
  phones: [
    {
      label: 'WhatsApp',
      number: '+6282145632380',
      display: '+62 821-4563-2380',
      whatsapp: true,
    },
  ],
  socials: [
    {
      platform: 'Instagram',
      url: 'https://www.instagram.com/restuprodctn',
    },
    {
      platform: 'TikTok',
      url: 'https://www.tiktok.com/@restuprodctn',
    },
  ],
  openingHours: '',
  googleReviewUrl: '',
  pricelist: defaultPricelist(),
}

const OFFICIAL_SOCIALS = [
  { platform: 'Instagram', url: 'https://www.instagram.com/restuprodctn' },
  { platform: 'TikTok', url: 'https://www.tiktok.com/@restuprodctn' },
]

/** Pastikan data admin lama tetap memiliki kanal resmi dan kontak yang lengkap. */
export function normalizeSettings(input = {}) {
  const merged = { ...defaultSettings, ...(input || {}) }

  if (
    !merged.location ||
    /bomerto|kecamatan wonosobo|kabupaten wonosobo|^wonosobo(\s*,\s*jawa tengah)?$/i.test(
      String(merged.location).trim(),
    )
  ) {
    merged.location = defaultSettings.location
  }
  if (!merged.mapsUrl || String(merged.mapsUrl).includes('Ro1H2okwg6SGZ1tKA')) {
    merged.mapsUrl = defaultSettings.mapsUrl
  }

  merged.phones =
    Array.isArray(merged.phones) && merged.phones.length ? merged.phones : defaultSettings.phones

  const socials = Array.isArray(merged.socials) ? [...merged.socials] : []
  for (const official of OFFICIAL_SOCIALS) {
    const key = official.platform.toLowerCase()
    const index = socials.findIndex((item) =>
      `${item?.platform || ''} ${item?.url || ''}`.toLowerCase().includes(key),
    )
    if (index === -1) socials.push(official)
    else socials[index] = { ...socials[index], platform: official.platform, url: official.url }
  }
  merged.socials = socials
  merged.openingHours = String(merged.openingHours || '')
  merged.googleReviewUrl = String(merged.googleReviewUrl || '')
  merged.pricelist = normalizePricelist(merged.pricelist)

  return merged
}

/**
 * State pengaturan dibuat per aplikasi, bukan singleton modul.
 * Ini mencegah data pengguna satu request bocor ke request lain saat SSR.
 */
export function createSettingsState(initial) {
  const settings = ref(normalizeSettings(initial))
  let pending

  async function load(force = false) {
    if (pending && !force) return pending
    pending = publicApi
      .settings()
      .then((data) => {
        // Endpoint mengembalikan { settings: {...} }, bukan objek settings langsung.
        settings.value = normalizeSettings(data?.settings || data)
        return settings.value
      })
      .catch(() => settings.value)
      .finally(() => {
        pending = undefined
      })
    return pending
  }

  return { settings, load }
}

let fallbackState

/** Fallback hanya untuk unit test/komponen yang dirender di luar aplikasi. */
export function useSettings() {
  const state = inject(SETTINGS_KEY, null)
  if (state) return state
  if (!fallbackState) fallbackState = createSettingsState(defaultSettings)
  return fallbackState
}

export function whatsappLink(settings = defaultSettings, text) {
  const phone = settings.phones?.find((item) => item.whatsapp) || settings.phones?.[0]
  if (!phone) return '#contact'
  const digits = String(phone.number).replace(/\D/g, '')
  const message = encodeURIComponent(text || settings.whatsappMessage || 'Hai Restu Production')
  return `https://wa.me/${digits}?text=${message}`
}

const CHANNEL_NAME = 'restupro-settings'
const canBroadcast = () =>
  typeof window !== 'undefined' && typeof window.BroadcastChannel !== 'undefined'

/** Beri tahu tab lain bahwa pengaturan berubah sehingga ikut memuat ulang. */
export function notifySettingsChanged() {
  if (!canBroadcast()) return
  const channel = new BroadcastChannel(CHANNEL_NAME)
  channel.postMessage('changed')
  channel.close()
}

if (canBroadcast()) {
  const channel = new BroadcastChannel(CHANNEL_NAME)
  channel.addEventListener('message', () => {
    window.dispatchEvent(new CustomEvent('restupro:settings-changed'))
  })
}
