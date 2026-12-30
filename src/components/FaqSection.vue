<script setup>
import { ref } from 'vue'

defineProps({
  items: { type: Array, default: () => [] },
  title: { type: String, default: 'Pertanyaan yang sering diajukan' },
  eyebrow: { type: String, default: 'FAQ' },
})

const openKey = ref('')

function toggle(key) {
  openKey.value = openKey.value === key ? '' : key
}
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
        <div
          v-for="item in items"
          :key="item.question"
          class="faq__item"
          :class="{ 'is-open': openKey === item.question }"
          v-reveal
        >
          <button
            :id="`faq-q-${item.question}`"
            type="button"
            class="faq__question"
            :aria-expanded="openKey === item.question"
            @click="toggle(item.question)"
          >
            <h3>{{ item.question }}</h3>
            <span class="faq__icon" aria-hidden="true">
              <span class="faq__icon-v"></span>
              <span class="faq__icon-h"></span>
            </span>
          </button>
          <div class="faq__answer" :aria-hidden="openKey !== item.question">
            <div class="faq__answer-inner">
              <p>{{ item.answer }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped src="./css/FaqSection.css"></style>
