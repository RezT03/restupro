<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { getRentalItemHubPage } from '@/data/rental-items'
import { breadcrumbSchema, serviceSchema, useSeo } from '@/utils/seo'
import { webpSrc } from '@/utils/format'
import { useSettings, whatsappLink } from '@/utils/settings'
import ContactSection from '@/components/ContactSection.vue'
import FaqSection from '@/components/FaqSection.vue'
import PackageSimulator from '@/components/PackageSimulator.vue'
import PageTrail from '@/components/PageTrail.vue'
import RelatedProjects from '@/components/RelatedProjects.vue'
import TestimonialSection from '@/components/TestimonialSection.vue'

const props = defineProps({
  slug: { type: String, required: true },
})

const route = useRoute()
const { settings } = useSettings()
const itemSlug = computed(() => props.slug || String(route.params.slug || ''))
const hub = computed(() => getRentalItemHubPage(itemSlug.value))

const seoStructuredData = computed(() => {
  if (!hub.value) return []
  return [
    ...serviceSchema({
      title: hub.value.seoTitle,
      name: hub.value.item.serviceType,
      description: hub.value.description,
      path: hub.value.path,
      faqs: hub.value.faqs,
    }),
    breadcrumbSchema([
      { name: 'Beranda', path: '/' },
      { name: 'Layanan', path: '/layanan' },
      { name: hub.value.item.label, path: hub.value.path },
    ]),
  ]
})

useSeo(() => {
  if (!hub.value) {
    return {
      title: 'Layanan tidak ditemukan',
      description: 'Halaman layanan Restu Production tidak ditemukan.',
      path: route.path,
      noindex: true,
    }
  }
  return {
    title: hub.value.seoTitle,
    description: hub.value.description,
    path: hub.value.path,
    image: hub.value.item.image,
    structuredData: seoStructuredData.value,
  }
})

const hubKeywords = computed(() => {
  if (!hub.value) return []
  const item = hub.value.item
  const fillKeyword = (text) =>
    String(text)
      .replaceAll('{area}', 'Jawa Tengah')
      .replaceAll('{keyword}', item.keyword)
      .replaceAll('{altKeyword}', item.altKeyword)
      .replaceAll('{places}', 'Wonosobo')
      .replaceAll('{venue}', 'indoor')
      .replaceAll('{logistics}', item.label)
  return [
    ...new Set(
      [item.keyword, item.altKeyword, ...item.variants.map(fillKeyword)].filter(
        (text) => text && !text.includes('{'),
      ),
    ),
  ]
})

const wa = computed(() =>
  whatsappLink(
    settings.value,
    hub.value?.waMessage || 'Hai Restu Production, saya ingin konsultasi perlengkapan acara.',
  ),
)
</script>

