<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { adminApi, setCsrfToken, ApiError } from '@/utils/api'
import { useSeo } from '@/utils/seo'
import { formatBytes } from '@/utils/format'
import { useSettings, notifySettingsChanged } from '@/utils/settings'
import { confirmDialog, promptDialog } from '@/utils/dialog'
import { rentalItems } from '@/data/rental-items'
import { areas } from '@/data/areas'
import {
  buildFolderPaths,
  childFoldersOf,
  countMediaInFolder,
  mediaFolderBreadcrumbs,
} from '@/utils/media-folders'

useSeo({ title: 'Panel Kontrol', path: '/admin', noindex: true })

const route = useRoute()
const router = useRouter()
const { load: loadSettings } = useSettings()

const checking = ref(true)
const authenticated = ref(false)
const busy = ref(false)
const error = ref('')
const notice = ref('')
const ADMIN_TABS = ['projects', 'media', 'pricelist', 'testimonials', 'wa', 'contact']
const initialTab = ADMIN_TABS.includes(String(route.query.tab || ''))
  ? String(route.query.tab)
  : 'projects'
const activeTab = ref(initialTab)
const credentials = reactive({ username: '', password: '' })

const projects = ref([])
const media = ref([])
const folders = ref([])
const settingsForm = reactive({
  email: '',
  location: '',
  mapsUrl: '',
  googleReviewUrl: '',
  openingHours: '',
  whatsappMessage: '',
  phones: [],
  socials: [],
  pricelist: { note: '', groups: [] },
})

const waStats = ref(null)
const waStatsLoading = ref(false)
const waDays = ref(30)

const testimonials = ref([])
const testimonialBusy = ref(false)
const editingTestimonialId = ref('')

function emptyTestimonial() {
  return {
    authorName: '',
    authorRole: '',
    city: '',
    quote: '',
    rating: 5,
    source: 'Google',
    itemSlug: '',
    areaSlug: '',
    eventDate: '',
    status: 'published',
    featured: false,
    sortOrder: 0,
  }
}

const testimonialForm = reactive(emptyTestimonial())

const uploading = ref(false)
const maxUploads = ref(8)
const mediaFolder = ref('')
const dropActive = ref(false)
const moveTarget = ref(null)
const moveFolder = ref('')
const moving = ref(false)
const selectedMedia = ref([])
const dragging = ref(false)
const dropFolder = ref(null)

function message(text) {
  notice.value = text
  setTimeout(() => (notice.value = ''), 4500)
}

async function checkAuth() {
  try {
    const data = await adminApi.me()
    setCsrfToken(data.csrfToken)
    authenticated.value = true
    await loadData()
  } catch {
    authenticated.value = false
  } finally {
    checking.value = false
  }
}

async function login() {
  busy.value = true
  error.value = ''
  try {
    const data = await adminApi.login(credentials.username.trim(), credentials.password)
    setCsrfToken(data.csrfToken)
    authenticated.value = true
    credentials.password = ''
    await loadData()
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : 'Login gagal.'
  } finally {
    busy.value = false
  }
}

async function logout() {
  try {
    await adminApi.logout()
  } catch {
    /* tetap keluar secara lokal */
  }
  setCsrfToken('')
  authenticated.value = false
  projects.value = []
  media.value = []
}

async function loadData() {
  const [projectData, mediaData, settingsData, testimonialData] = await Promise.all([
    adminApi.projects(),
    adminApi.media(),
    adminApi.getSettings(),
    adminApi.testimonials().catch(() => ({ items: [] })),
  ])
  projects.value = projectData.items || []
  media.value = mediaData.items || []
  folders.value = mediaData.folders || []
  maxUploads.value = Number(mediaData.maxUploads) || 8
  testimonials.value = testimonialData.items || []
  Object.assign(settingsForm, {
    email: settingsData.settings?.email || '',
    location: settingsData.settings?.location || '',
    mapsUrl: settingsData.settings?.mapsUrl || '',
    googleReviewUrl: settingsData.settings?.googleReviewUrl || '',
    openingHours: settingsData.settings?.openingHours || '',
    whatsappMessage: settingsData.settings?.whatsappMessage || '',
    phones: settingsData.settings?.phones?.length
      ? settingsData.settings.phones
      : [{ label: 'WhatsApp', number: '', display: '', whatsapp: true }],
    socials: settingsData.settings?.socials?.length
      ? settingsData.settings.socials
      : [{ platform: 'Instagram', url: '' }],
    pricelist: clonePricelist(settingsData.settings?.pricelist),
  })
}

/** Salinan dalam supaya edit form tidak memutasi settings global sebelum disimpan. */
function clonePricelist(source) {
  return {
    note: source?.note || '',
    groups: (source?.groups || []).map((group) => ({
      title: group.title || '',
      itemSlug: group.itemSlug || '',
      note: group.note || '',
      items: (group.items || []).map((item) => ({
        name: item.name || '',
        unit: item.unit || '',
        price: item.price || '',
        note: item.note || '',
      })),
    })),
  }
}

async function loadWaStats() {
  waStatsLoading.value = true
  try {
    waStats.value = await adminApi.waStats(waDays.value)
  } catch (err) {
    error.value = err.message || 'Gagal memuat statistik WhatsApp.'
  } finally {
    waStatsLoading.value = false
  }
}

const waTotal = computed(() => waStats.value?.totals?.period || 0)
const waPeak = computed(() => {
  const days = waStats.value?.byDay || []
  return days.reduce((max, day) => Math.max(max, day.count), 0) || 1
})

function waBarHeight(count) {
  return `${Math.round((count / waPeak.value) * 100)}%`
}

const WA_LABELS = {
  sticky: 'Bar lengket (mobile)',
  hero: 'Hero beranda',
  contact: 'Bagian kontak',
  footer: 'Footer',
  pricelist: 'Halaman pricelist',
  simulator: 'Simulator paket',
  'item-area': 'Halaman item × wilayah',
  hub: 'Halaman induk item',
  area: 'Halaman wilayah',
  service: 'Halaman layanan',
  layanan: 'Indeks layanan',
  wilayah: 'Indeks wilayah',
  paket: 'Blok paket',
  content: 'Konten lain',
  other: 'Lainnya',
}

const REFERRER_LABELS = {
  google: 'Google Search',
  internal: 'Navigasi internal',
  social: 'Media sosial',
  direct: 'Langsung / ketik URL',
  other: 'Sumber lain',
}

const DEVICE_LABELS = { mobile: 'Ponsel', tablet: 'Tablet', desktop: 'Desktop' }

