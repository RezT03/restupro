/**
 * Pemilihan testimoni published yang relevan untuk halaman item / wilayah.
 * Modul murni — kartu selalu menampilkan kota & peran asli penulis, dan tidak
 * pernah mengubah ulasan dari kota lain seolah-olah terjadi di kota halaman ini.
 */

export function selectTestimonials(all, { itemSlug = '', areaSlug = '' } = {}, limit = 6) {
  const max = Math.min(Math.max(Number(limit) || 6, 1), 12)
  const published = (Array.isArray(all) ? all : []).filter(
    (t) => t && t.quote && (t.status === undefined || t.status === 'published'),
  )

  const scoreOf = (t) => {
    let score = 0
    const itemExact = Boolean(itemSlug) && t.itemSlug === itemSlug
    const areaExact = Boolean(areaSlug) && t.areaSlug === areaSlug
    if (itemExact && areaExact) score += 30
    else if (itemExact || areaExact) score += 14
    if (!t.itemSlug && !t.areaSlug) score += 4 // testimoni umum tetap relevan
    if (t.featured) score += 3
    return score
  }

  const sorted = published.slice().sort((a, b) => {
    const diff = scoreOf(b) - scoreOf(a)
    if (diff !== 0) return diff
    const da = String(a.eventDate || a.createdAt || '')
    const db = String(b.eventDate || b.createdAt || '')
    if (da !== db) return db.localeCompare(da)
    return (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0)
  })

  const contextMatchCount = published.filter((t) => {
    const itemOk = itemSlug ? t.itemSlug === itemSlug : true
    const areaOk = areaSlug ? t.areaSlug === areaSlug || !t.areaSlug : true
    return itemOk && areaOk && (t.itemSlug || t.areaSlug)
  }).length

  return {
    items: sorted.slice(0, max).map((t) => ({
      ...t,
      rating: Math.min(Math.max(Number(t.rating) || 5, 1), 5),
      contextBadge: contextBadgeFor(t, itemSlug, areaSlug),
    })),
    contextMatchCount,
  }
}

function contextBadgeFor(t, itemSlug, areaSlug) {
  if (itemSlug && areaSlug && t.itemSlug === itemSlug && t.areaSlug === areaSlug) {
    return 'Ulasan layanan & wilayah ini'
  }
  if (itemSlug && t.itemSlug === itemSlug) return 'Ulasan layanan terkait'
  if (areaSlug && t.areaSlug === areaSlug) return 'Klien di wilayah ini'
  return ''
}
