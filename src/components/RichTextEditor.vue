<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: 'Tulis konten di sini…' },
  maxlength: { type: Number, default: 12000 },
})

const emit = defineEmits(['update:modelValue'])

const editor = ref(null)
const linkInput = ref(null)
const count = ref(0)
const block = ref('p')
const active = ref({})

/* Panel tautan (menggantikan window.prompt) */
const linkOpen = ref(false)
const linkError = ref('')
const link = ref({ url: '', text: '', newTab: true })
const editingLink = ref(false)
let savedRange = null
let editingAnchor = null

const SAFE_URL = /^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  )

function visibleText(html) {
  if (!html) return ''
  const template = document.createElement('template')
  template.innerHTML = html
  return (template.content.textContent || '').replace(/\s+/g, ' ').trim()
}

function syncFromModel(value) {
  if (!editor.value) return
  const html = value || ''
  if (editor.value.innerHTML !== html) editor.value.innerHTML = html
  count.value = visibleText(html).length
}

onMounted(() => {
  syncFromModel(props.modelValue)
  try {
    // Pakai <p> sebagai pemisah paragraf, bukan <div>.
    document.execCommand('defaultParagraphSeparator', false, 'p')
  } catch {
    /* tidak didukung di semua browser */
  }
})

watch(
  () => props.modelValue,
  (value) => {
    if (!editor.value || document.activeElement === editor.value) return
    syncFromModel(value)
  },
)

function selectionInEditor() {
  const selection = window.getSelection()
  if (!selection || !selection.rangeCount || !editor.value) return null
  const range = selection.getRangeAt(0)
  return editor.value.contains(range.commonAncestorContainer) ? range : null
}

function closestInEditor(node, selector) {
  let element = node?.nodeType === 1 ? node : node?.parentElement
  while (element && element !== editor.value) {
    if (element.matches?.(selector)) return element
    element = element.parentElement
  }
  return null
}

function refreshActive() {
  const range = selectionInEditor()
  if (!range) return
  const query = (command) => {
    try {
      return document.queryCommandState(command)
    } catch {
      return false
    }
  }
  const node = range.startContainer
  active.value = {
    bold: query('bold'),
    italic: query('italic'),
    underline: query('underline'),
    strikeThrough: query('strikeThrough'),
    insertUnorderedList: query('insertUnorderedList'),
    insertOrderedList: query('insertOrderedList'),
    link: Boolean(closestInEditor(node, 'a')),
    code: Boolean(closestInEditor(node, 'code')),
  }
  const blockEl = closestInEditor(node, 'h2, h3, h4, blockquote, pre, p')
  block.value = blockEl ? blockEl.tagName.toLowerCase() : 'p'
}

function onInput() {
  if (!editor.value) return
  const html = editor.value.innerHTML
  const value = editor.value.innerText.trim() ? html : ''
  count.value = visibleText(value).length
  emit('update:modelValue', value)
  refreshActive()
}

function exec(command, value = null) {
  if (!editor.value) return
  editor.value.focus()
  document.execCommand(command, false, value)
  onInput()
}

function setBlock(tag) {
  // Klik ulang pada format blok yang aktif mengembalikannya ke paragraf.
  const next = block.value === tag && tag !== 'p' ? 'p' : tag
  exec('formatBlock', `<${next}>`)
}

function onBlockChange(event) {
  const tag = event.target.value
  exec('formatBlock', `<${tag}>`)
}

function toggleCode() {
  const range = selectionInEditor()
  if (!range) return editor.value?.focus()
  const existing = closestInEditor(range.startContainer, 'code')
  if (existing && !closestInEditor(existing, 'pre')) {
    existing.replaceWith(document.createTextNode(existing.textContent || ''))
    onInput()
    return
  }
  const text = range.toString()
  if (!text) return
  exec('insertHTML', `<code>${escapeHtml(text)}</code>`)
}

function clearFormat() {
  exec('removeFormat')
  exec('unlink')
  exec('formatBlock', '<p>')
}

