import { inject, watchEffect } from 'vue'
import { parseOpeningHours } from '../../server/src/business-hours.js'
import { SETTINGS_KEY } from './settings'

export const SITE_URL = 'https://restuproduction.com'
export const DEFAULT_IMAGE = '/images/hero.png'
export const BUSINESS_NAME = 'Restu Production'
export const GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/aFf2C6yFZsrveVeS9?g_st=ac'
export const INSTAGRAM_URL = 'https://www.instagram.com/restuprodctn'
export const TIKTOK_URL = 'https://www.tiktok.com/@restuprodctn'

export const DEFAULT_TITLE = 'Sewa Perlengkapan Event, Sound System & Tenda Wonosobo'
export const DEFAULT_DESCRIPTION =
  'Sewa sound system, tenda, kursi futura, lighting, dekorasi custom, dan EO di Wonosobo, Banjarnegara, Purwokerto, Purbalingga, Kebumen, dan Cilacap.'

export const AREA_SERVED = [
  { '@type': 'AdministrativeArea', name: 'Kabupaten Wonosobo' },
  { '@type': 'AdministrativeArea', name: 'Kertek' },
  { '@type': 'AdministrativeArea', name: 'Garung' },
  { '@type': 'AdministrativeArea', name: 'Kejajar' },
  { '@type': 'AdministrativeArea', name: 'Dieng' },
  { '@type': 'AdministrativeArea', name: 'Mojotengah' },
  { '@type': 'AdministrativeArea', name: 'Leksono' },
  { '@type': 'AdministrativeArea', name: 'Selomerto' },
  { '@type': 'AdministrativeArea', name: 'Kalikajar' },
  { '@type': 'AdministrativeArea', name: 'Sapuran' },
  { '@type': 'AdministrativeArea', name: 'Watumalang' },
  { '@type': 'AdministrativeArea', name: 'Sukoharjo' },
  { '@type': 'AdministrativeArea', name: 'Kaliwiro' },
  { '@type': 'AdministrativeArea', name: 'Wadaslintang' },
  { '@type': 'AdministrativeArea', name: 'Kepil' },
  { '@type': 'AdministrativeArea', name: 'Kabupaten Banjarnegara' },
  { '@type': 'City', name: 'Purwokerto' },
  { '@type': 'AdministrativeArea', name: 'Kabupaten Banyumas' },
  { '@type': 'AdministrativeArea', name: 'Kabupaten Purbalingga' },
  { '@type': 'AdministrativeArea', name: 'Kabupaten Kebumen' },
  { '@type': 'AdministrativeArea', name: 'Kabupaten Cilacap' },
  { '@type': 'AdministrativeArea', name: 'Kabupaten Temanggung' },
  { '@type': 'AdministrativeArea', name: 'Kabupaten Magelang' },
  { '@type': 'City', name: 'Kota Magelang' },
  { '@type': 'AdministrativeArea', name: 'Kabupaten Purworejo' },
  { '@type': 'AdministrativeArea', name: 'Kabupaten Batang' },
  { '@type': 'AdministrativeArea', name: 'Kabupaten Pekalongan' },
  { '@type': 'AdministrativeArea', name: 'Kabupaten Kendal' },
  { '@type': 'City', name: 'Semarang' },
  { '@type': 'AdministrativeArea', name: 'Solo Raya' },
  { '@type': 'AdministrativeArea', name: 'Jawa Tengah' },
]

export const OFFER_CATALOG = {
  '@type': 'OfferCatalog',
  name: 'Layanan Restu Production',
  itemListElement: [
    {
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: 'Sewa Sound System',
        description:
          'Sewa sound system indoor dan outdoor untuk hajatan, seminar, konser, dan acara instansi.',
      },
    },
    {
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: 'Sewa Tenda & Alat Pesta',
        description:
          'Sewa tenda roder, sarnafil, dekorasi tenda, meja, kursi, dan peralatan catering.',
      },
    },
    {
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: 'Sewa Perlengkapan Event, Panggung, Rigging & Lighting',
        description:
          'Panggung modular, rigging, lighting, LED screen, genset, dan barikade untuk event.',
      },
    },
    {
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: 'Jasa Dekorasi Custom',
        description:
          'Dekorasi panggung, backdrop, gate masuk, booth pameran, wedding, dan event tematik.',
      },
    },
    {
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: 'EO & Event Organizer',
        description:
          'Konsep acara, rundown, koordinasi vendor, dan tim teknis untuk acara di Wonosobo dan sekitarnya.',
      },
    },
  ],
}

export const LOCAL_BUSINESS = {
  '@type': 'LocalBusiness',
  '@id': `${SITE_URL}/#business`,
  name: BUSINESS_NAME,
  alternateName: 'RESPRO',
  url: `${SITE_URL}/`,
  image: `${SITE_URL}${DEFAULT_IMAGE}`,
  logo: `${SITE_URL}/images/RESPRO%20LOGO-exc.svg`,
  telephone: '+6282145632380',
  email: 'info@restuproduction.com',
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Wonosobo',
    addressRegion: 'Jawa Tengah',
    addressCountry: 'ID',
  },
  hasMap: GOOGLE_MAPS_URL,
  sameAs: [GOOGLE_MAPS_URL, INSTAGRAM_URL, TIKTOK_URL],
  areaServed: AREA_SERVED,
  hasOfferCatalog: OFFER_CATALOG,
}

