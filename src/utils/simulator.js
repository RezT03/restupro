import { AREA_SLUGS, RENTAL_ITEM_SLUGS } from '../../server/src/seo-pages.js'

/**
 * Mesin rekomendasi paket 3 langkah — murni & deterministik (tanpa random, tanpa Date.now).
 * Rekomendasi bersifat perkiraan awal kebutuhan, bukan penawaran harga final.
 */

export const SIMULATOR_EVENTS = [
  { id: 'wedding', label: 'Pernikahan / Resepsi', short: 'Pernikahan' },
  { id: 'hajatan', label: 'Hajatan / Khitanan / Syukuran', short: 'Hajatan' },
  { id: 'seminar', label: 'Seminar / Rapat / Gathering', short: 'Seminar' },
  { id: 'konser', label: 'Konser / Hiburan Rakyat / Festival', short: 'Konser' },
  { id: 'instansi', label: 'Acara Instansi / Pemerintahan', short: 'Instansi' },
  { id: 'lainnya', label: 'Acara Lainnya / Komunitas', short: 'Acara lain' },
]

export const SIMULATOR_VENUES = [
  { id: 'indoor', label: 'Indoor (gedung / aula / ballroom)' },
  { id: 'outdoor', label: 'Outdoor (lapangan / halaman terbuka)' },
]

export const GUEST_PRESETS = [100, 200, 300, 500, 800, 1500]

const EVENT_SET = new Set(SIMULATOR_EVENTS.map((e) => e.id))
const ITEM_SET = new Set(RENTAL_ITEM_SLUGS)
const AREA_SET = new Set(AREA_SLUGS)

const ITEM_FALLBACK_LABEL = {
  'sewa-sound-system': 'Sewa Sound System',
  'sewa-lighting': 'Sewa Lighting',
  'sewa-rigging': 'Sewa Rigging',
  'sewa-tenda': 'Sewa Tenda',
  'sewa-kursi-futura': 'Sewa Kursi Futura',
  'sewa-alat-pesta': 'Sewa Alat Pesta',
  'sewa-panggung': 'Sewa Panggung',
  'sewa-led-screen': 'Sewa LED Screen',
  'sewa-genset': 'Sewa Genset',
  'sewa-barikade': 'Sewa Barikade',
  'jasa-dekorasi': 'Jasa Dekorasi',
  'event-organizer': 'Event Organizer',
}

export function clampGuests(value) {
  const n = Number.parseInt(value, 10)
  if (!Number.isFinite(n)) return 300
  return Math.min(Math.max(n, 20), 10000)
}

