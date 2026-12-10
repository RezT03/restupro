<script setup>
defineProps({
  items: { type: Array, default: () => [] },
  title: { type: String, default: 'Pertanyaan yang sering diajukan' },
  eyebrow: { type: String, default: 'FAQ' },
})
</script>

<template>
  <section v-if="items.length" class="faq section">
    <div class="wrap faq__grid">
      <div class="faq__head" v-reveal>
        <p class="eyebrow">{{ eyebrow }}</p>
        <h2 class="h2">{{ title }}</h2>
        <p class="muted">
          Belum ada jawaban yang sesuai? Kirim pertanyaan Anda melalui WhatsApp, kami bantu
          langsung.
        </p>
      </div>
      <div class="faq__list">
        <details v-for="item in items" :key="item.question" class="faq__item" v-reveal>
          <summary>
            <h3>{{ item.question }}</h3>
            <span aria-hidden="true">+</span>
          </summary>
          <p>{{ item.answer }}</p>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped src="./css/FaqSection.css"></style>
