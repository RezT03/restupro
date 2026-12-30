/**
 * Data awal & aturan pricelist — modul ESM murni TANPA import apa pun.
 * Dipakai oleh server (store & validasi settings) maupun frontend (normalisasi & tampilan).
 *
 * Harga sengaja kosong ('') secara default: kami tidak mengarang nominal harga bisnis.
 * Admin mengisi harga aktual lewat tab "Pricelist" di /admin. Bila kosong, tampilan
 * menampilkan tombol minta penawaran via WhatsApp.
 */

export const PRICELIST_LIMITS = Object.freeze({
  maxGroups: 12,
  maxItemsPerGroup: 30,
  titleMax: 100,
  itemSlugMax: 60,
  noteMax: 400,
  itemNameMax: 140,
  unitMax: 50,
  priceMax: 60,
  itemNoteMax: 400,
})

export const DEFAULT_PRICELIST_NOTE =
  'Harga setiap paket disesuaikan dengan jumlah unit, durasi pemakaian, detail perlengkapan, serta jarak pengiriman ke lokasi acara. Hubungi WhatsApp kami untuk penawaran resmi tertulis sesuai kebutuhan acara Anda.'

const RAW_DEFAULT_GROUPS = [
  {
    title: 'Sewa Sound System',
    itemSlug: 'sewa-sound-system',
    items: [
      {
        name: 'Paket Hajatan & Sambutan',
        unit: 'paket / hari',
        price: '',
        note: 'Untuk hajatan, syukuran, pengajian, atau acara keluarga di rumah/pendopo dengan kebutuhan sambutan, ceramah, dan musik latar.',
      },
      {
        name: 'Paket Seminar & Meeting',
        unit: 'paket / hari',
        price: '',
        note: 'Fokus pada kejernihan suara pembicara, mikrofon meja/clip-on, audio laptop, dan kontrol volume ruangan yang tidak berlebihan.',
      },
      {
        name: 'Paket Konser & Hiburan',
        unit: 'paket / hari',
        price: '',
        note: 'Line-array/sistem lebih besar dengan subwoofer, monitor panggung, dan operator khusus untuk band atau artis.',
      },
    ],
  },
  {
    title: 'Sewa Tenda',
    itemSlug: 'sewa-tenda',
    items: [
      {
        name: 'Tenda Hajatan & Resepsi',
        unit: 'm² / paket',
        price: '',
        note: 'Tenda utama roder atau sarnafil untuk menaungi ratusan hingga ribuan kursi tamu di halaman acara.',
      },
      {
        name: 'Tenda Bazar, Pameran & Stand',
        unit: 'unit / hari',
        price: '',
        note: 'Tenda sarnafil berukuran ringkas per stand untuk pameran produk, bazar UMKM, atau booth promosi.',
      },
      {
        name: 'Tenda Kombinasi Dekorasi',
        unit: 'paket / hari',
        price: '',
        note: 'Paket tenda lengkap dengan dekorasi plafon, lighting tenda, meja kursi, dan area panggung.',
      },
    ],
  },
  {
    title: 'Sewa Kursi Futura',
    itemSlug: 'sewa-kursi-futura',
    items: [
      {
        name: 'Kursi Tamu Standard',
        unit: 'unit / hari',
        price: '',
        note: 'Kursi futura tanpa cover untuk hajatan keluarga, syukuran, dan acara santai.',
      },
      {
        name: 'Kursi Futura + Cover & Pita',
        unit: 'unit / hari',
        price: '',
        note: 'Tampilan kursi seragam dan rapi untuk resepsi pernikahan, lamaran, atau acara formal.',
      },
      {
        name: 'Paket Kursi, Meja & Tenda',
        unit: 'paket / hari',
        price: '',
        note: 'Kombinasi kursi futura, meja tamu, meja prasmanan, dan tenda dalam satu tagihan.',
      },
    ],
  },
  {
    title: 'Sewa Alat Pesta',
    itemSlug: 'sewa-alat-pesta',
    items: [
      {
        name: 'Paket Prasmanan',
        unit: 'paket / pax',
        price: '',
        note: 'Meja buffet, chafing dish, piring makan, sendok garpu, gelas, dan meja air minum sesuai jumlah pax.',
      },
      {
        name: 'Paket Hajatan Lengkap',
        unit: 'paket / hari',
        price: '',
        note: 'Gabungan tenda, kursi futura, meja tamu, meja prasmanan, dan perlengkapan makan dalam satu koordinasi.',
      },
      {
        name: 'Paket Gathering & Bazar',
        unit: 'paket / hari',
        price: '',
        note: 'Meja panjang, kursi susun, dan tenda stand yang praktis untuk kegiatan kantor, komunitas, atau kampus.',
      },
    ],
  },
  {
    title: 'Sewa Lighting',
    itemSlug: 'sewa-lighting',
    items: [
      {
        name: 'Lighting Dekorasi & Wedding',
        unit: 'paket / hari',
        price: '',
        note: 'Penerangan dekorasi, pohon, backdrop, dan spot pengantin untuk tampilan foto yang hangat dan elegan.',
      },
      {
        name: 'Lighting Panggung Acara',
        unit: 'paket / hari',
        price: '',
        note: 'Kombinasi par LED, spot, dan moving head dasar untuk seminar, launching, atau pertunjukan seni.',
      },
      {
        name: 'Lighting Konser & Festival',
        unit: 'paket / hari',
        price: '',
        note: 'Rigging lighting lebih padat dengan moving head, beam, blinder, dan operator lighting dedicated.',
      },
    ],
  },
  {
    title: 'Sewa Panggung',
    itemSlug: 'sewa-panggung',
    items: [
      {
        name: 'Panggung Hajatan & Pelaminan',
        unit: 'm² / paket',
        price: '',
        note: 'Panggung rendah hingga sedang untuk dekorasi akad/resepsi, tempat duduk mempelai, dan MC.',
      },
      {
        name: 'Panggung Seminar & Wisuda',
        unit: 'm² / paket',
        price: '',
        note: 'Panggung rapi dengan podium, meja tamu kehormatan, dan tata letak sesuai tata acara resmi.',
      },
      {
        name: 'Panggung Konser & Pertunjukan',
        unit: 'm² / paket',
        price: '',
        note: 'Platform panggung yang lebih tinggi dan lebar lengkap dengan struktur rigging atas.',
      },
    ],
  },
  {
    title: 'Sewa LED Screen',
    itemSlug: 'sewa-led-screen',
    items: [
      {
        name: 'LED Presentasi & Seminar',
        unit: 'm² / hari',
        price: '',
        note: 'Satu layar utama format 16:9 untuk menampilkan slide, video company profile, atau logo acara.',
      },
      {
        name: 'LED Panggung + Samping',
        unit: 'paket / hari',
        price: '',
        note: 'Layar utama dengan satu atau dua layar pendamping untuk menampilkan live kamera atau teks.',
      },
      {
        name: 'Videotron Outdoor Event',
        unit: 'm² / hari',
        price: '',
        note: 'Layar outdoor ukuran besar untuk konser, nobar, festival, atau peluncuran produk.',
      },
    ],
  },
  {
    title: 'Sewa Rigging',
    itemSlug: 'sewa-rigging',
    items: [
      {
        name: 'Goalpost & Portal Lighting',
        unit: 'unit / hari',
        price: '',
        note: 'Struktur dua tiang dengan balok atas untuk menggantung barisan par LED atau signage panggung.',
      },
      {
        name: 'Flat / Box Truss Dekorasi',
        unit: 'meter / hari',
        price: '',
        note: 'Rangkaian truss untuk backdrop, hanging dekorasi, atau bingkai LED screen dengan tampilan rapi.',
      },
      {
        name: 'Roof Truss Panggung Outdoor',
        unit: 'paket / hari',
        price: '',
        note: 'Struktur atap panggung lengkap untuk konser, festival, dan event outdoor skala besar.',
      },
    ],
  },
  {
    title: 'Sewa Genset',
    itemSlug: 'sewa-genset',
    items: [
      {
        name: 'Genset Hajatan & Sound',
        unit: 'unit / hari',
        price: '',
        note: 'Kapasitas untuk sound system, lighting dasar, penerangan tenda, dan kebutuhan sambutan/konsumsi.',
      },
      {
        name: 'Genset Wedding & Produksi',
        unit: 'unit / hari',
        price: '',
        note: 'Untuk acara dengan kombinasi sound, lighting panggung, LED screen, dekorasi, dan AC/cooling fan.',
      },
      {
        name: 'Genset Konser & Industri',
        unit: 'unit / hari',
        price: '',
        note: 'Kapasitas besar (atau beberapa unit paralel) untuk festival, pabrik, maupun lokasi tanpa jaringan PLN.',
      },
    ],
  },
  {
    title: 'Sewa Barikade',
    itemSlug: 'sewa-barikade',
    items: [
      {
        name: 'Pembatas Depan Panggung',
        unit: 'unit / hari',
        price: '',
        note: 'Deretan barikade mengelilingi area bawah panggung untuk konser, dangdut, atau pertunjukan musik.',
      },
      {
        name: 'Pembatas Gate & Registrasi',
        unit: 'unit / hari',
        price: '',
        note: 'Alur antrean tiket, gerbang masuk acara, dan pemisahan area tamu undangan.',
      },
      {
        name: 'Pembatas Area Khusus',
        unit: 'unit / hari',
        price: '',
        note: 'Pengamanan area genset, backstage, parkir VIP, atau area perangkat teknis agar tidak terlalu dekat dengan pengunjung.',
      },
    ],
  },
  {
    title: 'Jasa Dekorasi Custom',
    itemSlug: 'jasa-dekorasi',
    items: [
      {
        name: 'Dekorasi Akad, Lamaran & Resepsi',
        unit: 'paket',
        price: '',
        note: 'Dekorasi panggung mempelai, backdrop, meja akad, dan pintu masuk tamu yang serasi.',
      },
      {
        name: 'Dekorasi Seminar & Korporat',
        unit: 'paket',
        price: '',
        note: 'Backdrop stage, wall of fame, signage registrasi, dan tata ruang acara dengan identitas perusahaan/kampus.',
      },
      {
        name: 'Dekorasi Booth & Event Tematik',
        unit: 'paket',
        price: '',
        note: 'Booth pameran, dekorasi bazar, hingga set panggung festival dengan properti khusus.',
      },
    ],
  },
  {
    title: 'Event Organizer (EO)',
    itemSlug: 'event-organizer',
    items: [
      {
        name: 'EO Wedding & Resepsi',
        unit: 'paket acara',
        price: '',
        note: 'Perencanaan akad & resepsi, pengaturan tamu keluarga, koordinasi adat/MC, dekorasi, dan perlengkapan pesta.',
      },
      {
        name: 'EO Seminar, Gathering & Instansi',
        unit: 'paket acara',
        price: '',
        note: 'Pengelolaan acara kantor, pelatihan, seminar kampus, launching produk, dan konferensi.',
      },
      {
        name: 'EO Konser, Festival & Komunitas',
        unit: 'paket acara',
        price: '',
        note: 'Manajemen produksi panggung, penjadwalan artis, pengaturan pengunjung, dan keamanan area.',
      },
    ],
  },
]

