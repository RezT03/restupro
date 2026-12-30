<script setup>
import { RouterLink } from 'vue-router'
import { services } from '@/data/services'
</script>

<template>
  <section id="layanan" class="services section">
    <div class="wrap">
      <div class="services__head" v-reveal>
        <div>
          <p class="eyebrow">01 / Layanan</p>
          <h2 class="h2">Satu tim untuk alat acara<br /><em>dan dekorasi custom.</em></h2>
        </div>
        <p class="services__intro">
          Dari tata suara dan tenda sampai panggung serta dekorasi yang dibuat khusus. Semua
          dikoordinasikan dari workshop kami di Wonosobo, Jawa Tengah.
        </p>
      </div>

      <div class="services__grid">
        <article v-for="(service, i) in services" :key="service.slug" class="service-card" v-reveal>
          <span class="service-card__num">{{ String(i + 1).padStart(2, '0') }}</span>
          <h3>{{ service.name }}</h3>
          <p>{{ service.summary }}</p>
          <RouterLink :to="`/layanan/${service.slug}`" class="text-link service-card__link">
            Lihat layanan <span aria-hidden="true">→</span>
          </RouterLink>
        </article>
      </div>

      <div class="services__foot" v-reveal>
        <p>
          Butuh kombinasi beberapa layanan? Ceritakan rencana acara Anda, kami bantu susun kebutuhan
          dan estimasi biayanya.
        </p>
        <RouterLink to="/layanan" class="btn btn--ghost">Semua layanan</RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped src="./css/ServicesSection.css"></style>