export function recommendPackage(input = {}, areas = []) {
  const eventType = EVENT_SET.has(input.eventType) ? input.eventType : 'hajatan'
  const guests = clampGuests(input.guests)
  const venue = input.venue === 'indoor' ? 'indoor' : 'outdoor'

  let areaSlug = String(input.areaSlug || '').trim().toLowerCase()
  if (!AREA_SET.has(areaSlug)) areaSlug = 'wonosobo'

  const areaObj = Array.isArray(areas) ? areas.find((a) => a.slug === areaSlug) : null
  const areaName = areaObj?.name || (areaSlug === 'purwokerto' ? 'Purwokerto' : areaSlug.replace(/(^|-)([a-z])/g, (_, s, c) => (s ? '-' : '') + c.toUpperCase()))

  const event = SIMULATOR_EVENTS.find((e) => e.id === eventType)
  const specs = []
  const push = (itemSlug, detail, level = 'Utama', note = '') => {
    if (!ITEM_SET.has(itemSlug)) return
    if (specs.some((s) => s.itemSlug === itemSlug)) return
    specs.push({
      itemSlug,
      label: ITEM_FALLBACK_LABEL[itemSlug] || itemSlug,
      detail,
      level,
      note,
    })
  }

  // 1. Tata suara (selalu dibutuhkan)
  let soundDetail
  if (guests <= 150) soundDetail = 'Sound system untuk ±150 tamu: speaker aktif top, mixer, mic wireless & kabel, stand + operator.'
  else if (guests <= 400) soundDetail = `Sound system ±${guests} tamu: kombinasi speaker top & subwoofer, mixer, mic wireless + operator.`
  else if (guests <= 800) soundDetail = `Sistem suara ±${guests} tamu: speaker full-range + subwoofer lebih banyak, monitor panggung & operator.`
  else soundDetail = `Sistem line array / sound besar untuk ±${guests} tamu dengan monitor panggung & engineer audio.`

  if (eventType === 'seminar' || eventType === 'instansi') {
    soundDetail += ' Tambahkan mic podium/clip-on untuk pembicara.'
  } else if (eventType === 'konser') {
    soundDetail += ' Termasuk mic band/artis dan sistem monitor.'
  }
  push('sewa-sound-system', soundDetail, 'Utama')

  // 2. Tenda (outdoor wajib, indoor tidak direkomendasikan kecuali area tambahan)
  if (venue === 'outdoor') {
    const factor = eventType === 'konser' ? 0.8 : 1.5
    const areaM2 = Math.ceil((guests * factor) / 50) * 50
    push(
      'sewa-tenda',
      `Perkiraan kebutuhan penutup tenda ±${areaM2} m² (tenda roder/sarnafil, menyesuaikan layout panggung & kursi di ${areaName}).`,
      'Utama',
    )
  }

  // 3. Kursi futura
  if (['wedding', 'hajatan', 'seminar', 'instansi'].includes(eventType) || venue === 'outdoor') {
    const buffer = Math.ceil((guests * 0.1) / 10) * 10
    push(
      'sewa-kursi-futura',
      `±${guests} kursi futura untuk tamu (disarankan cadangan +${buffer} unit), opsi cover & pita untuk acara formal.`,
      eventType === 'konser' ? 'Pendukung' : 'Utama',
    )
  }

  // 4. Alat pesta (konsumsi / meja)
  if (eventType === 'wedding' || eventType === 'hajatan') {
    push(
      'sewa-alat-pesta',
      'Meja tamu, meja prasmanan, chafing dish, dan perlengkapan makan sesuai jumlah pax konsumsi.',
      'Pendukung',
    )
  }

  // 5. Panggung
  let stageSize = '4×4 m'
  if (eventType === 'konser') stageSize = guests > 1000 ? '8×12 m' : guests > 500 ? '6×8 m' : '5×7 m'
  else if (eventType === 'wedding') stageSize = guests > 300 ? '5×8 m' : '4×6 m'
  else if (guests > 300) stageSize = '4×6 m'

  const stageEssential =
    eventType === 'konser' ||
    eventType === 'wedding' ||
    (venue === 'outdoor' && eventType !== 'lainnya')
  push(
    'sewa-panggung',
    `Estimasi platform panggung ${stageSize} (${event.short.toLowerCase()}) lengkap dengan tangga & perapi lantai.`,
    stageEssential ? 'Utama' : 'Pendukung',
  )

  // 6. Lighting
  const lightingDetail =
    eventType === 'konser' || guests > 600
      ? 'Paket lighting panggung (par LED, moving head/beam, dimmer & operator lighting).'
      : eventType === 'wedding'
        ? 'Paket lighting dekorasi & panggung (par LED, spot pelaminan/backdrop, ambient tenda).'
        : 'Paket par LED penerangan panggung & dekorasi (cukup untuk seminar/acara siang hingga malam).'
  push(
    'sewa-lighting',
    lightingDetail,
    venue === 'outdoor' || eventType !== 'seminar' ? 'Utama' : 'Pendukung',
  )

  // 7. Genset
  const baseKva = guests <= 200 ? 15 : guests <= 500 ? 30 : guests <= 1000 ? 45 : 60
  const kva = input.includeLed ? baseKva + 10 : baseKva
  push(
    'sewa-genset',
    venue === 'outdoor'
      ? `Genset silent perkiraan ±${kva} kVA dengan operator & kabel power (pastikan daya listrik lokasi).`
      : `Genset backup ±${kva} kVA sebagai cadangan bila listrik gedung terbatas.`,
    venue === 'outdoor' ? 'Utama' : 'Pendukung',
  )

  // 8. LED Screen
  if (input.includeLed || (eventType === 'konser' && guests >= 300)) {
    const ledSize = guests <= 400 ? '3×4 m (12 m²)' : guests <= 1000 ? '4×6 m (24 m²)' : '5×8 m / custom'
    push(
      'sewa-led-screen',
      `LED screen estimasi ${ledSize} + prosesor video untuk visual panggung, live cam, atau slide.`,
      'Pendukung',
    )
  }

  // 9. Rigging
  if (eventType === 'konser' || input.includeLed) {
    push(
      'sewa-rigging',
      input.includeLed
        ? 'Struktur truss/goalpost pendukung LED & barisan lampu panggung (termasuk perhitungan beban).'
        : 'Rangkaian roof truss / goalpost untuk pencahayaan panggung.',
      'Pendukung',
    )
  }

  // 10. Barikade
  if (eventType === 'konser' || guests >= 700) {
    push(
      'sewa-barikade',
      'Barikade pembatas depan panggung, gate masuk, dan alur antrean penonton/tamu.',
      eventType === 'konser' ? 'Utama' : 'Pendukung',
    )
  }

  // 11. Dekorasi
  if (input.includeDecor !== false && (eventType === 'wedding' || input.includeDecor)) {
    push(
      'jasa-dekorasi',
      'Dekorasi backdrop/pelaminan, panggung, dan pintu masuk yang disesuaikan tema acara.',
      eventType === 'wedding' ? 'Utama' : 'Pendukung',
    )
  }

  // 12. EO
  if (input.includeEo || eventType === 'konser') {
    push(
      'event-organizer',
      'Tim EO untuk penyusunan rundown, koordinasi vendor/artis, pengaturan tamu, dan keamanan alur acara.',
      'Pendukung',
    )
  }

  const lines = specs.map((s) => `- ${s.label}: ${s.detail}`)
  const waMessage = [
    'Hai Restu Production, saya baru mencoba Simulator Paket di website:',
    `• Jenis acara: ${event.label}`,
    `• Jumlah tamu: ±${guests} orang`,
    `• Venue: ${venue === 'indoor' ? 'Indoor (gedung/aula)' : 'Outdoor (lapangan/terbuka)'}`,
    `• Kota/lokasi acara: ${areaName}`,
    '',
    'Perkiraan perlengkapan yang direkomendasikan:',
    ...lines,
    '',
    'Mohon info perkiraan harga paket dan ketersediaan tanggalnya. Terima kasih.',
  ].join('\n')

  return {
    eventType,
    eventLabel: event.label,
    guests,
    venue,
    venueLabel: venue === 'indoor' ? 'Indoor (gedung/aula)' : 'Outdoor (terbuka)',
    areaSlug,
    areaName,
    specs: specs.map((s) => ({
      ...s,
      to: `/layanan/${s.itemSlug}/${areaSlug}`,
    })),
    summary: `${event.short} · ±${guests} tamu · ${venue === 'indoor' ? 'Indoor' : 'Outdoor'} · ${areaName}`,
    waMessage,
  }
}
