import { describe, expect, it } from 'vitest'
import { classifyReferrer, validateWaClick, cleanTrackedPath } from '../../../server/src/wa-tracking-rules.js'

describe('wa-tracking-rules', () => {
  it('mengklasifikasikan referrer tanpa menyimpan URL mentah', () => {
    expect(classifyReferrer('https://www.google.com/search?q=sewa+sound')).toBe('google')
    expect(classifyReferrer('')).toBe('direct')
    expect(classifyReferrer('https://restuproduction.com/layanan')).toBe('internal')
    expect(classifyReferrer('https://www.instagram.com/restuprodctn')).toBe('social')
    expect(classifyReferrer('https://contoh-situs-lain.test/artikel')).toBe('other')
  })

  it('membuang query string dan hash dari path', () => {
    expect(cleanTrackedPath('/layanan/sewa-tenda?utm=x#form')).toBe('/layanan/sewa-tenda')
    expect(cleanTrackedPath('https://evil.test/x')).toBe('')
  })

  it('memvalidasi payload dan menormalkan slug', () => {
    const result = validateWaClick({
      placement: 'Sticky Bar!',
      path: '/layanan/sewa-sound-system/banjarnegara?utm=1',
      itemSlug: 'sewa-sound-system',
      areaSlug: 'banjarnegara',
      referrerType: 'google',
      device: 'mobile',
    })
    expect(result.ok).toBe(true)
    expect(result.value.placement).toBe('sticky-bar')
    expect(result.value.path).toBe('/layanan/sewa-sound-system/banjarnegara')
    expect(result.value.itemSlug).toBe('sewa-sound-system')
    expect(result.value.areaSlug).toBe('banjarnegara')
    expect(result.value.referrerType).toBe('google')
  })

  it('menolak path dan kategori tidak valid', () => {
    expect(validateWaClick({ path: 'bukan-path' }).ok).toBe(false)
    expect(validateWaClick({ path: '/', referrerType: 'newsletter' }).ok).toBe(false)
    expect(validateWaClick({ path: '/', device: 'watch' }).ok).toBe(false)
    expect(validateWaClick(null).ok).toBe(false)
  })

  it('mengabaikan slug item/wilayah yang tidak dikenal', () => {
    const result = validateWaClick({ path: '/', itemSlug: 'sewa-unknown', areaSlug: 'atlantis' })
    expect(result.value.itemSlug).toBe('')
    expect(result.value.areaSlug).toBe('')
    expect(result.value.referrerType).toBe('direct')
    expect(result.value.device).toBe('desktop')
  })
})
