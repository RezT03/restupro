import {
  canonicalItemHubPath,
  canonicalRentalAreaPath,
  canonicalRentalItemSlug,
} from '../../server/src/seo-pages.js'
import { areas, getArea, getNearbyAreas } from './areas'
import { fitDescription } from '../utils/seo'

/**
 * Data item rental untuk halaman SEO per item × per wilayah:
 * - Halaman induk item: /layanan/sewa-sound-system
 * - Halaman item per area: /layanan/sewa-sound-system/banjarnegara
 *
 * Setiap item punya spesifikasi, paket, dan FAQ teknis yang berbeda; setiap halaman
 * wilayah menambahkan konteks lokal (kecamatan, rute mobilisasi, tipe lokasi, dan
 * pasangan perlengkapan) sehingga kontennya bukan sekadar ganti nama kota.
 */

export const AREA_SHORT_PLACES = {
  wonosobo: ['Kertek', 'Garung', 'Selomerto'],
  banjarnegara: ['Batur', 'Pejawaran', 'Sigaluh'],
  purwokerto: ['Sokaraja', 'Ajibarang', 'Baturraden'],
  purbalingga: ['Bobotsari', 'Kaligondang', 'Kutasari'],
  kebumen: ['Gombong', 'Kutowinangun', 'Prembun'],
  cilacap: ['Kroya', 'Majenang', 'Adipala'],
  temanggung: ['Parakan', 'Ngadirejo', 'Kedu'],
  magelang: ['Mertoyudan', 'Mungkid', 'Grabag'],
  purworejo: ['Kutoarjo', 'Bagelen', 'Banyuurip'],
}

/** Catatan mobilisasi & karakter lokasi yang spesifik per wilayah. */
export const AREA_LOGISTICS = {
  wonosobo:
    'Karena workshop kami berada di Wonosobo, pengiriman unit tambahan, penyesuaian posisi alat, dan koordinasi teknis ke lokasi bisa dilakukan lebih fleksibel dibanding wilayah luar. Untuk lokasi dataran tinggi seperti Kejajar dan Dieng, tim berangkat lebih awal agar instalasi tidak terkejar cuaca sore.',
  banjarnegara:
    'Rute pengiriman dari Wonosobo menuju Banjarnegara melalui jalur Kertek–Sigaluh maupun Koridor Banyumas sudah rutin dilalui armada kami. Untuk area pegunungan seperti Batur, Pejawaran, dan Karangkobar, tim menjadwalkan keberangkatan lebih pagi agar proses bongkar-muat dan instalasi berjalan aman sebelum acara dimulai.',
  purwokerto:
    'Pengiriman ke Purwokerto dan wilayah Banyumas seperti Sokaraja, Ajibarang, dan Baturraden dijadwalkan mengikuti kondisi lalu lintas jalur utama. Untuk acara di gedung, hotel, atau kampus, kami menyesuaikan jam bongkar-muat dengan akses parkir dan aturan pengelola gedung.',
  purbalingga:
    'Armada dan kru kami melayani pengiriman ke Purbalingga Kota, Bobotsari, Kaligondang, hingga Kutasari dan kaki Gunung Slamet. Untuk lokasi outdoor atau area wisata dengan kontur menanjak, kebutuhan kru dan perangkat bantu dihitung sejak tahap survei atau konsultasi lokasi.',
  kebumen:
    'Pengiriman ke Kebumen meliputi Kebumen Kota, Gombong, Kutowinangun, Prembun, hingga sisi selatan seperti Karangbolong atau Adimulyo sesuai akses jalan. Kebutuhan alat untuk hajatan di halaman rumah maupun gedung resepsi dapat dikirim bersamaan dalam satu armada.',
  cilacap:
    'Cilacap merupakan salah satu wilayah jangkauan terjauh dari workshop Wonosobo, sehingga kami menyarankan konfirmasi pesanan lebih awal. Kru, perangkat cadangan, dan bahan bakar pendukung disiapkan sejak pemberangkatan agar tim tiba dan selesai memasang sesuai rundown acara di Cilacap, Kroya, maupun Majenang.',
  temanggung:
    'Untuk acara di Temanggung Kota, Parakan, Kedu, hingga Ngadirejo, armada berangkat dari Wonosobo menyesuaikan rute terdekat menuju lokasi. Udara pegunungan yang lebih dingin dan kemungkinan gerimis sore kami antisipasi dengan penempatan perangkat yang terlindung serta instalasi kabel yang rapi.',
  magelang:
    'Kami melayani pengiriman ke Kota Magelang, Mungkid, Mertoyudan, Grabag, hingga kawasan Borobudur dan Sekitar. Untuk acara di kawasan wisata atau area dengan jam bongkar-muat terbatas, tim berkoordinasi lebih dulu dengan pengelola tempat agar pemasangan berjalan tertib.',
  purworejo:
    'Pengiriman ke Purworejo, Kutoarjo, Bagelen, dan wilayah sekitarnya dilakukan dengan armada dari Wonosobo melalui koridor selatan atau rute Kedu sesuai kondisi jalan. Perangkat utama dan pendukung dimuat bersama supaya jumlah unit yang tiba di lokasi sesuai checklist.',
}

export const AREA_VENUE_TYPES = {
  wonosobo: 'halaman rumah, pendopo, gedung pertemuan, maupun lapangan desa',
  banjarnegara:
    'halaman rumah, alun-alun, gedung olahraga, lapangan desa, maupun area wisata dataran tinggi',
  purwokerto: 'aula kampus, hotel, gedung serbaguna, mal/ruang pamer, maupun lapangan outdoor',
  purbalingga: 'pendopo, halaman rumah, gedung serbaguna, lapangan desa, maupun area wisata',
  kebumen: 'halaman rumah, pendopo, gedung resepsi, gedung olahraga, maupun lapangan kecamatan',
  cilacap:
    'gedung pertemuan, pendopo, halaman rumah, panggung lapangan, maupun area tepi pantai yang berizin',
  temanggung: 'pendopo, halaman rumah, alun-alun, gedung pertemuan, maupun lapangan desa',
  magelang: 'aula, pendopo, hotel, gedung serbaguna, halaman rumah, maupun lokasi outdoor berizin',
  purworejo: 'pendopo, halaman rumah, gedung resepsi, alun-alun, maupun lapangan kecamatan',
}

