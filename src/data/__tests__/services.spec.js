import { describe, expect, it } from 'vitest'
import { services } from '../services'

describe('data layanan', () => {
  it('menampilkan ringkasan umum tanpa nama kota', () => {
    for (const service of services) {
      expect(service.summary).toBeTruthy()
      expect(service.summary).not.toMatch(/Wonosobo/i)
    }
  })

  it('tetap menyimpan kata kunci lokal untuk SEO', () => {
    for (const service of services) {
      expect(service.seoTitle).toMatch(/Wonosobo/i)
      expect(service.description).toMatch(/Wonosobo/i)
    }
  })
})