export const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: BUSINESS_NAME,
  alternateName: 'RESPRO',
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/images/RESPRO%20LOGO-exc.svg`,
  email: 'info@restuproduction.com',
  telephone: '+6282145632380',
  sameAs: [GOOGLE_MAPS_URL, INSTAGRAM_URL, TIKTOK_URL],
}

export const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: BUSINESS_NAME,
  inLanguage: 'id-ID',
  publisher: { '@id': `${SITE_URL}/#organization` },
}

export function absoluteUrl(path = '/') {
  if (/^https?:\/\//i.test(path)) return path
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

/** Jaga meta description tetap 140–160 karakter agar tidak terpotong di SERP. */
export function fitDescription(text, fallback = DEFAULT_DESCRIPTION) {
  const clean = String(text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  let value = clean || fallback
  if (value.length < 140) value = `${value} ${fallback}`.trim()
  if (value.length > 160) value = `${value.slice(0, 157).trimEnd()}…`
  return value
}

function normalizeStructuredData(value) {
  if (!value) return []
  const list = Array.isArray(value) ? value : [value]
  return list.flatMap((item) => {
    if (!item) return []
    if (Array.isArray(item['@graph'])) return item['@graph']
    const node = { ...item }
    delete node['@context']
    return [node]
  })
}

/**
 * Salinan LocalBusiness per pemanggilan (tidak pernah memutasi konstanta bersama,
 * sehingga settings request A tidak pernah bocor ke request SSR B).
 */
export function buildLocalBusiness(settings = null) {
  const business = {
    ...LOCAL_BUSINESS,
    address: { ...LOCAL_BUSINESS.address },
  }
  if (settings?.mapsUrl) {
    business.hasMap = settings.mapsUrl
  }
  const hours = settings?.openingHours ? parseOpeningHours(settings.openingHours) : null
  if (hours?.valid) {
    business.openingHours = hours.schemaText
    business.openingHoursSpecification = hours.specification
  }
  return business
}

/** Satu graph berisi entitas bisnis + data khusus rute. */
export function buildJsonLd(extra, settings = null) {
  return {
    '@context': 'https://schema.org',
    '@graph': [ORGANIZATION, buildLocalBusiness(settings), WEBSITE, ...normalizeStructuredData(extra)],
  }
}

export function serviceSchema({ title, name, description, path, faqs = [] }) {
  const nodes = [
    {
      '@type': 'Service',
      '@id': `${absoluteUrl(path)}#service`,
      name: title || name,
      serviceType: name,
      description,
      url: absoluteUrl(path),
      provider: { '@id': `${SITE_URL}/#business` },
      areaServed: AREA_SERVED,
    },
  ]
  if (faqs.length) nodes.push(faqSchema(faqs))
  return nodes
}

/** Schema untuk halaman wilayah: layanan lokal + area yang dilayani. */
export function areaSchema({ name, path, description, services = [], faqs = [] }) {
  const nodes = [
    {
      '@type': 'Service',
      '@id': `${absoluteUrl(path)}#service`,
      name: `Sewa Perlengkapan Event & EO ${name}`,
      serviceType: 'Event Equipment Rental & Event Organizer',
      description,
      url: absoluteUrl(path),
      provider: { '@id': `${SITE_URL}/#business` },
      areaServed: [{ '@type': 'AdministrativeArea', name }],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: `Layanan Restu Production di ${name}`,
        itemListElement: services.map((service) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: service.label,
            description: service.description,
          },
        })),
      },
    },
  ]
  if (faqs.length) nodes.push(faqSchema(faqs))
  return nodes
}

/** Schema layanan spesifik satu item di satu wilayah (areaServed tidak digeneralisasi). */
export function localItemServiceSchema({
  title,
  serviceType,
  description,
  path,
  areaName,
  coverage = [],
  faqs = [],
}) {
  const areaServed = [
    {
      '@type': 'AdministrativeArea',
      name: areaName,
      containedInPlace: { '@type': 'AdministrativeArea', name: 'Jawa Tengah' },
    },
    ...coverage.slice(0, 6).map((place) => ({
      '@type': 'AdministrativeArea',
      name: place,
      containedInPlace: { '@type': 'AdministrativeArea', name: areaName },
    })),
  ]
  const nodes = [
    {
      '@type': 'Service',
      '@id': `${absoluteUrl(path)}#service`,
      name: title,
      serviceType: serviceType || title,
      description,
      url: absoluteUrl(path),
      provider: { '@id': `${SITE_URL}/#business` },
      areaServed,
      availableChannel: {
        '@type': 'ServiceChannel',
        serviceUrl: absoluteUrl(path),
        availableLanguage: ['id'],
      },
    },
  ]
  if (faqs.length) nodes.push(faqSchema(faqs))
  return nodes
}