export const rentalItems = [
  {
    slug: 'sewa-sound-system',
    label: 'Sewa Sound System',
    name: 'Sound System',
    shortName: 'Sound',
    keyword: 'sewa sound system',
    altKeyword: 'rental sound system',
    category: 'Tata suara & audio',
    serviceType: 'Sewa Sound System & Tata Suara',
    image: '/images/midas.png',
    imageAlt: 'Mixer dan perangkat sound system profesional Restu Production',
    legacyServiceSlug: 'sewa-sound-system-wonosobo',
    variants: [
      'sewa sound system {area}',
      'rental sound system {area}',
      'sewa sound {area}',
      'rental sound {area}',
    ],
    summary:
      'Paket tata suara indoor dan outdoor lengkap dengan speaker, mixer, mikrofon, dan operator berpengalaman untuk hajatan, seminar, maupun konser.',
    lead: 'Butuh {keyword} untuk hajatan, resepsi, seminar, atau konser di {area}? Restu Production menyiapkan paket speaker, mixer, mikrofon, dan operator yang disesuaikan dengan luas ruangan atau lapangan serta jumlah tamu.',
    intro: [
      'Memilih {keyword} tidak cukup hanya melihat jumlah watt. Tata suara yang baik membuat suara MC, pembicara, maupun musik terdengar jernih dari baris depan sampai belakang tanpa feedback berlebih. Di wilayah {area}, tim kami menyesuaikan konfigurasi speaker utama (top/sub), monitor panggung, dan jumlah mikrofon dengan karakter lokasi—apakah di {venue}, atau area terbuka seperti {places}.',
      '{logistics}',
    ],
    specs: [
      {
        title: 'Speaker utama & subwoofer',
        text: 'Konfigurasi fullrange dan subwoofer disesuaikan dengan kapasitas tamu, indoor atau outdoor, agar tekanan suara merata.',
      },
      {
        title: 'Mixer digital / analog',
        text: 'Pencampuran audio terkontrol dengan pengaturan EQ per kanal untuk mikrofon pembicara, musik pengiring, maupun keyboard/band.',
      },
      {
        title: 'Mikrofon & monitor',
        text: 'Pilihan mic wireless, handheld, clip-on, hingga monitor panggung agar penyanyi atau pembicara nyaman tampil.',
      },
      {
        title: 'Operator & kabel pendukung',
        text: 'Termasuk teknisi/operator di lokasi, stand mic, kabel audio, power distribusi audio, dan perangkat cadangan.',
      },
    ],
    packagesTitle: 'Rekomendasi paket sound system',
    packages: [
      {
        name: 'Paket Hajatan & Sambutan',
        text: 'Untuk hajatan, syukuran, pengajian, atau acara keluarga di rumah/pendopo dengan kebutuhan sambutan, ceramah, dan musik latar.',
      },
      {
        name: 'Paket Seminar & Meeting',
        text: 'Fokus pada kejernihan suara pembicara, mikrofon meja/clip-on, audio laptop, dan kontrol volume ruangan yang tidak berlebihan.',
      },
      {
        name: 'Paket Konser & Hiburan',
        text: 'Line-array/sistem lebih besar dengan subwoofer, monitor panggung, dan operator khusus untuk band atau artis.',
      },
    ],
    pairings: ['sewa-lighting', 'sewa-panggung', 'sewa-rigging', 'sewa-genset', 'sewa-led-screen'],
    faqs: [
      {
        question: 'Berapa paket {keyword} yang cocok untuk 300–500 tamu di {area}?',
        answer:
          'Untuk 300–500 tamu indoor biasanya cukup sistem fullrange dengan 2–4 speaker utama ditambah subwoofer bila ada hiburan musik, 4–6 mikrofon, dan 1 operator. Bila acara digelar outdoor di area terbuka {area}, kami sarankan menambah jumlah speaker atau sub agar suara tetap terangkat di bagian belakang.',
      },
      {
        question: 'Apakah sudah termasuk operator dan mikrofon saat sewa sound di {area}?',
        answer:
          'Ya. Paket {keyword} dari Restu Production sudah termasuk operator/teknisi di lokasi, pengkabelan, serta mikrofon sesuai paket yang disepakati. Jumlah mikrofon tambahan (misalnya untuk panelis atau band) bisa disesuaikan saat konfirmasi pesanan.',
      },
    ],
  },
  {
    slug: 'sewa-lighting',
    label: 'Sewa Lighting',
    name: 'Lighting',
    shortName: 'Lighting',
    keyword: 'sewa lighting',
    altKeyword: 'rental lighting',
    category: 'Pencahayaan panggung & ruangan',
    serviceType: 'Sewa Lighting & Pencahayaan Event',
    image: '/images/lighting.png',
    imageAlt: 'Rangkaian lampu panggung dan lighting event Restu Production',
    legacyServiceSlug: 'sewa-perlengkapan-event-wonosobo',
    variants: [
      'sewa lighting {area}',
      'rental lighting {area}',
      'sewa lampu panggung {area}',
      'rental lampu panggung {area}',
    ],
    summary:
      'Lighting panggung, par LED, moving head, spot, dan fresnel lengkap dengan lighting console serta teknisi untuk wedding, konser, dan seminar.',
    lead: 'Tampilan acara yang hidup di panggung maupun layar kamera sangat ditentukan oleh pencahayaan. Kami menyediakan {keyword} di {area} lengkap dengan desain tata cahaya, perangkat, dan operator lighting.',
    intro: [
      'Pencahayaan yang tepat membuat dekorasi terlihat lebih mewah, wajah pembicara terlihat jelas di kamera, dan suasana hiburan lebih meriah. Untuk {keyword} di {area}, kami menyesuaikan jenis lampu dengan kebutuhan—apakah untuk resepsi di {venue} atau pertunjukan musik di {places} yang membutuhkan efek dinamis.',
      'Selain unit lampu, kebutuhan rigging/gantungan, distribusi daya (power pack, kabel steker, DMX), dan posisi placement ikut kami perhitungkan. {logistics}',
    ],
    specs: [
      {
        title: 'Par LED & Wash Light',
        text: 'Penerangan area panggung dan dekorasi dengan warna RGBW yang bisa diselaraskan dengan tema acara.',
      },
      {
        title: 'Moving Head & Beam',
        text: 'Efek sorot bergerak untuk konser, pensi, atau after-party yang mengikuti beat musik dan rundown.',
      },
      {
        title: 'Spot & Fresnel',
        text: 'Sorotan fokus untuk MC, pembicara, atau pengantin agar terlihat jelas tanpa bayangan berlebih.',
      },
      {
        title: 'Lighting Console & DMX',
        text: 'Pengaturan program warna dan cue lighting oleh operator, lengkap dengan kabel DMX dan power distribusi.',
      },
    ],
    packagesTitle: 'Pilihan cakupan lighting',
    packages: [
      {
        name: 'Lighting Dekorasi & Wedding',
        text: 'Penerangan dekorasi, pohon, backdrop, dan spot pengantin untuk tampilan foto yang hangat dan elegan.',
      },
      {
        name: 'Lighting Panggung Acara',
        text: 'Kombinasi par LED, spot, dan moving head dasar untuk seminar, launching, atau pertunjukan seni.',
      },
      {
        name: 'Lighting Konser & Festival',
        text: 'Rigging lighting lebih padat dengan moving head, beam, blinder, dan operator lighting dedicated.',
      },
    ],
    pairings: [
      'sewa-rigging',
      'sewa-panggung',
      'sewa-sound-system',
      'sewa-led-screen',
      'sewa-genset',
    ],
    faqs: [
      {
        question: 'Apakah kebutuhan listrik lighting harus dihitung terpisah di {area}?',
        answer:
          'Ya. Setiap lampu punya konsumsi daya berbeda. Tim kami menghitung total beban lampu dan perangkat pendukung sebelum acara di {area}, lalu merekomendasikan tambahan listrik dari PLN atau genset bila daya lokasi tidak mencukupi.',
      },
      {
        question: 'Bisa bantu setting warna lampu sesuai tema wedding di {area}?',
        answer:
          'Bisa. Sampaikan palet warna tema Anda saat konsultasi. Operator lighting kami akan mengatur preset warna par LED untuk dekorasi dan mengubah suasana pencahayaan mengikuti sesi acara, misalnya warna hangat saat akad atau dinner dan warna cerah saat hiburan.',
      },
    ],
  },
  {
    slug: 'sewa-rigging',
    label: 'Sewa Rigging',
    name: 'Rigging & Truss',
    shortName: 'Rigging',
    keyword: 'sewa rigging',
    altKeyword: 'rental rigging',
    category: 'Struktur truss & gantungan',
    serviceType: 'Sewa Rigging, Truss & Struktur Panggung',
    image: '/images/stage.png',
    imageAlt: 'Struktur rigging truss dan panggung Restu Production untuk acara',
    legacyServiceSlug: 'sewa-perlengkapan-event-wonosobo',
    variants: [
      'sewa rigging {area}',
      'rental rigging {area}',
      'sewa truss {area}',
      'rental truss {area}',
    ],
    summary:
      'Struktur truss aluminium, rigging panggung, goalpost, roof truss, dan perlengkapan gantung lighting/sound untuk event indoor maupun outdoor.',
    lead: 'Struktur gantung yang aman adalah fondasi pencahayaan, tata suara, dan dekorasi panggung. Kami menyediakan {keyword} dan truss di {area} dengan pemasangan terukur oleh tim teknisi.',
    intro: [
      'Kebutuhan {keyword} di {area} sangat bergantung pada beban yang akan digantung (lampu, speaker, LED screen, atau backdrop), tinggi plafon, dan apakah pemasangan di dalam gedung atau outdoor. Kami membantu menghitung panjang truss, bentuk struktur (goalpost, flat truss, roof/tenda panggung, atau box truss), dan kebutuhan ballast/pengaman beban di lokasi seperti {places}.',
      'Pemasangan struktur tidak boleh asal tumpang. Tim kami memeriksa titik sambungan pin/baut, kestabilan kaki tower, dan keseimbangan beban sebelum lampu atau perangkat diangkat. {logistics}',
    ],
    specs: [
      {
        title: 'Truss Aluminium & Tower',
        text: 'Rangkaian truss modular untuk konstruksi goalpost, portal, atau menara gantung lighting dan speaker.',
      },
      {
        title: 'Roof / Atap Panggung',
        text: 'Struktur penutup atas panggung untuk melindungi perangkat dari terik matahari dan gerimis ringan pada area outdoor.',
      },
      {
        title: 'Klem, Rantai & Sling',
        text: 'Aksesoris penggantung yang sesuai untuk mengikat dan mengamankan posisi lampu serta perangkat panggung.',
      },
      {
        title: 'Tim Rigging & Beban',
        text: 'Instalasi dilakukan kru yang memahami distribusi beban, titik tumpu, dan batas aman struktur.',
      },
    ],
    packagesTitle: 'Bentuk struktur rigging',
    packages: [
      {
        name: 'Goalpost & Portal Lighting',
        text: 'Struktur dua tiang dengan balok atas untuk menggantung barisan par LED atau signage panggung.',
      },
      {
        name: 'Flat / Box Truss Dekorasi',
        text: 'Rangkaian truss untuk backdrop, hanging dekorasi, atau bingkai LED screen dengan tampilan rapi.',
      },
      {
        name: 'Roof Truss Panggung Outdoor',
        text: 'Struktur atap panggung lengkap untuk konser, festival, dan event outdoor skala besar.',
      },
    ],
    pairings: [
      'sewa-lighting',
      'sewa-panggung',
      'sewa-sound-system',
      'sewa-led-screen',
      'sewa-genset',
    ],
    faqs: [
      {
        question: 'Apakah ukuran tinggi dan panjang rigging bisa disesuaikan lokasi di {area}?',
        answer:
          'Bisa. Ukuran tinggi tiang, bentang balok, dan lebar panggung dihitung dari luas lokasi acara di {area}, tinggi plafon bila indoor, serta total beban alat yang digantung. Sampaikan ukuran ruangan atau kirim foto/video lokasi lewat WhatsApp agar kami bantu rekomendasikan.',
      },
      {
        question: 'Apakah sewa rigging di {area} termasuk biaya bongkar pasang?',
        answer:
          'Ya, pemasangan dan pembongkaran struktur rigging dikerjakan oleh tim teknisi kami. Pastikan akses kendaraan muat dekat titik lokasi dan waktu serah terima area panggung disepakati agar instalasi struktur selesai lebih dulu sebelum dekorasi dan lampu dipasang.',
      },
    ],
  },
  {
    slug: 'sewa-tenda',
    label: 'Sewa Tenda',
    name: 'Tenda',
    shortName: 'Tenda',
    keyword: 'sewa tenda',
    altKeyword: 'rental tenda',
    category: 'Tenda roder, sarnafil & pesta',
    serviceType: 'Sewa Tenda Pesta, Roder & Sarnafil',
    image: '/images/hero.png',
    imageAlt: 'Tenda acara dan area tamu Restu Production',
    legacyServiceSlug: 'sewa-tenda-alat-pesta-wonosobo',
    variants: [
      'sewa tenda {area}',
      'rental tenda {area}',
      'sewa tenda roder {area}',
      'sewa tenda sarnafil {area}',
    ],
    summary:
      'Sewa tenda roder, sarnafil, tenda bazar, dan tenda dekorasi lengkap dengan pemasangan untuk pernikahan, hajatan, seminar, dan pameran.',
    lead: 'Lindungi tamu dan rangkaian acara dari terik matahari maupun hujan dengan tenda yang bersih dan kokoh. Kami melayani {keyword} roder, sarnafil, dan pesta di {area} lengkap dengan pemasangan.',
    intro: [
      'Ukuran tenda harus dihitung dari jumlah tamu, luas halaman, dan tata letak meja makan, panggung, serta jalur sirkulasi. Dalam layanan {keyword} di {area}, kami membantu menentukan kebutuhan tenda roder untuk area utama atau tenda sarnafil untuk pintu masuk, meja penerima tamu, dan area foto. Kami sering memasang di {venue}, termasuk di sekitar {places}.',
      'Kesiapan tenda terhadap kondisi cuaca juga penting, mulai dari pemilihan terpal yang layak hingga penambahan tirai/rumbai dan pencahayaan di bawah tenda. {logistics}',
    ],
    specs: [
      {
        title: 'Tenda Roder',
        text: 'Tenda bentang lebar tanpa tiang tengah yang cocok untuk area resepsi besar dengan sirkulasi luas.',
      },
      {
        title: 'Tenda Sarnafil',
        text: 'Atap kerucut elegan untuk pintu gerbang, meja tamu, catering, atau area foto dengan tampilan rapi.',
      },
      {
        title: 'Dekorasi & Rumbai Tenda',
        text: 'Pilihan dekorasi plafon, tirai, dan rumbai agar bagian bawah tenda terlihat lebih hangat dan serasi.',
      },
      {
        title: 'Instalasi & Keamanan',
        text: 'Pemasangan tiang, sling pengikat, dan penataan jalur masuk oleh tim berpengalaman.',
      },
    ],
    packagesTitle: 'Pilihan jenis tenda',
    packages: [
      {
        name: 'Tenda Hajatan & Resepsi',
        text: 'Tenda utama roder atau sarnafil untuk menaungi ratusan hingga ribuan kursi tamu di halaman acara.',
      },
      {
        name: 'Tenda Bazar, Pameran & Stand',
        text: 'Tenda sarnafil berukuran ringkas per stand untuk pameran produk, bazar UMKM, atau booth promosi.',
      },
      {
        name: 'Tenda Kombinasi Dekorasi',
        text: 'Paket tenda lengkap dengan dekorasi plafon, lighting tenda, meja kursi, dan area panggung.',
      },
    ],
    pairings: [
      'sewa-kursi-futura',
      'sewa-alat-pesta',
      'jasa-dekorasi',
      'sewa-lighting',
      'event-organizer',
    ],
    faqs: [
      {
        question: 'Bagaimana cara menghitung luas tenda yang dibutuhkan untuk acara di {area}?',
        answer:
          'Sebagai gambaran awal, tenda untuk meja bundar biasanya membutuhkan ruang lebih longgar per meja dibanding kursi susun tanpa meja. Hitung juga luas panggung, meja prasmanan, dan jalur lalu-lalang. Kirim ukuran halaman (panjang × lebar) dan perkiraan jumlah tamu Anda di {area} lewat WhatsApp agar tim kami hitungkan kebutuhannya.',
      },
      {
        question: 'Apakah bisa dipasang di lahan sempit atau halaman berpagar di {area}?',
        answer:
          'Bisa, tergantung lebar akses masuk untuk perakit tenda. Saat konsultasi lokasi di {area}, sebutkan lebar gerbang dan jenis permukaan tanah (ubin, paving, atau tanah) agar tim menyesuaikan cara pemasangan dan titik ikat tenda.',
      },
    ],
  },
  {
    slug: 'sewa-kursi-futura',
    label: 'Sewa Kursi Futura',
    name: 'Kursi Futura',
    shortName: 'Kursi Futura',
    keyword: 'sewa kursi futura',
    altKeyword: 'rental kursi futura',
    category: 'Kursi tamu & kursi susun',
    serviceType: 'Sewa Kursi Futura dan Kursi Event',
    image: '/images/hero.png',
    imageAlt: 'Kursi futura dan tata letak tempat duduk tamu event Restu Production',
    legacyServiceSlug: 'sewa-tenda-alat-pesta-wonosobo',
    variants: [
      'sewa kursi futura {area}',
      'rental kursi futura {area}',
      'sewa kursi {area}',
      'sewa kursi pesta {area}',
    ],
    summary:
      'Sewa kursi futura dengan atau tanpa cover pita, kursi susun, kursi VIP, dan meja untuk resepsi, seminar, hajatan, serta acara instansi.',
    lead: 'Kenyamanan tamu dimulai dari kursi yang rapi, bersih, dan tertata sesuai kapasitas. Kami menyediakan {keyword} untuk resepsi, seminar, dan acara keluarga di {area} lengkap dengan pengantaran.',
    intro: [
      'Baik untuk hajatan pernikahan, rapat instansi, maupun pertunjukan, kursi futura tetap menjadi pilihan paling serbaguna karena bentuknya ringkas, kuat, dan mudah ditata ulang. Melalui layanan {keyword} di {area}, Anda bisa memilih kursi polos (standard) maupun kursi dengan cover/sarung dan pita sesuai warna dekorasi. Kami melayani pengiriman ke berbagai lokasi seperti {places}.',
      'Selain kursi, kami membantu menata jarak antar-baris agar tamu mudah berpindah tempat dan jalur menuju meja prasmanan tidak sempit. {logistics}',
    ],
    specs: [
      {
        title: 'Kursi Futura Standard',
        text: 'Kursi stainless dengan busa dudukan dan sandaran yang nyaman untuk durasi acara panjang.',
      },
      {
        title: 'Cover & Pita Kursi',
        text: 'Opsi sarung kursi warna putih/polos dan pita organza atau satin sesuai tema acara.',
      },
      {
        title: 'Meja Bulat & Meja Panjang',
        text: 'Dapat dikombinasikan dengan meja bundar VIP, meja persegi panjang, atau meja buffet.',
      },
      {
        title: 'Unit Bersih & Penataan',
        text: 'Kursi dicek kondisinya sebelum dimuat dan ditata sesuai denah yang Anda setujui.',
      },
    ],
    packagesTitle: 'Pilihan paket kursi',
    packages: [
      {
        name: 'Kursi Tamu Standard',
        text: 'Kursi futura tanpa cover untuk hajatan keluarga, syukuran, dan acara santai.',
      },
      {
        name: 'Kursi Futura + Cover & Pita',
        text: 'Tampilan kursi seragam dan rapi untuk resepsi pernikahan, lamaran, atau acara formal.',
      },
      {
        name: 'Paket Kursi, Meja & Tenda',
        text: 'Kombinasi kursi futura, meja tamu, meja prasmanan, dan tenda dalam satu tagihan.',
      },
    ],
    pairings: [
      'sewa-tenda',
      'sewa-alat-pesta',
      'jasa-dekorasi',
      'sewa-sound-system',
      'event-organizer',
    ],
    faqs: [
      {
        question: 'Apakah harga sewa kursi futura di {area} sudah termasuk cover?',
        answer:
          'Kursi futura bisa disewa polos tanpa cover maupun dengan cover dan pita. Keduanya dihitung terpisah per unit. Sampaikan apakah Anda ingin kursi polos saja atau pakai sarung dan warna pita tertentu agar rincian biaya yang kami kirim sesuai.',
      },
      {
        question: 'Apakah kursi futura bisa digabung dengan meja bundar di {area}?',
        answer:
          'Bisa. Untuk format resepsi duduk bersama atau acara makan malam (seated dinner), kursi futura sangat cocok dipadukan dengan meja bundar. Sebutkan berapa kursi per meja yang Anda inginkan agar jumlah meja dan kursi yang dikirim ke {area} tepat.',
      },
    ],
  },
  {
    slug: 'sewa-alat-pesta',
    label: 'Sewa Alat Pesta',
    name: 'Alat Pesta & Catering',
    shortName: 'Alat Pesta',
    keyword: 'sewa alat pesta',
    altKeyword: 'rental alat pesta',
    category: 'Meja, kursi & peralatan pesta',
    serviceType: 'Sewa Alat Pesta, Meja Kursi & Perlengkapan Catering',
    image: '/images/hero.png',
    imageAlt: 'Perlengkapan alat pesta dan meja prasmanan Restu Production',
    legacyServiceSlug: 'sewa-tenda-alat-pesta-wonosobo',
    variants: [
      'sewa alat pesta {area}',
      'rental alat pesta {area}',
      'sewa perlengkapan pesta {area}',
      'sewa meja kursi {area}',
    ],
    summary:
      'Paket lengkap alat pesta: meja bulat, meja prasmanan, kursi futura, piring, gelas, chafing dish, dan dekorasi meja untuk hajatan besar.',
    lead: 'Dari meja prasmanan, piring saji, gelas, hingga chafing dish—semua kebutuhan pesta bisa dipesan dalam satu paket. Restu Production melayani {keyword} di {area} dengan pengiriman dan penataan.',
    intro: [
      'Mengurus peralatan pesta secara terpisah sering kali merepotkan karena banyak detail kecil yang mudah terlewat. Layanan {keyword} di {area} kami dirancang supaya Anda cukup menyebutkan perkiraan jumlah tamu, menu prasmanan atau duduk, serta konsep acara. Kami siapkan meja tamu, meja buffet, kursi, dan perlengkapan hidangan untuk acara di {places} maupun {area} Kota.',
      'Peralatan makan dan saji dibersihkan dan disusun dengan rapi sebelum dikirim. Tim kami juga dapat mengatur meja prasmanan agar antrean tamu tidak menumpuk di satu sisi. {logistics}',
    ],
    specs: [
      {
        title: 'Meja Tamu & Meja Buffet',
        text: 'Meja bundar berbagai diameter, meja persegi panjang, meja bar, dan meja prasmanan.',
      },
      {
        title: 'Peralatan Saji & Catering',
        text: 'Chafing dish/stainless warmer, centong, piring saji, sendok garpu, piring makan, gelas, dan cangkir.',
      },
      {
        title: 'Kursi & Meja VIP',
        text: 'Kursi futura atau kursi dengan cover, serta meja khusus pengantin atau tamu kehormatan.',
      },
      {
        title: 'Aksesoris Meja',
        text: 'Taplak meja, alas buffet, tempat tisu, tempat air mineral, dan perlengkapan pelengkap meja.',
      },
    ],
    packagesTitle: 'Paket perlengkapan pesta',
    packages: [
      {
        name: 'Paket Prasmanan',
        text: 'Meja buffet, chafing dish, piring makan, sendok garpu, gelas, dan meja air minum sesuai jumlah pax.',
      },
      {
        name: 'Paket Hajatan Lengkap',
        text: 'Gabungan tenda, kursi futura, meja tamu, meja prasmanan, dan perlengkapan makan dalam satu koordinasi.',
      },
      {
        name: 'Paket Gathering & Bazar',
        text: 'Meja panjang, kursi susun, dan tenda stand yang praktis untuk kegiatan kantor, komunitas, atau kampus.',
      },
    ],
    pairings: [
      'sewa-tenda',
      'sewa-kursi-futura',
      'jasa-dekorasi',
      'event-organizer',
      'sewa-sound-system',
    ],
    faqs: [
      {
        question: 'Apakah bisa menyewa peralatan catering saja tanpa tenda di {area}?',
        answer:
          'Bisa. Jika tenda sudah disediakan oleh keluarga atau vendor lain, Anda tetap dapat memesan meja prasmanan, chafing dish, piring, gelas, atau meja kursi saja dari layanan {keyword} kami di {area}.',
      },
      {
        question: 'Bagaimana alur pengambilan atau pengembalian alat pesta di {area}?',
        answer:
          'Pengantaran dan pengambilan kembali dilakukan oleh armada kami ke lokasi acara di {area} sesuai jadwal yang disepakati. Setelah acara usai dan tamu selesai makan, cukup kumpulkan piring/gelas kotor di titik yang mudah dijangkau tim agar proses bongkar berjalan cepat.',
      },
    ],
  },
  {
    slug: 'sewa-panggung',
    label: 'Sewa Panggung',
    name: 'Panggung',
    shortName: 'Panggung',
    keyword: 'sewa panggung',
    altKeyword: 'rental panggung',
    category: 'Panggung modular & platform',
    serviceType: 'Sewa Panggung Modular dan Platform Event',
    image: '/images/stage.png',
    imageAlt: 'Panggung modular Restu Production yang sudah terpasang di lokasi acara',
    legacyServiceSlug: 'sewa-perlengkapan-event-wonosobo',
    variants: [
      'sewa panggung {area}',
      'rental panggung {area}',
      'sewa panggung modular {area}',
      'rental panggung modular {area}',
    ],
    summary:
      'Panggung modular untuk wedding, seminar, konser, dan pelantikan lengkap dengan tangga, karpet, skirt/rok panggung, dan rigging.',
    lead: 'Ukuran dan ketinggian panggung yang pas membuat penampil, pembicara, maupun pengantin tampil proporsional di hadapan tamu. Kami menyediakan {keyword} modular di {area} lengkap dengan instalasi.',
    intro: [
      'Panggung modular dapat disusun dalam berbagai ukuran panjang dan lebar, serta ketinggian disesuaikan dengan ukuran ruangan dan jarak pandang tamu. Untuk layanan {keyword} di {area}, kami melayani pemasangan panggung utama, panggung dekorasi resepsi, panggung kecil untuk MC/akustik, hingga catwalk. Kami biasa memasang di {venue}, termasuk wilayah {places}.',
      'Kestabilan panggung, kelengkapan tangga, dan kerapian tepi panggung (karpet dan skirt) menjadi bagian standar pengerjaan tim kami. {logistics}',
    ],
    specs: [
      {
        title: 'Deck & Kaki Modular',
        text: 'Platform panggung dengan ketinggian yang dapat disesuaikan kebutuhan penampil atau pembicara.',
      },
      {
        title: 'Tangga & Pegangan',
        text: 'Tangga naik panggung di satu atau dua sisi agar akses MC, tamu VIP, dan penampil aman.',
      },
      {
        title: 'Karpet & Skirt Panggung',
        text: 'Lapisan karpet panggung dan penutup rok bawah panggung agar tampak rapi dan tidak terlihat rangka.',
      },
      {
        title: 'Aksesoris Panggung',
        text: 'Podium/mimbar, meja panggung, dan penataan posisi dengan sound monitor maupun lighting.',
      },
    ],
    packagesTitle: 'Ukuran & fungsi panggung',
    packages: [
      {
        name: 'Panggung Hajatan & Pelaminan',
        text: 'Panggung rendah hingga sedang untuk dekorasi akad/resepsi, tempat duduk mempelai, dan MC.',
      },
      {
        name: 'Panggung Seminar & Wisuda',
        text: 'Panggung rapi dengan podium, meja tamu kehormatan, dan tata letak sesuai tata acara resmi.',
      },
      {
        name: 'Panggung Konser & Pertunjukan',
        text: 'Platform panggung yang lebih tinggi dan lebar lengkap dengan struktur rigging atas.',
      },
    ],
    pairings: [
      'sewa-rigging',
      'sewa-lighting',
      'sewa-sound-system',
      'sewa-led-screen',
      'jasa-dekorasi',
    ],
    faqs: [
      {
        question: 'Berapa ketinggian panggung yang ideal untuk acara indoor di {area}?',
        answer:
          'Untuk ruangan dengan plafon rendah atau aula berukuran sedang di {area}, ketinggian sekitar 40–60 cm biasanya sudah membuat pembicara atau pengantin terlihat jelas tanpa membuat langit-langit terasa sempit. Untuk lapangan besar dengan jarak pandang lebih jauh, ketinggian bisa dibuat lebih tinggi.',
      },
      {
        question: 'Apakah permukaan lantai yang tidak rata di {area} tetap bisa dipasang panggung?',
        answer:
          'Bisa. Kaki panggung modular kami memungkinkan penyesuaian tinggi di beberapa titik selama perbedaan elevasi lantai tidak ekstrem. Sertakan kondisi lantai (lapangan rumput, tanah, keramik, atau plaza) saat konsultasi agar tim membawa penyangga yang sesuai.',
      },
    ],
  },
  {
    slug: 'sewa-led-screen',
    label: 'Sewa LED Screen',
    name: 'LED Screen',
    shortName: 'LED',
    keyword: 'sewa led screen',
    altKeyword: 'rental led screen',
    category: 'Videotron & layar visual',
    serviceType: 'Sewa LED Screen, Videotron & Layar Visual Event',
    image: '/images/led.png',
    imageAlt: 'Layar LED screen beresolusi tajam untuk event Restu Production',
    legacyServiceSlug: 'sewa-perlengkapan-event-wonosobo',
    variants: [
      'sewa led screen {area}',
      'rental led screen {area}',
      'sewa videotron {area}',
      'rental videotron {area}',
    ],
    summary:
      'Sewa LED screen indoor dan outdoor (videotron) lengkap dengan prosesor, laptop operator, kabel, dan struktur pendukung untuk presentasi maupun live video.',
    lead: 'Tampilkan video, presentasi, countdown, atau live kamera dengan warna cerah dan detail tajam. Kami menyediakan {keyword} (videotron) di {area} lengkap dengan tim operator visual.',
    intro: [
      'Ketajaman LED screen ditentukan oleh pitch pixel, jarak pandang penonton, dan resolusi konten yang diputar. Pada layanan {keyword} di {area}, tim kami membantu memilih ukuran panel yang pas—misalnya layar proporsional 16:9 di sisi panggung untuk seminar di hotel/aula, atau layar outdoor terang untuk konser di {places}. Kami juga menyesuaikan tingkat kecerahan layar untuk acara di {venue}.',
      'Sebelum acara dimulai, kami menguji kompatibilitas resolusi laptop presentasi, rasio konten video, dan pemutaran media agar tidak ada tampilan yang terpotong. {logistics}',
    ],
    specs: [
      {
        title: 'Panel LED Indoor & Outdoor',
        text: 'Pilihan pitch resolusi tinggi untuk ruang tertutup maupun brightness tinggi untuk area outdoor.',
      },
      {
        title: 'Video Processor & Switcher',
        text: 'Pengolahan sinyal video agar gambar stabil, warna presisi, dan pergantian sumber konten mulus.',
      },
      {
        title: 'Struktur & Pemasangan',
        text: 'Pemasangan LED dapat menggunakan ground support/dudukan lantai maupun digantung pada rigging.',
      },
      {
        title: 'Operator Visual',
        text: 'Teknisi visual yang siap menjalankan video, slide presentasi, atau input kamera sesuai aba-aba MC.',
      },
    ],
    packagesTitle: 'Konfigurasi LED screen',
    packages: [
      {
        name: 'LED Presentasi & Seminar',
        text: 'Satu layar utama format 16:9 untuk menampilkan slide, video company profile, atau logo acara.',
      },
      {
        name: 'LED Panggung + Samping',
        text: 'Layar utama dengan satu atau dua layar pendamping untuk menampilkan live kamera atau teks.',
      },
      {
        name: 'Videotron Outdoor Event',
        text: 'Layar outdoor ukuran besar untuk konser, nobar, festival, atau peluncuran produk.',
      },
    ],
    pairings: [
      'sewa-rigging',
      'sewa-panggung',
      'sewa-lighting',
      'sewa-sound-system',
      'event-organizer',
    ],
    faqs: [
      {
        question: 'Apakah bisa memutar video dari laptop sendiri saat sewa LED screen di {area}?',
        answer:
          'Bisa. Anda dapat membawa laptop sendiri atau menyerahkan file video/slide terlebih dahulu kepada tim operator kami untuk diuji di lokasi {area}. Sampaikan juga apakah konten berupa video horizontal 16:9, vertikal, atau input kamera live agar resolusi panel diatur tepat.',
      },
      {
        question: 'Apakah LED screen outdoor aman dipakai saat mendung atau gerimis di {area}?',
        answer:
          'Panel LED outdoor dirancang dengan proteksi terhadap cipratan air, namun sambungan kabel dan prosesor kontrol tetap harus berada di tempat kering. Jika hujan deras disertai petir terjadi di {area}, keselamatan pengunjung menjadi prioritas dan rundown ditunda mengikuti arahan penanggung jawab acara.',
      },
    ],
  },
  {
    slug: 'sewa-genset',
    label: 'Sewa Genset',
    name: 'Genset',
    shortName: 'Genset',
    keyword: 'sewa genset',
    altKeyword: 'rental genset',
    category: 'Daya listrik & backup power',
    serviceType: 'Sewa Genset (Generator Set) Event & Acara',
    image: '/images/genset.png',
    imageAlt: 'Unit genset low noise untuk kebutuhan daya event Restu Production',
    legacyServiceSlug: 'sewa-perlengkapan-event-wonosobo',
    variants: [
      'sewa genset {area}',
      'rental genset {area}',
      'sewa generator set {area}',
      'rental generator {area}',
    ],
    summary:
      'Genset silent/low-noise untuk event, hajatan, konser, dan lokasi tanpa listrik PLN lengkap dengan kabel power, panel, dan teknisi.',
    lead: 'Listrik padam atau daya PLN di lokasi tidak cukup bisa menghentikan acara. Kami menyediakan {keyword} (generator set) di {area} dengan kapasitas daya yang dihitung sesuai total beban alat Anda.',
    intro: [
      'Pemilihan kapasitas genset tidak boleh pas-pasan dengan total watt karena beban awal saat alat menyala (starting current) jauh lebih besar. Dalam layanan {keyword} di {area}, tim kami menghitung kebutuhan daya dari sound system, lampu panggung, LED screen, AC/cooler, tenda, hingga alat dapur/catering agar generator tetap stabil dan tidak mudah drop. Unit dapat dipasang di halaman rumah atau {venue} di {places} dengan penempatan yang aman dari jangkauan tamu.',
      'Kami juga menyediakan kabel power, panel distribusi listrik (MDP/steker sesuai kebutuhan), grounding, serta operator genset agar pasokan listrik terjaga dari awal hingga akhir acara. {logistics}',
    ],
    specs: [
      {
        title: 'Unit Low-Noise / Silent',
        text: 'Genset berperedam suara sehingga cocok ditempatkan di dekat area acara tanpa mengganggu jalannya audio.',
      },
      {
        title: 'Kabel Power & Panel',
        text: 'Kelengkapan kabel distribusi daya dan panel pembagian listrik sesuai kebutuhan instalasi di lokasi.',
      },
      {
        title: 'Teknisi & Bahan Bakar',
        text: 'Operator genset yang memantau beban, suhu, dan ketersediaan bahan bakar selama durasi sewa.',
      },
      {
        title: 'Sinkronisasi Beban',
        text: 'Pembagian fase dan beban diatur dengan teknisi audio/lighting agar suara tidak berdengung.',
      },
    ],
    packagesTitle: 'Skala kebutuhan daya',
    packages: [
      {
        name: 'Genset Hajatan & Sound',
        text: 'Kapasitas untuk sound system, lighting dasar, penerangan tenda, dan kebutuhan sambutan/konsumsi.',
      },
      {
        name: 'Genset Wedding & Produksi',
        text: 'Untuk acara dengan kombinasi sound, lighting panggung, LED screen, dekorasi, dan AC/cooling fan.',
      },
      {
        name: 'Genset Konser & Industri',
        text: 'Kapasitas besar (atau beberapa unit paralel) untuk festival, pabrik, maupun lokasi tanpa jaringan PLN.',
      },
    ],
    pairings: [
      'sewa-sound-system',
      'sewa-lighting',
      'sewa-led-screen',
      'sewa-rigging',
      'sewa-panggung',
    ],
    faqs: [
      {
        question: 'Bagaimana cara menentukan ukuran kVA genset yang cocok untuk acara di {area}?',
        answer:
          'Kirimkan daftar perangkat yang akan menyala bersamaan (paket sound system, jumlah lampu, LED screen, AC, kulkas, atau alat catering). Tim kami menghitung total beban kW/kVA dan memberi cadangan (reserve) 20–30% supaya genset di lokasi {area} tidak bekerja pada beban penuh terus-menerus.',
      },
      {
        question: 'Apakah biaya sewa genset di {area} termasuk solar dan operator?',
        answer:
          'Opsi paket sewa genset bisa dibuat termasuk operator dan bahan bakar sesuai durasi penggunaan, atau disesuaikan dengan kebijakan acara Anda. Konfirmasikan rencana jam nyala dan durasi acara di {area} agar perhitungan konsumsi bahan bakar jelas sejak awal.',
      },
    ],
  },
  {
    slug: 'sewa-barikade',
    label: 'Sewa Barikade',
    name: 'Barikade',
    shortName: 'Barikade',
    keyword: 'sewa barikade',
    altKeyword: 'rental barikade',
    category: 'Pembatas area & pengamanan',
    serviceType: 'Sewa Barikade dan Pembatas Area Event',
    image: '/images/barikade.png',
    imageAlt: 'Barikade pengamanan area konser dan panggung Restu Production',
    legacyServiceSlug: 'sewa-perlengkapan-event-wonosobo',
    variants: [
      'sewa barikade {area}',
      'rental barikade {area}',
      'sewa pembatas panggung {area}',
      'sewa barikade konser {area}',
    ],
    summary:
      'Sewa barikade pengaman panggung dan pembatas kerumunan untuk konser, pameran, gerbang masuk, dan acara yang padat pengunjung.',
    lead: 'Jaga jarak aman area panggung dan atur alur kerumunan dengan barikade yang kokoh. Kami melayani {keyword} di {area} untuk konser, festival, pameran, maupun acara instansi.',
    intro: [
      'Barikade berfungsi sebagai pembatas fisik antara penonton dengan area panggung, perangkat sound, atau jalur VIP, sekaligus mengatur alur antrean masuk. Untuk {keyword} di {area}, kami membantu merencanakan jumlah unit yang dibutuhkan berdasarkan keliling panggung, lebar pintu masuk, serta posisi area merokok/berkumpul di sekitar {places} atau lokasi utama {area}.',
      'Pemasangan dilakukan oleh tim kami dengan susunan sambungan yang rapat dan posisi penempatan yang memperhatikan jalur evakuasi. {logistics}',
    ],
    specs: [
      {
        title: 'Barikade Panggung / Crowd Barrier',
        text: 'Pembatas depan panggung berbahan besi kokoh untuk menjaga jarak penonton dan performer.',
      },
      {
        title: 'Pembatas Antrean',
        text: 'Pengaturan jalur masuk, ticketing, registrasi, maupun pembagian zona VIP dan umum.',
      },
      {
        title: 'Instalasi Cepat & Rapi',
        text: 'Pemasangan dan pembongkaran dilakukan oleh kru kami sebelum venue dibuka untuk umum.',
      },
      {
        title: 'Jumlah Fleksibel',
        text: 'Bisa memesan per beberapa unit untuk pembatas kecil maupun ratusan unit untuk area festival.',
      },
    ],
    packagesTitle: 'Penggunaan barikade',
    packages: [
      {
        name: 'Pembatas Depan Panggung',
        text: 'Deretan barikade mengelilingi area bawah panggung untuk konser, dangdut, atau pertunjukan musik.',
      },
      {
        name: 'Pembatas Gate & Registrasi',
        text: 'Alur antrean tiket, gerbang masuk acara, dan pemisahan area tamu undangan.',
      },
      {
        name: 'Pembatas Area Khusus',
        text: 'Pengamanan area genset, backstage, parkir VIP, atau area perangkat teknis agar tidak terlalu dekat dengan pengunjung.',
      },
    ],
    pairings: [
      'sewa-panggung',
      'sewa-sound-system',
      'sewa-lighting',
      'event-organizer',
      'sewa-genset',
    ],
    faqs: [
      {
        question: 'Berapa jumlah barikade yang biasanya dibutuhkan di depan panggung di {area}?',
        answer:
          'Jumlah barikade dihitung dari panjang sisi panggung yang menghadap penonton dibagi lebar satu unit barikade, ditambah sisi kiri dan kanan bila ingin menutup celah. Misalnya untuk panggung lebar 8 meter, dibutuhkan sekitar 6–8 unit untuk bagian depan saja. Sebutkan ukuran panggung Anda di {area} agar kami hitungkan tepat.',
      },
      {
        question: 'Apakah barikade bisa dipasang di lapangan tanah atau halaman rumput di {area}?',
        answer:
          'Bisa, selama permukaan tidak terlalu lunak atau becek. Untuk pemasangan outdoor di lapangan terbuka di {area}, tim kami akan merapatkan sambungan antarunit dan memilih titik yang tidak menghalangi jalur keluar darurat.',
      },
    ],
  },
  {
    slug: 'jasa-dekorasi',
    label: 'Jasa Dekorasi',
    name: 'Dekorasi Custom',
    shortName: 'Dekorasi',
    keyword: 'jasa dekorasi',
    altKeyword: 'jasa dekorasi custom',
    category: 'Dekorasi custom & tema acara',
    serviceType: 'Jasa Dekorasi Event, Wedding & Backdrop Custom',
    image: '/images/lighting.png',
    imageAlt: 'Dekorasi custom panggung dan pencahayaan Restu Production',
    legacyServiceSlug: 'dekorasi-custom-wonosobo',
    variants: [
      'jasa dekorasi {area}',
      'dekorasi custom {area}',
      'dekorasi wedding {area}',
      'jasa dekorasi acara {area}',
    ],
    summary:
      'Jasa dekorasi custom untuk pernikahan, lamaran, panggung acara, backdrop, gate masuk, booth pameran, dan event tematik sesuai konsep Anda.',
    lead: 'Wujudkan tema, warna, dan suasana acara yang Anda bayangkan. Tim kami menyediakan {keyword} untuk wedding, lamaran, perusahaan, dan panggung event di {area} dari desain hingga instalasi.',
    intro: [
      'Dekorasi yang baik tidak hanya indah di foto, tetapi juga menyatu dengan arsitektur tempat dan alur acara. Melalui layanan {keyword} di {area}, kami membuat elemen panggung, backdrop, gate/pintu masuk, meja tamu, photo booth, hingga booth pameran yang diproduksi di workshop kami. Kami melayani pemasangan di {venue}, termasuk area {places}.',
      'Proses kami dimulai dari diskusi referensi visual, ukuran area, dan anggaran, lalu dilanjutkan dengan perhitungan material, produksi, dan pemasangan bersama pencahayaan agar detail warna tampil maksimal. {logistics}',
    ],
    specs: [
      {
        title: 'Dekorasi Pelaminan & Wedding',
        text: 'Rangkaian dekorasi pelaminan, gerbang, dan meja tamu sesuai tema tradisional maupun modern.',
      },
      {
        title: 'Backdrop & Branding Event',
        text: 'Latar panggung, backdrop foto, signage, dan penamaan instansi untuk seminar, launching, atau gathering.',
      },
      {
        title: 'Booth & Pameran',
        text: 'Pembuatan booth custom yang menampilkan identitas brand secara konsisten dan menarik pengunjung.',
      },
      {
        title: 'Detail Material & Lighting',
        text: 'Pemilihan kain, kayu/MDF, bunga artificial/tema, lampu hias, dan aksen cahaya pendukung.',
      },
    ],
    packagesTitle: 'Ragam jenis dekorasi',
    packages: [
      {
        name: 'Dekorasi Akad, Lamaran & Resepsi',
        text: 'Dekorasi panggung mempelai, backdrop, meja akad, dan pintu masuk tamu yang serasi.',
      },
      {
        name: 'Dekorasi Seminar & Korporat',
        text: 'Backdrop stage, wall of fame, signage registrasi, dan tata ruang acara dengan identitas perusahaan/kampus.',
      },
      {
        name: 'Dekorasi Booth & Event Tematik',
        text: 'Booth pameran, dekorasi bazar, hingga set panggung festival dengan properti khusus.',
      },
    ],
    pairings: [
      'sewa-tenda',
      'sewa-kursi-futura',
      'sewa-lighting',
      'sewa-panggung',
      'event-organizer',
    ],
    faqs: [
      {
        question:
          'Apakah desain dekorasi bisa dibuat khusus dari foto referensi untuk acara di {area}?',
        answer:
          'Bisa. Kirimkan foto atau video referensi dekorasi yang Anda suka beserta ukuran panggung atau area lokasi di {area}. Tim kami akan menyesuaikan elemen desain dan material dengan ukuran ruang serta anggaran Anda, bukan sekadar menyalin tanpa memperhatikan skala lokasi.',
      },
      {
        question: 'Kapan waktu terbaik mulai konsultasi jasa dekorasi di {area}?',
        answer:
          'Untuk dekorasi dengan elemen kayu, fabrikasi custom, atau tema khusus, idealnya konsultasi dilakukan 3–6 minggu sebelum hari H agar proses produksi dan finishing tidak terburu-buru. Untuk dekorasi paket sederhana, konfirmasi jadwal beberapa minggu sebelum acara di {area} sudah membantu.',
      },
    ],
  },
  {
    slug: 'event-organizer',
    label: 'Event Organizer',
    name: 'EO & Event Organizer',
    shortName: 'EO',
    keyword: 'event organizer',
    altKeyword: 'jasa EO / event organizer',
    category: 'Konsep, manajemen & koordinasi acara',
    serviceType: 'Jasa Event Organizer (EO) dan Manajemen Acara',
    image: '/images/led.png',
    imageAlt: 'Tim event organizer Restu Production menyiapkan kebutuhan panggung dan acara',
    legacyServiceSlug: 'event-organizer-wonosobo',
    variants: [
      'event organizer {area}',
      'EO {area}',
      'jasa event organizer {area}',
      'jasa EO acara {area}',
    ],
    summary:
      'Jasa EO & event organizer untuk wedding, hajatan, seminar, gathering, konser, dan acara kampus—mengurus konsep, rundown, vendor, hingga tim teknis di lokasi.',
    lead: 'Serahkan perencanaan dan jalannya acara kepada tim yang terkoordinasi. Kami adalah event organizer di {area} yang mengurus konsep, rundown, vendor, dan seluruh kebutuhan teknis secara menyatu.',
    intro: [
      'Menyelenggarakan acara yang sukses membutuhkan ketepatan jadwal, pembagian tugas kru yang jelas, dan cadangan rencana bila ada perubahan mendadak. Sebagai penyedia layanan event organizer di {area}, Restu Production membantu Anda dari tahap penyusunan konsep, susunan acara (rundown), koordinasi katering/dokumentasi/MC, sampai penyiapan perlengkapan di {venue} dan lokasi {places}.',
      'Keunggulan kami sebagai EO adalah perlengkapan utama seperti sound system, tenda, panggung, lighting, LED screen, dan dekorasi disiapkan langsung oleh tim internal kami—sehingga Anda tidak perlu berulang kali menghubungi vendor berbeda untuk teknis yang saling berkaitan. {logistics}',
    ],
    specs: [
      {
        title: 'Konsep & Rundown',
        text: 'Penyusunan alur acara, durasi tiap sesi, cue teknis, dan skenario peralihan yang realistis.',
      },
      {
        title: 'Koordinasi Vendor',
        text: 'Sinkronisasi jadwal datang, penempatan, dan kebutuhan vendor katering, dokumentasi, hiburan, dan keamanan.',
      },
      {
        title: 'Manajemen Lapangan',
        text: 'Tim koordinator (show caller), stage manager, dan kru registrasi/tamu sesuai skala acara.',
      },
      {
        title: 'Produksi Perlengkapan',
        text: 'Sound, lighting, panggung, tenda, LED, dan dekorasi dikelola satu tim tanpa silang koordinasi.',
      },
    ],
    packagesTitle: 'Bentuk kerja sama EO',
    packages: [
      {
        name: 'EO Wedding & Resepsi',
        text: 'Perencanaan akad & resepsi, pengaturan tamu keluarga, koordinasi adat/MC, dekorasi, dan perlengkapan pesta.',
      },
      {
        name: 'EO Seminar, Gathering & Instansi',
        text: 'Pengelolaan acara kantor, pelatihan, seminar kampus, launching produk, dan konferensi.',
      },
      {
        name: 'EO Konser, Festival & Komunitas',
        text: 'Manajemen produksi panggung, penjadwalan artis, pengaturan pengunjung, dan keamanan area.',
      },
    ],
    pairings: [
      'sewa-sound-system',
      'sewa-tenda',
      'jasa-dekorasi',
      'sewa-panggung',
      'sewa-lighting',
    ],
    faqs: [
      {
        question: 'Apa saja yang dikerjakan EO Restu Production saat acara berlangsung di {area}?',
        answer:
          'Tim kami mengawal persiapan di venue {area}, mengatur kesiapan teknis panggung dan sound, memastikan vendor lain siap sesuai jadwal, memberi aba-aba pergantian sesi kepada MC, serta mengantisipasi perubahan durasi agar seluruh rangkaian acara tetap berjalan tertib.',
      },
      {
        question: 'Apakah bisa pakai jasa EO saja tanpa menyewa alat dari Restu Production?',
        answer:
          'Bisa. Layanan event organizer dapat berdiri sendiri untuk konsep, manajemen rundown, dan koordinasi vendor pilihan Anda. Namun bila ingin digabung dengan perlengkapan milik kami, penjadwalan teknis dan pengaturan lokasi biasanya menjadi lebih efisien.',
      },
    ],
  },
]

