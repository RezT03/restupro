<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { AREA_OFFERINGS, areas, groupedAreas, keywordLinks } from '@/data/areas'
import { absoluteUrl, breadcrumbSchema, faqSchema, useSeo } from '@/utils/seo'
import { useSettings, whatsappLink } from '@/utils/settings'
import ContactSection from '@/components/ContactSection.vue'
import FaqSection from '@/components/FaqSection.vue'
import PageTrail from '@/components/PageTrail.vue'

const { settings } = useSettings()
const groups = groupedAreas()
const popularKeywords = keywordLinks('Wonosobo')

const areaFaqs = [
  {
    question: 'Wilayah mana saja yang dilayani Restu Production?',
    answer:
      'Basis kami di Wonosobo, Jawa Tengah. Kami melayani seluruh Kabupaten Wonosobo, Banjarnegara, Purwokerto dan Banyumas, Purbalingga, Kebumen, Cilacap, Temanggung, Magelang, Purworejo, Batang, Pekalongan, Kendal, Semarang, serta Solo Raya dengan penyesuaian jadwal dan armada.',
  },
  {
    question: 'Apakah bisa sewa sound system, tenda, dan kursi futura di luar Wonosobo?',
    answer:
      'Bisa. Kami melayani pengiriman dan instalasi sound system, tenda, kursi futura, meja, panggung, lighting, dan dekorasi ke kota-kota di sekitar Wonosobo. Biaya menyesuaikan jarak, jumlah unit, dan akses lokasi acara.',
  },
  {
    question: 'Apakah tersedia EO atau event organizer untuk acara di wilayah saya?',
    answer:
      'Ya. Kami dapat membantu sebagai EO yang menyusun konsep acara, rundown, koordinasi vendor, dan tim teknis di lokasi, baik di Wonosobo maupun kota sekitar yang kami layani.',
  },
  {
    question: 'Bagaimana cara mengecek ketersediaan jadwal dan harga?',
    answer:
      'Kirim tanggal, lokasi, jenis acara, dan perkiraan jumlah tamu melalui WhatsApp. Kami akan mengecek ketersediaan unit, menyusun rekomendasi paket, lalu mengirim rincian biaya dan jadwal instalasi.',
  },
]

useSeo({
  title: 'Jangkauan Wilayah — Sewa Sound System, Tenda, Kursi Futura & EO Wonosobo',
  description:
    'Halaman wilayah Restu Production: sewa sound system, tenda, kursi futura, lighting, dekorasi, dan EO di Wonosobo, Banjarnegara, Purwokerto, Purbalingga, Kebumen, Cilacap, Temanggung, Magelang, Purworejo, dan sekitarnya.',
  path: '/wilayah',
  structuredData: [
    {
      '@type': 'CollectionPage',
      name: 'Jangkauan Wilayah Restu Production',
      url: 'https://restuproduction.com/wilayah',
      isPartOf: { '@id': 'https://restuproduction.com/#website' },
    },
    faqSchema(areaFaqs),
    {
      '@type': 'ItemList',
      name: 'Halaman wilayah Restu Production',
      itemListElement: areas.map((area, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: `Sewa perlengkapan event & EO ${area.name}`,
        url: absoluteUrl(`/wilayah/${area.slug}`),
      })),
    },
    breadcrumbSchema([
      { name: 'Beranda', path: '/' },
      { name: 'Jangkauan Wilayah', path: '/wilayah' },
    ]),
  ],
})

const wa = computed(() =>
  whatsappLink(
    settings.value,
    'Hai Restu Production, saya ingin konsultasi kebutuhan acara di wilayah ____.',
  ),
)
</script>

<template>
  <div class="area-index">
    <header class="area-index__hero">
      <div class="wrap">
        <PageTrail
          :items="[
            { label: 'Beranda', to: { path: '/', hash: '#area-layanan' } },
            { label: 'Wilayah' },
          ]"
        />
        <p class="eyebrow" v-reveal>Jangkauan wilayah</p>
        <h1 class="display" v-reveal>
          Sewa sound system, tenda, kursi futura,<br /><em>lighting, dan EO dari Wonosobo.</em>
        </h1>
        <p class="lead" v-reveal>
          Restu Production berbasis di Wonosobo, Jawa Tengah. Pilih wilayah acara Anda untuk melihat
          layanan, jangkauan kecamatan, dan kata kunci pencarian yang relevan.
        </p>
        <div class="area-index__actions" v-reveal>
          <a
            :href="wa"
            target="_blank"
            rel="noopener noreferrer"
            data-wa-placement="wilayah"
            class="btn btn--primary"
          >
            Konsultasi kebutuhan acara <span class="btn__arrow" aria-hidden="true">↗</span>
          </a>
          <RouterLink to="/layanan" class="btn btn--ghost">Lihat semua layanan</RouterLink>
          <RouterLink to="/pricelist" class="btn btn--ghost">Pricelist paket</RouterLink>
        </div>
        <ul class="area-index__keywords" v-reveal>
          <li v-for="item in popularKeywords" :key="item.label">
            <RouterLink :to="item.to">{{ item.label }}</RouterLink>
          </li>
        </ul>
      </div>
    </header>

    <section class="wrap area-index__services">
      <div class="area-index__head" v-reveal>
        <div>
          <p class="eyebrow">Layanan per wilayah</p>
          <h2 class="h2">Satu koordinasi untuk kebutuhan acara di kota Anda.</h2>
        </div>
        <p>
          Setiap halaman wilayah menghubungkan Anda ke layanan yang paling sering dicari, mulai dari
          sewa sound system, kursi futura, tenda, lighting, dekorasi, sampai EO.
        </p>
      </div>
      <div class="area-index__offerings">
        <RouterLink
          v-for="item in AREA_OFFERINGS"
          :key="item.key"
          :to="item.to"
          class="area-index__offering"
          v-reveal
        >
          <h3>{{ item.label }}</h3>
          <p>{{ item.description }}</p>
          <span>Lihat layanan <span aria-hidden="true">→</span></span>
        </RouterLink>
      </div>
    </section>

    <section class="area-index__areas section">
      <div class="wrap">
        <div class="area-index__head" v-reveal>
          <div>
            <p class="eyebrow">Halaman wilayah</p>
            <h2 class="h2">Pilih kota atau kabupaten acara Anda.</h2>
          </div>
          <p>
            Halaman ini dibuat agar informasi layanan, jangkauan, dan kontak lebih mudah ditemukan
            saat mencari penyedia perlengkapan event di kota tertentu.
          </p>
        </div>

        <div v-for="group in groups" :key="group.title" class="area-index__group">
          <h3 class="area-index__group-title">{{ group.title }}</h3>
          <div class="area-index__cards">
            <RouterLink
              v-for="area in group.items"
              :key="area.slug"
              :to="`/wilayah/${area.slug}`"
              class="area-index__card"
              v-reveal
            >
              <span class="area-index__card-type">{{ area.type }}</span>
              <h4>Sewa perlengkapan event & EO {{ area.name }}</h4>
              <p>{{ area.lead }}</p>
              <span class="area-index__card-link"
                >Buka halaman {{ area.name }} <span aria-hidden="true">→</span></span
              >
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <FaqSection :items="areaFaqs" title="Pertanyaan seputar jangkauan wilayah" />

    <ContactSection />
  </div>
</template>

<style scoped src="./css/AreaIndexView.css"></style>
