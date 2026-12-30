<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { AREA_OFFERINGS, getArea, getNearbyAreas } from '@/data/areas'
import { rentalItems } from '@/data/rental-items'
import { absoluteUrl, areaSchema, breadcrumbSchema, useSeo } from '@/utils/seo'
import { webpSrc } from '@/utils/format'
import { useSettings, whatsappLink } from '@/utils/settings'
import ContactSection from '@/components/ContactSection.vue'
import FaqSection from '@/components/FaqSection.vue'
import PackageSimulator from '@/components/PackageSimulator.vue'
import PageTrail from '@/components/PageTrail.vue'
import RelatedProjects from '@/components/RelatedProjects.vue'
import TestimonialSection from '@/components/TestimonialSection.vue'

const route = useRoute()
const { settings } = useSettings()
const area = computed(() => getArea(String(route.params.slug || '')))
const nearby = computed(() => getNearbyAreas(area.value))

const breadcrumbs = computed(() => [
  { name: 'Beranda', path: '/' },
  { name: 'Jangkauan Wilayah', path: '/wilayah' },
  ...(area.value ? [{ name: area.value.name, path: `/wilayah/${area.value.slug}` }] : []),
])

const seoStructuredData = computed(() => {
  if (!area.value) return []
  const path = `/wilayah/${area.value.slug}`
  return [
    ...areaSchema({
      name: area.value.name,
      path,
      description: area.value.description,
      services: AREA_OFFERINGS.map((item) => ({
        ...item,
        label: `${item.label} ${area.value.name}`,
      })),
      faqs: area.value.faqs,
    }),
    breadcrumbSchema(breadcrumbs.value),
  ]
})

useSeo(() => {
  if (!area.value) {
    return {
      title: 'Wilayah tidak ditemukan',
      description: 'Halaman wilayah Restu Production tidak ditemukan.',
      path: `/wilayah/${route.params.slug || ''}`,
      noindex: true,
    }
  }
  return {
    title: area.value.seoTitle,
    description: area.value.description,
    path: `/wilayah/${area.value.slug}`,
    image: area.value.image,
    structuredData: seoStructuredData.value,
  }
})

const wa = computed(() => {
  const name = area.value?.name || '____'
  return whatsappLink(
    settings.value,
    `Hai Restu Production, saya ingin konsultasi sound system, tenda, kursi futura, lighting, atau EO untuk acara di ${name}.`,
  )
})
</script>

