<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { rentalItems } from '@/data/rental-items'
import { areas } from '@/data/areas'
import { useSettings, whatsappLink } from '@/utils/settings'
import {
  absoluteUrl,
  breadcrumbSchema,
  faqSchema,
  useSeo,
} from '@/utils/seo'
import ContactSection from '@/components/ContactSection.vue'
import FaqSection from '@/components/FaqSection.vue'
import PackageSimulator from '@/components/PackageSimulator.vue'
import PageTrail from '@/components/PageTrail.vue'
import RelatedProjects from '@/components/RelatedProjects.vue'
import TestimonialSection from '@/components/TestimonialSection.vue'

const { settings } = useSettings()

const ITEM_SLUG_SET = new Set(rentalItems.map((item) => item.slug))

const pricelist = computed(() => settings.value.pricelist)
const groups = computed(() => pricelist.value?.groups || [])
const note = computed(() => pricelist.value?.note || '')

function groupHref(group, index) {
  return `#pricelist-group-${index + 1}`
}

function groupPath(group) {
  return group.itemSlug && ITEM_SLUG_SET.has(group.itemSlug)
    ? `/layanan/${group.itemSlug}`
    : ''
}

function itemWaLink(group, item) {
  const priceInfo = item.price ? ` (${item.price})` : ''
  return whatsappLink(
    settings.value,
    `Hai Restu Production, saya melihat pricelist di website dan ingin menanyakan penawaran untuk "${item.name}"${priceInfo} pada kategori ${group.title}. Rencana acara saya: tanggal ____, lokasi ____, jumlah tamu ____.`,
  )
}

const waGeneral = computed(() =>
  whatsappLink(
    settings.value,
    'Hai Restu Production, saya ingin meminta pricelist / penawaran resmi untuk acara saya. Rencana tanggal: ____, lokasi: ____, jumlah tamu: ____, kebutuhan: ____.',
  ),
)

const pricelistFaqs = [
  {
    question: 'Bagaimana cara mendapatkan penawaran harga resmi (RAB)?',
    answer:
      'Kirimkan tanggal acara, lokasi lengkap (alamat/kecamatan dan kota), jenis acara, perkiraan jumlah tamu, serta daftar perlengkapan yang dibutuhkan melalui WhatsApp. Tim Restu Production akan menyusun rincian penawaran tertulis sesuai kebutuhan Anda tanpa biaya konsultasi.',
  },
  {
    question: 'Apakah harga sudah termasuk pengiriman, pemasangan, dan operator?',
    answer:
      'Perlengkapan teknis seperti sound system, lighting, LED screen, dan genset umumnya sudah termasuk operator berpengalaman. Biaya pengiriman dan pemasangan dihitung berdasarkan jarak dari Wonosobo, akses kendaraan ke venue, serta tingkat kesulitan lokasi. Rincian pasti selalu dicantumkan dalam penawaran resmi.',
  },
  {
    question: 'Berapa durasi pemakaian untuk satu kali sewa paket?',
    answer:
      'Satu kali sewa umumnya mengikuti satu hari acara (sudah termasuk jadwal loading-in dan gladi teknis). Untuk acara multi-hari, sewa harian tambahan, atau persiapan venue sehari sebelumnya, silakan informasikan sejak awal agar dihitungkan tarifnya dengan tepat.',
  },
  {
    question: 'Bagaimana cara booking tanggal dan pembayarannya?',
    answer:
      'Tanggal acara akan kami kunci di jadwal setelah ada kesepakatan penawaran dan pembayaran uang muka (DP) sesuai ketentuan yang tercantum di penawaran resmi. Pelunasan mengikuti jadwal yang disepakati. Kami juga menerbitkan invoice resmi perusahaan untuk kebutuhan instansi maupun perorangan.',
  },
  {
    question: 'Apakah bisa melayani acara di luar Wonosobo?',
    answer:
      'Ya. Basis workshop kami berada di Wonosobo dan kami rutin melayani Banjarnegara, Purwokerto, Purbalingga, Kebumen, Cilacap, Temanggung, Magelang, Purworejo, serta wilayah Jawa Tengah lainnya dengan penyesuaian jadwal mobilisasi.',
  },
]

