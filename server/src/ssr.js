import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { PROJECT_ROOT, config } from './config.js'
import { getProjectBySlug, getSettings, listProjects, mediaMap, publicProject } from './store.js'

const SITE_URL = config.siteUrl || 'https://restuproduction.com'

let rendererPromise = null
let rendererFile = ''
let rendererMtime = 0

function findRendererFile(staticDir) {
  const candidates = [
    path.join(staticDir, 'ssr', 'entry-server.js'),
    path.join(PROJECT_ROOT, 'dist', 'ssr', 'entry-server.js'),
  ]
  return candidates.find((file) => fs.existsSync(file)) || ''
}

/** Muat bundle SSR hasil `npm run build:ssr`. */
export async function loadRenderer(staticDir) {
  const file = findRendererFile(staticDir)
  if (!file) return null
  const mtime = fs.statSync(file).mtimeMs
  if (!rendererPromise || file !== rendererFile || mtime !== rendererMtime) {
    rendererFile = file
    rendererMtime = mtime
    rendererPromise = import(pathToFileURL(file).href)
  }
  return rendererPromise
}

function decodePath(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function pathnameOf(url) {
  try {
    const pathname = decodePath(new URL(url, SITE_URL).pathname)
    return pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/'
  } catch {
    return '/'
  }
}

async function projectList(limit) {
  const [projects, media] = await Promise.all([
    listProjects({ publishedOnly: true, limit }),
    mediaMap(),
  ])
  return projects.map((project) => publicProject(project, media))
}

/**
 * Data awal untuk HTML pertama. Semua konten katalog/proyek diambil langsung
 * dari store server, bukan lewat fetch internal yang menambah latensi.
 */
export async function buildInitialState(url) {
  const pathname = pathnameOf(url)
  const state = {
    settings: await getSettings(),
    routePath: pathname,
  }

  if (pathname === '/') {
    state.homeProjects = await projectList(3)
  } else if (pathname === '/project') {
    state.projects = await projectList(60)
  } else if (pathname.startsWith('/project/')) {
    const slug = pathname.slice('/project/'.length)
    const project = slug ? await getProjectBySlug(slug, true) : null
    if (!project) {
      state.project = null
      state.relatedProjects = []
      state.projectMissing = true
      return state
    }

    const [media, projects] = await Promise.all([mediaMap(), projectList(20)])
    state.project = publicProject(project, media)
    state.relatedProjects = projects.filter((item) => item.id !== project.id).slice(0, 3)
  }

  return state
}

function stripDefaultSeo(template) {
  return template
    .replace(/\s*<title>[\s\S]*?<\/title>/i, '')
    .replace(
      /\s*<meta\s+[^>]*(?:name|property)="(?:description|keywords|author|robots|og:[^"]+|twitter:[^"]+)"[^>]*>/gi,
      '',
    )
    .replace(/\s*<link\s+[^>]*rel="canonical"[^>]*>/gi, '')
    .replace(/\s*<script\s+[^>]*id="route-jsonld"[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/\s*<!--app-head-->\s*/gi, '')
}

function injectBeforeClosingHead(template, content) {
  return template.includes('</head>')
    ? template.replace('</head>', () => `${content}\n  </head>`)
    : `${content}\n${template}`
}

function injectState(template, stateJson) {
  // Pakai blok JSON, bukan script inline yang dieksekusi, agar tetap aman
  // terhadap CSP `script-src 'self'` tanpa perlu 'unsafe-inline'.
  const block = `<script type="application/json" id="__INITIAL_STATE__">${stateJson}</script>`
  if (template.includes('<!--app-state-->')) {
    return template.replace('<!--app-state-->', () => block)
  }
  return template.replace('</body>', () => `  ${block}\n  </body>`)
}

function injectApp(template, appHtml) {
  // Replacer berupa fungsi agar karakter `$` pada konten tidak ditafsirkan
  // sebagai pola penggantian String.replace.
  if (template.includes('<div id="app"></div>')) {
    return template.replace('<div id="app"></div>', () => `<div id="app">${appHtml}</div>`)
  }
  return template.replace(/<div id="app"[^>]*><\/div>/i, () => `<div id="app">${appHtml}</div>`)
}

/** Render satu URL dan gabungkan dengan template index.html hasil build client. */
export async function renderSsr({ url, staticDir, templateFile }) {
  const renderer = await loadRenderer(staticDir)
  if (!renderer?.render || !fs.existsSync(templateFile)) return null

  const state = await buildInitialState(url)
  const result = await renderer.render(url, state)
  const template = fs.readFileSync(templateFile, 'utf8')

  let html = stripDefaultSeo(template)
  html = injectBeforeClosingHead(html, result.headHtml)
  html = injectApp(html, result.html)
  html = injectState(html, result.stateJson)
  return html
}
