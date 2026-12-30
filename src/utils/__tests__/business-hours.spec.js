import { describe, expect, it } from 'vitest'
import { parseOpeningHours } from '../../../server/src/business-hours.js'

describe('parseOpeningHours', () => {
  it('menerima format schema.org', () => {
    const parsed = parseOpeningHours('Mo-Sa 08:00-17:00')
    expect(parsed.valid).toBe(true)
    expect(parsed.schemaText).toBe('Mo-Sa 08:00-17:00')
    expect(parsed.specification[0].dayOfWeek).toEqual([
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ])
    expect(parsed.displayText).toBe('Sen–Sab 08.00–17.00 WIB')
  })

  it('menerima nama hari bahasa Indonesia dan titik sebagai pemisah', () => {
    const parsed = parseOpeningHours('Senin-Sabtu 08.00-17.00')
    expect(parsed.valid).toBe(true)
    expect(parsed.specification[0].opens).toBe('08:00')
    expect(parsed.specification[0].closes).toBe('17:00')
  })

  it('memisahkan beberapa rentang dengan koma', () => {
    const parsed = parseOpeningHours('Mo-Fr 08:00-16:00, Sa 09:00-13:00')
    expect(parsed.valid).toBe(true)
    expect(parsed.specification).toHaveLength(2)
    expect(parsed.schemaText).toContain('Sa 09:00-13:00')
  })

  it('menolak input kosong atau rusak', () => {
    expect(parseOpeningHours('').valid).toBe(false)
    expect(parseOpeningHours('kapan saja').valid).toBe(false)
    expect(parseOpeningHours('Mo-Sa 25:00-26:00').valid).toBe(false)
    expect(parseOpeningHours('Mo-Sa 09:00-09:00').valid).toBe(false)
  })
})
