<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  items: { type: Array, default: () => [] },
})
</script>

<template>
  <nav v-if="items.length" class="page-trail" aria-label="Breadcrumb">
    <ol class="page-trail__list">
      <li v-for="(item, index) in items" :key="`${index}-${item.label}`" class="page-trail__item">
        <RouterLink v-if="item.to" :to="item.to" class="page-trail__link">{{
          item.label
        }}</RouterLink>
        <span v-else class="page-trail__current" aria-current="page">{{ item.label }}</span>
        <span v-if="index < items.length - 1" class="page-trail__sep" aria-hidden="true">/</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.page-trail {
  margin-bottom: 1.25rem;
}
.page-trail__list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.55rem;
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.4;
}
.page-trail__item {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
}
.page-trail__link {
  color: var(--ink-soft);
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition:
    color 0.2s ease,
    border-color 0.2s ease;
}
.page-trail__link:hover {
  color: var(--brand);
  border-color: var(--brand);
}
.page-trail__current {
  color: var(--ink);
  font-weight: 500;
}
.page-trail__sep {
  color: var(--ink-faint);
}
</style>