const ITEM_BY_SLUG = new Map(rentalItems.map((item) => [item.slug, item]))

/** Ambil data item berdasarkan slug canonical atau alias. */
export function getRentalItem(slug) {
  const canonical = canonicalRentalItemSlug(slug)
  return (canonical && ITEM_BY_SLUG.get(canonical)) || null
}

/** Item-item pasangan di wilayah yang sama. */
export function getPairedItems(item) {
  return (item?.pairings || []).map(getRentalItem).filter(Boolean)
}

function fill(template, vars) {
  return String(template || '').replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : match,
  )
}

/** Deskripsi meta 140–160 karakter, unik per item dan wilayah (tanpa potongan …). */
export function buildItemAreaDescription(item, area) {
  const places = (AREA_SHORT_PLACES[area.slug] || area.coverage.slice(1, 4)).slice(0, 2)
  const tailBySlug = {
    'sewa-sound-system': 'Termasuk mixer, mic & operator. Cek jadwal via WA.',
    'sewa-lighting': 'Par LED, moving head & operator. Cek jadwal via WA.',
    'sewa-rigging': 'Struktur kuat + pasang & bongkar. Cek jadwal via WA.',
    'sewa-tenda': 'Roder, sarnafil + pasang. Cek jadwal via WA.',
    'sewa-kursi-futura': 'Ada cover & pita. Cek jadwal via WA.',
    'sewa-alat-pesta': 'Meja, kursi & catering. Cek jadwal via WA.',
    'sewa-panggung': 'Ukuran fleksibel + pasang. Cek jadwal via WA.',
    'sewa-led-screen': 'Indoor/outdoor + operator. Cek jadwal via WA.',
    'sewa-genset': 'Silent, hemat & operator. Cek jadwal via WA.',
    'sewa-barikade': 'Kokoh untuk pengamanan. Cek jadwal via WA.',
    'jasa-dekorasi': 'Desain sesuai tema. Konsultasi gratis via WA.',
    'event-organizer': 'Konsep & rundown rapi. Konsultasi via WA.',
  }
  const heads = {
    'sewa-sound-system': `${item.label} ${area.name} lengkap operator`,
    'sewa-lighting': `${item.label} ${area.name} panggung & dekor`,
    'sewa-rigging': `${item.label} ${area.name} truss panggung`,
    'sewa-tenda': `${item.label} ${area.name} roder & sarnafil`,
    'sewa-kursi-futura': `${item.label} ${area.name} siap kirim`,
    'sewa-alat-pesta': `${item.label} ${area.name} paket hajatan`,
    'sewa-panggung': `${item.label} ${area.name} modular`,
    'sewa-led-screen': `${item.label} ${area.name} tajam`,
    'sewa-genset': `${item.label} ${area.name} silent`,
    'sewa-barikade': `${item.label} ${area.name} kokoh`,
    'jasa-dekorasi': `${item.label} ${area.name} custom tema`,
    'event-organizer': `${item.label} ${area.name} profesional`,
  }
  const head = heads[item.slug] || `${item.label} ${area.name}`
  const tail = tailBySlug[item.slug] || 'Cek jadwal via WA.'
  const [p1 = area.name, p2 = area.name] = places
  const middles = [
    `, melayani ${p1} & ${p2} dan sekitarnya`,
    ` untuk hajatan & acara di ${p1}–${p2}`,
    ` melayani ${p1}, ${p2}, dan sekitarnya`,
    ` di ${area.name} untuk hajatan, kantor, dan konser`,
    ` melayani seluruh kecamatan di ${area.name} dan sekitarnya`,
    ` di ${area.name} (${p1}, ${p2}, dst.)`,
    ` untuk acara di ${area.name} dan wilayah sekitarnya`,
    `, area layanan ${p1}, ${p2}, dan sekitarnya`,
  ]
  const candidates = middles.flatMap((middle) => [
    `${head}${middle}. ${tail}`,
    `${head}${middle}. Tim siap pasang. ${tail}`,
  ])
  return (
    candidates.find((text) => text.length >= 140 && text.length <= 158) ||
    fitDescription(candidates[0])
  )
}

