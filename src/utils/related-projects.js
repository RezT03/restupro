/**
 * Pencocokan proyek terkait untuk halaman layanan / item / wilayah.
 * Modul murni tanpa import — deterministik dan dapat diuji unit.
 *
 * Aturan kejujuran konten:
 * - Jika ada proyek yang cocok dengan konteks halaman, tampilkan yang cocok saja.
 * - Jika belum ada, tampilkan proyek lain terdekat/terbaru dengan isFallback = true
 *   dan catatan penjelas yang jelas (tidak mengklaim proyek lain terjadi di kota ini).
 */

const GENERIC_TOKENS = new Set([
  'jawa tengah',
  'indonesia',
  'kabupaten',
  'kota',
  'kecamatan',
  'acara',
  'event',
  'restu production',
])

export const ITEM_RELATED_KEYWORDS = {
  'sewa-sound-system': ['sound', 'audio', 'speaker', 'musik', 'dangdut'],
  'sewa-lighting': ['lighting', 'lampu', 'pencahayaan'],
  'sewa-rigging': ['rigging', 'truss', 'goalpost'],
  'sewa-tenda': ['tenda', 'roder', 'sarnafil'],
  'sewa-kursi-futura': ['kursi', 'futura'],
  'sewa-alat-pesta': ['prasmanan', 'meja', 'alat pesta', 'buffet'],
  'sewa-panggung': ['panggung', 'stage', 'pelaminan'],
  'sewa-led-screen': ['led', 'videotron', 'layar'],
  'sewa-genset': ['genset', 'generator'],
  'sewa-barikade': ['barikade', 'pembatas', 'barrier'],
  'jasa-dekorasi': ['dekorasi', 'backdrop', 'pelaminan', 'wedding'],
  'event-organizer': ['organizer', 'eo', 'event organizer', 'festival', 'konser', 'gathering'],
}

