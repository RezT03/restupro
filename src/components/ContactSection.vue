<script setup>
import { computed } from 'vue'
import { useSettings, whatsappLink } from '../utils/settings'

const { settings } = useSettings()
const wa = computed(() => whatsappLink(settings.value))
const phoneList = computed(() => settings.value.phones || [])
</script>

<template>
  <section id="contact" class="contact">
    <div class="wrap contact__grid">
      <div class="contact__lead" v-reveal>
        <p class="eyebrow contact__eyebrow">05 / Kontak</p>
        <h2 class="h2">Ceritakan acara Anda.<br />Kami bantu siapkan alat dan dekorasinya.</h2>
        <p>
          Konsultasi awal tidak berbayar. Sebutkan tanggal, lokasi, dan jenis acara—kami bantu
          menyesuaikan perlengkapan, dekorasi custom, serta kebutuhan teknis di lokasi.
        </p>
        <a :href="wa" target="_blank" rel="noopener noreferrer" class="btn btn--light contact__cta">
          Chat via WhatsApp <span class="btn__arrow" aria-hidden="true">↗</span>
        </a>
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
            class="contact__value"
          >
            {{ phone.display || phone.number }}
          </a>
          <a v-else :href="`tel:${phone.number}`" class="contact__value">
            {{ phone.display || phone.number }}
          </a>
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
  </section>
</template>

<style scoped src="./css/ContactSection.css"></style>
