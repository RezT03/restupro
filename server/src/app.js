import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import compression from 'compression'
import { config, PROJECT_ROOT } from './config.js'
import { initAdminAuth } from './admin-auth.js'
import { getMediaFile, initStore } from './store.js'
import { HttpError, asyncRoute, notFound } from './http.js'
import { createRateLimiter, originGuard, securityHeaders } from './security.js'
import { normalizeUploadError } from './upload.js'
import publicRoutes from './routes/public.js'
import authRoutes from './routes/auth.js'
import adminRoutes from './routes/admin.js'
import { renderSitemap } from './sitemap.js'
import { renderSsr, resolveRouteStatus } from './ssr.js'
import { canonicalPublicRedirect } from './seo-pages.js'

const app = express()
app.disable('x-powered-by')
if (config.trustProxy) app.set('trust proxy', 1)

/* LiteSpeed mem-require startup file, jadi modul ESM ini tidak boleh punya
   top-level await. Inisialisasi DB dijalankan sebagai promise dan request
   ditunda sampai selesai. */
const ready = initStore()
  .then(() => initAdminAuth())
  .catch((error) => {
    console.error('[server] Inisialisasi gagal:', error)
    throw error
  })
ready.catch(() => {})

app.use((req, res, next) => {
  ready.then(() => next(), next)
})

const parseJson = express.json({ limit: '1mb', strict: true })

app.use(securityHeaders)
app.use(compression({ threshold: 1024 }))
// Multipart ditangani multer di route upload; jangan pernah dikirim ke body-parser JSON.
app.use((req, res, next) => {
  if (req.is('multipart/form-data')) return next()
  parseJson(req, res, next)
})
app.use(originGuard)
// Rate limit hanya untuk API. Halaman SSR dan aset statis tidak boleh ikut
// tertahan karena crawler memuat banyak URL + aset dalam satu waktu.
app.use('/api', createRateLimiter({ prefix: 'api', windowMs: 15 * 60 * 1000, max: 400 }))

app.use('/api', publicRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api', (req, res) => {
  // Log method + path asli supaya 404 di hosting mudah ditelusuri (kode lama
  // vs. rewrite proxy). Lihat log aplikasi di panel hosting.
  console.warn(`[api] 404 ${req.method} ${req.originalUrl}`)
  res.status(404).json({ error: 'Endpoint tidak ditemukan.' })
})

// File media kini disimpan sebagai blob di MySQL, bukan lagi di folder uploads/.
app.get(
  '/media/:filename',
  asyncRoute(async (req, res, next) => {
    const filename = String(req.params.filename)
    if (!/^[A-Za-z0-9._-]+$/.test(filename)) return next(notFound('Media tidak ditemukan.'))
    const file = await getMediaFile(filename)
    if (!file || !file.data?.length) return next(notFound('Media tidak ditemukan.'))

    res.setHeader('Content-Type', file.type)
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox")
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    res.send(file.data)
  }),
)
app.use('/media', (req, res, next) => next(notFound('Media tidak ditemukan.')))

/* Sitemap dinamis: halaman statis + proyek published dari database.
   Didaftarkan sebelum static agar tidak tertimpa file dengan nama sama. */
app.get(
  '/sitemap.xml',
  asyncRoute(async (req, res) => {
    const xml = await renderSitemap()
    res.setHeader('Content-Type', 'application/xml; charset=utf-8')
    res.setHeader('Cache-Control', 'public, max-age=3600')
    res.send(xml)
  }),
)

const distDir = path.join(PROJECT_ROOT, 'dist')
const configuredDir = config.staticDir ? path.resolve(PROJECT_ROOT, config.staticDir) : null

/* Selalu sajikan dari dist/ (atau STATIC_DIR eksplisit). Jangan pernah jatuh ke
   index.html yang dibongkar di public_html/ karena bisa berisi title/canonical
   beranda yang basi dan menyebabkan duplikat URL di Google. */
const staticDir = configuredDir || distDir
const indexFile = path.join(staticDir, 'index.html')
if (config.isProduction) console.log(`[static] root=${staticDir} index=${fs.existsSync(indexFile)}`)

