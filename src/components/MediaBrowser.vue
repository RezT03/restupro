<script setup>
import { computed, ref } from 'vue'
import { buildFolderPaths, childFoldersOf, mediaFolderBreadcrumbs } from '@/utils/media-folders'

const props = defineProps({
  media: { type: Array, default: () => [] },
  folders: { type: Array, default: () => [] },
  modelValue: { type: [String, Array], default: '' },
  multiple: { type: Boolean, default: false },
  filter: { type: String, default: 'all' },
  emptyText: { type: String, default: 'Tidak ada media di folder ini.' },
})

const emit = defineEmits(['update:modelValue', 'pick'])

const path = ref('')

const byNewest = (a, b) =>
  String(b.createdAt || '').localeCompare(String(a.createdAt || '')) ||
  String(a.name || '').localeCompare(String(b.name || ''))

const folderPaths = computed(() => buildFolderPaths(props.media, props.folders))
const childFolders = computed(() => childFoldersOf(folderPaths.value, path.value))
const crumbs = computed(() => mediaFolderBreadcrumbs(path.value))

const matches = (item) =>
  props.filter === 'all' ||
  (props.filter === 'image' ? item.type?.startsWith('image/') : !item.type?.startsWith('image/'))

const visible = computed(() =>
  props.media
    .filter((item) => (item.folder || '') === path.value && matches(item))
    .slice()
    .sort(byNewest),
)

function countIn(folder) {
  return props.media.filter(
    (item) =>
      matches(item) &&
      (item.folder === folder || String(item.folder || '').startsWith(`${folder}/`)),
  ).length
}

function go(folder) {
  path.value = folder
}

function selectedIds() {
  return props.multiple && Array.isArray(props.modelValue) ? props.modelValue : []
}

function isSelected(id) {
  return props.multiple ? selectedIds().includes(id) : props.modelValue === id
}

function toggle(item) {
  if (props.multiple) {
    const current = selectedIds()
    const next = current.includes(item.id)
      ? current.filter((id) => id !== item.id)
      : [...current, item.id]
    emit('update:modelValue', next)
    return
  }
  emit('update:modelValue', item.id)
  emit('pick', item)
}

function fileLabel(item) {
  const ext = String(item.name || '')
    .split('.')
    .pop()
  return ext && ext !== item.name ? ext.slice(0, 4).toUpperCase() : 'FILE'
}
</script>

<template>
  <div class="mbrowser">
    <nav class="mbrowser__crumbs" aria-label="Folder media">
      <template v-for="(crumb, index) in crumbs" :key="crumb.path">
        <span v-if="index" class="mbrowser__sep" aria-hidden="true">/</span>
        <button
          type="button"
          :class="{ 'is-current': crumb.path === path }"
          @click="go(crumb.path)"
        >
          {{ crumb.name }}
        </button>
      </template>
    </nav>

    <div v-if="childFolders.length" class="mbrowser__folders">
      <button
        v-for="folder in childFolders"
        :key="folder.path"
        type="button"
        class="mbrowser__folder"
        @click="go(folder.path)"
      >
        <span class="mbrowser__folder-icon" aria-hidden="true">📁</span>
        <span class="mbrowser__folder-name">{{ folder.name }}</span>
        <small>{{ countIn(folder.path) }} item</small>
      </button>
    </div>

    <div v-if="visible.length" class="mbrowser__grid">
      <button
        v-for="item in visible"
        :key="item.id"
        type="button"
        class="mbrowser__item"
        :class="{ 'is-selected': isSelected(item.id) }"
        :aria-pressed="isSelected(item.id)"
        :title="item.name"
        @click="toggle(item)"
      >
        <span class="mbrowser__thumb">
          <img
            v-if="item.type?.startsWith('image/')"
            :src="item.thumbUrl || item.url"
            :alt="item.name"
            loading="lazy"
            decoding="async"
          />
          <span v-else class="mbrowser__file">{{ fileLabel(item) }}</span>
          <span class="mbrowser__check" aria-hidden="true">✓</span>
        </span>
        <span class="mbrowser__name">{{ item.name }}</span>
      </button>
    </div>

    <p v-if="!visible.length && !childFolders.length" class="mbrowser__empty">{{ emptyText }}</p>
  </div>
</template>

<style scoped src="./css/MediaBrowser.css"></style>
