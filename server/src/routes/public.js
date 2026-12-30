import { Router } from 'express'
import { getProjectBySlug, getSettings, listProjects, mediaMap, publicProject } from '../store.js'
import { asyncRoute, badRequest, notFound } from '../http.js'
import { createRateLimiter } from '../security.js'
import { validateWaClick } from '../wa-tracking-rules.js'
import { recordWaClick } from '../wa-analytics.js'
import { listTestimonials } from '../testimonials.js'

const router = Router()

// Batas klik per IP di memory (tidak pernah ditulis ke database).
const waTrackLimiter = createRateLimiter({
  prefix: 'wa-track',
  windowMs: 10 * 60 * 1000,
  max: 30,
})

router.get('/health', (req, res) => {
  res.json({
    ok: true,
    uptime: process.uptime(),
    // Dipakai untuk memastikan kode server di hosting sudah versi terbaru.
    capabilities: [
      'media-folders',
      'media-move',
      'rich-text',
      'ssr',
      'sitemap-dynamic',
      'seo-item-area',
      'wa-tracking',
      'pricelist',
      'testimonials',
      'gbp-extras',
    ],
  })
})

router.post(
  '/track/wa',
  waTrackLimiter,
  asyncRoute(async (req, res) => {
    const result = validateWaClick(req.body)
    if (!result.ok) throw badRequest(result.error)
    await recordWaClick(result.value)
    res.setHeader('Cache-Control', 'no-store')
    res.json({ ok: true })
  }),
)

router.get(
  '/projects',
  asyncRoute(async (req, res) => {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 12, 1), 60)
    const category =
      typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : ''

    const [projects, media] = await Promise.all([
      listProjects({ publishedOnly: true, category, limit }),
      mediaMap(),
    ])
    const items = projects.map((project) => publicProject(project, media))
    res.json({ items, total: items.length })
  }),
)

router.get(
  '/projects/:slug',
  asyncRoute(async (req, res, next) => {
    const project = await getProjectBySlug(req.params.slug, true)
    if (!project) return next(notFound('Proyek tidak ditemukan.'))
    res.json({ project: publicProject(project, await mediaMap()) })
  }),
)

router.get(
  '/testimonials',
  asyncRoute(async (req, res) => {
    const items = await listTestimonials({ publishedOnly: true, limit: 60 })
    res.setHeader('Cache-Control', 'public, max-age=60')
    res.json({ items })
  }),
)

router.get(
  '/settings',
  asyncRoute(async (req, res) => {
    res.json({ settings: await getSettings() })
  }),
)

export default router