// Bundle SSR, source server, env, dan file sensitif tidak boleh disajikan sebagai aset publik.
app.use((req, res, next) => {
  let relative
  try {
    relative = decodeURIComponent(req.path).replace(/^\/+/, '')
  } catch {
    return res.status(400).end()
  }
  if (!relative) return next()
  const parts = relative.split('/').map((part) => part.toLowerCase())
  const first = parts[0]
  const blockedDirs = new Set([
    'server',
    'node_modules',
    'nodevenv',
    '.git',
    '.vite',
    'src',
    'scripts',
    'docs',
    'e2e',
    'ssr',
  ])
  const isDistSsr = first === 'dist' && (parts[1] === 'ssr' || parts[1] === '.vite')
  if (
    blockedDirs.has(first) ||
    isDistSsr ||
    relative.startsWith('.env') ||
    /\.(sql|log|env|map|zip|tar|gz|rar|7z|bak|ini|sh)$/i.test(relative) ||
    ['package.json', 'package-lock.json'].includes(relative.toLowerCase())
  ) {
    return res.status(404).end()
  }
  next()
})

// Normalisasi URL canonical (301): trailing slash, index.html, alias /layanan, huruf besar.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()
  const rawUrl = req.originalUrl || req.url
  let pathname
  let search = ''
  try {
    const parsed = new URL(rawUrl, 'http://localhost')
    search = parsed.search || ''
    pathname = decodeURIComponent(parsed.pathname)
  } catch {
    return next()
  }
  const target = canonicalPublicRedirect(pathname)
  if (target && target !== pathname) {
    res.setHeader('Cache-Control', 'public, max-age=3600')
    return res.redirect(301, `${target}${search}`)
  }
  next()
})

if (fs.existsSync(indexFile)) {
  const serveStatic = express.static(staticDir, { index: false, redirect: false, maxAge: '1h' })
  app.use(serveStatic)
  // Bila web server melakukan internal rewrite ke /dist/assets/... sebelum Node,
  // tetap layani dari folder dist/ yang sama (tanpa mengubah URL canonical halaman).
  app.use('/dist', serveStatic)

  app.get(
    '*',
    asyncRoute(async (req, res, next) => {
      // Hanya render HTML. Permintaan aset ber-ekstensi yang tidak ditemukan dibiarkan 404.
      const rawPath = String(req.originalUrl || req.url).split('?')[0]
      const lastSegment = rawPath.split('/').pop() || ''
      if (lastSegment.includes('.')) return next()
      if (!req.accepts('html')) return next()

      try {
        const rendered = await renderSsr({
          url: req.originalUrl || req.url,
          staticDir,
          templateFile: indexFile,
        })
        if (rendered) {
          res.status(rendered.status)
          res.setHeader('Cache-Control', 'no-cache')
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          return res.send(rendered.html)
        }
      } catch (error) {
        // SSR tidak boleh membuat situs mati; fallback ke shell SPA.
        console.error('[ssr] Gagal merender halaman:', error)
      }

      let status = 200
      try {
        status = await resolveRouteStatus(req.originalUrl || req.url)
      } catch {
        status = 200
      }
      res.status(status)
      res.setHeader('Cache-Control', 'no-cache')
      return res.sendFile(indexFile)
    }),
  )

  // Permintaan aset yang tidak ditemukan tidak boleh jatuh ke HTML beranda.
  app.use((req, res) => {
    res.status(404).end()
  })
} else {
  app.get('/', (req, res) => {
    res.json({
      message:
        'Server API Restu Production berjalan. Build frontend (folder dist/) belum ditemukan; jalankan npm run build lalu upload folder dist/.',
      endpoints: ['/api/health', '/api/projects', '/api/settings'],
    })
  })
}

app.use((error, req, res, next) => {
  const normalized = normalizeUploadError(error) || error
  const status = normalized instanceof HttpError ? normalized.status : 500
  if (status >= 500) console.error('[server]', error)
  if (res.headersSent) return next(error)
  res.status(status).json({
    error:
      status >= 500 ? 'Terjadi kesalahan pada server.' : normalized.message || 'Permintaan gagal.',
  })
})

export default app
