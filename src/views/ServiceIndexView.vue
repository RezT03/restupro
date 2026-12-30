<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { homeFaqs, services } from '@/data/services'
import { rentalItems } from '@/data/rental-items'
import { areas } from '@/data/areas'
import { faqSchema, useSeo } from '@/utils/seo'
import { useSettings, whatsappLink } from '@/utils/settings'
import AreaCoverage from '@/components/AreaCoverage.vue'
import ContactSection from '@/components/ContactSection.vue'
import FaqSection from '@/components/FaqSection.vue'
import PackageSimulator from '@/components/PackageSimulator.vue'
import PageTrail from '@/components/PageTrail.vue'
import RelatedProjects from '@/components/RelatedProjects.vue'

const { settings } = useSettings()

useSeo({
  title: 'Layanan Event, Tenda, Sound System, Kursi Futura & EO Wonosobo',
  description:
    'Daftar layanan Restu Production di Wonosobo: sewa sound system, tenda, kursi futura, alat pesta, panggung, lighting, dekorasi custom, dan EO untuk event di Jawa Tengah.',
  path: '/layanan',
  structuredData: [
    {
      '@type': 'CollectionPage',
      name: 'Layanan Restu Production',
      url: 'https://restuproduction.com/layanan',
      isPartOf: { '@id': 'https://restuproduction.com/#website' },
    },
    faqSchema(homeFaqs),
  ],
})

const wa = computed(() =>
  whatsappLink(
    settings.value,
    'Hai Restu Production, saya ingin konsultasi beberapa layanan untuk acara saya.',
  ),
)
</script>

<template>
  <div class="services-index">
    <header class="services-index__hero">
      <div class="wrap">
        <PageTrail
          :items="[{ label: 'Beranda', to: { path: '/', hash: '#layanan' } }, { label: 'Layanan' }]"
        />
        <p class="eyebrow" v-reveal>Layanan Restu Production</p>
        <h1 class="display" v-reveal>
          Sewa perlengkapan event<br /><em>dan dekorasi custom dari Wonosobo.</em>
        </h1>
        <p class="lead" v-reveal>
          Pilih layanan yang paling sesuai, atau gabungkan beberapa kebutuhan dalam satu koordinasi.
          Tim kami melayani Wonosobo, Banjarnegara, Purwokerto, Purbalingga, Kebumen, Cilacap,
          Temanggung, Magelang, Purworejo, dan area Jawa Tengah lainnya.
        </p>
        <div class="services-index__actions" v-reveal>
          <a
            :href="wa"
            target="_blank"
            rel="noopener noreferrer"
            data-wa-placement="layanan"
            class="btn btn--primary"
          >
            Konsultasi kebutuhan acara <span class="btn__arrow" aria-hidden="true">↗</span>
          </a>
          <RouterLink to="/pricelist" class="btn btn--ghost">Pricelist paket</RouterLink>
          <RouterLink to="/wilayah" class="btn btn--ghost">Jangkauan wilayah</RouterLink>
          <RouterLink to="/project" class="btn btn--ghost">Lihat portofolio</RouterLink>
        </div>
      </div>
    </header>

    <section class="wrap services-index__list">
      <article
        v-for="(service, i) in services"
        :key="service.slug"
        class="services-index__item"
        v-reveal
      >
        <span class="services-index__num">{{ String(i + 1).padStart(2, '0') }}</span>
        <div>
          <h2>{{ service.name }}</h2>
          <p>{{ service.summary }}</p>
          <ul>
            <li v-for="item in service.highlights" :key="item.title">{{ item.title }}</li>
          </ul>
        </div>
        <RouterLink :to="`/layanan/${service.slug}`" class="btn btn--ghost btn--sm">
          Detail layanan <span aria-hidden="true">→</span>
        </RouterLink>
      </article>
    </section>

    <section class="services-matrix section">
      <div class="wrap">
        <div class="services-matrix__head" v-reveal>
          <p class="eyebrow">Perlengkapan per item & kota</p>
          <h2 class="h2">Halaman khusus tiap perlengkapan di tiap wilayah.</h2>
          <p class="lead">
            Cari langsung layanan seperti sewa sound system Banjarnegara, sewa tenda Purwokerto,
            atau rental lighting Kebumen. Pilih item lalu klik kota acara Anda.
          </p>
        </div>

        <div class="services-matrix__list">
          <div v-for="item in rentalItems" :key="item.slug" class="services-matrix__row" v-reveal>
            <div class="services-matrix__item">
              <h3>
                <RouterLink :to="`/layanan/${item.slug}`">{{ item.label }}</RouterLink>
              </h3>
              <p>{{ item.summary }}</p>
            </div>
            <ul class="services-matrix__areas">
              <li v-for="area in areas" :key="area.slug">
                <RouterLink :to="`/layanan/${item.slug}/${area.slug}`">
                  {{ item.label }} {{ area.name }}
                </RouterLink>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <AreaCoverage />

    <PackageSimulator />

    <RelatedProjects eyebrow="Portofolio proyek" />

    <FaqSection :items="homeFaqs" title="Pertanyaan seputar layanan & wilayah" />

    <ContactSection />
  </div>
</template>

<style scoped src="./css/ServiceIndexView.css"></style>