/**
 * Objek konten lengkap untuk satu halaman item × area, atau null bila slug tidak valid.
 */
export function getRentalItemAreaPage(itemSlug, areaSlug) {
  const item = getRentalItem(itemSlug)
  const area = getArea(String(areaSlug || '').toLowerCase())
  if (!item || !area) return null

  const path = canonicalRentalAreaPath(item.slug, area.slug)
  const vars = {
    area: area.name,
    keyword: item.keyword,
    altKeyword: item.altKeyword,
    places: (AREA_SHORT_PLACES[area.slug] || area.coverage.slice(1, 4)).join(', '),
    venue: AREA_VENUE_TYPES[area.slug] || 'gedung pertemuan maupun halaman terbuka',
    logistics: AREA_LOGISTICS[area.slug] || area.intro.join(' '),
  }

  const title = `${item.label} ${area.name}`
  const faqs = [
    ...item.faqs.map((faq) => ({
      question: fill(faq.question, vars),
      answer: fill(faq.answer, vars),
    })),
    {
      question: `Berapa biaya ${item.keyword} di ${area.name} dan bagaimana cara memesannya?`,
      answer:
        'Biaya dihitung dari spesifikasi/jumlah unit, durasi pemakaian, paket tambahan, serta jarak mobilisasi dari workshop Wonosobo ke lokasi Anda. Kirim tanggal acara, nama kecamatan atau alamat lengkap, dan kebutuhan perkiraan jumlah tamu melalui WhatsApp—tim kami akan mengirim rincian penawaran yang transparan tanpa biaya tersembunyi.',
    },
    {
      question: `Apakah tim datang untuk pasang dan bongkar ${item.name.toLowerCase()} di ${area.name}?`,
      answer: `Ya. Harga sewa kami mencakup pengiriman sesuai kesepakatan serta pengerjaan pemasangan dan pembongkaran oleh tim Restu Production di lokasi acara Anda di ${area.name}. Kami datang mengikuti jadwal serah terima tempat (venue) agar instalasi selesai sebelum tamu atau penonton hadir.`,
    },
    {
      question: `Bisakah pesan ${item.name.toLowerCase()} sekaligus perlengkapan lainnya untuk acara di ${area.name}?`,
      answer: `Bisa. Banyak pelanggan kami di ${area.name} memesan ${item.keyword} bersama ${getPairedItems(
        item,
      )
        .slice(0, 2)
        .map((pair) => pair.keyword)
        .join(
          ' dan ',
        )} dalam satu paket. Menggabungkan beberapa kebutuhan dalam satu armada dan tim biasanya menghemat biaya mobilisasi serta mempermudah koordinasi lapangan.`,
    },
  ]

  // Variasi judul SEO agar panjang tetap ideal (≤60 karakter setelah tambah brand).
  const seoTitles = {
    'sewa-sound-system': `Sewa Sound System ${area.name}`,
    'sewa-lighting': `Sewa Lighting ${area.name} + Operator`,
    'sewa-rigging': `Sewa Rigging ${area.name} & Truss`,
    'sewa-tenda': `Sewa Tenda ${area.name} Roder & Sarnafil`,
    'sewa-kursi-futura': `Sewa Kursi Futura ${area.name} + Cover`,
    'sewa-alat-pesta': `Sewa Alat Pesta ${area.name} & Meja Kursi`,
    'sewa-panggung': `Sewa Panggung ${area.name} Modular`,
    'sewa-led-screen': `Sewa LED Screen ${area.name} / Videotron`,
    'sewa-genset': `Sewa Genset ${area.name} Silent`,
    'sewa-barikade': `Sewa Barikade Panggung ${area.name}`,
    'jasa-dekorasi': `Jasa Dekorasi ${area.name} Custom`,
    'event-organizer': `Event Organizer ${area.name} & Jasa EO`,
  }

  const nearbyAreas = getNearbyAreas(area)
  const otherAreaSlugs = [
    ...new Set(
      [...nearbyAreas.map((itemArea) => itemArea.slug), 'wonosobo'].filter(
        (slug) => slug && slug !== area.slug,
      ),
    ),
  ]
    .slice(0, 4)
    .map((slug) => getArea(slug))
    .filter(Boolean)

  return {
    item,
    area,
    path,
    hubPath: canonicalItemHubPath(item.slug),
    areaPath: `/wilayah/${area.slug}`,
    title,
    seoTitle: seoTitles[item.slug] || title,
    description: buildItemAreaDescription(item, area),
    eyebrow: `${item.category} · ${area.group}`,
    h1: title,
    lead: fill(item.lead, vars),
    intro: item.intro.map((paragraph) => fill(paragraph, vars)),
    variants: item.variants.map((variant) => fill(variant, vars)),
    specs: item.specs.map((spec) => ({
      title: spec.title,
      text: fill(spec.text, vars),
    })),
    packages: item.packages.map((pkg) => ({
      name: pkg.name,
      text: fill(pkg.text, vars),
    })),
    packagesTitle: `${item.packagesTitle} di ${area.name}`,
    coverage: area.coverage,
    logistics: AREA_LOGISTICS[area.slug],
    faqs,
    pairedItems: getPairedItems(item),
    otherAreas: otherAreaSlugs,
    legacyServicePath: item.legacyServiceSlug ? `/layanan/${item.legacyServiceSlug}` : '',
    waMessage: `Hai Restu Production, saya mencari ${item.keyword} di ${area.name} (rental ${item.name.toLowerCase()}). Mohon info harga & ketersediaan untuk acara tanggal ____, lokasi ____.`,
  }
}

