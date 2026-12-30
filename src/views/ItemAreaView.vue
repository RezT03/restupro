<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { getRentalItemAreaPage } from '@/data/rental-items'
import { breadcrumbSchema, localItemServiceSchema, useSeo } from '@/utils/seo'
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

const page = computed(() =>
  getRentalItemAreaPage(String(route.params.itemSlug || ''), String(route.params.areaSlug || '')),
)

const breadcrumbs = computed(() => {
  if (!page.value) return []
  return [
    { name: 'Beranda', path: '/' },
    { name: 'Layanan', path: '/layanan' },
    { name: page.value.item.label, path: page.value.hubPath },
    { name: page.value.area.name, path: page.value.path },
  ]
})

const seoStructuredData = computed(() => {
  if (!page.value) return []
  return [
    ...localItemServiceSchema({
      title: page.value.seoTitle,
      serviceType: page.value.item.serviceType,
      description: page.value.description,
      path: page.value.path,
      areaName: page.value.area.name,
      coverage: page.value.coverage,
      faqs: page.value.faqs,
    }),
    breadcrumbSchema(breadcrumbs.value),
  ]
})

useSeo(() => {
  if (!page.value) {
    return {
      title: 'Layanan di wilayah ini tidak ditemukan',
      description:
        'Halaman layanan atau wilayah yang Anda cari tidak ditemukan di Restu Production. Lihat daftar layanan dan jangkauan wilayah kami.',
      path: route.path,
      noindex: true,
    }
  }
  return {
    title: page.value.seoTitle,
    description: page.value.description,
    path: page.value.path,
    image: page.value.item.image,
    structuredData: seoStructuredData.value,
  }
})

const wa = computed(() =>
  whatsappLink(
    settings.value,
    page.value?.waMessage || 'Hai Restu Production, saya ingin konsultasi perlengkapan acara.',
  ),
)
</script>

