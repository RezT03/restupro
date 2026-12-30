<!-- eslint-disable vue/multi-word-component-names -->
<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { services } from '@/data/services'
import { rentalItems } from '@/data/rental-items'
import { useSettings, whatsappLink } from '../utils/settings'

const { settings } = useSettings()
const year = new Date().getFullYear()
const wa = computed(() => whatsappLink(settings.value))

const instagramUrl = computed(
  () =>
    settings.value.socials?.find((item) =>
      `${item.platform} ${item.url}`.toLowerCase().includes('instagram'),
    )?.url || 'https://www.instagram.com/restuprodctn',
)
const tiktokUrl = computed(
  () =>
    settings.value.socials?.find((item) =>
      `${item.platform} ${item.url}`.toLowerCase().includes('tiktok'),
    )?.url || 'https://www.tiktok.com/@restuprodctn',
)
const primaryPhone = computed(
  () => settings.value.phones?.find((item) => item.whatsapp) || settings.value.phones?.[0] || null,
)
</script>

<template>
  <footer class="footer">
    <div class="wrap">
      <div class="footer__top">
        <div class="footer__intro">
          <p class="eyebrow footer__eyebrow">Restu Production - All Event Solution</p>
          <p class="footer__line">Acara berjalan lancar,<br />kami urus alat dan dekorasinya.</p>
          <p class="footer__nap">
            {{ settings.location }}<br />
            <a v-if="primaryPhone" :href="`tel:${primaryPhone.number}`" class="footer__phone">{{
              primaryPhone.display || primaryPhone.number
            }}</a
            ><br />
            <a :href="settings.mapsUrl" target="_blank" rel="noopener noreferrer"
              >Lihat di Google Maps ↗</a
            >
          </p>
          <div class="footer__socials">
            <a
              class="footer__social footer__social--ig"
              :href="instagramUrl"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Restu Production (@restuprodctn)"
            >
              <i class="fa-brands fa-instagram" aria-hidden="true"></i>
            </a>
            <a
              class="footer__social footer__social--tiktok"
              :href="tiktokUrl"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok Restu Production (@restuprodctn)"
            >
              <i class="fa-brands fa-tiktok" aria-hidden="true"></i>
            </a>
          </div>
        </div>

        <div class="footer__cols">
          <div>
            <h3>Jelajahi</h3>
            <RouterLink to="/">Beranda</RouterLink>
            <RouterLink to="/layanan">Layanan</RouterLink>
            <RouterLink to="/pricelist">Pricelist paket</RouterLink>
            <RouterLink to="/wilayah">Jangkauan wilayah</RouterLink>
            <RouterLink to="/project">Proyek</RouterLink>
            <RouterLink to="/about">Tentang kami</RouterLink>
          </div>
          <div>
            <h3>Layanan</h3>
            <RouterLink
              v-for="service in services"
              :key="service.slug"
              :to="`/layanan/${service.slug}`"
            >
              {{ service.navLabel }}
            </RouterLink>
            <a
              href="https://e-invoice.restuproduction.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Cek invoice ↗
            </a>
          </div>
          <div>
            <h3>Terhubung</h3>
            <a
              :href="wa"
              target="_blank"
              rel="noopener noreferrer"
              data-wa-placement="footer"
              >WhatsApp ↗</a
            >
            <a :href="instagramUrl" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
            <a :href="tiktokUrl" target="_blank" rel="noopener noreferrer">TikTok ↗</a>
            <a :href="`mailto:${settings.email}`">{{ settings.email }}</a>
          </div>
        </div>
      </div>

      <nav class="footer__items" aria-label="Halaman perlengkapan per item">
        <span>Sewa per item:</span>
        <RouterLink v-for="item in rentalItems" :key="item.slug" :to="`/layanan/${item.slug}`">
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="footer__bottom">
        <span>© {{ year }} PT Infinite Harmoni Creativa. Semua hak dilindungi.</span>
        <span>Wonosobo · Jawa Tengah</span>
      </div>
    </div>
  </footer>
</template>

<style scoped src="./css/Footer.css"></style>