const breadcrumbs = [
  { name: 'Beranda', path: '/' },
  { name: 'Layanan', path: '/layanan' },
  { name: 'Pricelist', path: '/pricelist' },
]

useSeo(() => {
  const offerCatalog = {
    '@type': 'OfferCatalog',
    name: 'Pricelist Paket & Sewa Perlengkapan Event Restu Production',
    url: 'https://restuproduction.com/pricelist',
    itemListElement: groups.value.map((group) => {
      const hubPath = groupPath(group)
      return {
        '@type': 'OfferCatalog',
        name: group.title,
        ...(hubPath ? { url: absoluteUrl(hubPath) } : {}),
        itemListElement: group.items.map((item) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: item.unit ? `${item.name} (${item.unit})` : item.name,
            description: item.note || item.name,
            provider: { '@id': 'https://restuproduction.com/#business' },
            ...(hubPath ? { url: absoluteUrl(hubPath) } : {}),
          },
        })),
      }
    }),
  }

  return {
    title: 'Pricelist Paket Sewa Sound System, Tenda & Alat Pesta',
    description:
      'Pricelist paket sewa sound system, tenda, kursi futura, alat pesta, lighting & LED screen Restu Production. Cek perkiraan kebutuhan via simulator paket.',
    path: '/pricelist',
    image: '/images/hero.png',
    structuredData: [
      {
        '@type': 'CollectionPage',
        name: 'Pricelist Restu Production',
        url: 'https://restuproduction.com/pricelist',
        isPartOf: { '@id': 'https://restuproduction.com/#website' },
        about: { '@id': 'https://restuproduction.com/#business' },
      },
      offerCatalog,
      breadcrumbSchema(breadcrumbs),
      faqSchema(pricelistFaqs),
    ],
  }
})
</script>

