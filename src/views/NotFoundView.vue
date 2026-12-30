<script setup>
import { useRoute } from 'vue-router'
import { RouterLink } from 'vue-router'
import { useSeo } from '@/utils/seo'
import PageTrail from '@/components/PageTrail.vue'

const route = useRoute()

useSeo(() => ({
  title: 'Halaman tidak ditemukan',
  description:
    'Halaman yang Anda cari tidak ditemukan di situs Restu Production. Silakan kembali ke beranda atau pilih layanan sewa perlengkapan dan wilayah layanan kami.',
  path: route.path,
  noindex: true,
}))
</script>

<template>
  <section class="not-found wrap">
    <PageTrail
      :items="[
        { label: 'Beranda', to: { path: '/', hash: '#layanan' } },
        { label: 'Halaman tidak ditemukan' },
      ]"
    />
    <p class="eyebrow">Error 404</p>
    <h1 class="display not-found__title">Halaman tidak ditemukan.</h1>
    <p class="lead">
      Tautan mungkin sudah berubah atau alamat yang diketik kurang tepat. Gunakan tautan berikut
      untuk menemukan layanan sewa sound system, tenda, lighting, dekorasi, dan EO Restu Production.
    </p>
    <div class="not-found__actions">
      <RouterLink to="/" class="btn btn--primary">Kembali ke Beranda</RouterLink>
      <RouterLink to="/layanan" class="btn btn--ghost">Daftar Layanan</RouterLink>
      <RouterLink to="/wilayah" class="btn btn--ghost">Jangkauan Wilayah</RouterLink>
      <RouterLink to="/project" class="btn btn--ghost">Lihat Proyek</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.not-found {
  padding-block: clamp(5rem, 12vw, 9rem);
}
.not-found__title {
  margin-block: 1.2rem 1.4rem;
}
.not-found__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 2rem;
}
</style>
