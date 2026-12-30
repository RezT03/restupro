/**
 * Data halaman jangkauan wilayah.
 *
 * Setiap area punya halaman sendiri di /wilayah/:slug dengan konten lokal,
 * kata kunci pencarian (mis. "sewa sound system Wonosobo", "sewa kursi futura
 * Wonosobo", "EO Wonosobo"), dan tautan balik ke halaman layanan serta beranda.
 */

export const AREA_OFFERINGS = [
  {
    key: 'sound',
    itemSlug: 'sewa-sound-system',
    label: 'Sewa Sound System',
    keyword: 'sewa sound system',
    description:
      'Tata suara untuk hajatan, seminar, konser, dan acara instansi, lengkap dengan operator dan backup perangkat.',
    to: '/layanan/sewa-sound-system',
  },
  {
    key: 'tenda',
    itemSlug: 'sewa-tenda',
    label: 'Sewa Tenda & Kursi Futura',
    keyword: 'sewa kursi futura',
    description:
      'Tenda roder dan sarnafil, kursi futura, meja, serta alat pesta untuk hajatan, wedding, dan acara keluarga.',
    to: '/layanan/sewa-tenda',
  },
  {
    key: 'lighting',
    itemSlug: 'sewa-lighting',
    label: 'Sewa Lighting, Panggung & Perlengkapan Event',
    keyword: 'sewa lighting',
    description:
      'Lighting panggung, rigging, LED screen, genset, dan barikade untuk konser, seminar, dan festival.',
    to: '/layanan/sewa-lighting',
  },
  {
    key: 'dekorasi',
    itemSlug: 'jasa-dekorasi',
    label: 'Dekorasi Custom & Wedding',
    keyword: 'jasa dekorasi',
    description:
      'Dekorasi panggung, backdrop, gate masuk, booth pameran, dan area foto yang dibuat sesuai tema acara.',
    to: '/layanan/jasa-dekorasi',
  },
  {
    key: 'eo',
    itemSlug: 'event-organizer',
    label: 'EO & Event Organizer',
    keyword: 'EO',
    description:
      'Konsep acara, rundown, koordinasi vendor, dan tim teknis di lokasi dalam satu koordinasi.',
    to: '/layanan/event-organizer',
  },
]

const AREA_NAME_SLUGS = {
  Wonosobo: 'wonosobo',
  Banjarnegara: 'banjarnegara',
  Purwokerto: 'purwokerto',
  Purbalingga: 'purbalingga',
  Kebumen: 'kebumen',
  Cilacap: 'cilacap',
  Temanggung: 'temanggung',
  Magelang: 'magelang',
  Purworejo: 'purworejo',
}

/** Kata kunci pencarian lokal yang ditampilkan sebagai chip di tiap halaman wilayah. */
export function keywordLinks(name, slug) {
  const areaSlug = slug || AREA_NAME_SLUGS[name] || 'wonosobo'
  const to = (itemSlug) => `/layanan/${itemSlug}/${areaSlug}`
  return [
    { label: `Sewa sound system ${name}`, to: to('sewa-sound-system') },
    { label: `Sewa lighting ${name}`, to: to('sewa-lighting') },
    { label: `Sewa rigging ${name}`, to: to('sewa-rigging') },
    { label: `Sewa tenda ${name}`, to: to('sewa-tenda') },
    { label: `Sewa kursi futura ${name}`, to: to('sewa-kursi-futura') },
    { label: `Sewa panggung ${name}`, to: to('sewa-panggung') },
    { label: `Sewa LED screen ${name}`, to: to('sewa-led-screen') },
    { label: `EO ${name}`, to: to('event-organizer') },
    { label: `Jasa dekorasi ${name}`, to: to('jasa-dekorasi') },
  ]
}

function areaFaqs(name, note = '') {
  return [
    {
      question: `Apakah Restu Production melayani sewa sound system dan lighting di ${name}?`,
      answer:
        `Ya. Kami melayani sewa sound system, lighting, panggung, dan perlengkapan event di ${name}. ${note}`.trim(),
    },
    {
      question: `Bisa sewa tenda dan kursi futura untuk acara di ${name}?`,
      answer: `Bisa. Tenda roder atau sarnafil, kursi futura, meja, dan alat pesta dapat dipesan satu paket dengan dekorasi agar penataan acara lebih rapi.`,
    },
    {
      question: `Apakah tersedia EO atau event organizer untuk acara di ${name}?`,
      answer: `Ya. Kami dapat membantu sebagai EO yang menyusun rundown, mengoordinasikan vendor, dan menyiapkan kebutuhan teknis acara di ${name}.`,
    },
    {
      question: `Bagaimana biaya pengiriman ke ${name}?`,
      answer: `Biaya menyesuaikan jarak, jumlah unit, dan akses lokasi. Kirim tanggal serta lokasi acara melalui WhatsApp agar kami hitung rincian pengiriman dan instalasinya.`,
    },
  ]
}

