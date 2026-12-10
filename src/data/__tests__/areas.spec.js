import { describe, expect, it } from 'vitest'
import {
  AREA_OFFERINGS,
  areas,
  getArea,
  getNearbyAreas,
  groupedAreas,
  keywordLinks,
} from '../areas'
import { getService } from '../services'

const serviceSlugOf = (path) => String(path).replace('/layanan/', '')

describe('data wilayah', () => {
  it('memakai slug unik dan data wajib lengkap', () => {
    const slugs = new Set()
    for (const area of areas) {
      expect(slugs.has(area.slug)).toBe(false)
      slugs.add(area.slug)
      expect(area.name).toBeTruthy()
      expect(area.title).toContain(area.name)
      expect(area.seoTitle).toBeTruthy()
      expect(area.description.length).toBeGreaterThan(60)
      expect(area.intro.length).toBeGreaterThanOrEqual(2)
      expect(area.coverage.length).toBeGreaterThanOrEqual(4)
      expect(area.faqs.length).toBeGreaterThanOrEqual(4)
      expect(area.image.startsWith('/images/')).toBe(true)
    }
    expect(areas.length).toBeGreaterThanOrEqual(8)
  })

  it('menautkan layanan dan wilayah sekitar yang valid', () => {
    for (const item of AREA_OFFERINGS) {
      expect(getService(serviceSlugOf(item.to))).toBeTruthy()
    }
    for (const area of areas) {
      for (const item of area.keywords) {
        expect(getService(serviceSlugOf(item.to))).toBeTruthy()
      }
      for (const nearby of getNearbyAreas(area)) {
        expect(getArea(nearby.slug)).toBeTruthy()
      }
    }
    for (const item of keywordLinks('Wonosobo')) {
      expect(getService(serviceSlugOf(item.to))).toBeTruthy()
    }
  })

  it('mengelompokkan semua wilayah tepat sekali', () => {
    const total = groupedAreas().reduce((sum, group) => sum + group.items.length, 0)
    expect(total).toBe(areas.length)
  })
})
