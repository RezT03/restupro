<script setup>
import { computed, ref } from 'vue'
import { useSettings, whatsappLink } from '../utils/settings'
import { parseOpeningHours } from '../../server/src/business-hours.js'

const { settings } = useSettings()
const wa = computed(() => whatsappLink(settings.value))
const phoneList = computed(() => settings.value.phones || [])
const mapLoaded = ref(false)

const reviewUrl = computed(() => settings.value.googleReviewUrl || settings.value.mapsUrl || '')

const hoursDisplay = computed(() => {
  const raw = settings.value.openingHours
  if (!raw) return ''
  const parsed = parseOpeningHours(raw)
  return parsed.valid ? parsed.displayText : raw
})

const mapEmbedSrc = computed(() => {
  const place = String(settings.value.location || 'Wonosobo, Jawa Tengah').trim()
  const query = /restu/i.test(place) ? place : `Restu Production ${place}`
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=14&output=embed`
})
</script>

<template>
  <section id="contact" class="contact">
    <div class="wrap">
      <div class="contact__grid">
        <div class="contact__lead" v-reveal>
          <p class="eyebrow contact__eyebrow">06 / Kontak</p>
          <h2 class="h2">Ceritakan acara Anda.<br />Kami bantu siapkan alat dan dekorasinya.</h2>
          <p>
            Konsultasi awal tidak berbayar. Sebutkan tanggal, lokasi, dan jenis acara—kami bantu
            menyesuaikan perlengkapan, dekorasi custom, serta kebutuhan teknis di lokasi.
          </p>
          <div class="contact__buttons">
            <a
              :href="wa"
              target="_blank"
              rel="noopener noreferrer"
              data-wa-placement="contact"
              class="btn btn--light contact__cta"
            >
              Chat via WhatsApp <span class="btn__arrow" aria-hidden="true">↗</span>
            </a>
            <a
              v-if="reviewUrl"
              :href="reviewUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn--contact-outline"
            >
              <i class="fa-brands fa-google" aria-hidden="true"></i>
              Beri Ulasan di Google <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div class="contact__details" v-reveal>
          <div class="contact__row">
            <span class="contact__label">Workshop</span>
            <a
              :href="settings.mapsUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="contact__value"
            >
              {{ settings.location }} <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div class="contact__row">
            <span class="contact__label">Email</span>
            <a :href="`mailto:${settings.email}`" class="contact__value">{{ settings.email }}</a>
          </div>
          <div v-for="phone in phoneList" :key="phone.number" class="contact__row">
            <span class="contact__label">{{ phone.label || 'Telepon' }}</span>
            <a
              v-if="phone.whatsapp"
              :href="`https://wa.me/${String(phone.number).replace(/\D/g, '')}`"
              target="_blank"
              rel="noopener noreferrer"
              data-wa-placement="contact"
              class="contact__value"
            >
              {{ phone.display || phone.number }}
            </a>
            <a v-else :href="`tel:${phone.number}`" class="contact__value">
              {{ phone.display || phone.number }}
            </a>
          </div>
          <div v-if="hoursDisplay" class="contact__row">
            <span class="contact__label">Jam buka</span>
            <span class="contact__value">{{ hoursDisplay }}</span>
          </div>
          <div class="contact__row">
            <span class="contact__label">Google Maps</span>
            <a
              :href="settings.mapsUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="contact__value"
            >
              Petunjuk lokasi <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div v-if="settings.socials?.length" class="contact__socials">
            <a
              v-for="social in settings.socials"
              :key="social.url"
              :href="social.url"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ social.platform }} ↗
            </a>
          </div>
        </div>
      </div>

      <div class="contact__map" v-reveal>
        <div v-if="!mapLoaded" class="contact__map-placeholder">
          <div class="contact__map-copy">
            <strong>Peta lokasi workshop Restu Production</strong>
            <p>
              Peta Google Maps dimuat hanya setelah Anda menekan tombol di bawah, sehingga halaman
              tetap ringan dan tidak mengirim data ke Google sebelum Anda setuju.
            </p>
          </div>
          <button
            type="button"
            class="btn btn--light btn--sm"
            :aria-expanded="mapLoaded ? 'true' : 'false'"
            @click="mapLoaded = true"
          >
            Muat Peta Google Maps
          </button>
        </div>
        <iframe
          v-else
          :src="mapEmbedSrc"
          title="Peta lokasi Restu Production di Google Maps"
          width="100%"
          height="360"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
          allowfullscreen
          class="contact__map-frame"
        ></iframe>
      </div>
    </div>
  </section>
</template>

<style scoped src="./css/ContactSection.css"></style>