async function openLink() {
  const range = selectionInEditor()
  savedRange = range ? range.cloneRange() : null
  editingAnchor = range ? closestInEditor(range.startContainer, 'a') : null
  editingLink.value = Boolean(editingAnchor)

  link.value = {
    url: editingAnchor?.getAttribute('href') || 'https://',
    text: editingAnchor ? editingAnchor.textContent : range?.toString() || '',
    newTab: editingAnchor ? editingAnchor.getAttribute('target') === '_blank' : true,
  }
  linkError.value = ''
  linkOpen.value = true
  await nextTick()
  linkInput.value?.focus()
  linkInput.value?.select()
}

function restoreSelection() {
  editor.value?.focus()
  if (!savedRange) return
  const selection = window.getSelection()
  selection.removeAllRanges()
  selection.addRange(savedRange)
}

function closeLink() {
  linkOpen.value = false
  restoreSelection()
}

function applyLink() {
  const url = link.value.url.trim()
  if (!url || url === 'https://') {
    linkError.value = 'URL wajib diisi.'
    return
  }
  if (!SAFE_URL.test(url)) {
    linkError.value = 'URL harus diawali https://, http://, mailto:, tel:, / atau #.'
    return
  }
  const text = link.value.text.trim() || url
  const attrs = link.value.newTab ? ' target="_blank" rel="noopener noreferrer"' : ''

  linkOpen.value = false
  if (editingAnchor && editor.value?.contains(editingAnchor)) {
    editingAnchor.setAttribute('href', url)
    editingAnchor.textContent = text
    if (link.value.newTab) {
      editingAnchor.setAttribute('target', '_blank')
      editingAnchor.setAttribute('rel', 'noopener noreferrer')
    } else {
      editingAnchor.removeAttribute('target')
      editingAnchor.removeAttribute('rel')
    }
    editor.value.focus()
    onInput()
    return
  }

  restoreSelection()
  exec('insertHTML', `<a href="${escapeHtml(url)}"${attrs}>${escapeHtml(text)}</a>`)
}

function removeLink() {
  linkOpen.value = false
  if (editingAnchor && editor.value?.contains(editingAnchor)) {
    editingAnchor.replaceWith(...editingAnchor.childNodes)
    editor.value.focus()
    onInput()
    return
  }
  restoreSelection()
  exec('unlink')
}

function onPaste(event) {
  // Hanya tempel teks polos supaya HTML dari aplikasi lain tidak membawa style/script.
  event.preventDefault()
  const text = event.clipboardData?.getData('text/plain') || ''
  if (!text) return
  document.execCommand('insertText', false, text)
  onInput()
}

function onKeydown(event) {
  const mod = event.ctrlKey || event.metaKey
  if (mod && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    openLink()
    return
  }
  if (event.key === 'Tab' && !mod) {
    event.preventDefault()
    if (active.value.insertUnorderedList || active.value.insertOrderedList) {
      exec(event.shiftKey ? 'outdent' : 'indent')
    } else {
      document.execCommand('insertText', false, '  ')
      onInput()
    }
  }
}

const groups = [
  [
    { key: 'undo', icon: 'fa-rotate-left', title: 'Urungkan (Ctrl+Z)', run: () => exec('undo') },
    { key: 'redo', icon: 'fa-rotate-right', title: 'Ulangi (Ctrl+Y)', run: () => exec('redo') },
  ],
  [
    { key: 'bold', icon: 'fa-bold', title: 'Tebal (Ctrl+B)', run: () => exec('bold') },
    { key: 'italic', icon: 'fa-italic', title: 'Miring (Ctrl+I)', run: () => exec('italic') },
    {
      key: 'underline',
      icon: 'fa-underline',
      title: 'Garis bawah (Ctrl+U)',
      run: () => exec('underline'),
    },
    {
      key: 'strikeThrough',
      icon: 'fa-strikethrough',
      title: 'Coret',
      run: () => exec('strikeThrough'),
    },
    { key: 'code', icon: 'fa-code', title: 'Kode sebaris', run: toggleCode },
  ],
  [
    {
      key: 'insertUnorderedList',
      icon: 'fa-list-ul',
      title: 'Daftar berpoin',
      run: () => exec('insertUnorderedList'),
    },
    {
      key: 'insertOrderedList',
      icon: 'fa-list-ol',
      title: 'Daftar bernomor',
      run: () => exec('insertOrderedList'),
    },
    {
      key: 'blockquote',
      icon: 'fa-quote-left',
      title: 'Kutipan',
      run: () => setBlock('blockquote'),
    },
    {
      key: 'hr',
      icon: 'fa-minus',
      title: 'Garis pemisah',
      run: () => exec('insertHorizontalRule'),
    },
  ],
  [
    { key: 'link', icon: 'fa-link', title: 'Sisipkan / ubah tautan (Ctrl+K)', run: openLink },
    { key: 'unlink', icon: 'fa-link-slash', title: 'Lepas tautan', run: () => exec('unlink') },
    { key: 'clear', icon: 'fa-text-slash', title: 'Hapus format', run: clearFormat },
  ],
]

