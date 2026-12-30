import { db } from './db.js'

/**
 * Penyimpanan testimoni klien (MySQL `testimonials`).
 * Catatan SEO: testimoni ditampilkan sebagai konten + bintang HTML biasa.
 * Jangan tambahkan AggregateRating atau Review self-serving ke schema LocalBusiness.
 */

const COLUMNS = `
  id, author_name, author_role, city, quote, rating, source, item_slug, area_slug,
  event_date, status, featured, sort_order, created_at, updated_at
`

function rowToTestimonial(row) {
  return {
    id: row.id,
    authorName: row.author_name,
    authorRole: row.author_role || '',
    city: row.city || '',
    quote: row.quote,
    rating: Math.min(Math.max(Number(row.rating) || 5, 1), 5),
    source: row.source || 'Google',
    itemSlug: row.item_slug || '',
    areaSlug: row.area_slug || '',
    eventDate: row.event_date || '',
    status: row.status || 'published',
    featured: Boolean(row.featured),
    sortOrder: Number(row.sort_order) || 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function listTestimonials({ publishedOnly = false, limit = 120 } = {}) {
  const safeLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 120, 1), 500)
  const where = publishedOnly ? "WHERE status = 'published'" : ''
  const [rows] = await db().query(
    `SELECT ${COLUMNS} FROM testimonials ${where}
     ORDER BY featured DESC, sort_order ASC, event_date DESC, created_at DESC LIMIT ?`,
    [safeLimit],
  )
  return rows.map(rowToTestimonial)
}

export async function getTestimonialById(id) {
  const [rows] = await db().query(`SELECT ${COLUMNS} FROM testimonials WHERE id = ? LIMIT 1`, [id])
  return rows.length ? rowToTestimonial(rows[0]) : null
}

export async function insertTestimonial(t) {
  await db().query(
    `INSERT INTO testimonials
      (id, author_name, author_role, city, quote, rating, source, item_slug, area_slug,
       event_date, status, featured, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      t.id,
      t.authorName,
      t.authorRole || '',
      t.city || '',
      t.quote,
      t.rating,
      t.source || 'Google',
      t.itemSlug || '',
      t.areaSlug || '',
      t.eventDate || '',
      t.status,
      t.featured ? 1 : 0,
      t.sortOrder || 0,
      t.createdAt,
      t.updatedAt,
    ],
  )
  return t
}

export async function updateTestimonial(id, t) {
  await db().query(
    `UPDATE testimonials SET
       author_name = ?, author_role = ?, city = ?, quote = ?, rating = ?, source = ?,
       item_slug = ?, area_slug = ?, event_date = ?, status = ?, featured = ?,
       sort_order = ?, updated_at = ?
     WHERE id = ?`,
    [
      t.authorName,
      t.authorRole || '',
      t.city || '',
      t.quote,
      t.rating,
      t.source || 'Google',
      t.itemSlug || '',
      t.areaSlug || '',
      t.eventDate || '',
      t.status,
      t.featured ? 1 : 0,
      t.sortOrder || 0,
      t.updatedAt,
      id,
    ],
  )
  return { ...t, id }
}

export async function deleteTestimonial(id) {
  await db().query('DELETE FROM testimonials WHERE id = ?', [id])
}