const itemLabelBySlug = Object.fromEntries(rentalItems.map((item) => [item.slug, item.label]))
const areaLabelBySlug = Object.fromEntries(areas.map((area) => [area.slug, area.name]))

function statLabel(kind, value) {
  if (kind === 'placement') return WA_LABELS[value] || value || 'Lainnya'
  if (kind === 'referrer') return REFERRER_LABELS[value] || value || 'Lainnya'
  if (kind === 'device') return DEVICE_LABELS[value] || value || 'Lainnya'
  if (kind === 'item') return itemLabelBySlug[value] || value
  if (kind === 'area') return areaLabelBySlug[value] || value
  return value
}

function percentOf(count) {
  if (!waTotal.value) return 0
  return Math.round((Number(count) / waTotal.value) * 100)
}

function resetTestimonialForm() {
  editingTestimonialId.value = ''
  Object.assign(testimonialForm, emptyTestimonial())
}

function editTestimonial(item) {
  editingTestimonialId.value = item.id
  Object.assign(testimonialForm, {
    ...emptyTestimonial(),
    ...item,
    eventDate: item.eventDate || '',
    featured: Boolean(item.featured),
  })
}

async function saveTestimonial() {
  testimonialBusy.value = true
  error.value = ''
  try {
    const payload = {
      authorName: testimonialForm.authorName,
      authorRole: testimonialForm.authorRole,
      city: testimonialForm.city,
      quote: testimonialForm.quote,
      rating: Number(testimonialForm.rating) || 5,
      source: testimonialForm.source,
      itemSlug: testimonialForm.itemSlug,
      areaSlug: testimonialForm.areaSlug,
      eventDate: testimonialForm.eventDate,
      status: testimonialForm.status,
      featured: Boolean(testimonialForm.featured),
      sortOrder: Number(testimonialForm.sortOrder) || 0,
    }
    const data = await adminApi.saveTestimonial(payload, editingTestimonialId.value || undefined)
    const saved = data?.item
    if (saved) {
      const index = testimonials.value.findIndex((entry) => entry.id === saved.id)
      if (index >= 0) testimonials.value.splice(index, 1, saved)
      else testimonials.value.unshift(saved)
    } else {
      const refreshed = await adminApi.testimonials()
      testimonials.value = refreshed.items || []
    }
    notifySettingsChanged()
    resetTestimonialForm()
    message('Testimoni disimpan.')
  } catch (err) {
    error.value = err.message || 'Gagal menyimpan testimoni.'
  } finally {
    testimonialBusy.value = false
  }
}

async function removeTestimonial(item) {
  const confirmed = await confirmDialog({
    title: 'Hapus testimoni?',
    message: `Testimoni dari "${item.authorName}" akan dihapus permanen dari situs.`,
    confirmLabel: 'Hapus testimoni',
    danger: true,
  })
  if (!confirmed) return
  try {
    await adminApi.deleteTestimonial(item.id)
    testimonials.value = testimonials.value.filter((entry) => entry.id !== item.id)
    if (editingTestimonialId.value === item.id) resetTestimonialForm()
    notifySettingsChanged()
    message('Testimoni dihapus.')
  } catch (err) {
    error.value = err.message || 'Gagal menghapus testimoni.'
  }
}

function addPriceGroup() {
  settingsForm.pricelist.groups.push({
    title: '',
    itemSlug: '',
    note: '',
    items: [{ name: '', unit: 'paket / hari', price: '', note: '' }],
  })
}

async function removePriceGroup(index) {
  const group = settingsForm.pricelist.groups[index]
  const confirmed = await confirmDialog({
    title: 'Hapus grup harga?',
    message: `Grup "${group?.title || 'tanpa judul'}" beserta ${group?.items?.length || 0} item harganya akan dihapus.`,
    confirmLabel: 'Hapus grup',
    danger: true,
  })
  if (!confirmed) return
  settingsForm.pricelist.groups.splice(index, 1)
}

function addPriceItem(group) {
  group.items.push({ name: '', unit: 'paket / hari', price: '', note: '' })
}

function openEditor(project) {
  if (project?.id) {
    router.push({ name: 'admin-project-edit', params: { id: project.id } })
  } else {
    router.push({ name: 'admin-project-new' })
  }
}

async function refreshMedia() {
  const data = await adminApi.media()
  media.value = data.items || []
  folders.value = data.folders || []
  maxUploads.value = Number(data.maxUploads) || 8
}

async function removeProject(project) {
  const confirmed = await confirmDialog({
    title: 'Hapus proyek?',
    message: `Proyek "${project.title}" akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`,
    confirmLabel: 'Hapus proyek',
    danger: true,
  })
  if (!confirmed) return
  try {
    await adminApi.deleteProject(project.id)
    projects.value = projects.value.filter((item) => item.id !== project.id)
    message('Proyek dihapus.')
  } catch (err) {
    error.value = err.message
  }
}

function readDirectoryEntries(reader) {
  return new Promise((resolve, reject) => {
    const entries = []
    const read = () =>
      reader.readEntries((batch) => {
        if (!batch.length) return resolve(entries)
        entries.push(...batch)
        read()
      }, reject)
    read()
  })
}

function readFileEntry(entry) {
  return new Promise((resolve, reject) => entry.file(resolve, reject))
}

/** Menelusuri folder yang dijatuhkan (drag & drop) beserta subfoldernya. */
async function walkEntry(entry, base, out) {
  if (!entry) return
  if (entry.isFile) {
    const file = await readFileEntry(entry)
    out.push({ file, path: base ? `${base}/${file.name}` : file.name })
    return
  }
  if (!entry.isDirectory) return
  const prefix = base ? `${base}/${entry.name}` : entry.name
  const children = await readDirectoryEntries(entry.createReader())
  for (const child of children) await walkEntry(child, prefix, out)
}

function onFileChange(event) {
  const files = Array.from(event.target.files || [])
  event.target.value = ''
  uploadEntries(files.map((file) => ({ file, path: '' })))
}

function onFolderChange(event) {
  const files = Array.from(event.target.files || [])
  event.target.value = ''
  uploadEntries(files.map((file) => ({ file, path: file.webkitRelativePath || file.name })))
}