<template>
  <article v-if="area" class="area-page">
    <header class="area-hero">
      <div class="wrap area-hero__grid">
        <div class="area-hero__copy" v-reveal>
          <PageTrail
            :items="[
              { label: 'Beranda', to: { path: '/', hash: '#area-layanan' } },
              { label: 'Wilayah', to: '/wilayah' },
              { label: area.name },
            ]"
          />
          <p class="eyebrow">Wilayah layanan · {{ area.group }}</p>
          <h1 class="display area-hero__title">{{ area.title }}</h1>
          <p class="lead">{{ area.lead }}</p>
          <div class="area-hero__actions">
            <a
              :href="wa"
              target="_blank"
              rel="noopener noreferrer"
              data-wa-placement="area"
              class="btn btn--primary"
            >
              Konsultasi via WhatsApp <span class="btn__arrow" aria-hidden="true">↗</span>
            </a>
            <RouterLink to="/wilayah" class="btn btn--ghost">Wilayah lain</RouterLink>
          </div>
          <p class="area-hero__meta">
            Basis Wonosobo, Jawa Tengah · Melayani {{ area.name }} dan sekitarnya dengan jadwal
            pengiriman dan instalasi yang disesuaikan.
          </p>
        </div>
        <figure class="area-hero__media" v-reveal>
          <img
            :src="webpSrc(area.image)"
            :alt="`Layanan sewa perlengkapan event dan EO Restu Production di ${area.name}`"
            width="752"
            height="502"
            fetchpriority="high"
            decoding="async"
          />
          <figcaption>Restu Production — layanan event & EO {{ area.name }}</figcaption>
        </figure>
      </div>
    </header>

    <section class="wrap area-intro">
      <div v-reveal>
        <p class="eyebrow">Tentang layanan di {{ area.name }}</p>
        <h2 class="h2">Sewa sound system sampai EO {{ area.name }}.</h2>
      </div>
      <div class="area-intro__text" v-reveal>
        <p v-for="paragraph in area.intro" :key="paragraph">{{ paragraph }}</p>
        <ul class="area-keywords">
          <li v-for="item in area.keywords" :key="item.label">
            <RouterLink :to="item.to">{{ item.label }}</RouterLink>
          </li>
        </ul>
        <a
          :href="wa"
          target="_blank"
          rel="noopener noreferrer"
          data-wa-placement="area"
          class="text-link"
        >
          Tanya ketersediaan jadwal di {{ area.name }} <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>

    <section class="area-offerings">
      <div class="wrap">
        <div class="area-offerings__head" v-reveal>
          <p class="eyebrow">Layanan yang tersedia</p>
          <h2 class="h2">Kebutuhan acara di {{ area.name }}, disiapkan dari Wonosobo.</h2>
        </div>
        <div class="area-offerings__grid">
          <RouterLink
            v-for="item in AREA_OFFERINGS"
            :key="item.key"
            :to="item.itemSlug ? `/layanan/${item.itemSlug}/${area.slug}` : item.to"
            class="area-offerings__card"
            v-reveal
          >
            <h3>{{ item.label }} {{ area.name }}</h3>
            <p>{{ item.description }}</p>
            <span>Lihat detail di {{ area.name }} <span aria-hidden="true">→</span></span>
          </RouterLink>
        </div>

        <div class="area-item-directory" v-reveal>
          <h3>Semua item sewa & jasa di {{ area.name }}</h3>
          <ul>
            <li v-for="item in rentalItems" :key="item.slug">
              <RouterLink :to="`/layanan/${item.slug}/${area.slug}`">
                {{ item.label }} {{ area.name }}
              </RouterLink>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="wrap area-coverage">
      <div class="area-coverage__head" v-reveal>
        <p class="eyebrow">Jangkauan {{ area.name }}</p>
        <h2 class="h2">Area yang sering kami layani.</h2>
        <p class="muted">
          Jika lokasi acara Anda tidak tercantum, kirim alamat lengkap melalui WhatsApp. Kami akan
          konfirmasi jarak, akses lokasi, dan ketersediaan tim.
        </p>
      </div>
      <div class="area-coverage__grid">
        <div v-reveal>
          <ul class="area-coverage__list">
            <li v-for="place in area.coverage" :key="place">{{ place }}</li>
          </ul>
        </div>
        <aside class="area-coverage__aside" v-reveal>
          <h3>Butuh rekomendasi paket?</h3>
          <p>
            Sebutkan tanggal, jenis acara, dan jumlah tamu. Kami bantu susun kombinasi sound system,
            tenda, kursi futura, lighting, dekorasi, dan kebutuhan EO.
          </p>
          <a
            :href="wa"
            target="_blank"
            rel="noopener noreferrer"
            data-wa-placement="area"
            class="btn btn--primary"
          >
            Chat via WhatsApp <span class="btn__arrow" aria-hidden="true">↗</span>
          </a>
          <p class="area-coverage__pricelist">
            <RouterLink to="/pricelist" class="text-link">
              Cek pricelist & simulator paket <span aria-hidden="true">→</span>
            </RouterLink>
          </p>
        </aside>
      </div>
    </section>

    <section v-if="nearby.length" class="area-nearby section">
      <div class="wrap">
        <div class="area-nearby__head" v-reveal>
          <p class="eyebrow">Wilayah sekitar</p>
          <h2 class="h2">Halaman wilayah lain yang berdekatan.</h2>
        </div>
        <div class="area-nearby__grid">
          <RouterLink
            v-for="item in nearby"
            :key="item.slug"
            :to="`/wilayah/${item.slug}`"
            class="area-nearby__card"
            v-reveal
          >
            <span>{{ item.type }}</span>
            <h3>Sewa perlengkapan event & EO {{ item.name }}</h3>
            <p>{{ item.lead }}</p>
            <span class="area-nearby__link"
              >Buka halaman {{ item.name }} <span aria-hidden="true">→</span></span
            >
          </RouterLink>
        </div>
        <RouterLink to="/" class="text-link area-nearby__home">
          Kembali ke beranda Restu Production <span aria-hidden="true">→</span>
        </RouterLink>
      </div>
    </section>

    <PackageSimulator :initial-area-slug="area.slug" />

    <RelatedProjects :area-name="area.name" :coverage="area.coverage" />

    <TestimonialSection :area-slug="area.slug" :area-name="area.name" />

    <FaqSection
      :items="area.faqs"
      :title="`FAQ layanan event & EO di ${area.name}`"
      eyebrow="FAQ wilayah"
    />

    <ContactSection />
  </article>

  <div v-else class="area-missing wrap">
    <p class="eyebrow">404</p>
    <h1 class="h2">Wilayah tidak ditemukan.</h1>
    <p class="lead">
      Halaman wilayah mungkin sudah berubah. Silakan kembali ke daftar jangkauan wilayah untuk
      melihat kota dan kabupaten yang tersedia.
    </p>
    <RouterLink to="/wilayah" class="btn btn--primary">Lihat jangkauan wilayah</RouterLink>
    <p class="area-missing__url">{{ absoluteUrl(`/wilayah/${route.params.slug || ''}`) }}</p>
  </div>
</template>

<style scoped src="./css/AreaView.css"></style>
