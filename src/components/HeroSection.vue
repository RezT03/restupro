<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useSettings, whatsappLink } from '../utils/settings'

const { settings } = useSettings()
const wa = computed(() =>
  whatsappLink(
    settings.value,
    'Hai Restu Production, saya ingin konsultasi perlengkapan atau dekorasi untuk acara saya.',
  ),
)

const marquee = [
  'Audio System',
  'Lighting',
  'Panggung & Rigging',
  'LED Screen',
  'Genset',
  'Barikade',
  'Tenda',
  'Dekorasi Custom',
]

const facts = [
  { value: '6+', label: 'kategori perlengkapan' },
  { value: '1', label: 'tempat, semua kebutuhan' },
  { icon: 'fa-solid fa-users-gear', label: 'tim setup di lokasi' },
]
</script>

<template>
  <section class="hero">
    <div class="wrap hero__grid">
      <div class="hero__copy" v-reveal>
        <p class="eyebrow">Sewa perlengkapan event & dekorasi custom · Wonosobo</p>
        <h1 class="display hero__title">
          Fokus ke acara Anda.<br /><em>Urusan alat dan dekorasi, serahkan pada kami.</em>
        </h1>
        <p class="lead hero__lead">
          Dari tata suara, tenda, dan panggung sampai dekorasi custom, Restu Production menyiapkan
          kebutuhan acara yang sesuai. Lengkap, terawat, dan siap pakai di Wonosobo maupun
          kabupaten/kota sekitarnya.
        </p>
        <div class="hero__actions">
          <a
            :href="wa"
            target="_blank"
            rel="noopener noreferrer"
            data-wa-placement="hero"
            class="btn btn--primary"
          >
            Konsultasi gratis <span class="btn__arrow" aria-hidden="true">↗</span>
          </a>
          <RouterLink to="/project" class="btn btn--ghost">Lihat hasil kerja kami</RouterLink>
        </div>
        <dl class="hero__facts">
          <div v-for="fact in facts" :key="fact.label">
            <dt>
              <i v-if="fact.icon" :class="fact.icon" aria-hidden="true"></i>
              <template v-else>{{ fact.value }}</template>
            </dt>
            <dd>{{ fact.label }}</dd>
          </div>
        </dl>
      </div>

      <div class="hero__visual" v-reveal>
        <div class="hero__frame">
          <img
            src="/images/hero.webp"
            alt="Tata suara dan perlengkapan panggung yang disiapkan Restu Production"
            width="752"
            height="502"
            fetchpriority="high"
            decoding="async"
          />
        </div>
        <div class="hero__tag">
          <span class="hero__dot" aria-hidden="true"></span>
          <div>
            <strong>Siap pakai</strong>
            <small>Setiap alat dicek sebelum acara</small>
          </div>
        </div>
        <p class="hero__caption">Dokumentasi perlengkapan Restu Production</p>
      </div>
    </div>

    <div class="marquee" aria-hidden="true">
      <div class="marquee__track">
        <span v-for="(item, i) in [...marquee, ...marquee]" :key="`${item}-${i}`">
          {{ item }} <b>●</b>
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped src="./css/HeroSection.css"></style>
