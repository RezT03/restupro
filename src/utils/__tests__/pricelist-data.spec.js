import { describe, expect, it } from 'vitest'
import {
  defaultPricelist,
  normalizePricelist,
  validatePricelistInput,
} from '../../../server/src/pricelist-data.js'

describe('pricelist-data', () => {
  it('menyediakan default tanpa harga karangan', () => {
    const list = defaultPricelist()
    expect(list.groups.length).toBeGreaterThan(5)
    expect(list.note.length).toBeGreaterThan(20)
    for (const group of list.groups) {
      expect(group.items.length).toBeGreaterThan(0)
      for (const item of group.items) expect(item.price).toBe('')
    }
  })

  it('default baru tidak berbagi referensi dengan pemanggil sebelumnya', () => {
    const first = defaultPricelist()
    first.groups[0].items[0].name = 'diubah'
    expect(defaultPricelist().groups[0].items[0].name).not.toBe('diubah')
  })

  it('menormalkan input longgar dan membersihkan HTML', () => {
    const list = normalizePricelist({
      note: '<b>Catatan</b> harga',
      groups: [{ title: ' Grup <i>Satu</i> ', items: [{ name: 'Paket A', price: 'Rp 1.000.000' }] }],
    })
    expect(list.note).toBe('Catatan harga')
    expect(list.groups[0].title).toBe('Grup Satu')
    expect(list.groups[0].items[0].unit).toBe('paket')
    expect(list.groups[0].items[0].price).toBe('Rp 1.000.000')
  })

  it('jatuh ke default bila grup kosong', () => {
    expect(normalizePricelist({ groups: [] }).groups.length).toBeGreaterThan(0)
    expect(normalizePricelist(null).groups.length).toBeGreaterThan(0)
  })

  it('memvalidasi input admin secara ketat', () => {
    expect(validatePricelistInput(null).ok).toBe(false)
    expect(validatePricelistInput({ groups: [] }).ok).toBe(false)
    expect(
      validatePricelistInput({ note: 'ok', groups: [{ title: '', items: [{ name: 'A' }] }] }).ok,
    ).toBe(false)
    expect(
      validatePricelistInput({ note: 'ok', groups: [{ title: 'Grup', items: [] }] }).ok,
    ).toBe(false)

    const valid = validatePricelistInput({
      note: 'Catatan',
      groups: [{ title: 'Tenda', itemSlug: 'sewa-tenda', items: [{ name: 'Paket Tenda' }] }],
    })
    expect(valid.ok).toBe(true)
    expect(valid.value.groups[0].itemSlug).toBe('sewa-tenda')
  })
})
