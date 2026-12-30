<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { getRelatedServices, getService } from '@/data/services'
import { rentalItems } from '@/data/rental-items'
import { absoluteUrl, serviceSchema, useSeo } from '@/utils/seo'
import { webpSrc } from '@/utils/format'
import { useSettings, whatsappLink } from '@/utils/settings'
import { keywordsForServiceSlug } from '@/utils/related-projects'
import AreaCoverage from '@/components/AreaCoverage.vue'
import ContactSection from '@/components/ContactSection.vue'
import FaqSection from '@/components/FaqSection.vue'
import PackageSimulator from '@/components/PackageSimulator.vue'
import PageTrail from '@/components/PageTrail.vue'
import RelatedProjects from '@/components/RelatedProjects.vue'
import TestimonialSection from '@/components/TestimonialSection.vue'

const route = useRoute()
const { settings } = useSettings()
const service = computed(() => getService(String(route.params.slug || '')))
const related = computed(() => getRelatedServices(service.value))
const relatedRentalItems = computed(() => {
  if (!service.value) return []
  return rentalItems.filter((item) => item.legacyServiceSlug === service.value.slug)
})

const seoStructuredData = computed(() => {
  if (!service.value) return null
  return serviceSchema({
    title: service.value.seoTitle,
    name: service.value.name,
    description: service.value.description,
    path: `/layanan/${service.value.slug}`,
    faqs: service.value.faqs,
  })
})

useSeo(() => {
  if (!service.value) {
    return {
      title: 'Layanan tidak ditemukan',
      description: 'Halaman layanan Restu Production tidak ditemukan.',
      path: `/layanan/${route.params.slug || ''}`,
      noindex: true,
    }
  }
  return {
    title: service.value.seoTitle,
    description: service.value.description,
    path: `/layanan/${service.value.slug}`,
    image: service.value.image,
    structuredData: seoStructuredData.value,
  }
})

const wa = computed(() =>
  whatsappLink(
    settings.value,
    service.value
      ? `Hai Restu Production, saya ingin konsultasi ${service.value.name} untuk acara saya di ____.`
      : 'Hai Restu Production, saya ingin konsultasi kebutuhan acara.',
  ),
)
</script>

