<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { areas } from '@/data/areas'
import { AREA_GROUPS } from '@/data/services'

defineProps({
  compact: { type: Boolean, default: false },
  teaser: { type: Boolean, default: false },
})

const featuredSlugs = ['wonosobo', 'banjarnegara', 'purwokerto', 'temanggung']
const featuredAreas = computed(() =>
  featuredSlugs.map((slug) => areas.find((area) => area.slug === slug)).filter(Boolean),
)
</script>

<template>
  <section id="area-layanan" class="area section" :class="{ 'area--compact': compact }">
    <div class="wrap">
      <div class="area__head" v-reveal>
        <div>
          <p class="eyebrow">Jangkauan wilayah</p>
          <h2 class="h2">Dari Wonosobo,<br /><em>menjangkau Jawa Tengah.</em></h2>
        </div>
        <p>
          Tim dan armada berangkat dari workshop Wonosobo, Jawa Tengah. Untuk acara di luar kota,
          kami menyesuaikan jadwal berangkat, jumlah kru, dan kebutuhan instalasi di lokasi.
        </p>
      </div>

      <template v-if="teaser">
        <div class="area__teaser-grid">
          <RouterLink
            v-for="area in featuredAreas"
            :key="area.slug"
            :to="`/wilayah/${area.slug}`"
            class="area__teaser-card"
            v-reveal
          >
            <span>{{ area.type }}</span>
            <h3>Sewa perlengkapan event & EO {{ area.name }}</h3>
            <p>{{ area.lead }}</p>
            <span class="area__teaser-link"
              >Buka halaman {{ area.name }} <span aria-hidden="true">→</span></span
            >
          </RouterLink>
        </div>
        <div class="area__actions" v-reveal>
          <RouterLink to="/wilayah" class="btn btn--primary">
            Jelajahi semua wilayah <span class="btn__arrow" aria-hidden="true">↗</span>
          </RouterLink>
          <RouterLink to="/layanan" class="btn btn--ghost">Lihat layanan</RouterLink>
        </div>
      </template>

      <template v-else>
        <div class="area__grid">
          <article v-for="group in AREA_GROUPS" :key="group.title" class="area__group" v-reveal>
            <h3>{{ group.title }}</h3>
            <p>{{ group.description }}</p>
            <ul>
              <li v-for="place in group.areas" :key="place">{{ place }}</li>
            </ul>
          </article>
        </div>

        <p class="area__note" v-reveal>
          Belum menemukan kota Anda? Kirim lokasi acara melalui WhatsApp. Kami akan konfirmasi
          ketersediaan jadwal, armada, dan tim untuk wilayah tersebut.
        </p>
        <div class="area__actions" v-reveal>
          <RouterLink to="/wilayah" class="btn btn--ghost">
            Lihat halaman wilayah <span aria-hidden="true">→</span>
          </RouterLink>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped src="./css/AreaCoverage.css"></style>
