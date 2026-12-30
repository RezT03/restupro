<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'
import AppDialog from './components/AppDialog.vue'
import StickyWaBar from './components/StickyWaBar.vue'
import { useSettings } from './utils/settings'
import { initWaTracking } from './utils/track-wa'

const route = useRoute()
const { load: loadSettings } = useSettings()
const bare = computed(() => Boolean(route.meta.bare))
const progress = ref(0)
let ticking = false

const onSettingsChanged = () => loadSettings(true)

function updateProgress() {
  const height = document.documentElement.scrollHeight - window.innerHeight
  progress.value = height > 0 ? Math.min((window.scrollY / height) * 100, 100) : 0
  ticking = false
}

function onScroll() {
  if (!ticking) {
    ticking = true
    requestAnimationFrame(updateProgress)
  }
}

/** ScrollBehavior router kelewatan saat pindah halaman + transisi, jadi dibantu di sini. */
function scrollToHash() {
  if (!route.hash) return
  const id = decodeURIComponent(route.hash.slice(1))
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - 84
  if (Math.abs(window.scrollY - top) < 4) return
  window.scrollTo({ top, behavior: 'smooth' })
}

let hashTimer

watch(
  () => route.fullPath,
  async () => {
    await nextTick()
    scrollToHash()
    clearTimeout(hashTimer)
    // Tunggu transisi halaman selesai sebelum elemen tujuan tersedia.
    hashTimer = setTimeout(scrollToHash, 300)
  },
)

let stopWaTracking = () => {}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('restupro:settings-changed', onSettingsChanged)
  stopWaTracking = initWaTracking()
  updateProgress()
  loadSettings()
  scrollToHash()
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('restupro:settings-changed', onSettingsChanged)
  stopWaTracking()
  clearTimeout(hashTimer)
})
</script>

<template>
  <a class="skip-link" href="#main">Lewati ke konten</a>
  <div
    class="scroll-progress"
    :style="{ transform: `scaleX(${progress / 100})` }"
    aria-hidden="true"
  />

  <Navbar v-if="!bare" />

  <main id="main">
    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </main>

  <Footer v-if="!bare" />

  <StickyWaBar v-if="!bare" />
  <AppDialog />
</template>

<style scoped src="./App.css"></style>
