import { config } from './config.js'
import { listProjects } from './store.js'
import {
  AREA_SLUGS,
  LEGACY_SERVICE_SLUGS,
  RENTAL_ITEM_SLUGS,
  canonicalItemHubPath,
  canonicalRentalAreaPath,
} from './seo-pages.js'

const SITE_URL = (config.siteUrl || 'https://restuproduction.com').replace(/\/$/, '')
const CACHE_TTL_MS = 60 * 60 * 1000

let cachedXml = ''
let cachedAt = 0

/* Halaman statis tetap + 12 hub item + 9 halaman wilayah + 108 halaman item × wilayah.
   Slug hub/area diambil dari seo-pages.js (satu sumber dengan router & redirect),
   sedangkan proyek berstatus published ditambahkan otomatis dari database. */
const STATIC_PAGES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/layanan', changefreq: 'monthly', priority: '0.9' },
  { path: '/pricelist', changefreq: 'monthly', priority: '0.85' },
  ...LEGACY_SERVICE_SLUGS.map((slug) => ({
    path: `/layanan/${slug}`,
    changefreq: 'monthly',
    priority: '0.9',
  })),
  ...RENTAL_ITEM_SLUGS.map((slug) => ({
    path: canonicalItemHubPath(slug),
    changefreq: 'monthly',
    priority: '0.85',
  })),
  { path: '/wilayah', changefreq: 'monthly', priority: '0.9' },
  ...AREA_SLUGS.map((slug) => ({
    path: `/wilayah/${slug}`,
    changefreq: 'monthly',
    priority: '0.8',
  })),
  ...RENTAL_ITEM_SLUGS.flatMap((itemSlug) =>
    AREA_SLUGS.map((areaSlug) => ({
      path: canonicalRentalAreaPath(itemSlug, areaSlug),
      changefreq: 'monthly',
      priority: '0.8',
    })),
  ),
  { path: '/project', changefreq: 'weekly', priority: '0.8' },
  { path: '/about', changefreq: 'monthly', priority: '0.7' },
  { path: '/invoice', changefreq: 'monthly', priority: '0.5' },
]

const XML_ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

function escapeXml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => XML_ENTITIES[char])
}

/** Ubah tanggal apa pun menjadi YYYY-MM-DD, atau kosong bila tidak valid. */
function isoDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

function urlEntry({ path, lastmod, changefreq, priority }) {
  const lines = [`    <loc>${escapeXml(`${SITE_URL}${path}`)}</loc>`]
  if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`)
  if (changefreq) lines.push(`    <changefreq>${changefreq}</changefreq>`)
  if (priority) lines.push(`    <priority>${priority}</priority>`)
  return `  <url>\n${lines.join('\n')}\n  </url>`
}

/**
 * Sitemap dinamis: halaman statis, 12 hub item, 9 halaman wilayah, 108 halaman
 * item × wilayah, dan semua proyek berstatus published.
 * Proyek baru otomatis muncul tanpa perlu mengubah daftar manual.
 */
export async function renderSitemap({ force = false } = {}) {
  if (!force && cachedXml && Date.now() - cachedAt < CACHE_TTL_MS) return cachedXml

  let projects = []
  try {
    projects = await listProjects({ publishedOnly: true, limit: 1000 })
  } catch (error) {
    // Sitemap tetap bisa disajikan walau query proyek gagal.
    console.error('[sitemap] Gagal memuat proyek:', error)
  }

  const projectEntries = projects
    .filter((project) => project.slug)
    .map((project) => ({
      path: `/project/${project.slug}`,
      lastmod: isoDate(project.updatedAt || project.createdAt),
      changefreq: 'monthly',
      priority: '0.7',
    }))

  const latestProjectDate = projectEntries.reduce(
    (latest, entry) => (entry.lastmod > latest ? entry.lastmod : latest),
    '',
  )

  const pages = []
  for (const page of STATIC_PAGES) {
    pages.push({
      ...page,
      lastmod: page.path === '/' || page.path === '/project' ? latestProjectDate : '',
    })
    // Detail proyek diletakkan tepat setelah halaman indeks proyek.
    if (page.path === '/project') pages.push(...projectEntries)
  }

  cachedXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map(urlEntry),
    '</urlset>',
    '',
  ].join('\n')
  cachedAt = Date.now()
  return cachedXml
}
