/**
 * Parser jam buka usaha — modul ESM murni TANPA import (aman untuk server & client).
 *
 * Menerima format standar schema.org ("Mo-Sa 08:00-17:00", "Mo-Fr 08:00-12:00, Sa 08:00-14:00")
 * maupun hari berbahasa Indonesia ("Senin-Sabtu 08:00-17:00").
 * Menghasilkan:
 * - schemaText: format teks schema.org untuk `openingHours`
 * - specification: array `OpeningHoursSpecification` (dayOfWeek, opens, closes)
 * - displayText: teks singkat berbahasa Indonesia untuk tampilan di situs
 */

const DAYS = [
  { schema: 'Monday', en: 'Mo', idShort: 'Sen', idLong: 'Senin', aliases: ['mo', 'mon', 'monday', 'sen', 'senin'] },
  { schema: 'Tuesday', en: 'Tu', idShort: 'Sel', idLong: 'Selasa', aliases: ['tu', 'tue', 'tues', 'tuesday', 'sel', 'selasa'] },
  { schema: 'Wednesday', en: 'We', idShort: 'Rab', idLong: 'Rabu', aliases: ['we', 'wed', 'wednesday', 'rab', 'rabu'] },
  { schema: 'Thursday', en: 'Th', idShort: 'Kam', idLong: 'Kamis', aliases: ['th', 'thu', 'thur', 'thurs', 'thursday', 'kam', 'kamis'] },
  { schema: 'Friday', en: 'Fr', idShort: 'Jum', idLong: 'Jumat', aliases: ['fr', 'fri', 'friday', 'jum', 'jumat', 'jum at'] },
  { schema: 'Saturday', en: 'Sa', idShort: 'Sab', idLong: 'Sabtu', aliases: ['sa', 'sat', 'saturday', 'sab', 'sabtu'] },
  { schema: 'Sunday', en: 'Su', idShort: 'Min', idLong: 'Minggu', aliases: ['su', 'sun', 'sunday', 'min', 'minggu', 'ahad'] },
]

const ALIAS_MAP = new Map()
for (let index = 0; index < DAYS.length; index += 1) {
  for (const alias of DAYS[index].aliases) ALIAS_MAP.set(alias, index)
}

function dayIndex(raw) {
  const token = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/['.’]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return ALIAS_MAP.has(token) ? ALIAS_MAP.get(token) : -1
}

function parseTime(raw, { allow24 = false } = {}) {
  const match = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/\s*wib$/, '')
    .match(/^(\d{1,2})[:.](\d{2})$/)
  if (!match) return ''
  const hour = Number(match[1])
  const minute = Number(match[2])
  const maxHour = allow24 ? 24 : 23
  if (!Number.isInteger(hour) || hour < 0 || hour > maxHour || minute < 0 || minute > 59) return ''
  if (hour === 24 && minute !== 0) return ''
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

const idTime = (hhmm) => hhmm.replace(':', '.')

/** Label rentang hari: ['Monday', 'Tuesday', 'Wednesday'] -> { schema: 'Mo-We', id: 'Sen–Rab' } */
function labelDays(indices) {
  const sorted = [...new Set(indices)].sort((a, b) => a - b)
  // Pecah menjadi rentang berurutan (Sen-Sel, Kam-Sab) agar akurat walau ada hari lompat.
  const ranges = []
  let start = sorted[0]
  let prev = sorted[0]
  for (let i = 1; i <= sorted.length; i += 1) {
    const current = sorted[i]
    if (current === prev + 1) {
      prev = current
      continue
    }
    ranges.push([start, prev])
    start = current
    prev = current
  }
  const formatRange = ([a, b], key, sep) => {
    const first = DAYS[a]
    const last = DAYS[b]
    if (a === b) return first[key]
    return `${first[key]}${sep}${last[key]}`
  }
  return {
    schema: ranges.map((r) => formatRange(r, 'en', '-')).join(', '),
    id: ranges.map((r) => formatRange(r, 'idShort', '–')).join(', '),
  }
}

export function parseOpeningHours(value) {
  const raw = String(value || '').trim()
  if (!raw) return { valid: false }
  if (raw.length > 160) return { valid: false }

  const segments = raw.split(/[,;]+/).map((s) => s.trim()).filter(Boolean)
  if (!segments.length) return { valid: false }

  const specification = []
  const schemaParts = []
  const displayParts = []

  for (const segment of segments) {
    // Format: <hari> <jam mulai>-<jam selesai>
    const match = segment.match(/^(.+?)\s+(\d{1,2}[:.]\d{2}(?:\s*WIB)?)\s*[-–]\s*(\d{1,2}[:.]\d{2}(?:\s*WIB)?)$/i)
    if (!match) return { valid: false }

    const opens = parseTime(match[2])
    const closes = parseTime(match[3], { allow24: true })
    if (!opens || !closes || opens === closes) return { valid: false }

    const daySpec = match[1].trim()
    const dayRangeMatch = daySpec.match(/^(.+?)\s*[-–]\s*(.+)$/)
    let indices = []

    if (dayRangeMatch && dayIndex(dayRangeMatch[1]) >= 0 && dayIndex(dayRangeMatch[2]) >= 0) {
      const start = dayIndex(dayRangeMatch[1])
      const end = dayIndex(dayRangeMatch[2])
      if (start <= end) {
        for (let d = start; d <= end; d += 1) indices.push(d)
      } else {
        // Mis. Jumat–Minggu tidak lazim; dukung rentang lintas pekan (Jumat–Senin).
        for (let d = start; d < DAYS.length; d += 1) indices.push(d)
        for (let d = 0; d <= end; d += 1) indices.push(d)
      }
    } else {
      // Bisa berupa daftar hari terpisah spasi atau satu hari: "Mo We Fr" / "Senin"
      const tokens = daySpec.split(/\s+/)
      const resolved = tokens.map(dayIndex)
      if (resolved.some((d) => d < 0)) {
        const single = dayIndex(daySpec)
        if (single < 0) return { valid: false }
        indices = [single]
      } else {
        indices = resolved
      }
    }

    if (!indices.length) return { valid: false }
    const labels = labelDays(indices)
    specification.push({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [...new Set(indices)].sort((a, b) => a - b).map((d) => DAYS[d].schema),
      opens,
      closes,
    })
    schemaParts.push(`${labels.schema} ${opens}-${closes}`)
    displayParts.push(`${labels.id} ${idTime(opens)}–${idTime(closes)} WIB`)
  }

  return {
    valid: true,
    schemaText: schemaParts.join(', '),
    specification,
    displayText: displayParts.join(', '),
  }
}