async function uploadEntries(entries) {
  if (!entries.length || uploading.value) return
  uploading.value = true
  error.value = ''
  const total = entries.length
  const size = Math.max(1, maxUploads.value || 8)
  let uploaded = 0
  const failures = []
  try {
    for (let index = 0; index < total; index += size) {
      const batch = entries.slice(index, index + size)
      if (total > size) {
        notice.value = `Mengunggah ${Math.min(index + size, total)} dari ${total} file…`
      }
      const result = await adminApi.uploadMedia(
        batch.map((entry) => entry.file),
        {
          folder: mediaFolder.value,
          paths: batch.map((entry) => entry.path || ''),
        },
      )
      uploaded += result.items?.length || 0
      failures.push(...(result.errors || []))
    }
    await refreshMedia()
    const summary = `${uploaded} file berhasil diunggah. Gambar dikompres otomatis; HEIC/SVG dikonversi ke WebP.`
    message(failures.length ? `${summary} ${failures.join(' ')}` : summary)
  } catch (err) {
    error.value = err.message || 'Unggah gagal.'
    notice.value = ''
  } finally {
    uploading.value = false
  }
}

async function onDrop(event) {
  dropActive.value = false
  const transfer = event.dataTransfer
  if (!transfer || isMediaDrag(event)) return
  if (!Array.from(transfer.types || []).includes('Files')) return
  // Entry harus diambil sinkron sebelum ada await.
  const entries = Array.from(transfer.items || [])
    .map((item) => item.webkitGetAsEntry?.())
    .filter(Boolean)
  if (!entries.length) {
    const files = Array.from(transfer.files || [])
    await uploadEntries(files.map((file) => ({ file, path: file.webkitRelativePath || '' })))
    return
  }
  const collected = []
  for (const entry of entries) await walkEntry(entry, '', collected)
  if (!collected.length) {
    const files = Array.from(transfer.files || [])
    await uploadEntries(files.map((file) => ({ file, path: file.webkitRelativePath || '' })))
    return
  }
  await uploadEntries(collected)
}

function onDropzoneDrag(event, active) {
  if (dragging.value) return
  if (!Array.from(event.dataTransfer?.types || []).includes('Files')) return
  dropActive.value = active
}

async function removeMedia(item) {
  const confirmed = await confirmDialog({
    title: 'Hapus media?',
    message: `Media "${item.name}" akan dihapus permanen.`,
    confirmLabel: 'Hapus',
    danger: true,
  })
  if (!confirmed) return
  try {
    await adminApi.deleteMedia(item.id)
    media.value = media.value.filter((entry) => entry.id !== item.id)
    selectedMedia.value = selectedMedia.value.filter((id) => id !== item.id)
    message('Media dihapus.')
  } catch (err) {
    error.value = err.message
  }
}

async function renameFile(item) {
  const name = await promptDialog({
    title: 'Ganti nama file',
    label: 'Nama file',
    value: item.name,
    confirmLabel: 'Simpan',
    validate: (value) => (value.trim() ? '' : 'Nama file wajib diisi.'),
  })
  if (name === null) return
  try {
    await adminApi.renameMedia(item.id, name.trim())
    await refreshMedia()
    message('Nama file diperbarui.')
  } catch (err) {
    error.value = err.message || 'Gagal mengganti nama file.'
  }
}

async function renameFolder(folder) {
  const current = folder.split('/').pop() || ''
  const name = await promptDialog({
    title: 'Ganti nama folder',
    label: 'Nama folder',
    value: current,
    confirmLabel: 'Simpan',
    validate: (value) => {
      const next = value.trim()
      if (!next) return 'Nama folder wajib diisi.'
      if (/[\\/]/.test(next)) return 'Nama folder tidak boleh mengandung / dan \\.'
      return ''
    },
  })
  if (name === null) return
  const next = name.trim()
  const parent = folder.split('/').slice(0, -1).join('/')
  const target = parent ? `${parent}/${next}` : next
  try {
    await adminApi.renameMediaFolder(folder, target)
    if (mediaFolder.value === folder || mediaFolder.value.startsWith(`${folder}/`)) {
      mediaFolder.value = `${target}${mediaFolder.value.slice(folder.length)}`
    }
    await refreshMedia()
    message('Nama folder diperbarui.')
  } catch (err) {
    error.value = err.message || 'Gagal mengganti nama folder.'
  }
}

function openFolder(folder) {
  mediaFolder.value = folder
  clearSelection()
}

async function createFolder() {
  const name = await promptDialog({
    title: 'Folder baru',
    message: mediaFolder.value
      ? `Folder akan dibuat di dalam "${mediaFolder.value}".`
      : 'Folder akan dibuat di Media utama.',
    label: 'Nama folder',
    placeholder: 'Event 2026',
    confirmLabel: 'Buat folder',
    validate: (value) => {
      const next = value.trim()
      if (!next) return 'Nama folder wajib diisi.'
      if (/[\\/]/.test(next)) return 'Nama folder tidak boleh mengandung / dan \\.'
      return ''
    },
  })
  if (name === null) return
  const next = name.trim()
  const path = mediaFolder.value ? `${mediaFolder.value}/${next}` : next
  try {
    await adminApi.createMediaFolder(path)
    await refreshMedia()
    message(`Folder "${next}" dibuat.`)
  } catch (err) {
    error.value = err.message || 'Gagal membuat folder.'
  }
}

async function removeFolder(folder) {
  const confirmed = await confirmDialog({
    title: 'Hapus folder?',
    message: `Folder "${folder}" akan dihapus. Folder harus dalam keadaan kosong, termasuk subfoldernya.`,
    confirmLabel: 'Hapus',
    danger: true,
  })
  if (!confirmed) return
  try {
    await adminApi.deleteMediaFolder(folder)
    if (mediaFolder.value === folder || mediaFolder.value.startsWith(`${folder}/`)) {
      mediaFolder.value = folder.split('/').slice(0, -1).join('/')
    }
    await refreshMedia()
    message('Folder dihapus.')
  } catch (err) {
    error.value = err.message || 'Gagal menghapus folder.'
  }
}

function isSelected(id) {
  return selectedMedia.value.includes(id)
}

function clearSelection() {
  selectedMedia.value = []
  dropFolder.value = null
}

function toggleSelect(item) {
  if (isSelected(item.id)) {
    selectedMedia.value = selectedMedia.value.filter((id) => id !== item.id)
    return
  }
  selectedMedia.value = [...selectedMedia.value, item.id]
}

const allVisibleSelected = computed(
  () =>
    visibleMedia.value.length > 0 &&
    visibleMedia.value.every((item) => selectedMedia.value.includes(item.id)),
)

function toggleSelectAll() {
  if (allVisibleSelected.value) {
    const visible = new Set(visibleMedia.value.map((item) => item.id))
    selectedMedia.value = selectedMedia.value.filter((id) => !visible.has(id))
    return
  }
  selectedMedia.value = [
    ...new Set([...selectedMedia.value, ...visibleMedia.value.map((item) => item.id)]),
  ]
}

