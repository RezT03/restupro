<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import ProjectCard from './ProjectCard.vue'
import { publicApi } from '../utils/api'
import { useAppState } from '../utils/app-state'
import { selectRelatedProjects } from '../utils/related-projects'

const props = defineProps({
  itemSlug: { type: String, default: '' },
  itemLabel: { type: String, default: '' },
  keywords: { type: Array, default: () => [] },
  areaName: { type: String, default: '' },
  coverage: { type: Array, default: () => [] },
  eyebrow: { type: String, default: 'Portofolio proyek' },
})

const appState = useAppState()
const fetchedPool = ref(null)
const loading = ref(!Array.isArray(appState?.pageProjects))

const pool = computed(() => {
  if (Array.isArray(appState?.pageProjects)) return appState.pageProjects
  return fetchedPool.value || []
})

const selection = computed(() =>
  selectRelatedProjects(
    pool.value,
    {
      itemSlug: props.itemSlug,
      itemLabel: props.itemLabel,
      keywords: props.keywords,
      areaName: props.areaName,
      coverage: props.coverage,
    },
    3,
  ),
)

onMounted(async () => {
  if (Array.isArray(appState?.pageProjects)) {
    loading.value = false
    return
  }
  try {
    const data = await publicApi.projects({ limit: 60, featured: 'all' })
    fetchedPool.value = data.items || []
    if (appState && !Array.isArray(appState.pageProjects)) {
      appState.pageProjects = fetchedPool.value
    }
  } catch {
    fetchedPool.value = []
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="related-projects section" data-block="related-projects">
    <div class="wrap">
      <div class="related-projects__head" v-reveal>
        <div>
          <p class="eyebrow">{{ eyebrow }}</p>
          <h2 class="h2">{{ selection.heading }}</h2>
          <p v-if="!loading && selection.items.length" class="related-projects__note">
            {{ selection.note }}
          </p>
        </div>
        <RouterLink to="/project" class="text-link">
          Semua proyek <span aria-hidden="true">→</span>
        </RouterLink>
      </div>

      <div v-if="loading" class="related-projects__grid" aria-label="Memuat dokumentasi proyek">
        <div v-for="n in 3" :key="n" class="related-projects__skeleton">
          <div class="skeleton related-projects__sk-thumb"></div>
          <div class="skeleton related-projects__sk-line"></div>
        </div>
      </div>

      <div v-else-if="selection.items.length" class="related-projects__grid">
        <div
          v-for="(project, i) in selection.items"
          :key="project.id || project.slug"
          class="related-projects__entry"
        >
          <p class="related-projects__relation" :class="{ 'is-muted': selection.isFallback }">
            {{ project.relationLabel }}
          </p>
          <ProjectCard :project="project" :index="i" />
        </div>
      </div>

      <div v-else class="related-projects__empty" v-reveal>
        <p>
          Dokumentasi proyek sedang kami susun untuk ditampilkan di situs. Ceritakan rencana acara
          Anda—tim kami siap membagikan referensi hasil kerja yang relevan melalui WhatsApp.
        </p>
        <div class="related-projects__empty-actions">
          <RouterLink to="/project" class="btn btn--ghost btn--sm">Halaman proyek</RouterLink>
          <a href="#contact" class="btn btn--primary btn--sm">Konsultasi kebutuhan acara</a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped src="./css/RelatedProjects.css"></style>