<template>
  <article v-if="hub" class="service-page hub-page">
    <header class="service-hero">
      <div class="wrap service-hero__grid">
        <div class="service-hero__copy" v-reveal>
          <PageTrail
            :items="[
              { label: 'Beranda', to: { path: '/', hash: '#layanan' } },
              { label: 'Layanan', to: '/layanan' },
              { label: hub.item.label },
            ]"
          />
          <p class="eyebrow">{{ hub.item.category }}</p>
          <h1 class="display service-hero__title">{{ hub.h1 }}</h1>
          <p class="lead">{{ hub.lead }}</p>
          <div class="service-hero__actions">
            <a
              :href="wa"
              target="_blank"
              rel="noopener noreferrer"
              data-wa-placement="hub"
              class="btn btn--primary"
            >
              Konsultasi {{ hub.item.keyword }} via WA
              <span class="btn__arrow" aria-hidden="true">↗</span>
            </a>
            <RouterLink to="/layanan" class="btn btn--ghost">Semua layanan</RouterLink>
          </div>
          <ul class="keyword-tags" aria-label="Varian pencarian layanan">
            <li v-for="variant in hubKeywords" :key="variant">
              {{ variant }}
            </li>
          </ul>
        </div>
        <figure class="service-hero__media" v-reveal>
          <img
            :src="webpSrc(hub.item.image)"
            :alt="hub.item.imageAlt"
            width="752"
            height="502"
            fetchpriority="high"
            decoding="async"
          />
          <figcaption>{{ hub.item.label }} — Restu Production</figcaption>
        </figure>
      </div>
    </header>

    <section class="hub-areas section">
      <div class="wrap">
        <div class="service-packages__head" v-reveal>
          <p class="eyebrow">Pilih kota atau kabupaten</p>
          <h2 class="h2">{{ hub.item.label }} per wilayah layanan.</h2>
          <p class="lead">
            Setiap halaman wilayah berisi jangkauan kecamatan, catatan mobilisasi dari Wonosobo,
            serta paket yang paling sering dipesan di daerah tersebut.
          </p>
        </div>
        <div class="hub-area-grid">
          <article v-for="area in hub.areas" :key="area.slug" class="hub-area-card" v-reveal>
            <h3>
              <RouterLink :to="`/layanan/${hub.item.slug}/${area.slug}`">
                {{ hub.item.label }} {{ area.name }}
              </RouterLink>
            </h3>
            <p>Melayani {{ area.coverage.slice(0, 4).join(', ') }}, dan kecamatan sekitarnya.</p>
            <div class="hub-area-card__links">
              <RouterLink :to="`/layanan/${hub.item.slug}/${area.slug}`">
                Detail {{ area.name }} →
              </RouterLink>
              <RouterLink :to="`/wilayah/${area.slug}`">Halaman wilayah</RouterLink>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="service-highlights">
      <div class="wrap">
        <div class="service-highlights__head" v-reveal>
          <p class="eyebrow">Yang Anda dapatkan</p>
          <h2 class="h2">Disiapkan untuk kondisi acara Anda.</h2>
        </div>
        <div class="service-highlights__grid">
          <article v-for="spec in hub.specs" :key="spec.title" v-reveal>
            <h3>{{ spec.title }}</h3>
            <p>{{ spec.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="wrap service-packages">
      <div class="service-packages__head" v-reveal>
        <p class="eyebrow">Pilihan kebutuhan</p>
        <h2 class="h2">{{ hub.packagesTitle }}</h2>
      </div>
      <div class="service-packages__grid">
        <article v-for="(pkg, i) in hub.packages" :key="pkg.name" v-reveal>
          <span>{{ String(i + 1).padStart(2, '0') }}</span>
          <h3>{{ pkg.name }}</h3>
          <p>{{ pkg.text }}</p>
        </article>
      </div>
      <p class="service-area__note" v-reveal>
        <RouterLink to="/pricelist" class="text-link">
          Lihat pricelist {{ hub.item.keyword }} & paket lainnya <span aria-hidden="true">→</span>
        </RouterLink>
      </p>
    </section>

    <section v-if="hub.pairedItems.length" class="service-related section">
      <div class="wrap">
        <div class="service-related__head" v-reveal>
          <p class="eyebrow">Perlengkapan pelengkap</p>
          <h2 class="h2">Layanan lain yang sering digabung.</h2>
        </div>
        <div class="item-pills">
          <RouterLink
            v-for="paired in hub.pairedItems"
            :key="paired.slug"
            :to="`/layanan/${paired.slug}`"
            class="item-pill"
          >
            <strong>{{ paired.label }}</strong>
            <span>Lihat halaman layanan <span aria-hidden="true">→</span></span>
          </RouterLink>
        </div>
        <p v-if="hub.legacyServicePath" class="service-area__note">
          Lihat juga ringkasan layanan regional kami di
          <RouterLink :to="hub.legacyServicePath" class="text-link">Wonosobo</RouterLink>.
        </p>
      </div>
    </section>

    <PackageSimulator />

    <RelatedProjects :item-slug="hub.item.slug" :item-label="hub.item.label" />

    <TestimonialSection :item-slug="hub.item.slug" :item-label="hub.item.label" />

    <FaqSection :items="hub.faqs" :title="`FAQ ${hub.item.keyword} & pemesanan`" />

    <ContactSection />
  </article>
</template>

<style scoped src="./css/ServiceView.css"></style>
<style scoped src="./css/ItemAreaView.css"></style>
