import { describe, expect, it } from 'vitest'
import { selectRelatedProjects } from '../related-projects'

const projects = [
  {
    id: '1',
    slug: 'sound-banjarnegara',
    title: 'Sound system akad nikah',
    category: 'Wedding',
    location: 'Banjarnegara',
    eventDate: '2026-05-02',
    excerpt: 'Pemasangan sound system dan lighting untuk akad.',
    featured: true,
  },
  {
    id: '2',
    slug: 'tenda-purwokerto',
    title: 'Tenda hajatan keluarga',
    category: 'Hajatan',
    location: 'Purwokerto',
    eventDate: '2026-04-11',
    excerpt: 'Tenda roder dan kursi futura untuk hajatan.',
    featured: false,
  },
  {
    id: '3',
    slug: 'seminar-wonosobo',
    title: 'Seminar kampus',
    category: 'Seminar',
    location: 'Wonosobo',
    eventDate: '2026-03-01',
    excerpt: 'Sound system dan LED screen untuk seminar.',
    featured: false,
  },
]

describe('selectRelatedProjects', () => {
  it('memilih proyek yang cocok dengan item dan wilayah', () => {
    const result = selectRelatedProjects(projects, {
      itemSlug: 'sewa-sound-system',
      itemLabel: 'Sewa Sound System',
      areaName: 'Kabupaten Banjarnegara',
    })
    expect(result.isFallback).toBe(false)
    expect(result.items[0].slug).toBe('sound-banjarnegara')
    expect(result.heading).toContain('Banjarnegara')
    expect(result.items[0].relationLabel).toContain('Banjarnegara')
  })

  it('memberi label jujur saat tidak ada proyek yang cocok', () => {
    const result = selectRelatedProjects(projects, {
      itemSlug: 'sewa-genset',
      itemLabel: 'Sewa Genset',
      areaName: 'Kebumen',
    })
    expect(result.isFallback).toBe(true)
    expect(result.items.length).toBe(3)
    expect(result.note.toLowerCase()).toContain('belum ada dokumentasi')
  })

  it('menampilkan proyek umum saat tanpa konteks', () => {
    const result = selectRelatedProjects(projects, {})
    expect(result.isFallback).toBe(false)
    expect(result.items.length).toBe(3)
    expect(result.items[0].relationLabel.startsWith('Proyek')).toBe(true)
  })

  it('menangani daftar kosong dan batas jumlah', () => {
    expect(selectRelatedProjects([], { areaName: 'Wonosobo' }).items).toEqual([])
    expect(selectRelatedProjects(projects, {}, 1).items).toHaveLength(1)
    expect(selectRelatedProjects(null, {}).items).toEqual([])
  })

  it('mengabaikan entri tanpa slug', () => {
    const result = selectRelatedProjects([{ title: 'rusak' }, ...projects], {})
    expect(result.items.every((item) => Boolean(item.slug))).toBe(true)
  })
})
