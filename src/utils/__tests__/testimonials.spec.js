import { describe, expect, it } from 'vitest'
import { selectTestimonials } from '../testimonials'

const items = [
  {
    id: 'a',
    authorName: 'Rina',
    quote: 'Sound system-nya jernih.',
    rating: 5,
    itemSlug: 'sewa-sound-system',
    areaSlug: 'banjarnegara',
    status: 'published',
    featured: false,
    eventDate: '2026-05-01',
  },
  {
    id: 'b',
    authorName: 'Budi',
    quote: 'Tenda rapi dan tim cepat.',
    rating: 4,
    itemSlug: 'sewa-tenda',
    areaSlug: 'purwokerto',
    status: 'published',
    eventDate: '2026-04-01',
  },
  {
    id: 'c',
    authorName: 'Sari',
    quote: 'Pelayanan ramah.',
    rating: 5,
    status: 'draft',
  },
]

describe('selectTestimonials', () => {
  it('memprioritaskan testimoni yang cocok layanan + wilayah', () => {
    const result = selectTestimonials(items, {
      itemSlug: 'sewa-sound-system',
      areaSlug: 'banjarnegara',
    })
    expect(result.items[0].id).toBe('a')
    expect(result.items[0].contextBadge).toBe('Ulasan layanan & wilayah ini')
    expect(result.contextMatchCount).toBe(1)
  })

  it('tidak menampilkan testimoni draft', () => {
    const result = selectTestimonials(items, {})
    expect(result.items.some((item) => item.id === 'c')).toBe(false)
  })

  it('menjepit rating ke rentang 1–5', () => {
    const result = selectTestimonials([{ id: 'd', quote: 'ok', rating: 99 }], {})
    expect(result.items[0].rating).toBe(5)
  })

  it('menjaga label konteks tetap jujur', () => {
    const result = selectTestimonials(items, { areaSlug: 'kebumen' })
    expect(result.contextMatchCount).toBe(0)
    expect(result.items.every((item) => item.contextBadge === '')).toBe(true)
  })

  it('menangani input tidak valid', () => {
    expect(selectTestimonials(null, {}).items).toEqual([])
    expect(selectTestimonials([{ id: 'x' }], {}).items).toEqual([])
  })
})