const cleanText = (value, max, multiline = false) => {
  let text = String(value ?? '').replace(/<[^>]*>/g, '')
  // eslint-disable-next-line no-control-regex
  text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
  if (multiline) return text.replace(/\s+/g, ' ').trim().slice(0, max)
  return text.replace(/\s+/g, ' ').trim().slice(0, max)
}

const cleanSlug = (value) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .slice(0, PRICELIST_LIMITS.itemSlugMax)

/** Salinan default baru (deep copy) — aman untuk per-request SSR maupun form admin. */
export function defaultPricelist() {
  return {
    note: DEFAULT_PRICELIST_NOTE,
    groups: RAW_DEFAULT_GROUPS.map((group) => ({
      title: group.title,
      itemSlug: group.itemSlug,
      note: '',
      items: group.items.map((item) => ({ ...item })),
    })),
  }
}

/** Normalisasi lembut untuk pembacaan settings (tidak pernah melempar error). */
export function normalizePricelist(input) {
  const source = input && typeof input === 'object' ? input : {}
  const note =
    source.note !== undefined
      ? cleanText(source.note, PRICELIST_LIMITS.noteMax)
      : DEFAULT_PRICELIST_NOTE

  const rawGroups = Array.isArray(source.groups) ? source.groups : []
  const groups = []
  for (const group of rawGroups.slice(0, PRICELIST_LIMITS.maxGroups)) {
    if (!group || typeof group !== 'object') continue
    const title = cleanText(group.title, PRICELIST_LIMITS.titleMax)
    const items = []
    const rawItems = Array.isArray(group.items) ? group.items : []
    for (const item of rawItems.slice(0, PRICELIST_LIMITS.maxItemsPerGroup)) {
      if (!item || typeof item !== 'object') continue
      const name = cleanText(item.name, PRICELIST_LIMITS.itemNameMax)
      if (!name) continue
      items.push({
        name,
        unit: cleanText(item.unit, PRICELIST_LIMITS.unitMax) || 'paket',
        price: cleanText(item.price, PRICELIST_LIMITS.priceMax),
        note: cleanText(item.note, PRICELIST_LIMITS.itemNoteMax),
      })
    }
    if (!title || !items.length) continue
    groups.push({
      title,
      itemSlug: cleanSlug(group.itemSlug),
      note: cleanText(group.note, PRICELIST_LIMITS.noteMax),
      items,
    })
  }

  if (!groups.length) return defaultPricelist()
  return { note, groups }
}