const HUB_DESCRIPTIONS = {
  'sewa-sound-system':
    'Sewa sound system Wonosobo, Banjarnegara, Purwokerto & sekitarnya. Paket lengkap operator, mixer, mikrofon untuk hajatan & konser. Cek harga via WA.',
  'sewa-lighting':
    'Sewa lighting Wonosobo, Banjarnegara, Purwokerto & Jawa Tengah. Par LED, moving head, spot lampu panggung lengkap operator. Cek harga via WA.',
  'sewa-rigging':
    'Sewa rigging & truss Wonosobo hingga Banjarnegara, Purwokerto, dan sekitarnya. Struktur gantung panggung aman termasuk pasang & bongkar. Cek via WA.',
  'sewa-tenda':
    'Sewa tenda roder, sarnafil & tenda pesta di Wonosobo, Banjarnegara, Purwokerto, dan sekitarnya. Bersih, kokoh, termasuk pemasangan. Cek harga via WA.',
  'sewa-kursi-futura':
    'Sewa kursi futura Wonosobo, Banjarnegara, Purwokerto & sekitarnya. Kursi bersih dengan opsi cover & pita untuk resepsi dan seminar. Cek harga via WA.',
  'sewa-alat-pesta':
    'Sewa alat pesta lengkap Wonosobo, Banjarnegara, Purwokerto & sekitarnya: meja kursi, chafing dish, piring gelas, dan tenda. Cek harga paket via WA.',
  'sewa-panggung':
    'Sewa panggung modular Wonosobo, Banjarnegara, Purwokerto & Jawa Tengah. Ukuran & tinggi fleksibel termasuk tangga dan karpet panggung. Cek via WA.',
  'sewa-led-screen':
    'Sewa LED screen / videotron Wonosobo, Banjarnegara, Purwokerto & sekitarnya. Layar indoor/outdoor tajam lengkap operator visual. Cek harga via WA.',
  'sewa-genset':
    'Sewa genset silent & low-noise Wonosobo, Banjarnegara, Purwokerto, dan sekitarnya. Daya stabil untuk sound, lighting & acara. Konsultasi kVA via WA.',
  'sewa-barikade':
    'Sewa barikade panggung & pembatas area Wonosobo, Banjarnegara, Purwokerto, dan Jawa Tengah. Kokoh untuk konser dan pameran. Cek jumlah unit via WA.',
  'jasa-dekorasi':
    'Jasa dekorasi custom Wonosobo, Banjarnegara, Purwokerto & Jawa Tengah untuk wedding, lamaran, backdrop, dan booth pameran. Konsultasi desain via WA.',
  'event-organizer':
    'Event organizer (EO) Wonosobo, Banjarnegara, Purwokerto & Jawa Tengah. Konsep acara, rundown, koordinasi vendor, dan perlengkapan satu tim. Chat WA.',
}

