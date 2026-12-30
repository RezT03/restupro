<script setup>
import { computed, onMounted, ref } from 'vue'
import { publicApi } from '../utils/api'
import { useAppState } from '../utils/app-state'
import { useSettings } from '../utils/settings'
import { selectTestimonials } from '../utils/testimonials'

const props = defineProps({
  itemSlug: { type: String, default: '' },
  areaSlug: { type: String, default: '' },
  itemLabel: { type: String, default: '' },
  areaName: { type: String, default: '' },
  title: { type: String, default: '' },
  eyebrow: { type: String, default: 'Testimoni klien' },
})

const appState = useAppState()
const { settings } = useSettings()
const fetched = ref(null)
const loading = ref(!Array.isArray(appState?.testimonials))

const pool = computed(() => {
  if (Array.isArray(appState?.testimonials)) return appState.testimonials
  return fetched.value || []
})

const result = computed(() =>
  selectTestimonials(
    pool.value,
    { itemSlug: props.itemSlug, areaSlug: props.areaSlug },
    6,
  ),
)

const hasContextMatch = computed(() => result.value.contextMatchCount > 0)

const heading = computed(() => {
  if (props.title) return props.title
  if (!result.value.items.length) return 'Ulasan asli dari klien kami.'
  if (!hasContextMatch.value) return 'Testimoni klien yang pernah bekerja sama dengan kami.'
  if (props.itemLabel && props.areaName) {
    return `Apa kata klien tentang ${props.itemLabel} kami di ${props.areaName}.`
  }
  if (props.areaName) return `Ulasan klien di ${props.areaName}.`
  if (props.itemLabel) return `Ulasan klien layanan ${props.itemLabel}.`
  return 'Apa kata klien tentang layanan kami.'
})

const note = computed(() => {
  if (!result.value.items.length) {
    return 'Kami hanya menampilkan ulasan yang benar-benar diberikan klien—bukan testimoni rekaan. Baca ulasan publik di Google atau bagikan pengalaman Anda setelah acara bersama kami.'
  }
  if (!hasContextMatch.value) {
    return 'Belum ada ulasan khusus untuk kombinasi layanan dan wilayah ini. Berikut ulasan lain dari klien kami di berbagai acara dan daerah (kota asli penulis tercantum pada tiap kartu).'
  }
  return 'Ulasan dikumpulkan langsung dari klien setelah acara selesai. Nama, peran, dan kota ditampilkan apa adanya sesuai data ulasan.'
})

const reviewUrl = computed(() => settings.value.googleReviewUrl || settings.value.mapsUrl || '')

onMounted(async () => {
  if (Array.isArray(appState?.testimonials)) {
    loading.value = false
    return
  }
  try {
    const data = await publicApi.testimonials()
    fetched.value = data.items || []
    if (appState && !Array.isArray(appState.testimonials)) {
      appState.testimonials = fetched.value
    }
  } catch {
    fetched.value = []
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="testimonials section" data-block="testimonials">
    <div class="wrap">
      <div class="testimonials__head" v-reveal>
        <p class="eyebrow">{{ eyebrow }}</p>
        <h2 class="h2">{{ heading }}</h2>
        <p class="testimonials__note">{{ note }}</p>
      </div>

      <div v-if="loading" class="testimonials__grid" aria-label="Memuat testimoni">
        <div v-for="n in 3" :key="n" class="testimonials__skeleton">
          <div class="skeleton testimonials__sk-line"></div>
          <div class="skeleton testimonials__sk-line"></div>
          <div class="skeleton testimonials__sk-line is-short"></div>
        </div>
      </div>

      <div v-else-if="result.items.length" class="testimonials__grid">
        <figure
          v-for="t in result.items"
          :key="t.id"
          class="testimonials__card"
          v-reveal
        >
          <div class="testimonials__top">
            <!-- Bintang murni HTML — sengaja TIDAK memakai Review/AggregateRating schema. -->
            <div
              class="testimonials__stars"
              :aria-label="`Penilaian ${t.rating} dari 5 bintang`"
            >
              <span v-for="n in 5" :key="n" aria-hidden="true">{{
                n <= t.rating ? '★' : '☆'
              }}</span>
            </div>
            <span v-if="t.contextBadge" class="testimonials__badge">{{ t.contextBadge }}</span>
          </div>
          <blockquote class="testimonials__quote">“{{ t.quote }}”</blockquote>
          <figcaption class="testimonials__author">
            <strong>{{ t.authorName }}</strong>
            <span v-if="t.authorRole || t.city" class="testimonials__meta">
              {{ [t.authorRole, t.city].filter(Boolean).join(' · ') }}
            </span>
            <small class="testimonials__source">Sumber: {{ t.source || 'Klien' }}</small>
          </figcaption>
        </figure>
      </div>

      <div class="testimonials__gbp" v-reveal>
        <div>
          <h3>Sudah pernah menggunakan layanan Restu Production?</h3>
          <p>Ulasan jujur Anda membantu calon klien lain mengenal kualitas tim dan perlengkapan kami.</p>
        </div>
        <a
          v-if="reviewUrl"
          :href="reviewUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn--ghost btn--sm testimonials__review-btn"
        >
          <i class="fa-brands fa-google" aria-hidden="true"></i>
          Beri Ulasan di Google <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped src="./css/TestimonialSection.css"></style>