<template>
  <div class="pricelist-page">
    <header class="pricelist-hero">
      <div class="wrap">
        <PageTrail
          :items="[
            { label: 'Beranda', to: { path: '/', hash: '#layanan' } },
            { label: 'Layanan', to: '/layanan' },
            { label: 'Pricelist' },
          ]"
        />
        <div class="pricelist-hero__grid">
          <div v-reveal>
            <p class="eyebrow">Pricelist & paket acara</p>
            <h1 class="display pricelist-hero__title">
              Pricelist perlengkapan event, disusun transparan sesuai kebutuhan acara Anda.
            </h1>
            <p class="lead">
              Setiap acara memiliki skala tamu, venue, durasi, dan jarak pengiriman yang berbeda.
              Pilih kategori paket di bawah, gunakan simulator 3 langkah untuk estimasi kebutuhan,
              lalu minta penawaran resmi tertulis dari tim kami.
            </p>
            <div class="pricelist-hero__actions">
              <a
                :href="waGeneral"
                target="_blank"
                rel="noopener noreferrer"
                data-wa-placement="pricelist"
                class="btn btn--primary"
              >
                Minta pricelist via WhatsApp <span class="btn__arrow" aria-hidden="true">↗</span>
              </a>
              <a href="#simulator-paket" class="btn btn--ghost">Coba simulator paket</a>
            </div>
          </div>
          <aside class="pricelist-hero__aside" v-reveal>
            <h2>Yang memengaruhi harga paket</h2>
            <ul>
              <li>Jumlah unit dan kapasitas (mis. watt sound, m² tenda, jumlah kursi).</li>
              <li>Durasi pemakaian (1 hari acara atau multi-hari termasuk gladi).</li>
              <li>Jenis venue (indoor ber-AC/PLN vs outdoor lapangan terbuka).</li>
              <li>Jarak pengiriman dan akses masuk alat ke lokasi acara.</li>
              <li>Tambahan operator khusus, rigging, LED screen, atau dekorasi custom.</li>
            </ul>
          </aside>
        </div>

        <nav class="pricelist-jump" aria-label="Lompat ke kategori harga">
          <a
            v-for="(group, index) in groups"
            :key="`${group.title}-${index}`"
            :href="groupHref(group, index)"
            class="pricelist-jump__link"
          >
            {{ group.title }}
          </a>
        </nav>
      </div>
    </header>

    <section class="wrap pricelist-groups" aria-label="Daftar pricelist">
      <article
        v-for="(group, index) in groups"
        :id="`pricelist-group-${index + 1}`"
        :key="`${group.title}-table-${index}`"
        class="pricelist-group"
        v-reveal
      >
        <div class="pricelist-group__head">
          <div>
            <p class="eyebrow">Kategori {{ String(index + 1).padStart(2, '0') }}</p>
            <h2 class="h2">{{ group.title }}</h2>
            <p v-if="group.note" class="pricelist-group__note">{{ group.note }}</p>
          </div>
          <RouterLink
            v-if="groupPath(group)"
            :to="groupPath(group)"
            class="text-link pricelist-group__hub"
          >
            Detail {{ group.title }} <span aria-hidden="true">→</span>
          </RouterLink>
        </div>

        <div class="pricelist-table-wrap">
          <table class="pricelist-table">
            <thead>
              <tr>
                <th scope="col">Paket / kebutuhan</th>
                <th scope="col">Satuan</th>
                <th scope="col">Harga</th>
                <th scope="col" class="pricelist-table__th-action">Penawaran</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in group.items" :key="item.name">
                <td class="pricelist-table__name">
                  <strong>{{ item.name }}</strong>
                  <p v-if="item.note">{{ item.note }}</p>
                </td>
                <td class="pricelist-table__unit">{{ item.unit || 'paket' }}</td>
                <td class="pricelist-table__price">
                  <span v-if="item.price" class="pricelist-price">{{ item.price }}</span>
                  <span v-else class="pricelist-price pricelist-price--quote">
                    Sesuai kebutuhan
                  </span>
                </td>
                <td class="pricelist-table__action">
                  <a
                    :href="itemWaLink(group, item)"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-wa-placement="pricelist"
                    class="pricelist-wa"
                  >
                    Tanya harga <span aria-hidden="true">↗</span>
                    <span class="sr-only"> {{ item.name }} via WhatsApp</span>
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

      <p v-if="note" class="pricelist-note" v-reveal>{{ note }}</p>
    </section>

    <PackageSimulator />

    <section class="pricelist-cross section" aria-label="Jelajahi halaman layanan dan wilayah">
      <div class="wrap pricelist-cross__grid">
        <div v-reveal>
          <p class="eyebrow">Halaman per wilayah</p>
          <h2 class="h2">Pricelist layanan di kota Anda.</h2>
          <p class="pricelist-cross__text">
            Lihat detail perlengkapan, jangkauan kecamatan, dan opsi paket untuk masing-masing
            wilayah layanan kami.
          </p>
          <div class="pricelist-cross__links">
            <RouterLink to="/layanan" class="text-link">Semua layanan →</RouterLink>
            <RouterLink to="/wilayah" class="text-link">Semua wilayah →</RouterLink>
          </div>
        </div>
        <ul class="pricelist-cross__areas" v-reveal>
          <li v-for="area in areas" :key="area.slug">
            <RouterLink :to="`/wilayah/${area.slug}`">
              Sewa perlengkapan event {{ area.name }} <span aria-hidden="true">→</span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>

    <RelatedProjects />
    <TestimonialSection title="Pengalaman klien yang pernah memesan paket kami." />

    <FaqSection
      :items="pricelistFaqs"
      title="FAQ pricelist, penawaran & booking"
      eyebrow="FAQ harga"
    />

    <ContactSection />
  </div>
</template>

<style scoped src="./css/PricelistView.css"></style>
