import { Router } from 'express'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { config } from '../config.js'
import {
  deleteMedia as removeMedia,
  deleteMediaFolder,
  deleteProject,
  findMedia,
  getProjectById,
  getSettings,
  insertMedia,
  insertMediaFolders,
  insertProject,
  listMedia,
  listMediaFolders,
  listProjects,
  mediaMap,
  mediaUrl,
  moveMedia,
  moveMediaMany,
  newId,
  publicMedia,
  publicProject,
  renameMedia,
  renameMediaFolder,
  saveSettings,
  updateProject,
} from '../store.js'
import { requireAuth } from '../auth.js'
import { asyncRoute, badRequest, notFound } from '../http.js'
import {
  folderChain,
  joinFolder,
  mediaName,
  normalizeFolder,
  validateProject,
  validateSettings,
  validateTestimonial,
} from '../validation.js'
import {
  deleteTestimonial,
  getTestimonialById,
  insertTestimonial,
  listTestimonials,
  updateTestimonial,
} from '../testimonials.js'
import { processUpload } from '../image.js'
import { uploadCategory, uploadMediaFiles } from '../upload.js'
import { getWaClickStats } from '../wa-analytics.js'

const router = Router()
router.use(requireAuth)

router.get(
  '/analytics/wa',
  asyncRoute(async (req, res) => {
    const stats = await getWaClickStats({ days: req.query.days })
    res.setHeader('Cache-Control', 'no-store')
    res.json(stats)
  }),
)

router.get(
  '/projects',
  asyncRoute(async (req, res) => {
    const [projects, media] = await Promise.all([listProjects(), mediaMap()])
    const items = projects
      .slice()
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((project) => publicProject(project, media))
    res.json({ items })
  }),
)

router.post(
  '/projects',
  asyncRoute(async (req, res) => {
    const allowed = new Set((await listMedia()).map((item) => item.id))
    const project = validateProject(req.body, allowed)
    project.id = newId()
    await insertProject(project)
    res.status(201).json({ project: publicProject(project, await mediaMap()) })
  }),
)

router.put(
  '/projects/:id',
  asyncRoute(async (req, res, next) => {
    const existing = await getProjectById(req.params.id)
    if (!existing) return next(notFound('Proyek tidak ditemukan.'))
    const allowed = new Set((await listMedia()).map((item) => item.id))
    const updated = validateProject(req.body, allowed, existing)
    await updateProject(req.params.id, updated)
    res.json({ project: publicProject(updated, await mediaMap()) })
  }),
)

router.delete(
  '/projects/:id',
  asyncRoute(async (req, res, next) => {
    const existing = await getProjectById(req.params.id)
    if (!existing) return next(notFound('Proyek tidak ditemukan.'))
    await deleteProject(req.params.id)
    res.json({ ok: true })
  }),
)

router.get(
  '/media',
  asyncRoute(async (req, res) => {
    const [items, folders] = await Promise.all([listMedia(), listMediaFolders()])
    res.json({ items: items.map(publicMedia), folders, maxUploads: config.maxUploads })
  }),
)

function uploadPaths(value) {
  try {
    const parsed = JSON.parse(String(value || '[]'))
    return Array.isArray(parsed) ? parsed.map((item) => String(item || '')) : []
  } catch {
    return []
  }
}

router.post(
  '/media',
  uploadMediaFiles,
  asyncRoute(async (req, res, next) => {
    const files = req.files || []
    if (!files.length) return next(badRequest('Tidak ada file yang diterima.'))

    const baseFolder = normalizeFolder(req.body?.folder)
    const paths = uploadPaths(req.body?.paths)
    const processed = []
    const errors = []

    for (const [index, file] of files.entries()) {
      const kind = uploadCategory(file)
      const limit =
        kind === 'image'
          ? config.maxImageBytes
          : kind === 'video'
            ? config.maxVideoBytes
            : config.maxPdfBytes
      if (file.buffer.length > limit) {
        errors.push(`${file.originalname}: ukuran melebihi batas.`)
        continue
      }
      try {
        const result = await processUpload(file.buffer, file.mimetype)
        const relative = paths[index] ? normalizeFolder(paths[index]) : ''
        const relativeDir = relative.split('/').slice(0, -1).join('/')
        processed.push({
          file,
          result,
          folder: joinFolder(baseFolder, relativeDir),
        })
      } catch (error) {
        errors.push(`${file.originalname}: ${error.message}`)
      }
    }

    if (!processed.length) {
      return next(badRequest(errors.join(' ') || 'Semua file gagal diproses.'))
    }

    const entries = processed.map(({ file, result, folder }) => {
      const filename = `${randomUUID()}.${result.extension}`
      const thumbFilename = result.thumbBuffer ? `thumb-${randomUUID()}.webp` : null
      return {
        id: newId(),
        name: path
          .basename(file.originalname)
          .replace(/[^a-zA-Z0-9._\- ()]/g, '_')
          .slice(0, 120),
        url: mediaUrl(filename),
        thumbUrl: thumbFilename ? mediaUrl(thumbFilename) : null,
        type: result.type,
        folder,
        size: result.buffer.length,
        width: result.width,
        height: result.height,
        filename,
        thumbFilename,
        data: result.buffer,
        thumbData: result.thumbBuffer,
        createdAt: new Date().toISOString(),
      }
    })

    await insertMedia(entries)
    await insertMediaFolders(
      entries.flatMap((entry) => (entry.folder ? folderChain(entry.folder) : [])),
    )
    res.status(201).json({ items: entries.map(publicMedia), errors })
  }),
)