const SERVICE_KEYWORD_FALLBACK = {
  'sewa-sound-system-wonosobo': ['sound', 'audio', 'speaker'],
  'sewa-tenda-alat-pesta-wonosobo': ['tenda', 'kursi', 'meja', 'prasmanan'],
  'sewa-perlengkapan-event-wonosobo': ['lighting', 'panggung', 'led', 'genset', 'lampu'],
  'dekorasi-custom-wonosobo': ['dekorasi', 'backdrop', 'pelaminan', 'wedding'],
  'event-organizer-wonosobo': ['organizer', 'festival', 'konser', 'hajatan', 'wedding', 'acara'],
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function containsTerm(haystack, term) {
  const t = normalizeText(term)
  if (!t || GENERIC_TOKENS.has(t)) return false
  if (t.length < 2) return false
  if (t.includes(' ')) return haystack.includes(t)
  if (t.length < 4 && t !== 'eo' && t !== 'led') return false
  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(t)}($|[^a-z0-9])`).test(haystack)
}

function placeTokens(areaName, coverage = []) {
  const tokens = []
  const cleanArea = normalizeText(areaName)
    .replace(/\b(kabupaten|kota)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (cleanArea.length >= 4) tokens.push(cleanArea)

  for (const place of coverage.slice(0, 40)) {
    const clean = normalizeText(place)
      .replace(/\b(kecamatan|kabupaten|kota)\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    if (clean.length >= 4 && !GENERIC_TOKENS.has(clean)) tokens.push(clean)
  }
  return [...new Set(tokens)]
}

/** Ambil keywords untuk ServiceView lama dari slug layanan. */
export function keywordsForServiceSlug(slug) {
  return SERVICE_KEYWORD_FALLBACK[slug] || []
}

export function keywordsForItemSlug(itemSlug) {
  return ITEM_RELATED_KEYWORDS[itemSlug] || []
}

/**
 * @returns {{ items: Array, isFallback: boolean, heading: string, note: string, contextLabel: string }}
 */
export function selectRelatedProjects(projects, options = {}, limit = 3) {
  const {
    itemSlug = '',
    itemLabel = '',
    keywords = [],
    areaName = '',
    coverage = [],
  } = options
  const max = Math.min(Math.max(Number(limit) || 3, 1), 6)

  const list = Array.isArray(projects) ? projects.filter((p) => p && p.slug) : []
  const areaTerms = placeTokens(areaName, coverage)
  const itemTerms = [
    ...new Set([...keywords, ...(ITEM_RELATED_KEYWORDS[itemSlug] || [])]),
  ].filter(Boolean)

  const hasItemContext = itemTerms.length > 0 || Boolean(itemSlug)
  const hasAreaContext = areaTerms.length > 0 || Boolean(areaName)
  const cleanAreaTitle = String(areaName || '').replace(/^(Kabupaten|Kota)\s+/i, '')

  const scored = list.map((project) => {
    const location = normalizeText(project.location)
    const head = normalizeText(`${project.category || ''} ${project.title || ''}`)
    const body = normalizeText(`${project.excerpt || ''}`)
    const full = `${location} ${head} ${body}`

    let areaLocScore = 0
    let areaAnyScore = 0
    for (const term of areaTerms) {
      if (containsTerm(location, term)) {
        const isMainArea = term === normalizeText(cleanAreaTitle)
        areaLocScore += term.includes(' ') || isMainArea ? 6 : 4
      } else if (containsTerm(full, term)) {
        areaAnyScore += 2
      }
    }

    let itemScore = 0
    for (const term of itemTerms) {
      if (containsTerm(head, term)) itemScore += 5
      else if (containsTerm(full, term)) itemScore += 2
    }
    itemScore = Math.min(itemScore, 15)

    const areaMatch = hasAreaContext ? areaLocScore > 0 || areaAnyScore >= 4 : false
    const itemMatch = hasItemContext ? itemScore >= 5 : false

    const score =
      areaLocScore +
      areaAnyScore +
      itemScore +
      (project.featured ? 2 : 0) +
      (hasItemContext && !itemMatch ? 0 : 1)

    return {
      project,
      score,
      areaMatch,
      itemMatch,
      exactMatch: (hasItemContext ? itemMatch : true) && (hasAreaContext ? areaMatch : true),
    }
  })

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    if (Boolean(b.project.featured) !== Boolean(a.project.featured)) return b.project.featured ? 1 : -1
    const da = String(a.project.eventDate || a.project.updatedAt || '')
    const db = String(b.project.eventDate || b.project.updatedAt || '')
    if (da !== db) return db.localeCompare(da)
    return String(a.project.slug).localeCompare(String(b.project.slug))
  })

  // Tentukan subset "exact" sesuai konteks yang tersedia.
  const exact = scored.filter((entry) => {
    if (hasItemContext && hasAreaContext) return entry.itemMatch && entry.areaMatch
    if (hasItemContext) return entry.itemMatch
    if (hasAreaContext) return entry.areaMatch
    return false
  })

  const decorate = (entry) => {
    let relationLabel = 'Dokumentasi proyek'
    if (hasItemContext && hasAreaContext) {
      relationLabel =
        entry.itemMatch && entry.areaMatch
          ? `Sesuai layanan & ${cleanAreaTitle}`
          : entry.areaMatch
            ? `Proyek di ${cleanAreaTitle}`
            : entry.itemMatch
              ? `Proyek ${itemLabel || 'layanan'} terkait`
              : 'Proyek terbaru kami'
    } else if (hasAreaContext) {
      relationLabel = `Lokasi: ${projectLocShort(entry.project)}`
    } else if (hasItemContext) {
      relationLabel = entry.itemMatch
        ? `Layanan: ${projectCatShort(entry.project)}`
        : `Kategori: ${projectCatShort(entry.project)}`
    }
    return { ...entry.project, relationLabel }
  }

  if (!hasItemContext && !hasAreaContext) {
    return {
      items: scored.slice(0, max).map((entry) => ({
        ...decorate(entry),
        relationLabel: `Proyek ${projectCatShort(entry.project)}`,
      })),
      isFallback: false,
      heading: 'Proyek yang pernah kami kerjakan.',
      note: 'Sebagian dokumentasi pekerjaan yang telah ditangani tim Restu Production dari berbagai kategori acara.',
      contextLabel: 'proyek Restu Production',
    }
  }

  if (exact.length > 0) {
    const labelContext =
      hasItemContext && hasAreaContext
        ? `${itemLabel || 'Perlengkapan acara'} di ${cleanAreaTitle}`
        : hasItemContext
          ? itemLabel || 'layanan ini'
          : `di ${cleanAreaTitle}`
    return {
      items: exact.slice(0, max).map(decorate),
      isFallback: false,
      heading:
        hasAreaContext && !hasItemContext
          ? `Proyek yang pernah kami kerjakan di ${cleanAreaTitle}.`
          : hasItemContext && hasAreaContext
            ? `Dokumentasi ${itemLabel || 'proyek'} di ${cleanAreaTitle}.`
            : `Proyek ${itemLabel || 'layanan'} yang pernah kami kerjakan.`,
      note: `Dokumentasi proyek terpilih yang berkaitan dengan ${labelContext}.`,
      contextLabel: labelContext,
    }
  }

  const relatedPool = scored.filter((entry) =>
    hasItemContext || hasAreaContext ? entry.itemMatch || entry.areaMatch : true,
  )
  const fallbackEntries = (relatedPool.length ? relatedPool : scored).slice(0, max)

  const scopeText =
    hasItemContext && hasAreaContext
      ? `paket ${itemLabel || 'layanan'} di ${cleanAreaTitle}`
      : hasItemContext
        ? `khusus ${itemLabel || 'layanan ini'}`
        : `khusus di ${cleanAreaTitle}`

  return {
    items: fallbackEntries.map(decorate),
    isFallback: true,
    heading: 'Proyek yang pernah kami kerjakan.',
    note: `Belum ada dokumentasi proyek ${scopeText} yang ditampilkan saat ini. Berikut proyek lain yang pernah kami kerjakan sebagai referensi hasil kerja tim kami.`,
    contextLabel: scopeText,
  }
}

function projectLocShort(project) {
  return String(project.location || '').trim() || 'Indonesia'
}

function projectCatShort(project) {
  return String(project.category || '').trim() || 'Event'
}