function isMediaDrag(event) {
  return (
    Boolean(event.dataTransfer?.types?.includes('application/x-restupro-media')) || dragging.value
  )
}

function onMediaDragStart(event, item) {
  const ids = isSelected(item.id) ? selectedMedia.value.slice() : [item.id]
  if (!isSelected(item.id)) selectedMedia.value = [item.id]
  dragging.value = true
  dropFolder.value = null
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('application/x-restupro-media', JSON.stringify(ids))
  event.dataTransfer.setData('text/plain', ids.join(','))
}

function onMediaDragEnd() {
  dragging.value = false
  dropFolder.value = null
}

function onFolderDragOver(event, folder) {
  if (!isMediaDrag(event)) return
  event.dataTransfer.dropEffect = 'move'
  dropFolder.value = folder
}

function onFolderDragLeave(event, folder) {
  if (dropFolder.value !== folder) return
  const next = event.relatedTarget
  if (next && event.currentTarget?.contains?.(next)) return
  dropFolder.value = null
}

async function onFolderDrop(event, folder) {
  if (!isMediaDrag(event)) return
  let ids = []
  try {
    const parsed = JSON.parse(event.dataTransfer.getData('application/x-restupro-media') || '[]')
    if (Array.isArray(parsed)) ids = parsed.map(String)
  } catch {
    ids = []
  }
  if (!ids.length) ids = selectedMedia.value.slice()
  dragging.value = false
  dropFolder.value = null

  const movingIds = ids.filter((id) => {
    const item = media.value.find((entry) => entry.id === id)
    return item && (item.folder || '') !== folder
  })
  if (!movingIds.length) return
  await moveMediaTo(movingIds, folder)
}

async function moveMediaTo(ids, folder) {
  const unique = [...new Set(ids)]
  if (!unique.length) return false
  try {
    if (unique.length === 1) {
      await adminApi.moveMedia(unique[0], folder)
    } else {
      await adminApi.moveMediaMany(unique, folder)
    }
    selectedMedia.value = selectedMedia.value.filter((id) => !unique.includes(id))
    await refreshMedia()
    message(folder ? `Media dipindahkan ke "${folder}".` : 'Media dipindahkan ke Media utama.')
    return true
  } catch (err) {
    error.value = err.message || 'Gagal memindahkan media.'
    return false
  }
}

function openMove(item) {
  moveTarget.value = { ids: [item.id], label: item.name, folder: item.folder || '' }
  moveFolder.value = item.folder || ''
  error.value = ''
}

function openMoveSelected() {
  const ids = selectedMedia.value.slice()
  if (!ids.length) return
  const targets = new Set(
    ids.map((id) => media.value.find((entry) => entry.id === id)?.folder || ''),
  )
  moveTarget.value = {
    ids,
    label: `${ids.length} media`,
    folder: targets.size === 1 ? [...targets][0] : null,
  }
  moveFolder.value = targets.size === 1 ? [...targets][0] : ''
  error.value = ''
}

function closeMove() {
  moveTarget.value = null
  moveFolder.value = ''
  moving.value = false
}

async function submitMove() {
  if (!moveTarget.value || moving.value) return
  moving.value = true
  error.value = ''
  const ok = await moveMediaTo(moveTarget.value.ids, moveFolder.value)
  moving.value = false
  if (ok) closeMove()
}

async function removeSelected() {
  const ids = selectedMedia.value.slice()
  if (!ids.length) return
  const confirmed = await confirmDialog({
    title: 'Hapus media terpilih?',
    message: `${ids.length} media akan dihapus permanen.`,
    confirmLabel: 'Hapus',
    danger: true,
  })
  if (!confirmed) return
  try {
    await Promise.all(ids.map((id) => adminApi.deleteMedia(id)))
    selectedMedia.value = []
    await refreshMedia()
    message(`${ids.length} media dihapus.`)
  } catch (err) {
    error.value = err.message || 'Gagal menghapus media.'
  }
}

async function copyUrl(item) {
  try {
    await navigator.clipboard.writeText(`${location.origin}${item.url}`)
    message('Tautan media disalin.')
  } catch {
    error.value = 'Browser tidak mengizinkan penyalinan otomatis.'
  }
}

function addPhone() {
  settingsForm.phones.push({ label: 'Telepon', number: '', display: '', whatsapp: false })
}

function addSocial() {
  settingsForm.socials.push({ platform: '', url: '' })
}

async function saveSettings() {
  busy.value = true
  error.value = ''
  try {
    await adminApi.saveSettings({
      email: settingsForm.email,
      location: settingsForm.location,
      mapsUrl: settingsForm.mapsUrl,
      googleReviewUrl: settingsForm.googleReviewUrl,
      openingHours: settingsForm.openingHours,
      whatsappMessage: settingsForm.whatsappMessage,
      phones: settingsForm.phones,
      socials: settingsForm.socials,
      pricelist: settingsForm.pricelist,
    })
    await loadSettings(true)
    notifySettingsChanged()
    message('Informasi kontak diperbarui.')
  } catch (err) {
    error.value = err.message || 'Gagal menyimpan kontak.'
  } finally {
    busy.value = false
  }
}

async function savePricelist() {
  busy.value = true
  error.value = ''
  try {
    await adminApi.saveSettings({
      email: settingsForm.email,
      location: settingsForm.location,
      mapsUrl: settingsForm.mapsUrl,
      googleReviewUrl: settingsForm.googleReviewUrl,
      openingHours: settingsForm.openingHours,
      whatsappMessage: settingsForm.whatsappMessage,
      phones: settingsForm.phones,
      socials: settingsForm.socials,
      pricelist: settingsForm.pricelist,
    })
    await loadSettings(true)
    notifySettingsChanged()
    message('Pricelist diperbarui.')
  } catch (err) {
    error.value = err.message || 'Gagal menyimpan pricelist.'
  } finally {
    busy.value = false
  }
}

/** Upload terbaru (berdasarkan createdAt) muncul paling atas. */
const byNewest = (a, b) =>
  String(b.createdAt || '').localeCompare(String(a.createdAt || '')) ||
  String(a.name || '').localeCompare(String(b.name || ''))

/** Semua folder eksplisit + folder yang dipakai media, termasuk folder induk. */
const folderPaths = computed(() => buildFolderPaths(media.value, folders.value))

const childFolders = computed(() => childFoldersOf(folderPaths.value, mediaFolder.value))

const visibleMedia = computed(() =>
  media.value
    .filter((item) => (item.folder || '') === mediaFolder.value)
    .slice()
    .sort(byNewest),
)