/** Validasi ketat untuk penyimpanan admin — mengembalikan { ok, value?, error? }. */
export function validatePricelistInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, error: 'Data pricelist tidak valid.' }
  }
  const L = PRICELIST_LIMITS
  if (typeof input.note !== 'string' && input.note !== undefined) {
    return { ok: false, error: 'Catatan pricelist tidak valid.' }
  }
  const rawNote = String(input.note ?? '')
  if (rawNote.length > L.noteMax * 2) {
    return { ok: false, error: `Catatan harga terlalu panjang (maks. ${L.noteMax} karakter).` }
  }

  if (!Array.isArray(input.groups) || !input.groups.length || input.groups.length > L.maxGroups) {
    return { ok: false, error: `Pricelist harus berisi 1–${L.maxGroups} grup harga.` }
  }

  const groups = []
  for (const [gi, group] of input.groups.entries()) {
    if (!group || typeof group !== 'object') {
      return { ok: false, error: `Grup harga ke-${gi + 1} tidak valid.` }
    }
    const title = cleanText(group.title, L.titleMax)
    if (!title) return { ok: false, error: `Judul grup harga ke-${gi + 1} wajib diisi.` }
    if (String(group.title || '').length > L.titleMax) {
      return { ok: false, error: `Judul grup ke-${gi + 1} melebihi ${L.titleMax} karakter.` }
    }
    if (group.note !== undefined && String(group.note).length > L.noteMax) {
      return { ok: false, error: `Catatan grup "${title}" terlalu panjang.` }
    }
    if (!Array.isArray(group.items) || !group.items.length || group.items.length > L.maxItemsPerGroup) {
      return {
        ok: false,
        error: `Grup "${title}" harus memiliki 1–${L.maxItemsPerGroup} item harga.`,
      }
    }

    const items = []
    for (const [ii, item] of group.items.entries()) {
      if (!item || typeof item !== 'object') {
        return { ok: false, error: `Item ke-${ii + 1} pada grup "${title}" tidak valid.` }
      }
      const name = cleanText(item.name, L.itemNameMax)
      if (!name) {
        return { ok: false, error: `Nama item ke-${ii + 1} pada grup "${title}" wajib diisi.` }
      }
      if (String(item.name || '').length > L.itemNameMax) {
        return { ok: false, error: `Nama item "${name}" melebihi ${L.itemNameMax} karakter.` }
      }
      for (const [key, max] of [
        ['unit', L.unitMax],
        ['price', L.priceMax],
        ['note', L.itemNoteMax],
      ]) {
        if (item[key] !== undefined && String(item[key]).length > max) {
          return {
            ok: false,
            error: `Kolom ${key} pada item "${name}" melebihi ${max} karakter.`,
          }
        }
      }
      items.push({
        name,
        unit: cleanText(item.unit, L.unitMax) || 'paket',
        price: cleanText(item.price, L.priceMax),
        note: cleanText(item.note, L.itemNoteMax),
      })
    }

    groups.push({
      title,
      itemSlug: cleanSlug(group.itemSlug),
      note: cleanText(group.note, L.noteMax),
      items,
    })
  }

  return {
    ok: true,
    value: {
      note: cleanText(rawNote, L.noteMax) || DEFAULT_PRICELIST_NOTE,
      groups,
    },
  }
}
