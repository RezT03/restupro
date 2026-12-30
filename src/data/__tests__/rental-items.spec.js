import { describe, expect, it } from 'vitest'
import {
  RENTAL_ITEM_ALIASES,
  RENTAL_ITEM_SLUGS,
  AREA_SLUGS,
  LEGACY_SERVICE_SLUGS,
  canonicalItemHubPath,
  canonicalPublicRedirect,
  canonicalRentalAreaPath,
  canonicalServiceRedirect,
  resolvePublicRouteStatus,
} from '../../../server/src/seo-pages.js'
import {
  AREA_SHORT_PLACES,
  getPairedItems,
  getRentalItem,
  getRentalItemAreaPage,
  getRentalItemHubPage,
  rentalItems,
} from '../rental-items'
import { services } from '../services'
import { areas } from '../areas'
import { fitDescription } from '../../utils/seo'

describe('data item rental per wilayah (SEO)', () => {
  it('slug item dan area sinkron dengan konstanta server/sitemap', () => {
    expect(rentalItems.map((item) => item.slug).sort()).toEqual([...RENTAL_ITEM_SLUGS].sort())
    expect(areas.map((area) => area.slug).sort()).toEqual([...AREA_SLUGS].sort())
    expect(new Set(RENTAL_ITEM_SLUGS).size).toBe(RENTAL_ITEM_SLUGS.length)
    for (const [alias, target] of Object.entries(RENTAL_ITEM_ALIASES)) {
      expect(RENTAL_ITEM_SLUGS).toContain(target)
      expect(RENTAL_ITEM_SLUGS).not.toContain(alias)
    }
  })

  it('semua 12 × 9 halaman punya metadata unik, valid, dan tanpa konten ganda', () => {
    const titles = new Set()
    const seoTitles = new Set()
    const descriptions = new Set()
    const h1s = new Set()
    const faqQuestionSets = new Set()

    for (const item of rentalItems) {
      expect(item.image.startsWith('/images/')).toBe(true)
      expect(item.specs.length).toBeGreaterThanOrEqual(4)
      expect(item.packages.length).toBeGreaterThanOrEqual(3)
      for (const paired of getPairedItems(item)) {
        expect(getRentalItem(paired.slug)).toBeTruthy()
      }

      for (const area of areas) {
        const page = getRentalItemAreaPage(item.slug, area.slug)
        expect(page).not.toBeNull()
        expect(page.h1).toBe(`${item.label} ${area.name}`)
        expect(page.title).toContain(item.label)
        expect(page.seoTitle).toContain(area.name)
        expect(`${page.seoTitle} — Restu Production`.length).toBeLessThanOrEqual(60)
        expect(page.description).toContain(area.name)

        expect(page.description.length).toBeGreaterThanOrEqual(140)
        expect(page.description.length).toBeLessThanOrEqual(160)
        expect(page.description.endsWith('…')).toBe(false)

        expect(fitDescription(page.description)).toBe(page.description)
        expect(canonicalRentalAreaPath(item.slug, area.slug)).toBe(
          `/layanan/${item.slug}/${area.slug}`,
        )
        expect(page.path).toBe(canonicalRentalAreaPath(item.slug, area.slug))
        expect(page.faqs.length).toBeGreaterThanOrEqual(5)
        expect(page.faqs.every((faq) => faq.answer.length > 60)).toBe(true)
        expect(AREA_SHORT_PLACES[area.slug].every((p) => area.coverage.includes(p))).toBe(true)

        titles.add(page.title)
        seoTitles.add(page.seoTitle)
        descriptions.add(page.description)
        h1s.add(page.h1)
        faqQuestionSets.add(page.faqs.map((faq) => faq.question).join('|'))
      }
    }

    const total = rentalItems.length * areas.length
    expect(total).toBe(108)
    expect(titles.size).toBe(total)
    expect(seoTitles.size).toBe(total)
    expect(descriptions.size).toBe(total)
    expect(h1s.size).toBe(total)
    expect(faqQuestionSets.size).toBe(total)
  })

  it('mengarahkan alias ke URL canonical dan tidak mengubah layanan lama', () => {
    expect(canonicalServiceRedirect('/layanan/rental-sound-system/banjarnegara')).toBe(
      '/layanan/sewa-sound-system/banjarnegara',
    )
    expect(canonicalServiceRedirect('/layanan/sewa-sound/Banjarnegara')).toBe(
      '/layanan/sewa-sound-system/banjarnegara',
    )
    expect(canonicalServiceRedirect('/layanan/rental-lighting')).toBe('/layanan/sewa-lighting')
    expect(canonicalServiceRedirect('/layanan/sewa-sound-system/banjarnegara')).toBe('')
    expect(canonicalServiceRedirect('/layanan/sewa-sound-system-wonosobo')).toBe('')
    expect(canonicalItemHubPath('sewa-sound-system')).toBe('/layanan/sewa-sound-system')
    expect(getRentalItem('rental-sound-system')?.slug).toBe('sewa-sound-system')
    expect(getRentalItemAreaPage('tidak-ada', 'banjarnegara')).toBeNull()
    expect(getRentalItemAreaPage('sewa-sound-system', 'yogyakarta')).toBeNull()
  })

  it('halaman induk item punya deskripsi ideal dan URL layanan lama sinkron', () => {
    expect(services.map((service) => service.slug).sort()).toEqual([...LEGACY_SERVICE_SLUGS].sort())
    const hubTitles = new Set()
    for (const item of rentalItems) {
      const hub = getRentalItemHubPage(item.slug)
      expect(hub.path).toBe(`/layanan/${item.slug}`)
      expect(hub.description.length).toBeGreaterThanOrEqual(140)
      expect(hub.description.length).toBeLessThanOrEqual(160)
      expect(hub.description.endsWith('…')).toBe(false)
      expect(fitDescription(hub.description)).toBe(hub.description)
      expect(`${hub.seoTitle} — Restu Production`.length).toBeLessThanOrEqual(60)
      hubTitles.add(hub.seoTitle)
      for (const faq of hub.faqs) {
        expect(faq.question).not.toContain('{')
        expect(faq.answer).not.toContain('{')
      }
      for (const spec of hub.specs) expect(spec.text).not.toContain('{')
      for (const pkg of hub.packages) expect(pkg.text).not.toContain('{')
    }
    expect(hubTitles.size).toBe(rentalItems.length)
  })

  it('redirect canonical dan status HTTP mencegah soft-404', () => {
    expect(canonicalPublicRedirect('/layanan/sewa-sound-system/')).toBe(
      '/layanan/sewa-sound-system',
    )
    expect(canonicalPublicRedirect('/LAYANAN/RENTAL-SOUND-SYSTEM/BANJARNEGARA/')).toBe(
      '/layanan/sewa-sound-system/banjarnegara',
    )
    expect(canonicalPublicRedirect('/index.html')).toBe('/')
    expect(canonicalPublicRedirect('/dist/index.html')).toBe('/')
    expect(canonicalPublicRedirect('/layanan/rental-sound-system-wonosobo')).toBe('')
    expect(canonicalPublicRedirect('/layanan/sewa-sound-system-wonosobo')).toBe('')

    expect(resolvePublicRouteStatus('/')).toBe(200)
    expect(resolvePublicRouteStatus('/layanan/sewa-sound-system-wonosobo')).toBe(200)
    expect(resolvePublicRouteStatus('/layanan/sewa-sound-system')).toBe(200)
    expect(resolvePublicRouteStatus('/layanan/sewa-sound-system/banjarnegara')).toBe(200)
    expect(resolvePublicRouteStatus('/layanan/sewa-sound-system/yogyakarta')).toBe(404)
    expect(resolvePublicRouteStatus('/layanan/tidak-ada')).toBe(404)
    expect(resolvePublicRouteStatus('/layanan')).toBe(200)
    expect(resolvePublicRouteStatus('/wilayah/wonosobo')).toBe(200)
    expect(resolvePublicRouteStatus('/wilayah/jakarta')).toBe(404)
    expect(resolvePublicRouteStatus('/halaman-ngawur')).toBe(404)
    expect(resolvePublicRouteStatus('/project/abc', { projectMissing: false })).toBe(200)
    expect(resolvePublicRouteStatus('/project/abc', { projectMissing: true })).toBe(404)
    expect(resolvePublicRouteStatus('/admin')).toBe(200)
  })
})