export function getRentalItemHubPage(itemSlug) {
  const item = getRentalItem(itemSlug)
  if (!item) return null
  const vars = {
    keyword: item.keyword,
    altKeyword: item.altKeyword,
  }
  const hubAreaLabel = 'Wonosobo & Jawa Tengah'
  const hubVars = {
    ...vars,
    area: hubAreaLabel,
    places: 'Wonosobo, Banjarnegara, dan Purwokerto',
    venue: 'gedung pertemuan maupun area terbuka',
    logistics:
      'Seluruh perlengkapan dikirim dan dipasang oleh tim kami dari workshop Wonosobo ke lokasi acara Anda di berbagai kabupaten/kota layanan.',
  }
  const faqs = [
    ...item.faqs.map((faq) => ({
      question: fill(faq.question, hubVars),
      answer: fill(faq.answer, hubVars),
    })),
    {
      question: `Bagaimana cara mengecek harga dan ketersediaan ${item.keyword}?`,
      answer:
        'Kirim tanggal acara, lokasi lengkap (kota/kabupaten dan kecamatan), serta perkiraan jumlah tamu atau spesifikasi yang Anda butuhkan melalui WhatsApp. Tim kami akan memeriksa ketersediaan unit dan mengirim rincian biaya sewa, pengiriman, serta instalasi.',
    },
    {
      question: `Apakah ${item.keyword} bisa digabung dengan layanan lain?`,
      answer:
        'Bisa. Kami melayani paket gabungan beberapa perlengkapan maupun jasa dekorasi custom dan EO. Memesan beberapa kebutuhan sekaligus dari Restu Production memudahkan koordinasi jadwal bongkar-muat karena dikerjakan satu tim dari Wonosobo.',
    },
  ]

  return {
    item,
    path: canonicalItemHubPath(item.slug),
    title: item.label,
    seoTitle: `${item.label} Wonosobo & Sekitarnya`,
    description: HUB_DESCRIPTIONS[item.slug] || fitDescription(item.summary),
    h1: `${item.label} untuk Hajatan, Wedding & Event`,
    lead: `${item.summary} Pilih wilayah acara Anda di bawah ini untuk melihat detail ${item.keyword} maupun ${item.altKeyword} di kota Anda.`,
    specs: item.specs.map((spec) => ({
      title: spec.title,
      text: fill(spec.text, hubVars),
    })),
    packages: item.packages.map((pkg) => ({
      name: pkg.name,
      text: fill(pkg.text, hubVars),
    })),
    packagesTitle: item.packagesTitle,
    areas,
    faqs,
    legacyServicePath: item.legacyServiceSlug ? `/layanan/${item.legacyServiceSlug}` : '',
    pairedItems: getPairedItems(item),
    waMessage: `Hai Restu Production, saya ingin tanya harga & ketersediaan ${item.keyword} untuk acara tanggal ____, lokasi ____.`,
  }
}

export const allRentalItemAreaPaths = () =>
  rentalItems.flatMap((item) => areas.map((area) => canonicalRentalAreaPath(item.slug, area.slug)))
