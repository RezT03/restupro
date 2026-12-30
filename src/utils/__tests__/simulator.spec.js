import { describe, expect, it } from 'vitest'
import { areas } from '@/data/areas'
import { clampGuests, recommendPackage, SIMULATOR_EVENTS } from '../simulator'

describe('simulator paket', () => {
  it('menjepit jumlah tamu ke rentang wajar', () => {
    expect(clampGuests(0)).toBe(20)
    expect(clampGuests(50000)).toBe(10000)
    expect(clampGuests('abc')).toBe(300)
    expect(clampGuests('450')).toBe(450)
  })

  it('merekomendasikan sound system selalu dan tenda untuk outdoor', () => {
    const result = recommendPackage(
      { eventType: 'wedding', guests: 300, venue: 'outdoor', areaSlug: 'wonosobo' },
      areas,
    )
    const slugs = result.specs.map((spec) => spec.itemSlug)
    expect(slugs).toContain('sewa-sound-system')
    expect(slugs).toContain('sewa-tenda')
    expect(slugs).toContain('jasa-dekorasi')
    expect(result.summary).toContain('300')
    expect(result.areaName).toBe('Wonosobo')
  })

  it('tidak menyarankan tenda untuk acara indoor', () => {
    const result = recommendPackage(
      { eventType: 'seminar', guests: 150, venue: 'indoor' },
      areas,
    )
    const slugs = result.specs.map((spec) => spec.itemSlug)
    expect(slugs).not.toContain('sewa-tenda')
    expect(slugs).toContain('sewa-sound-system')
  })

  it('menambahkan LED, rigging, dan barikade untuk konser besar', () => {
    const result = recommendPackage(
      { eventType: 'konser', guests: 2000, venue: 'outdoor', includeLed: true },
      areas,
    )
    const slugs = result.specs.map((spec) => spec.itemSlug)
    expect(slugs).toContain('sewa-led-screen')
    expect(slugs).toContain('sewa-rigging')
    expect(slugs).toContain('sewa-barikade')
  })

  it('membuat tautan halaman valid untuk setiap rekomendasi', () => {
    const result = recommendPackage({ eventType: 'hajatan', guests: 200 }, areas)
    for (const spec of result.specs) {
      expect(spec.to.startsWith('/layanan/')).toBe(true)
      expect(spec.to.endsWith('/wonosobo')).toBe(true)
    }
  })

  it('memakai wilayah valid dan fallback ke Wonosobo', () => {
    expect(recommendPackage({ areaSlug: 'banjarnegara' }, areas).areaSlug).toBe('banjarnegara')
    expect(recommendPackage({ areaSlug: 'atlantis' }, areas).areaSlug).toBe('wonosobo')
  })

  it('menghasilkan pesan WhatsApp berisi ringkasan singkat', () => {
    const result = recommendPackage({ eventType: 'wedding', guests: 400 }, areas)
    expect(result.waMessage).toContain('Jenis acara')
    expect(result.waMessage).toContain('400')
    for (const spec of result.specs) expect(result.waMessage).toContain(spec.label)
  })

  it('tidak menduplikasi item dalam rekomendasi', () => {
    const result = recommendPackage({ eventType: 'konser', guests: 900, includeEo: true }, areas)
    const slugs = result.specs.map((spec) => spec.itemSlug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(SIMULATOR_EVENTS.length).toBeGreaterThan(3)
  })
})