<template>
  <article v-if="page" class="service-page item-area-page">
    <header class="service-hero">
      <div class="wrap service-hero__grid">
        <div class="service-hero__copy" v-reveal>
          <PageTrail
            :items="[
              { label: 'Beranda', to: { path: '/', hash: '#layanan' } },
              { label: 'Layanan', to: '/layanan' },
              { label: page.item.label, to: page.hubPath },
              { label: page.area.name },
            ]"
          />
          <p class="eyebrow">{{ page.eyebrow }}</p>
          <h1 class="display service-hero__title">{{ page.h1 }}</h1>
          <p class="lead">{{ page.lead }}</p>
          <div class="service-hero__actions">
            <a
              :href="wa"
              target="_blank"
              rel="noopener noreferrer"
              data-wa-placement="item-area"
              class="btn btn--primary"
            >
              Cek harga {{ page.item.shortName }} {{ page.area.name }} via WA
              <span class="btn__arrow" aria-hidden="true">↗</span>
            </a>
            <RouterLink :to="page.hubPath" class="btn btn--ghost">
              Semua wilayah {{ page.item.shortName }}
            </RouterLink>
          </div>
          <ul class="keyword-tags" aria-label="Kata kunci layanan terkait">
            <li v-for="variant in page.variants" :key="variant">{{ variant }}</li>
          </ul>
        </div>
        <figure class="service-hero__media" v-reveal>
          <img
            :src="webpSrc(page.item.image)"
            :alt="page.item.imageAlt"
            width="752"
            height="502"
            fetchpriority="high"
            decoding="async"
          />
          <figcaption>{{ page.h1 }} — Restu Production</figcaption>
        </figure>
      </div>
    </header>

    <section class="wrap service-intro">
      <div v-reveal>
        <p class="eyebrow">Layanan lokal {{ page.area.name }}</p>
        <h2 class="h2">
          {{ page.item.label }} untuk acara di {{ page.area.name }} dan sekitarnya.
        </h2>
        <RouterLink :to="page.areaPath" class="text-link item-area__arealink">
          Lihat halaman wilayah {{ page.area.name }} <span aria-hidden="true">→</span>
        </RouterLink>
      </div>
      <div class="service-intro__text" v-reveal>
        <p v-for="paragraph in page.intro" :key="paragraph">{{ paragraph }}</p>
        <a
          :href="wa"
          target="_blank"
          rel="noopener noreferrer"
          data-wa-placement="item-area"
          class="text-link"
        >
          Tanya ketersediaan jadwal di {{ page.area.name }} <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>

    <section class="service-highlights">
      <div class="wrap">
        <div class="service-highlights__head" v-reveal>
          <p class="eyebrow">Detail perlengkapan</p>
          <h2 class="h2">Yang disiapkan untuk {{ page.item.keyword }} Anda.</h2>
        </div>
        <div class="service-highlights__grid">
          <article v-for="spec in page.specs" :key="spec.title" v-reveal>
            <h3>{{ spec.title }}</h3>
            <p>{{ spec.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="wrap service-packages">
      <div class="service-packages__head" v-reveal>
        <p class="eyebrow">Pilihan paket di {{ page.area.name }}</p>
        <h2 class="h2">{{ page.packagesTitle }}</h2>
      </div>
      <div class="service-packages__grid">
        <article v-for="(pkg, i) in page.packages" :key="pkg.name" v-reveal>
          <span>{{ String(i + 1).padStart(2, '0') }}</span>
          <h3>{{ pkg.name }}</h3>
          <p>{{ pkg.text }}</p>
        </article>
      </div>
      <p class="service-area__note" v-reveal>
        Setiap paket dapat disesuaikan jumlah unit, durasi, dan tambahan perlengkapan lain. Hubungi
        tim kami untuk penawaran resmi sesuai lokasi acara Anda.
      </p>
      <p class="service-area__note" v-reveal>
        <RouterLink to="/pricelist" class="text-link">
          Lihat pricelist paket lengkap <span aria-hidden="true">→</span>
        </RouterLink>
      </p>
    </section>

    <section class="item-coverage section">
      <div class="wrap item-coverage__grid">
        <div v-reveal>
          <p class="eyebrow">Jangkauan pengiriman</p>
          <h2 class="h2">Area yang kami layani di {{ page.area.name }}.</h2>
          <p class="muted item-coverage__logistics">{{ page.logistics }}</p>
          <RouterLink v-if="page.legacyServicePath" :to="page.legacyServicePath" class="text-link">
            Lihat layanan regional Wonosobo <span aria-hidden="true">→</span>
          </RouterLink>
        </div>
        <div v-reveal>
          <ul class="item-coverage__list">
            <li v-for="place in page.coverage" :key="place">{{ place }}</li>
          </ul>
          <p class="item-coverage__hint">
            Lokasi lain di luar daftar di atas tetap dapat dilayani—konfirmasi kecamatan dan akses
            jalan melalui WhatsApp.
          </p>
        </div>
      </div>
    </section>

    <section v-if="page.pairedItems.length" class="service-related section">
      <div class="wrap">
        <div class="service-related__head" v-reveal>
          <p class="eyebrow">Sering dipesan bersama di {{ page.area.name }}</p>
          <h2 class="h2">Lengkapi kebutuhan acara Anda di satu tim.</h2>
        </div>
        <div class="item-pills">
          <RouterLink
            v-for="paired in page.pairedItems"
            :key="paired.slug"
            :to="`/layanan/${paired.slug}/${page.area.slug}`"
            class="item-pill"
          >
            <strong>{{ paired.label }} {{ page.area.name }}</strong>
            <span>Lihat detail <span aria-hidden="true">→</span></span>
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="item-areas section">
      <div class="wrap">
        <div class="item-areas__head" v-reveal>
          <p class="eyebrow">Wilayah lain untuk {{ page.item.keyword }}</p>
          <h2 class="h2">{{ page.item.label }} di kota terdekat lainnya.</h2>
        </div>
        <ul class="item-areas__links" v-reveal>
          <li v-for="other in page.otherAreas" :key="other.slug">
            <RouterLink :to="`/layanan/${page.item.slug}/${other.slug}`">
              {{ page.item.label }} {{ other.name }} <span aria-hidden="true">→</span>
            </RouterLink>
          </li>
          <li>
            <RouterLink :to="page.hubPath" class="item-areas__all">
              Semua 9 wilayah {{ page.item.shortName }} <span aria-hidden="true">→</span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>

    <PackageSimulator :initial-area-slug="page.area.slug" />

    <RelatedProjects
      :item-slug="page.item.slug"
      :item-label="page.item.label"
      :area-name="page.area.name"
      :coverage="page.coverage"
    />

    <TestimonialSection
      :item-slug="page.item.slug"
      :area-slug="page.area.slug"
      :item-label="page.item.label"
      :area-name="page.area.name"
    />

    <FaqSection
      :items="page.faqs"
      :title="`FAQ ${page.item.keyword} di ${page.area.name}`"
      eyebrow="FAQ layanan lokal"
    />

    <ContactSection />
  </article>

  <div v-else class="service-missing wrap">
    <PageTrail
      :items="[
        { label: 'Beranda', to: { path: '/', hash: '#layanan' } },
        { label: 'Layanan', to: '/layanan' },
        { label: 'Tidak ditemukan' },
      ]"
    />
    <p class="eyebrow">404</p>
    <h1 class="h2">Halaman layanan atau wilayah tidak ditemukan.</h1>
    <p class="lead">
      Kombinasi perlengkapan dan kota yang Anda tuju tidak tersedia di URL ini. Silakan pilih dari
      daftar layanan atau jangkauan wilayah kami.
    </p>
    <div class="service-hero__actions">
      <RouterLink to="/layanan" class="btn btn--primary">Lihat semua layanan</RouterLink>
      <RouterLink to="/wilayah" class="btn btn--ghost">Lihat jangkauan wilayah</RouterLink>
    </div>
  </div>
</template>

<style scoped src="./css/ServiceView.css"></style>
<style scoped src="./css/ItemAreaView.css"></style>