export const areas = [
  {
    slug: 'wonosobo',
    name: 'Wonosobo',
    group: 'Kabupaten Wonosobo',
    type: 'Kabupaten',
    title: 'Sewa Sound System, Tenda, Kursi Futura, Lighting & EO Wonosobo',
    seoTitle: 'Sewa Sound System, Tenda & EO Wonosobo',
    description:
      'Restu Production melayani sewa sound system, tenda, kursi futura, lighting, panggung, dekorasi, dan EO di Wonosobo, Jawa Tengah, dengan tim dari workshop lokal.',
    lead: 'Dari workshop Wonosobo, kami menyiapkan sound system, tenda, kursi futura, lighting, panggung, dekorasi, dan tim EO untuk acara di seluruh Kabupaten Wonosobo.',
    intro: [
      'Restu Production adalah penyedia perlengkapan event dan dekorasi custom yang berbasis di Wonosobo, Jawa Tengah. Kami melayani hajatan keluarga, resepsi pernikahan, seminar, konser, pameran, dan acara instansi di Wonosobo Kota, Kertek, Garung, Kejajar dan Dieng, Mojotengah, Selomerto, Leksono, Kalikajar, Sapuran, Watumalang, serta wilayah sekitarnya.',
      'Karena armada dan kru berangkat langsung dari Wonosobo, pengecekan lokasi, penyesuaian teknis, dan pengiriman unit tambahan bisa dilakukan lebih cepat. Satu tim menangani sound system, tenda, kursi futura, lighting, panggung, dekorasi, sampai koordinasi acara.',
    ],
    coverage: [
      'Wonosobo Kota',
      'Kertek',
      'Garung',
      'Kejajar & Dieng',
      'Mojotengah',
      'Selomerto',
      'Leksono',
      'Kalikajar',
      'Sapuran',
      'Watumalang',
    ],
    keywords: keywordLinks('Wonosobo'),
    faqs: areaFaqs(
      'Wonosobo',
      'Workshop kami berada di Wonosobo sehingga instalasi dan pengecekan lokasi dapat dijadwalkan lebih fleksibel.',
    ),
    nearby: ['banjarnegara', 'temanggung', 'magelang', 'kebumen'],
    image: '/images/hero.png',
  },
  {
    slug: 'banjarnegara',
    name: 'Banjarnegara',
    group: 'Barlingmascakeb & Banyumas Raya',
    type: 'Kabupaten',
    title: 'Sewa Sound System, Tenda, Kursi Futura & EO Banjarnegara',
    seoTitle: 'Sewa Sound System, Tenda & EO Banjarnegara',
    description:
      'Sewa sound system, tenda, kursi futura, lighting, dan EO untuk acara di Banjarnegara. Tim dan armada Restu Production berangkat dari Wonosobo, Jawa Tengah.',
    lead: 'Melayani hajatan, wedding, seminar, dan acara komunitas di Banjarnegara dengan sound system, tenda, kursi futura, lighting, dan dekorasi.',
    intro: [
      'Restu Production melayani pengiriman dan instalasi perlengkapan event ke Banjarnegara, mulai dari Banjarnegara Kota, Batur, Pejawaran, Wanayasa, Kalibening, Purwanegara, Sigaluh, hingga area sekitarnya.',
      'Kebutuhan sound system untuk sambutan dan hiburan, tenda dan kursi futura untuk tamu, sampai lighting dan dekorasi panggung dapat dipesan dalam satu koordinasi. Tim datang lebih awal untuk memastikan instalasi selesai sebelum acara dimulai.',
    ],
    coverage: [
      'Banjarnegara Kota',
      'Batur',
      'Pejawaran',
      'Wanayasa',
      'Kalibening',
      'Purwanegara',
      'Sigaluh',
      'Karangkobar',
    ],
    keywords: keywordLinks('Banjarnegara'),
    faqs: areaFaqs(
      'Banjarnegara',
      'Rute dari Wonosobo ke Banjarnegara sudah rutin kami lalui untuk pengiriman alat dan tim.',
    ),
    nearby: ['wonosobo', 'purbalingga', 'purwokerto', 'kebumen'],
    image: '/images/stage.png',
  },
  {
    slug: 'purwokerto',
    name: 'Purwokerto',
    group: 'Barlingmascakeb & Banyumas Raya',
    type: 'Kota',
    title: 'Sewa Sound System, Tenda, Kursi Futura & EO Purwokerto',
    seoTitle: 'Sewa Sound System, Tenda & EO Purwokerto',
    description:
      'Sewa sound system, tenda, kursi futura, lighting, dekorasi, dan EO di Purwokerto dan Banyumas. Perlengkapan event lengkap dengan tim instalasi.',
    lead: 'Untuk acara di Purwokerto dan Banyumas, kami menyiapkan sound system, tenda, kursi futura, lighting, dekorasi, dan tim EO yang terkoordinasi.',
    intro: [
      'Restu Production melayani acara di Purwokerto, Banyumas, Sokaraja, Ajibarang, Baturraden, Wangon, dan sekitarnya. Mulai dari hajatan dan resepsi, seminar kampus, gathering instansi, sampai konser dan pameran.',
      'Kami membantu menyusun kebutuhan teknis dan dekorasi agar sesuai lokasi acara, misalnya aula kampus, gedung pertemuan, halaman rumah, atau area wisata. Pengiriman dan instalasi dijadwalkan agar tidak mengganggu rangkaian acara.',
    ],
    coverage: [
      'Purwokerto Barat',
      'Purwokerto Timur',
      'Purwokerto Utara',
      'Purwokerto Selatan',
      'Sokaraja',
      'Ajibarang',
      'Baturraden',
      'Wangon',
    ],
    keywords: keywordLinks('Purwokerto'),
    faqs: areaFaqs(
      'Purwokerto',
      'Untuk acara di Purwokerto, kami menyesuaikan waktu berangkat agar instalasi selesai sebelum tamu datang.',
    ),
    nearby: ['purbalingga', 'banjarnegara', 'cilacap', 'kebumen'],
    image: '/images/lighting.png',
  },
  {
    slug: 'purbalingga',
    name: 'Purbalingga',
    group: 'Barlingmascakeb & Banyumas Raya',
    type: 'Kabupaten',
    title: 'Sewa Sound System, Tenda, Kursi Futura & EO Purbalingga',
    seoTitle: 'Sewa Sound System, Tenda & EO Purbalingga',
    description:
      'Sewa sound system, tenda, kursi futura, lighting, dan dekorasi untuk acara di Purbalingga. Tim Restu Production melayani hajatan, wedding, dan acara instansi.',
    lead: 'Sound system, tenda, kursi futura, lighting, dan dekorasi untuk hajatan, wedding, serta acara instansi di Purbalingga.',
    intro: [
      'Kami melayani pengiriman perlengkapan event ke Purbalingga, termasuk Purbalingga Kota, Bobotsari, Kaligondang, Bukateja, Padamara, Mrebet, Kutasari, dan area sekitarnya.',
      'Paket dapat disesuaikan untuk acara keluarga maupun acara resmi. Sound system dengan operator, tenda dan kursi futura untuk tamu, lighting panggung, serta dekorasi custom bisa dipesan sekaligus agar penataan lebih konsisten.',
    ],
    coverage: [
      'Purbalingga Kota',
      'Bobotsari',
      'Kaligondang',
      'Bukateja',
      'Padamara',
      'Mrebet',
      'Kutasari',
      'Karangreja',
    ],
    keywords: keywordLinks('Purbalingga'),
    faqs: areaFaqs('Purbalingga'),
    nearby: ['purwokerto', 'banjarnegara', 'wonosobo', 'kebumen'],
    image: '/images/hero.png',
  },
  {
    slug: 'kebumen',
    name: 'Kebumen',
    group: 'Barlingmascakeb & Banyumas Raya',
    type: 'Kabupaten',
    title: 'Sewa Sound System, Tenda, Kursi Futura & EO Kebumen',
    seoTitle: 'Sewa Sound System, Tenda & EO Kebumen',
    description:
      'Sewa sound system, tenda, kursi futura, lighting, dekorasi, dan EO untuk acara di Kebumen. Lengkap dengan pengiriman dan instalasi di lokasi.',
    lead: 'Melayani acara di Kebumen dengan sound system, tenda, kursi futura, lighting, dekorasi, dan koordinasi acara yang rapi.',
    intro: [
      'Restu Production melayani kebutuhan event di Kebumen, mulai dari Kebumen Kota, Gombong, Kutowinangun, Prembun, Alian, Pejagoan, Karangsambung, dan sekitarnya.',
      'Untuk hajatan dan resepsi, kami menyiapkan tenda, kursi futura, meja, sound system, serta dekorasi. Untuk acara instansi atau seminar, kebutuhan sound system, lighting ruangan, dan panggung dapat disesuaikan dengan kapasitas lokasi.',
    ],
    coverage: [
      'Kebumen Kota',
      'Gombong',
      'Kutowinangun',
      'Prembun',
      'Alian',
      'Pejagoan',
      'Karangsambung',
      'Sruweng',
    ],
    keywords: keywordLinks('Kebumen'),
    faqs: areaFaqs('Kebumen'),
    nearby: ['purworejo', 'purwokerto', 'cilacap', 'wonosobo'],
    image: '/images/stage.png',
  },
  {
    slug: 'cilacap',
    name: 'Cilacap',
    group: 'Barlingmascakeb & Banyumas Raya',
    type: 'Kabupaten',
    title: 'Sewa Sound System, Tenda, Kursi Futura & EO Cilacap',
    seoTitle: 'Sewa Sound System, Tenda & EO Cilacap',
    description:
      'Sewa sound system, tenda, kursi futura, lighting, dan dekorasi untuk acara di Cilacap. Tim Restu Production siap memasang dan mengoperasikan di lokasi.',
    lead: 'Untuk acara di Cilacap, kami menyiapkan sound system, tenda, kursi futura, lighting, dan dekorasi dengan jadwal pengiriman yang terukur.',
    intro: [
      'Kami melayani acara di Cilacap Kota, Kroya, Majenang, Sidareja, Adipala, Nusawungu, dan wilayah sekitarnya. Jenis acara yang kami tangani meliputi hajatan, wedding, seminar, gathering, konser, dan pameran.',
      'Karena jarak tempuh lebih jauh, kami menyarankan konsultasi lebih awal agar jadwal pengiriman, jumlah kru, dan kebutuhan instalasi dapat disiapkan dengan baik. Semua unit dicek sebelum berangkat dari workshop.',
    ],
    coverage: [
      'Cilacap Kota',
      'Kroya',
      'Majenang',
      'Sidareja',
      'Adipala',
      'Nusawungu',
      'Kesugihan',
      'Jeruklegi',
    ],
    keywords: keywordLinks('Cilacap'),
    faqs: areaFaqs(
      'Cilacap',
      'Untuk wilayah Cilacap, kami sarankan konfirmasi jadwal lebih awal karena waktu tempuh dan kebutuhan kru menyesuaikan jarak.',
    ),
    nearby: ['purwokerto', 'kebumen', 'banjarnegara', 'wonosobo'],
    image: '/images/lighting.png',
  },
  {
    slug: 'temanggung',
    name: 'Temanggung',
    group: 'Kedu & sekitarnya',
    type: 'Kabupaten',
    title: 'Sewa Sound System, Tenda, Kursi Futura & EO Temanggung',
    seoTitle: 'Sewa Sound System, Tenda & EO Temanggung',
    description:
      'Sewa sound system, tenda, kursi futura, lighting, dan dekorasi untuk acara di Temanggung dan sekitarnya. Melayani hajatan, wedding, dan acara instansi.',
    lead: 'Acara di Temanggung didukung sound system, tenda, kursi futura, lighting, dan dekorasi yang disiapkan dari Wonosobo.',
    intro: [
      'Restu Production melayani acara di Temanggung, Parakan, Ngadirejo, Kranggan, Bulu, Bansari, dan area sekitarnya. Kami menangani hajatan keluarga, resepsi, seminar, dan acara instansi.',
      'Kebutuhan tenda dan kursi futura untuk tamu, sound system untuk sambutan dan hiburan, serta lighting dan dekorasi dapat dipesan dalam satu paket. Tim menyusun jadwal pemasangan agar acara siap tepat waktu.',
    ],
    coverage: [
      'Temanggung Kota',
      'Parakan',
      'Ngadirejo',
      'Kranggan',
      'Bulu',
      'Bansari',
      'Kedu',
      'Kaloran',
    ],
    keywords: keywordLinks('Temanggung'),
    faqs: areaFaqs('Temanggung'),
    nearby: ['wonosobo', 'magelang', 'banjarnegara', 'kebumen'],
    image: '/images/hero.png',
  },
  {
    slug: 'magelang',
    name: 'Magelang',
    group: 'Kedu & sekitarnya',
    type: 'Kota',
    title: 'Sewa Sound System, Tenda, Kursi Futura & EO Magelang',
    seoTitle: 'Sewa Sound System, Tenda & EO Magelang',
    description:
      'Sewa sound system, tenda, kursi futura, lighting, dekorasi, dan EO untuk acara di Magelang dan sekitarnya. Perlengkapan lengkap dengan tim instalasi.',
    lead: 'Sound system, tenda, kursi futura, lighting, dekorasi, dan tim EO untuk acara di Kota Magelang, Mertoyudan, Mungkid, dan sekitarnya.',
    intro: [
      'Kami melayani acara di Magelang dan wilayah sekitarnya seperti Mertoyudan, Mungkid, Sawangan, Grabag, dan Borobudur. Acara yang ditangani mencakup hajatan, wedding, gathering, seminar, dan event komunitas.',
      'Untuk lokasi dengan cuaca yang bisa berubah, kami menyiapkan tenda dan penataan area tamu yang nyaman. Sound system, lighting, dan dekorasi disesuaikan dengan karakter ruangan atau area terbuka.',
    ],
    coverage: [
      'Kota Magelang',
      'Mertoyudan',
      'Mungkid',
      'Sawangan',
      'Grabag',
      'Borobudur',
      'Salaman',
      'Srumbung',
    ],
    keywords: keywordLinks('Magelang'),
    faqs: areaFaqs('Magelang'),
    nearby: ['temanggung', 'wonosobo', 'purworejo', 'kebumen'],
    image: '/images/stage.png',
  },
  {
    slug: 'purworejo',
    name: 'Purworejo',
    group: 'Kedu & sekitarnya',
    type: 'Kabupaten',
    title: 'Sewa Sound System, Tenda, Kursi Futura & EO Purworejo',
    seoTitle: 'Sewa Sound System, Tenda & EO Purworejo',
    description:
      'Sewa sound system, tenda, kursi futura, lighting, dan dekorasi untuk acara di Purworejo. Melayani hajatan, wedding, seminar, dan acara instansi.',
    lead: 'Melayani acara di Purworejo dan sekitarnya dengan sound system, tenda, kursi futura, lighting, dekorasi, dan koordinasi acara.',
    intro: [
      'Restu Production melayani pengiriman perlengkapan event ke Purworejo, termasuk Purworejo Kota, Kutoarjo, Banyuurip, Bagelen, Kaligesing, Butuh, dan wilayah sekitarnya.',
      'Paket acara dapat disusun untuk hajatan, resepsi pernikahan, seminar, dan acara instansi. Sound system dengan operator, tenda dan kursi futura, lighting, serta dekorasi custom dapat dikombinasikan sesuai kebutuhan dan anggaran.',
    ],
    coverage: [
      'Purworejo Kota',
      'Kutoarjo',
      'Banyuurip',
      'Bagelen',
      'Kaligesing',
      'Butuh',
      'Gebang',
      'Bayan',
    ],
    keywords: keywordLinks('Purworejo'),
    faqs: areaFaqs('Purworejo'),
    nearby: ['kebumen', 'magelang', 'wonosobo', 'temanggung'],
    image: '/images/lighting.png',
  },
]

// Pastikan chip kata kunci tiap wilayah selalu menuju URL item × wilayah yang sesuai.
for (const area of areas) {
  area.keywords = keywordLinks(area.name, area.slug)
}

export function getArea(slug) {
  return areas.find((area) => area.slug === slug) || null
}

export function getNearbyAreas(area) {
  return (area?.nearby || []).map(getArea).filter(Boolean)
}

/** Area yang punya halaman sendiri, diurutkan sesuai AREA_GROUPS. */
export function groupedAreas() {
  const groups = new Map()
  for (const area of areas) {
    if (!groups.has(area.group)) groups.set(area.group, [])
    groups.get(area.group).push(area)
  }
  return [...groups.entries()].map(([title, items]) => ({ title, items }))
}