const mediaBreadcrumbs = computed(() => mediaFolderBreadcrumbs(mediaFolder.value))

function folderCount(path) {
  return countMediaInFolder(media.value, path)
}

const tabs = [
  { id: 'projects', label: 'Proyek' },
  { id: 'media', label: 'Media' },
  { id: 'pricelist', label: 'Pricelist' },
  { id: 'testimonials', label: 'Testimoni' },
  { id: 'wa', label: 'Statistik WA' },
  { id: 'contact', label: 'Kontak' },
]

watch(
  () => [activeTab.value, waDays.value],
  ([tab]) => {
    if (tab === 'wa' && authenticated.value && !waStatsLoading.value) loadWaStats()
  },
)

onMounted(async () => {
  await checkAuth()
  if (authenticated.value && activeTab.value === 'wa') await loadWaStats()
  const saved = String(route.query.saved || '')
  if (!authenticated.value || !saved) return
  message(saved === 'updated' ? 'Proyek diperbarui.' : 'Proyek baru disimpan.')
})
</script>

<template>
  <div class="admin">
    <div v-if="checking" class="admin__center">Memeriksa sesi…</div>

    <div v-else-if="!authenticated" class="login">
      <div class="login__panel">
        <img src="/images/RESPRO LOGO-exc.svg" alt="Restu Production" width="130" height="44" />
        <p class="eyebrow">Restricted Area</p>
        <h1 class="h2">Panel Kontrol</h1>
        <p class="muted">Masuk untuk mengelola proyek, media, dan informasi kontak situs.</p>
        <form @submit.prevent="login">
          <label
            >Username
            <input
              v-model="credentials.username"
              type="text"
              autocomplete="username"
              required
              placeholder="username"
            />
          </label>
          <label
            >Kata sandi
            <input
              v-model="credentials.password"
              type="password"
              autocomplete="current-password"
              required
              placeholder="••••••••"
            />
          </label>
          <p v-if="error" class="admin__error" role="alert">{{ error }}</p>
          <button class="btn btn--primary btn--block" type="submit" :disabled="busy">
            {{ busy ? 'Memeriksa…' : 'Masuk' }}
          </button>
        </form>
        <RouterLink to="/" class="login__back">← Kembali ke situs</RouterLink>
      </div>
    </div>

    <template v-else>
      <header class="admin__header">
        <div class="wrap admin__header-inner">
          <div>
            <img src="/images/RESPRO LOGO-exc.svg" alt="Restu Production" width="112" height="38" />
            <span class="admin__badge">Panel Kontrol</span>
          </div>
          <div class="admin__header-actions">
            <RouterLink to="/" class="text-link">Lihat situs ↗</RouterLink>
            <button class="btn btn--ghost btn--sm" type="button" @click="logout">Keluar</button>
          </div>
        </div>
      </header>

      <div class="wrap admin__body">
        <p v-if="notice" class="admin__notice" role="status">{{ notice }}</p>
        <p v-if="error" class="admin__error" role="alert">{{ error }}</p>

        <nav class="admin__tabs" aria-label="Bagian panel kontrol">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            :class="{ 'is-active': activeTab === tab.id }"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </nav>

        <!-- PROYEK -->
        <section v-if="activeTab === 'projects'" class="admin__panel">
          <div class="admin__panel-head">
            <div>
              <h1 class="h2">Proyek</h1>
              <p class="muted">
                Tambah atau ubah dokumentasi proyek yang tampil di halaman /project.
              </p>
            </div>
            <button class="btn btn--primary" type="button" @click="openEditor(null)">
              + Proyek baru
            </button>
          </div>

          <div class="admin__table-wrap">
            <table class="admin__table">
              <thead>
                <tr>
                  <th>Judul</th>
                  <th>Kategori</th>
                  <th>Status</th>
                  <th>Diperbarui</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="project in projects" :key="project.id">
                  <td>
                    <strong>{{ project.title }}</strong
                    ><small>{{ project.slug }}</small>
                  </td>
                  <td>{{ project.category || '—' }}</td>
                  <td>
                    <span class="admin__status" :class="`is-${project.status}`">{{
                      project.status
                    }}</span>
                  </td>
                  <td>{{ new Date(project.updatedAt).toLocaleDateString('id-ID') }}</td>
                  <td class="admin__row-actions">
                    <button type="button" @click="openEditor(project)">Ubah</button>
                    <button type="button" class="is-danger" @click="removeProject(project)">
                      Hapus
                    </button>
                  </td>
                </tr>
                <tr v-if="!projects.length">
                  <td colspan="5" class="admin__empty">
                    Belum ada proyek. Klik “Proyek baru” untuk menambah.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- MEDIA -->
        <section v-else-if="activeTab === 'media'" class="admin__panel">
          <div class="admin__panel-head">
            <div>
              <h1 class="h2">Media</h1>
              <p class="muted">
                Gambar (JPG, PNG, WebP, GIF, AVIF, HEIC, SVG) otomatis dikompres dan disimpan
                sebagai WebP (maks. 1920px). HEIC/SVG dikonversi agar aman dan ringan. Video
                MP4/WebM dan PDF juga didukung. Unggah folder untuk membuat struktur folder
                otomatis.
              </p>
            </div>
          </div>

          <div class="media-toolbar">
            <nav class="media-breadcrumbs" aria-label="Folder media">
              <template v-for="(crumb, index) in mediaBreadcrumbs" :key="crumb.path">
                <span v-if="index" class="media-breadcrumbs__sep" aria-hidden="true">/</span>
                <button
                  type="button"
                  :class="{
                    'is-current': crumb.path === mediaFolder,
                    'is-drop': dropFolder === crumb.path,
                  }"
                  @click="openFolder(crumb.path)"
                  @dragover.prevent="onFolderDragOver($event, crumb.path)"
                  @dragleave.prevent="onFolderDragLeave($event, crumb.path)"
                  @drop.stop.prevent="onFolderDrop($event, crumb.path)"
                >
                  {{ crumb.name }}
                </button>
              </template>
            </nav>
            <div class="media-toolbar__actions">
              <button
                v-if="visibleMedia.length"
                type="button"
                class="media-upload"
                @click="toggleSelectAll"
              >
                {{ allVisibleSelected ? 'Batal pilih' : 'Pilih semua' }}
              </button>
              <button type="button" class="media-upload" @click="createFolder">
                + Folder baru
              </button>
              <label class="media-upload" :class="{ 'is-disabled': uploading }">
                Pilih file
                <input
                  class="sr-only"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,image/svg+xml,video/mp4,video/webm,application/pdf,.heic,.heif,.svg"
                  :disabled="uploading"
                  @change="onFileChange"
                />
              </label>
              <label class="media-upload" :class="{ 'is-disabled': uploading }">
                Pilih folder
                <input
                  class="sr-only"
                  type="file"
                  webkitdirectory
                  directory
                  multiple
                  :disabled="uploading"
                  @change="onFolderChange"
                />
              </label>
            </div>
          </div>

          <div
            class="dropzone media-dropzone"
            :class="{ 'is-active': dropActive }"
            @dragenter.prevent="onDropzoneDrag($event, true)"
            @dragover.prevent="onDropzoneDrag($event, true)"
            @dragleave.prevent="onDropzoneDrag($event, false)"
            @drop.prevent="onDrop"
          >
            <strong>{{
              uploading
                ? 'Memproses & mengompres…'
                : 'Tarik file atau folder ke sini, atau gunakan tombol di atas'
            }}</strong>
            <small>
              Struktur subfolder ikut tersimpan · Gambar JPG/PNG/WebP/GIF/AVIF/HEIC/SVG ≤ 15 MB ·
              Video ≤ 60 MB · PDF ≤ 10 MB
            </small>
          </div>

          <div v-if="selectedMedia.length" class="media-selection">
            <span class="media-selection__count">{{ selectedMedia.length }} media dipilih</span>
            <small>Tarik ke folder tujuan, atau gunakan tombol Pindahkan.</small>
            <div class="media-selection__actions">
              <button type="button" @click="openMoveSelected">Pindahkan</button>
              <button type="button" class="is-danger" @click="removeSelected">Hapus</button>
              <button type="button" @click="clearSelection">Batal</button>
            </div>
          </div>

          <div v-if="childFolders.length" class="media-folders">
            <article
              v-for="folder in childFolders"
              :key="folder.path"
              class="media-folder"
              :class="{ 'is-drop': dropFolder === folder.path }"
              @dragover.prevent="onFolderDragOver($event, folder.path)"
              @dragleave.prevent="onFolderDragLeave($event, folder.path)"
              @drop.stop.prevent="onFolderDrop($event, folder.path)"
            >
              <button
                type="button"
                class="media-folder__open"
                :title="`Buka folder ${folder.name}`"
                @click="openFolder(folder.path)"
              >
                <span class="media-folder__icon" aria-hidden="true">📁</span>
                <strong>{{ folder.name }}</strong>
                <small>{{ folderCount(folder.path) }} item</small>
              </button>
              <button type="button" class="media-folder__rename" @click="renameFolder(folder.path)">
                Ganti nama
              </button>
              <button
                v-if="!folderCount(folder.path)"
                type="button"
                class="media-folder__rename is-danger"
                @click="removeFolder(folder.path)"
              >
                Hapus
              </button>
            </article>
          </div>

          <div class="admin__media-grid">
            <article
              v-for="item in visibleMedia"
              :key="item.id"
              class="media-item"
              :class="{
                'is-selected': isSelected(item.id),
                'is-dragging': dragging && isSelected(item.id),
              }"
              draggable="true"
              @click="toggleSelect(item)"
              @dragstart="onMediaDragStart($event, item)"
              @dragend="onMediaDragEnd"
            >
              <div class="media-item__preview">
                <span
                  class="media-item__select"
                  :class="{ 'is-on': isSelected(item.id) }"
                  aria-hidden="true"
                  >✓</span
                >
                <img
                  v-if="item.type?.startsWith('image/')"
                  :src="item.url"
                  :alt="item.name"
                  loading="lazy"
                  draggable="false"
                />
                <span v-else class="media-item__file">{{
                  item.type?.split('/')[1]?.toUpperCase() || 'FILE'
                }}</span>
              </div>
              <div class="media-item__info">
                <strong :title="item.name">{{ item.name }}</strong>
                <small
                  >{{ formatBytes(item.size) }} ·
                  {{ item.width ? `${item.width}×${item.height}` : item.type }}</small
                >
                <small class="media-item__folder">{{ item.folder || 'Media utama' }}</small>
                <div class="media-item__actions" @click.stop>
                  <button type="button" @click="copyUrl(item)">Salin URL</button>
                  <button type="button" @click="renameFile(item)">Ganti nama</button>
                  <button type="button" @click="openMove(item)">Pindah</button>
                  <button type="button" class="is-danger" @click="removeMedia(item)">Hapus</button>
                </div>
              </div>
            </article>
            <p v-if="!visibleMedia.length && !childFolders.length" class="admin__empty">
              Belum ada media di folder ini.
            </p>
          </div>
        </section>

        <!-- PRICELIST -->
        <section v-else-if="activeTab === 'pricelist'" class="admin__panel">
          <div class="admin__panel-head">
            <div>
              <h1 class="h2">Pricelist</h1>
              <p class="muted">
                Kelola daftar paket & harga yang tampil di /pricelist. Biarkan kolom harga kosong
                bila ingin menampilkan “Sesuai kebutuhan” dan tombol minta penawaran.
              </p>
            </div>
            <button class="btn btn--primary" type="button" :disabled="busy" @click="savePricelist">
              {{ busy ? 'Menyimpan…' : 'Simpan pricelist' }}
            </button>
          </div>

          <label class="admin__full admin__block"
            >Catatan harga global
            <textarea v-model="settingsForm.pricelist.note" rows="3"></textarea>
          </label>

          <div
            v-for="(group, gi) in settingsForm.pricelist.groups"
            :key="`group-${gi}`"
            class="admin__price-group"
          >
            <div class="admin__price-group-head">
              <input v-model="group.title" type="text" placeholder="Judul grup (mis. Sewa Tenda)" />
              <select v-model="group.itemSlug">
                <option value="">Tanpa tautan halaman</option>
                <option v-for="item in rentalItems" :key="item.slug" :value="item.slug">
                  {{ item.label }}
                </option>
              </select>
              <button type="button" class="is-danger" @click="removePriceGroup(gi)">
                Hapus grup
              </button>
            </div>
            <input
              v-model="group.note"
              type="text"
              class="admin__full"
              placeholder="Catatan grup (opsional)"
            />
            <div
              v-for="(item, ii) in group.items"
              :key="`item-${gi}-${ii}`"
              class="admin__price-item"
            >
              <input v-model="item.name" type="text" placeholder="Nama paket / item" />
              <input v-model="item.unit" type="text" placeholder="Satuan (paket / hari)" />
              <input v-model="item.price" type="text" placeholder="Harga (kosongkan = minta penawaran)" />
              <input v-model="item.note" type="text" placeholder="Keterangan singkat" />
              <button type="button" class="is-danger" @click="group.items.splice(ii, 1)">×</button>
            </div>
            <button type="button" class="btn btn--ghost btn--sm" @click="addPriceItem(group)">
              + Tambah item
            </button>
          </div>

          <button type="button" class="btn btn--ghost" @click="addPriceGroup">
            + Tambah grup harga
          </button>
        </section>

        <!-- TESTIMONI -->
        <section v-else-if="activeTab === 'testimonials'" class="admin__panel">
          <div class="admin__panel-head">
            <div>
              <h1 class="h2">Testimoni</h1>
              <p class="muted">
                Ulasan asli klien yang tampil di halaman layanan & wilayah. Hanya testimoni asli yang
                boleh diinput—jangan menambahkan rating agregat ke schema.
              </p>
            </div>
          </div>

          <div class="admin__form-grid">
            <label
              >Nama klien<input
                v-model="testimonialForm.authorName"
                type="text"
                placeholder="Nama sesuai ulasan"
            /></label>
            <label
              >Peran / keterangan<input
                v-model="testimonialForm.authorRole"
                type="text"
                placeholder="Pemilik acara, panitia, dst."
            /></label>
            <label>Kota<input v-model="testimonialForm.city" type="text" placeholder="Wonosobo" /></label>
            <label
              >Tanggal acara<input v-model="testimonialForm.eventDate" type="date"
            /></label>
            <label class="admin__full"
              >Isi ulasan<textarea v-model="testimonialForm.quote" rows="3"></textarea>
            </label>
            <label
              >Rating
              <select v-model.number="testimonialForm.rating">
                <option v-for="n in 5" :key="n" :value="n">{{ n }} bintang</option>
              </select>
            </label>
            <label
              >Sumber<input
                v-model="testimonialForm.source"
                type="text"
                placeholder="Google / WhatsApp / langsung"
            /></label>
            <label
              >Layanan terkait
              <select v-model="testimonialForm.itemSlug">
                <option value="">Semua layanan</option>
                <option v-for="item in rentalItems" :key="item.slug" :value="item.slug">
                  {{ item.label }}
                </option>
              </select>
            </label>
            <label
              >Wilayah terkait
              <select v-model="testimonialForm.areaSlug">
                <option value="">Semua wilayah</option>
                <option v-for="area in areas" :key="area.slug" :value="area.slug">
                  {{ area.name }}
                </option>
              </select>
            </label>
            <label
              >Status
              <select v-model="testimonialForm.status">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </label>
            <label
              >Urutan tampil<input v-model.number="testimonialForm.sortOrder" type="number" min="0"
            /></label>
            <label class="admin__check admin__full"
              ><input v-model="testimonialForm.featured" type="checkbox" /> Tampilkan sebagai
              testimoni unggulan</label
            >
          </div>

          <div class="admin__price-group-head admin__testimonial-actions">
            <button
              class="btn btn--primary"
              type="button"
              :disabled="testimonialBusy"
              @click="saveTestimonial"
            >
              {{ editingTestimonialId ? 'Simpan perubahan' : 'Tambah testimoni' }}
            </button>
            <button
              v-if="editingTestimonialId"
              class="btn btn--ghost"
              type="button"
              @click="resetTestimonialForm"
            >
              Batal edit
            </button>
          </div>

          <div class="admin__table-wrap">
            <table class="admin__table">
              <thead>
                <tr>
                  <th>Klien</th>
                  <th>Ulasan</th>
                  <th>Konteks</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in testimonials" :key="item.id">
                  <td>
                    <strong>{{ item.authorName }}</strong
                    ><small>{{ [item.city, item.authorRole].filter(Boolean).join(' · ') || '—' }}</small>
                  </td>
                  <td class="admin__testimonial-quote">
                    {{ item.quote }}
                    <small>{{ item.rating }}★ · {{ item.source || 'Klien' }}</small>
                  </td>
                  <td>
                    <small>{{
                      [itemLabelBySlug[item.itemSlug], areaLabelBySlug[item.areaSlug]]
                        .filter(Boolean)
                        .join(' · ') || 'Umum'
                    }}</small>
                  </td>
                  <td>
                    <span class="admin__status" :class="`is-${item.status}`">{{
                      item.status
                    }}</span>
                  </td>
                  <td class="admin__row-actions">
                    <button type="button" @click="editTestimonial(item)">Ubah</button>
                    <button type="button" class="is-danger" @click="removeTestimonial(item)">
                      Hapus
                    </button>
                  </td>
                </tr>
                <tr v-if="!testimonials.length">
                  <td colspan="5" class="admin__empty">Belum ada testimoni.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- STATISTIK WA -->
        <section v-else-if="activeTab === 'wa'" class="admin__panel">
          <div class="admin__panel-head">
            <div>
              <h1 class="h2">Statistik WhatsApp</h1>
              <p class="muted">
                Klik tombol WhatsApp dari situs. Tidak ada data pribadi pengunjung yang disimpan—hanya
                halaman, posisi tombol, kategori referrer, dan jenis perangkat.
              </p>
            </div>
            <div class="admin__wa-controls">
              <select v-model.number="waDays">
                <option :value="7">7 hari</option>
                <option :value="30">30 hari</option>
                <option :value="90">90 hari</option>
                <option :value="365">365 hari</option>
              </select>
              <button
                class="btn btn--ghost btn--sm"
                type="button"
                :disabled="waStatsLoading"
                @click="loadWaStats"
              >
                {{ waStatsLoading ? 'Memuat…' : 'Muat ulang' }}
              </button>
            </div>
          </div>

          <div v-if="waStats" class="admin__wa-cards">
            <article>
              <span>Total {{ waStats.days }} hari</span>
              <strong>{{ waStats.totals.period }}</strong>
            </article>
            <article>
              <span>Hari ini</span>
              <strong>{{ waStats.totals.today }}</strong>
            </article>
            <article>
              <span>7 hari terakhir</span>
              <strong>{{ waStats.totals.last7Days }}</strong>
            </article>
            <article>
              <span>Sepanjang waktu</span>
              <strong>{{ waStats.totals.all }}</strong>
            </article>
          </div>

          <div v-if="waStats && waStats.totals.all" class="admin__wa-grid">
            <div class="admin__wa-block">
              <h3 class="admin__subhead">Klik per hari</h3>
              <div class="admin__wa-chart" role="img" aria-label="Grafik klik WhatsApp per hari">
                <div v-for="day in waStats.byDay" :key="day.date" class="admin__wa-bar">
                  <span class="admin__wa-bar-fill" :style="{ height: waBarHeight(day.count) }"></span>
                  <span class="admin__wa-bar-count">{{ day.count }}</span>
                  <span class="admin__wa-bar-date">{{ day.date.slice(5) }}</span>
                </div>
              </div>
            </div>

            <div
              v-for="block in [
                { key: 'byPlacement', title: 'Posisi tombol', kind: 'placement' },
                { key: 'byPage', title: 'Halaman', kind: 'page' },
                { key: 'byReferrer', title: 'Sumber kunjungan', kind: 'referrer' },
                { key: 'byDevice', title: 'Perangkat', kind: 'device' },
                { key: 'byItem', title: 'Layanan terkait', kind: 'item' },
                { key: 'byArea', title: 'Wilayah terkait', kind: 'area' },
              ]"
              :key="block.key"
              class="admin__wa-block"
            >
              <h3 class="admin__subhead">{{ block.title }}</h3>
              <ul class="admin__wa-list">
                <li v-for="row in waStats[block.key]" :key="row[Object.keys(row)[0]]">
                  <span class="admin__wa-list-label">{{ statLabel(block.kind, row[Object.keys(row)[0]]) }}</span>
                  <span class="admin__wa-list-track"
                    ><span
                      class="admin__wa-list-fill"
                      :style="{ width: `${Math.max(percentOf(row.count), 3)}%` }"
                    ></span
                  ></span>
                  <span class="admin__wa-list-count">{{ row.count }}</span>
                </li>
                <li v-if="!waStats[block.key].length" class="admin__wa-list-empty">
                  Belum ada data.
                </li>
              </ul>
            </div>
          </div>

          <p v-else-if="waStatsLoading" class="admin__empty">Memuat statistik…</p>
          <p v-else class="admin__empty">
            Belum ada klik WhatsApp tercatat pada periode ini.
          </p>
        </section>

        <!-- KONTAK -->
        <section v-else-if="activeTab === 'contact'" class="admin__panel">
          <div class="admin__panel-head">
            <div>
              <h1 class="h2">Informasi Kontak</h1>
              <p class="muted">Nomor telepon dan tautan media sosial yang ditampilkan di situs.</p>
            </div>
            <button class="btn btn--primary" type="button" :disabled="busy" @click="saveSettings">
              Simpan perubahan
            </button>
          </div>

          <div class="admin__form-grid">
            <label>Email<input v-model="settingsForm.email" type="email" /></label>
            <label>Lokasi<input v-model="settingsForm.location" type="text" /></label>
            <label class="admin__full"
              >Tautan Google Maps<input
                v-model="settingsForm.mapsUrl"
                type="url"
                placeholder="https://maps.app.goo.gl/…"
            /></label>
            <label class="admin__full"
              >Tautan ulasan Google (opsional)<input
                v-model="settingsForm.googleReviewUrl"
                type="url"
                placeholder="https://g.page/r/…/review"
            /></label>
            <label class="admin__full"
              >Jam buka (opsional)<input
                v-model="settingsForm.openingHours"
                type="text"
                placeholder="Mo-Sa 08:00-17:00 atau Senin-Sabtu 08.00-17.00"
            /></label>
            <p class="admin__hint admin__full">
              Format jam: <code>Mo-Sa 08:00-17:00</code> atau <code>Senin-Sabtu 08.00-17.00</code>.
              Pisahkan beberapa rentang dengan koma. Kosongkan bila belum dipastikan—jam tidak akan
              dicantumkan di schema.
            </p>
            <label class="admin__full"
              >Pesan WhatsApp default<textarea
                v-model="settingsForm.whatsappMessage"
                rows="2"
              ></textarea>
            </label>
          </div>

          <h3 class="admin__subhead">Nomor telepon</h3>
          <div v-for="(phone, i) in settingsForm.phones" :key="i" class="admin__repeater">
            <input v-model="phone.label" type="text" placeholder="Label (WhatsApp)" />
            <input v-model="phone.number" type="tel" placeholder="6282145632380" />
            <input v-model="phone.display" type="text" placeholder="Tampilan (+62 821-…)" />
            <label class="admin__check"
              ><input v-model="phone.whatsapp" type="checkbox" /> WA</label
            >
            <button type="button" class="is-danger" @click="settingsForm.phones.splice(i, 1)">
              ×
            </button>
          </div>
          <button type="button" class="btn btn--ghost btn--sm" @click="addPhone">
            + Tambah nomor
          </button>

          <h3 class="admin__subhead">Media sosial</h3>
          <div v-for="(social, i) in settingsForm.socials" :key="i" class="admin__repeater">
            <input v-model="social.platform" type="text" placeholder="Instagram" />
            <input
              v-model="social.url"
              type="url"
              placeholder="https://instagram.com/…"
              class="admin__span-3"
            />
            <button type="button" class="is-danger" @click="settingsForm.socials.splice(i, 1)">
              ×
            </button>
          </div>
          <button type="button" class="btn btn--ghost btn--sm" @click="addSocial">
            + Tambah media sosial
          </button>
        </section>
      </div>

      <Teleport to="body">
        <div v-if="moveTarget" class="media-modal-backdrop" @click.self="closeMove">
          <div class="media-modal" role="dialog" aria-modal="true" aria-label="Pindahkan media">
            <div class="media-modal__head">
              <div>
                <h2>Pindahkan media</h2>
                <p class="muted">{{ moveTarget.label }}</p>
              </div>
              <button type="button" aria-label="Tutup" @click="closeMove">×</button>
            </div>
            <label
              >Folder tujuan
              <select v-model="moveFolder">
                <option value="">Media utama</option>
                <option v-for="folder in folderPaths" :key="folder" :value="folder">
                  {{ folder }}
                </option>
              </select>
            </label>
            <p class="media-modal__hint">
              Folder baru bisa dibuat lewat tombol “+ Folder baru” di halaman media.
            </p>
            <p v-if="error" class="admin__error" role="alert">{{ error }}</p>
            <div class="media-modal__actions">
              <button type="button" class="btn btn--ghost" @click="closeMove">Batal</button>
              <button
                type="button"
                class="btn btn--primary"
                :disabled="
                  moving ||
                  (moveTarget.ids.length === 1 && moveFolder === (moveTarget.folder || ''))
                "
                @click="submitMove"
              >
                {{ moving ? 'Memindahkan…' : 'Pindahkan' }}
              </button>
            </div>
          </div>
        </div>
      </Teleport>
    </template>
  </div>
</template>

<style scoped src="./css/AdminView.css"></style>