router.post(
  '/media/folders',
  asyncRoute(async (req, res, next) => {
    const path = normalizeFolder(req.body?.path)
    if (!path) return next(badRequest('Nama folder tidak valid.'))
    await insertMediaFolders(folderChain(path))
    res.status(201).json({ folder: path })
  }),
)

// Harus dideklarasikan sebelum `/media/:id` agar "folders"/"move" tidak dianggap id.
router.patch(
  '/media/move',
  asyncRoute(async (req, res, next) => {
    const ids = Array.isArray(req.body?.ids)
      ? req.body.ids.map(String).filter(Boolean)
      : []
    if (!ids.length) return next(badRequest('Pilih media yang akan dipindahkan.'))
    const folder = normalizeFolder(req.body?.folder)
    await insertMediaFolders(folderChain(folder))
    const moved = await moveMediaMany(ids, folder)
    res.json({ ok: true, moved, folder })
  }),
)

router.patch(
  '/media/folders',
  asyncRoute(async (req, res, next) => {
    const from = normalizeFolder(req.body?.from)
    const to = normalizeFolder(req.body?.to)
    if (!from) return next(badRequest('Folder asal tidak valid.'))
    if (!to) return next(badRequest('Nama folder baru tidak valid.'))
    if (from !== to) {
      await insertMediaFolders(folderChain(to))
      await renameMediaFolder(from, to)
    }
    res.json({ ok: true, from, to })
  }),
)

router.delete(
  '/media/folders',
  asyncRoute(async (req, res, next) => {
    const path = normalizeFolder(req.query?.path)
    if (!path) return next(badRequest('Folder tidak valid.'))
    const result = await deleteMediaFolder(path)
    if (!result.deleted) {
      return next(
        badRequest(
          `Folder masih berisi ${result.mediaCount} media. Pindahkan atau hapus isinya dulu.`,
        ),
      )
    }
    res.json({ ok: true, removed: result.removed })
  }),
)

router.patch(
  '/media/:id',
  asyncRoute(async (req, res, next) => {
    const item = await findMedia(req.params.id)
    if (!item) return next(notFound('Media tidak ditemukan.'))

    const hasName = req.body?.name !== undefined
    const hasFolder = req.body?.folder !== undefined
    if (!hasName && !hasFolder) {
      return next(badRequest('Nama atau folder baru wajib diisi.'))
    }

    let updated = item
    if (hasName) updated = await renameMedia(item.id, mediaName(req.body.name))
    if (hasFolder) {
      const folder = normalizeFolder(req.body.folder)
      await insertMediaFolders(folderChain(folder))
      updated = await moveMedia(item.id, folder)
    }
    res.json({ item: publicMedia(updated) })
  }),
)

router.delete(
  '/media/:id',
  asyncRoute(async (req, res, next) => {
    const item = await findMedia(req.params.id)
    if (!item) return next(notFound('Media tidak ditemukan.'))
    await removeMedia(req.params.id)
    res.json({ ok: true })
  }),
)

router.get(
  '/testimonials',
  asyncRoute(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.json({ items: await listTestimonials({ publishedOnly: false, limit: 500 }) })
  }),
)

router.post(
  '/testimonials',
  asyncRoute(async (req, res) => {
    const testimonial = validateTestimonial(req.body)
    testimonial.id = newId()
    await insertTestimonial(testimonial)
    res.status(201).json({ item: testimonial })
  }),
)

router.put(
  '/testimonials/:id',
  asyncRoute(async (req, res, next) => {
    const existing = await getTestimonialById(req.params.id)
    if (!existing) return next(notFound('Testimoni tidak ditemukan.'))
    const updated = validateTestimonial(req.body, existing)
    await updateTestimonial(req.params.id, updated)
    res.json({ item: updated })
  }),
)

router.delete(
  '/testimonials/:id',
  asyncRoute(async (req, res, next) => {
    const existing = await getTestimonialById(req.params.id)
    if (!existing) return next(notFound('Testimoni tidak ditemukan.'))
    await deleteTestimonial(req.params.id)
    res.json({ ok: true })
  }),
)

router.get(
  '/settings',
  asyncRoute(async (req, res) => {
    res.json({ settings: await getSettings() })
  }),
)

router.put(
  '/settings',
  asyncRoute(async (req, res) => {
    const settings = validateSettings(req.body)
    await saveSettings(settings)
    res.json({ settings })
  }),
)

export default router