<template>
  <article v-if="service" class="service-page">
    <header class="service-hero">
      <div class="wrap service-hero__grid">
        <div class="service-hero__copy" v-reveal>
          <PageTrail
            :items="[
              { label: 'Beranda', to: { path: '/', hash: '#layanan' } },
              { label: 'Layanan', to: '/layanan' },
              { label: service.name },
            ]"
          />
          <p class="eyebrow">{{ service.eyebrow }}</p>
          <h1 class="display service-hero__title">{{ service.heading }}</h1>
          <p class="lead">{{ service.lead }}</p>
          <div class="service-hero__actions">
            <a
              :href="wa"
              target="_blank"
              rel="noopener noreferrer"
              data-wa-placement="service"
              class="btn btn--primary"
            >
              Konsultasi via WhatsApp <span class="btn__arrow" aria-hidden="true">↗</span>
            </a>
            <RouterLink to="/layanan" class="btn btn--ghost">Layanan lain</RouterLink>
          </div>
          <p class="service-hero__meta">
            Basis Wonosobo, Jawa Tengah · Melayani Banjarnegara, Purwokerto, Purbalingga, Kebumen,
            Temanggung, Magelang, Purworejo, dan sekitarnya.
          </p>
          <RouterLink to="/wilayah" class="text-link service-hero__area-link">
            Lihat halaman wilayah & kota lain <span aria-hidden="true">→</span>
          </RouterLink>
        </div>
        <figure class="service-hero__media" v-reveal>
          <img
            :src="webpSrc(service.image)"
            :alt="service.imageAlt"
            width="752"
            height="502"
            fetchpriority="high"
            decoding="async"
          />
          <figcaption>{{ service.name }} — Restu Production</figcaption>
        </figure>
      </div>
    </header>

    <section class="wrap service-intro">
      <div v-reveal>
        <p class="eyebrow">Ringkasan layanan</p>
        <h2 class="h2">Kebutuhan {{ service.name.toLowerCase() }} di Wonosobo dan sekitarnya.</h2>
      </div>
      <div class="service-intro__text" v-reveal>
        <p v-for="paragraph in service.intro" :key="paragraph">{{ paragraph }}</p>
        <a
          :href="wa"
          target="_blank"
          rel="noopener noreferrer"
          data-wa-placement="service"
          class="text-link"
        >
          Tanya ketersediaan jadwal <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>

    <section class="service-highlights">
      <div class="wrap">
        <div class="service-highlights__head" v-reveal>
          <p class="eyebrow">Yang Anda dapatkan</p>
          <h2 class="h2">Disiapkan untuk kondisi acara Anda.</h2>
        </div>
        <div class="service-highlights__grid">
          <article v-for="item in service.highlights" :key="item.title" v-reveal>
            <h3>{{ item.title }}</h3>
            <p>{{ item.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="wrap service-packages">
      <div class="service-packages__head" v-reveal>
        <p class="eyebrow">Pilihan kebutuhan</p>
        <h2 class="h2">{{ service.packagesTitle }}</h2>
      </div>
      <div class="service-packages__grid">
        <article v-for="(item, i) in service.packages" :key="item.name" v-reveal>
          <span>{{ String(i + 1).padStart(2, '0') }}</span>
          <h3>{{ item.name }}</h3>
          <p>{{ item.text }}</p>
        </article>
      </div>
      <p class="service-area__note" v-reveal>
        <RouterLink to="/pricelist" class="text-link">
          Lihat pricelist paket & simulator kebutuhan <span aria-hidden="true">→</span>
        </RouterLink>
      </p>
    </section>

    <section v-if="service.process" class="service-process">
      <div class="wrap">
        <div class="service-process__head" v-reveal>
          <p class="eyebrow">Proses</p>
          <h2 class="h2">{{ service.processTitle }}</h2>
        </div>
        <ol class="service-process__list">
          <li v-for="(step, i) in service.process" :key="step.title" v-reveal>
            <span>{{ String(i + 1).padStart(2, '0') }}</span>
            <div>
              <h3>{{ step.title }}</h3>
              <p>{{ step.text }}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <AreaCoverage compact />

    <section v-if="related.length" class="service-related section">
      <div class="wrap">
        <div class="service-related__head" v-reveal>
          <p class="eyebrow">Layanan terkait</p>
          <h2 class="h2">Lengkapi kebutuhan acara Anda.</h2>
        </div>
        <div class="service-related__grid">
          <article v-for="item in related" :key="item.slug" v-reveal>
            <h3>{{ item.name }}</h3>
            <p>{{ item.description }}</p>
            <RouterLink :to="`/layanan/${item.slug}`" class="text-link">
              Lihat {{ item.navLabel }} <span aria-hidden="true">→</span>
            </RouterLink>
          </article>
        </div>
      </div>
    </section>

    <section v-if="relatedRentalItems.length" class="wrap service-item-hubs section">
      <div class="service-item-hubs__head" v-reveal>
        <p class="eyebrow">Detail per item & per kota</p>
        <h2 class="h2">Layanan khusus tiap perlengkapan di wilayah Anda.</h2>
      </div>
      <ul class="service-item-hubs__list" v-reveal>
        <li v-for="item in relatedRentalItems" :key="item.slug">
          <RouterLink :to="`/layanan/${item.slug}`" class="service-item-hubs__hub">
            {{ item.label }} <span aria-hidden="true">→</span>
          </RouterLink>
          <RouterLink :to="`/layanan/${item.slug}/wonosobo`" class="service-item-hubs__area">
            di Wonosobo
          </RouterLink>
        </li>
      </ul>
    </section>

    <PackageSimulator />

    <RelatedProjects
      :keywords="keywordsForServiceSlug(service.slug)"
      :item-label="service.navLabel || service.name"
      area-name="Wonosobo"
    />

    <TestimonialSection
      area-slug="wonosobo"
      area-name="Wonosobo"
      :title="`Ulasan klien layanan ${service.navLabel || service.name}.`"
    />

    <FaqSection :items="service.faqs" :title="`FAQ ${service.name} di Wonosobo`" />

    <ContactSection />
  </article>

  <div v-else class="service-missing wrap">
    <p class="eyebrow">404</p>
    <h1 class="h2">Layanan tidak ditemukan.</h1>
    <p class="lead">
      Halaman layanan mungkin sudah berubah. Silakan kembali ke daftar layanan untuk melihat pilihan
      yang tersedia.
    </p>
    <RouterLink to="/layanan" class="btn btn--primary">Lihat semua layanan</RouterLink>
    <p class="service-missing__url">{{ absoluteUrl(`/layanan/${route.params.slug || ''}`) }}</p>
  </div>
</template>

<style scoped src="./css/ServiceView.css"></style>