const blocks = [
  { value: 'p', label: 'Paragraf' },
  { value: 'h2', label: 'Judul 2' },
  { value: 'h3', label: 'Judul 3' },
  { value: 'h4', label: 'Judul 4' },
  { value: 'pre', label: 'Blok kode' },
]

function isActive(tool) {
  if (tool.key === 'blockquote') return block.value === 'blockquote'
  return Boolean(active.value[tool.key])
}
</script>

<template>
  <div class="rte">
    <div class="rte__toolbar" role="toolbar" aria-label="Alat format teks">
      <label class="rte__select">
        <span class="sr-only">Format blok</span>
        <select
          :value="blocks.some((item) => item.value === block) ? block : 'p'"
          @change="onBlockChange"
        >
          <option v-for="item in blocks" :key="item.value" :value="item.value">
            {{ item.label }}
          </option>
        </select>
      </label>

      <template v-for="(group, index) in groups" :key="index">
        <span class="rte__divider" aria-hidden="true"></span>
        <button
          v-for="tool in group"
          :key="tool.key"
          type="button"
          class="rte__tool"
          :class="{ 'is-active': isActive(tool) }"
          :title="tool.title"
          :aria-label="tool.title"
          :aria-pressed="isActive(tool)"
          @mousedown.prevent
          @click="tool.run"
        >
          <i class="fa-solid" :class="tool.icon" aria-hidden="true"></i>
        </button>
      </template>
    </div>

    <div
      v-if="linkOpen"
      class="rte__link"
      role="group"
      aria-label="Pengaturan tautan"
      @keydown.esc.prevent="closeLink"
      @keydown.enter.prevent="applyLink"
    >
      <div class="rte__link-fields">
        <label>
          URL
          <input
            ref="linkInput"
            v-model="link.url"
            type="text"
            inputmode="url"
            placeholder="https://contoh.com, mailto:, tel:, /halaman, #anchor"
          />
        </label>
        <label>
          Teks tautan
          <input v-model="link.text" type="text" placeholder="Teks yang ditampilkan" />
        </label>
      </div>
      <label class="rte__link-check">
        <input v-model="link.newTab" type="checkbox" />
        Buka di tab baru
      </label>
      <p v-if="linkError" class="rte__link-error" role="alert">{{ linkError }}</p>
      <div class="rte__link-actions">
        <button v-if="editingLink" type="button" class="rte__btn is-danger" @click="removeLink">
          <i class="fa-solid fa-link-slash" aria-hidden="true"></i> Lepas
        </button>
        <button type="button" class="rte__btn" @click="closeLink">Batal</button>
        <button type="button" class="rte__btn rte__btn--primary" @click="applyLink">
          <i class="fa-solid fa-check" aria-hidden="true"></i>
          {{ editingLink ? 'Perbarui' : 'Sisipkan' }}
        </button>
      </div>
    </div>

    <div
      ref="editor"
      class="rte__editor"
      contenteditable="true"
      role="textbox"
      aria-multiline="true"
      :data-placeholder="placeholder"
      spellcheck="true"
      @input="onInput"
      @paste="onPaste"
      @keydown="onKeydown"
      @keyup="refreshActive"
      @mouseup="refreshActive"
      @focus="refreshActive"
    ></div>

    <div class="rte__footer">
      <span>Ctrl+B tebal · Ctrl+I miring · Ctrl+U garis bawah · Ctrl+K tautan</span>
      <span class="rte__count" :class="{ 'is-over': count > maxlength }">
        {{ count.toLocaleString('id-ID') }} / {{ maxlength.toLocaleString('id-ID') }}
      </span>
    </div>
  </div>
</template>

<style scoped src="./css/RichTextEditor.css"></style>
