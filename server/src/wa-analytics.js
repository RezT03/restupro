import { db } from './db.js'

const DAY_MS = 24 * 60 * 60 * 1000

/** Simpan satu klik WA tanpa IP/referrer mentah. Pembersihan data lama berjalan probabilistik. */
export async function recordWaClick(entry) {
  const now = new Date().toISOString()
  await db().query(
    `INSERT INTO wa_clicks
      (placement, path, item_slug, area_slug, referrer_type, device, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      entry.placement,
      entry.path,
      entry.itemSlug || '',
      entry.areaSlug || '',
      entry.referrerType,
      entry.device,
      now,
    ],
  )

  // Hapus data lebih dari 180 hari secara acak (~1% request) supaya tabel tidak membengkak.
  if (Math.random() < 0.01) {
    const cutoff = new Date(Date.now() - 180 * DAY_MS).toISOString()
    db().query('DELETE FROM wa_clicks WHERE created_at < ?', [cutoff]).catch(() => {})
  }
}

const mapCounts = (rows, keyName) =>
  rows.map((row) => ({ [keyName]: row[keyName], count: Number(row.count) || 0 }))

export async function getWaClickStats({ days = 30 } = {}) {
  const span = Math.min(Math.max(Number.parseInt(days, 10) || 30, 1), 365)
  const now = new Date()
  const todayStartMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const startMs = todayStartMs - (span - 1) * DAY_MS
  const sinceIso = new Date(startMs).toISOString()
  const todayKey = new Date(todayStartMs).toISOString().slice(0, 10)
  const last7Iso = new Date(todayStartMs - 6 * DAY_MS).toISOString()

  const dayKeys = Array.from({ length: span }, (_, index) =>
    new Date(startMs + index * DAY_MS).toISOString().slice(0, 10),
  )

  const [
    [totalsRows],
    [dayRows],
    [placementRows],
    [pageRows],
    [referrerRows],
    [deviceRows],
    [itemRows],
    [areaRows],
  ] = await Promise.all([
    db().query(
      `SELECT
         COUNT(*) AS totalAll,
         COALESCE(SUM(created_at >= ?), 0) AS totalPeriod,
         COALESCE(SUM(LEFT(created_at, 10) = ?), 0) AS totalToday,
         COALESCE(SUM(created_at >= ?), 0) AS total7
       FROM wa_clicks`,
      [sinceIso, todayKey, last7Iso],
    ),
    db().query(
      'SELECT LEFT(created_at, 10) AS day, COUNT(*) AS count FROM wa_clicks WHERE created_at >= ? GROUP BY day',
      [sinceIso],
    ),
    db().query(
      'SELECT placement, COUNT(*) AS count FROM wa_clicks WHERE created_at >= ? GROUP BY placement ORDER BY COUNT(*) DESC LIMIT 20',
      [sinceIso],
    ),
    db().query(
      'SELECT path, COUNT(*) AS count FROM wa_clicks WHERE created_at >= ? GROUP BY path ORDER BY COUNT(*) DESC LIMIT 15',
      [sinceIso],
    ),
    db().query(
      'SELECT referrer_type AS referrerType, COUNT(*) AS count FROM wa_clicks WHERE created_at >= ? GROUP BY referrer_type',
      [sinceIso],
    ),
    db().query(
      'SELECT device, COUNT(*) AS count FROM wa_clicks WHERE created_at >= ? GROUP BY device',
      [sinceIso],
    ),
    db().query(
      "SELECT item_slug AS itemSlug, COUNT(*) AS count FROM wa_clicks WHERE created_at >= ? AND item_slug <> '' GROUP BY item_slug ORDER BY COUNT(*) DESC LIMIT 12",
      [sinceIso],
    ),
    db().query(
      "SELECT area_slug AS areaSlug, COUNT(*) AS count FROM wa_clicks WHERE created_at >= ? AND area_slug <> '' GROUP BY area_slug ORDER BY COUNT(*) DESC LIMIT 12",
      [sinceIso],
    ),
  ])

  const dayMap = new Map(dayRows.map((row) => [String(row.day), Number(row.count) || 0]))
  const totals = totalsRows[0] || {}

  return {
    days: span,
    generatedAt: now.toISOString(),
    totals: {
      all: Number(totals.totalAll) || 0,
      period: Number(totals.totalPeriod) || 0,
      today: Number(totals.totalToday) || 0,
      last7Days: Number(totals.total7) || 0,
    },
    byDay: dayKeys.map((date) => ({ date, count: dayMap.get(date) || 0 })),
    byPlacement: mapCounts(placementRows, 'placement'),
    byPage: mapCounts(pageRows, 'path'),
    byReferrer: mapCounts(referrerRows, 'referrerType'),
    byDevice: mapCounts(deviceRows, 'device'),
    byItem: mapCounts(itemRows, 'itemSlug'),
    byArea: mapCounts(areaRows, 'areaSlug'),
  }
}