export function breadcrumbSchema(items = []) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function faqSchema(faqs = []) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}

export function createSeoHead(settings = null) {
  return {
    title: `${DEFAULT_TITLE} — ${BUSINESS_NAME}`,
    description: DEFAULT_DESCRIPTION,
    canonical: `${SITE_URL}/`,
    image: `${SITE_URL}${DEFAULT_IMAGE}`,
    type: 'website',
    robots: 'index, follow, max-image-preview:large',
    jsonLd: buildJsonLd(null, settings),
  }
}

function buildSeo(options = {}, settings = null) {
  const {
    title = DEFAULT_TITLE,
    description = DEFAULT_DESCRIPTION,
    path = '/',
    image = DEFAULT_IMAGE,
    type = 'website',
    noindex = false,
    structuredData,
  } = options

  const fullTitle = /Restu Production/i.test(title) ? title : `${title} — ${BUSINESS_NAME}`
  const canonical = absoluteUrl(path)
  const imageUrl = image === null ? '' : absoluteUrl(image)

  return {
    title: fullTitle,
    description: fitDescription(description),
    canonical,
    image: imageUrl,
    type,
    robots: noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    jsonLd: buildJsonLd(structuredData, settings),
  }
}

function ensureMeta(key, value, attributes = {}) {
  let el = document.head.querySelector(`meta[${key}="${value}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(key, value)
    document.head.appendChild(el)
  }
  Object.entries(attributes).forEach(([attr, content]) => el.setAttribute(attr, content))
  return el
}

function ensureLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
  return el
}

function applyDocumentMeta(head) {
  if (typeof document === 'undefined') return

  document.title = head.title
  ensureMeta('name', 'description', { name: 'description', content: head.description })
  ensureMeta('name', 'robots', { name: 'robots', content: head.robots })
  ensureMeta('property', 'og:title', { property: 'og:title', content: head.title })
  ensureMeta('property', 'og:description', {
    property: 'og:description',
    content: head.description,
  })
  ensureMeta('property', 'og:url', { property: 'og:url', content: head.canonical })
  ensureMeta('property', 'og:type', { property: 'og:type', content: head.type })
  ensureMeta('name', 'twitter:title', { name: 'twitter:title', content: head.title })
  ensureMeta('name', 'twitter:description', {
    name: 'twitter:description',
    content: head.description,
  })
  if (head.image) {
    ensureMeta('property', 'og:image', { property: 'og:image', content: head.image })
    ensureMeta('name', 'twitter:image', { name: 'twitter:image', content: head.image })
  } else {
    document.head.querySelector('meta[property="og:image"]')?.remove()
    document.head.querySelector('meta[name="twitter:image"]')?.remove()
  }
  ensureLink('canonical', head.canonical)

  let ld = document.getElementById('route-jsonld')
  if (!ld) {
    ld = document.createElement('script')
    ld.id = 'route-jsonld'
    ld.type = 'application/ld+json'
    document.head.appendChild(ld)
  }
  ld.textContent = JSON.stringify(head.jsonLd)
}

export const SEO_KEY = Symbol('restupro-seo-head')

/**
 * Head management ringan namun SSR-safe.
 * Saat SSR, data ditulis ke state aplikasi dan dirender oleh entry-server.
 * Saat client, tag <head> langsung diperbarui.
 */
export function useSeo(options = {}) {
  const head = inject(SEO_KEY, null)
  const settingsState = inject(SETTINGS_KEY, null)

  const apply = () => {
    const value = typeof options === 'function' ? options() : options
    const next = buildSeo(value, settingsState?.settings?.value || null)
    if (head) {
      Object.assign(head, next)
    }
    applyDocumentMeta(next)
  }

  if (typeof options === 'function') {
    watchEffect(apply)
  } else {
    apply()
  }
}

function escapeJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

export function safeJson(value) {
  return escapeJson(value)
}

export function renderHeadTags(head) {
  const tags = [
    `<title>${escapeHtml(head.title)}</title>`,
    `<meta name="description" content="${escapeHtml(head.description)}" />`,
    `<meta name="robots" content="${escapeHtml(head.robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(head.canonical)}" />`,
    `<meta property="og:type" content="${escapeHtml(head.type)}" />`,
    `<meta property="og:locale" content="id_ID" />`,
    `<meta property="og:site_name" content="${BUSINESS_NAME}" />`,
    `<meta property="og:title" content="${escapeHtml(head.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(head.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(head.canonical)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(head.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(head.description)}" />`,
  ]

  if (head.image) {
    tags.push(
      `<meta property="og:image" content="${escapeHtml(head.image)}" />`,
      `<meta property="og:image:alt" content="Layanan event dan dekorasi Restu Production" />`,
      `<meta name="twitter:image" content="${escapeHtml(head.image)}" />`,
    )
  }

  tags.push(
    `<script type="application/ld+json" id="route-jsonld">${escapeJson(head.jsonLd)}</script>`,
  )

  return tags.join('\n    ')
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}
