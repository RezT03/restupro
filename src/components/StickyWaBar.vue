<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getRentalItemAreaPage, getRentalItemHubPage } from '@/data/rental-items'
import { getArea } from '@/data/areas'
import { getService } from '@/data/services'
import { canonicalRentalItemSlug } from '../../server/src/seo-pages.js'
import { useSettings, whatsappLink } from '../utils/settings'

const route = useRoute()
const { settings } = useSettings()
const pastHero = ref(false)
const nearBottom = ref(false)
let ticking = false

const context = computed(() => {
  if (route.meta?.bare) return null
  const parts = route.path.split('/').filter(Boolean)

  if (parts[0] === 'layanan' && parts[1] && parts[2]) {
    const page = getRentalItemAreaPage(parts[1], parts[2])
    if (!page) return null
    return {
      label: `${page.item.shortName} ${page.area.name}`,
      cta: 'Cek Harga',
      message: page.waMessage,
    }
  }

  if (parts[0] === 'layanan' && parts[1]) {
    const hub = getRentalItemHubPage(canonicalRentalItemSlug(parts[1]) || parts[1])
    if (hub) {
      return {
        label: hub.item.label,
        cta: 'Konsultasi',
        message: hub.waMessage,
      }
    }
    const service = getService(parts[1])
    if (service) {
      return {
        label: service.navLabel || service.name,
        cta: 'Konsultasi',
        message: `Hai Restu Production, saya ingin konsultasi ${service.name} untuk acara saya di ____.`,
      }
    }
    return null
  }

  if (parts[0] === 'wilayah' && parts[1]) {
    const area = getArea(parts[1])
    if (!area) return null
    return {
      label: `Acara ${area.name}`,
      cta: 'Tanya Harga',
      message: `Hai Restu Production, saya ingin konsultasi sound system, tenda, kursi futura, lighting, atau EO untuk acara di ${area.name}.`,
    }
  }

  if (['/pricelist', '/layanan', '/wilayah'].includes(route.path)) {
    return {
      label: 'Restu Production',
      cta: 'Chat WA',
      message: settings.value.whatsappMessage,
    }
  }

  return null
})

const href = computed(() =>
  context.value ? whatsappLink(settings.value, context.value.message) : '#contact',
)
const shown = computed(() => Boolean(context.value) && pastHero.value && !nearBottom.value)

function measure() {
  ticking = false
  if (typeof window === 'undefined') return
  pastHero.value = window.scrollY > 300
  const contact = document.getElementById('contact')
  const footer = document.querySelector('footer.footer')
  const inView = (el) => Boolean(el && el.getBoundingClientRect().top < window.innerHeight + 60)
  nearBottom.value = Boolean(inView(contact) || inView(footer))
}

function onScroll() {
  if (!ticking) {
    ticking = true
    requestAnimationFrame(measure)
  }
}

watch(
  () => route.fullPath,
  () => {
    pastHero.value = false
    nearBottom.value = false
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => requestAnimationFrame(measure))
    }
  },
)

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  measure()
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  if (ticking) cancelAnimationFrame(ticking)
})
</script>

<template>
  <div v-if="context" v-show="shown" class="sticky-wa" role="region" aria-label="Kontak WhatsApp cepat">
    <div class="sticky-wa__inner">
      <div class="sticky-wa__text">
        <small>Restu Production</small>
        <strong>{{ context.label }}</strong>
      </div>
      <a
        :href="href"
        target="_blank"
        rel="noopener noreferrer"
        data-wa-placement="sticky"
        class="sticky-wa__btn"
      >
        <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
        <span>{{ context.cta }}</span>
        <span class="sr-only"> via WhatsApp (tab baru)</span>
      </a>
    </div>
  </div>
</template>

<style scoped src="./css/StickyWaBar.css"></style>
