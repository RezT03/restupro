<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { adminApi, setCsrfToken } from '@/utils/api'
import { useSeo } from '@/utils/seo'
import RichTextEditor from '@/components/RichTextEditor.vue'
import MediaBrowser from '@/components/MediaBrowser.vue'

useSeo({ title: 'Editor Proyek', path: '/admin', noindex: true })

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const saving = ref(false)
const error = ref('')
const media = ref([])
const folders = ref([])
const coverPickerOpen = ref(false)

const projectId = computed(() => String(route.params.id || ''))
const isEditing = computed(() => Boolean(projectId.value))
const form = reactive(blankProject())

function blankProject() {
  return {
    title: '',
    category: '',
    client: '',
    location: '',
    eventDate: '',
    excerpt: '',
    content: '',
    status: 'draft',
    featured: false,
    coverId: '',
    galleryIds: [],
    mediaIds: [],
  }
}

const cover = computed(() => media.value.find((item) => item.id === form.coverId) || null)

function chooseCover(item) {
  form.coverId = item.id
  coverPickerOpen.value = false
}

function clearCover() {
  form.coverId = ''
  coverPickerOpen.value = false
}

function hydrate(project) {
  Object.keys(form).forEach((key) => {
    if (project[key] !== undefined && project[key] !== null) form[key] = project[key]
  })
  form.coverId = project.cover?.id || ''
  form.galleryIds = (project.gallery || []).map((item) => item.id || item).filter(Boolean)
  form.mediaIds = (project.media || []).map((item) => item.id || item).filter(Boolean)
}

function leave(saved) {
  const query = { tab: 'projects' }
  if (saved) query.saved = isEditing.value ? 'updated' : 'created'
  router.push({ name: 'admin', query })
}

onMounted(async () => {
  try {
    const me = await adminApi.me()
    setCsrfToken(me.csrfToken)
  } catch {
    router.replace({ name: 'admin' })
    return
  }

  try {
    const [projectData, mediaData] = await Promise.all([adminApi.projects(), adminApi.media()])
    media.value = mediaData.items || []
    folders.value = mediaData.folders || []
    if (isEditing.value) {
      const project = (projectData.items || []).find((item) => item.id === projectId.value)
      if (!project) {
        error.value = 'Proyek tidak ditemukan atau sudah dihapus.'
      } else {
        hydrate(project)
      }
    }
  } catch (err) {
    error.value = err.message || 'Gagal memuat data proyek.'
  } finally {
    loading.value = false
  }
})

async function save() {
  error.value = ''
  if (!form.title.trim()) {
    error.value = 'Judul acara wajib diisi.'
    return
  }
  if (!form.excerpt.trim()) {
    error.value = 'Ringkasan singkat wajib diisi.'
    return
  }
  saving.value = true
  try {
    await adminApi.saveProject({ ...form }, isEditing.value ? projectId.value : undefined)
    leave(true)
  } catch (err) {
    error.value = err.message || 'Gagal menyimpan proyek.'
  } finally {
    saving.value = false
  }
}

async function refreshMedia() {
  try {
    const data = await adminApi.media()
    media.value = data.items || []
    folders.value = data.folders || []
    if (form.coverId && !media.value.some((item) => item.id === form.coverId)) form.coverId = ''
  } catch (err) {
    error.value = err.message || 'Gagal memuat ulang media.'
  }
}
</script>

<template>
  <div class="peditor">
    <header class="peditor__bar">
      <div class="peditor__bar-left">
        <button class="peditor__back" type="button" @click="leave(false)">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
          <span>Panel</span>
        </button>
        <div class="peditor__heading">
          <span class="peditor__eyebrow">{{ isEditing ? 'Ubah proyek' : 'Proyek baru' }}</span>
          <strong>{{ form.title || 'Tanpa judul' }}</strong>
        </div>
      </div>
      <div class="peditor__bar-actions">
        <label class="peditor__status">
          <span class="sr-only">Status proyek</span>
          <select v-model="form.status" :disabled="saving">
            <option value="draft">Draft</option>
            <option value="published">Dipublikasikan</option>
          </select>
        </label>
        <button class="btn btn--ghost" type="button" :disabled="saving" @click="leave(false)">
          Batal
        </button>
        <button class="btn btn--primary" type="button" :disabled="saving || loading" @click="save">
          {{ saving ? 'Menyimpan…' : 'Simpan proyek' }}
        </button>
      </div>
    </header>

    <div v-if="loading" class="peditor__center">Memuat proyek…</div>

    <form v-else class="peditor__body" @submit.prevent="save">
      <main class="peditor__main">
        <p v-if="error" class="admin__error" role="alert">{{ error }}</p>

        <label class="peditor__title">
          <span class="sr-only">Judul acara</span>
          <input
            v-model="form.title"
            type="text"
            placeholder="Judul acara…"
            required
            maxlength="140"
          />
        </label>

        <label class="peditor__excerpt">
          <span class="peditor__label">Ringkasan singkat *</span>
          <textarea
            v-model="form.excerpt"
            rows="3"
            required
            maxlength="300"
            placeholder="Satu atau dua kalimat yang tampil di kartu proyek…"
          ></textarea>
          <small class="peditor__hint">Maksimal 300 karakter, dipakai di daftar /project.</small>
        </label>

        <div class="peditor__field">
          <span class="peditor__label">Cerita proyek</span>
          <RichTextEditor
            v-model="form.content"
            :maxlength="12000"
            placeholder="Ceritakan kebutuhan acara, konsep dekorasi, dan hasil yang dicapai…"
          />
          <small class="peditor__hint">
            Format teks, tautan, daftar, dan kutipan akan tampil di halaman proyek.
          </small>
        </div>
      </main>

      <aside class="peditor__side">
        <section class="peditor__card">
          <h2>Detail acara</h2>
          <div class="peditor__grid">
            <label
              >Kategori<input
                v-model="form.category"
                type="text"
                placeholder="Konser"
                maxlength="60"
            /></label>
            <label>Klien<input v-model="form.client" type="text" maxlength="100" /></label>
            <label class="peditor__full"
              >Lokasi<input v-model="form.location" type="text" maxlength="120"
            /></label>
            <label class="peditor__full"
              >Tanggal acara<input v-model="form.eventDate" type="date"
            /></label>
          </div>
          <label class="admin__check peditor__featured">
            <input v-model="form.featured" type="checkbox" />
            Tandai sebagai unggulan
          </label>
        </section>

        <section class="peditor__card">
          <div class="peditor__card-head">
            <h2>Gambar sampul</h2>
            <div class="peditor__card-links">
              <button type="button" @click="refreshMedia">Muat ulang</button>
              <a href="/admin?tab=media" target="_blank" rel="noopener">Kelola media</a>
            </div>
          </div>
          <div v-if="cover" class="peditor__cover">
            <img :src="cover.thumbUrl || cover.url" :alt="cover.name" />
          </div>
          <div class="peditor__cover-actions">
            <button type="button" class="btn btn--ghost btn--sm" @click="coverPickerOpen = true">
              {{ cover ? 'Ganti sampul' : 'Pilih gambar sampul' }}
            </button>
            <button v-if="cover" type="button" class="peditor__link-danger" @click="clearCover">
              Hapus
            </button>
          </div>
          <p v-if="cover" class="peditor__hint">
            {{ cover.folder || 'Media utama' }} / {{ cover.name }}
          </p>
          <p v-else class="peditor__hint">Belum ada gambar sampul dipilih.</p>
        </section>

        <section class="peditor__card">
          <div class="peditor__card-head">
            <h2>Galeri gambar</h2>
            <span class="peditor__count">{{ form.galleryIds.length }} dipilih</span>
          </div>
          <MediaBrowser
            v-model="form.galleryIds"
            :media="media"
            :folders="folders"
            multiple
            filter="image"
            empty-text="Belum ada gambar terunggah di folder ini."
          />
        </section>

        <section class="peditor__card">
          <div class="peditor__card-head">
            <h2>Media lainnya</h2>
            <span class="peditor__count">{{ form.mediaIds.length }} dipilih</span>
          </div>
          <MediaBrowser
            v-model="form.mediaIds"
            :media="media"
            :folders="folders"
            multiple
            filter="file"
            empty-text="Belum ada video atau PDF di folder ini."
          />
        </section>
      </aside>
    </form>

    <Teleport to="body">
      <div v-if="coverPickerOpen" class="peditor-modal" @click.self="coverPickerOpen = false">
        <div
          class="peditor-modal__card"
          role="dialog"
          aria-modal="true"
          aria-label="Pilih gambar sampul"
        >
          <header class="peditor-modal__head">
            <div>
              <h2>Pilih gambar sampul</h2>
              <p class="peditor__hint">
                Klik folder untuk melihat thumbnail, lalu pilih satu gambar.
              </p>
            </div>
            <button type="button" aria-label="Tutup" @click="coverPickerOpen = false">×</button>
          </header>
          <MediaBrowser
            v-model="form.coverId"
            :media="media"
            :folders="folders"
            filter="image"
            empty-text="Belum ada gambar terunggah di folder ini."
            @pick="chooseCover"
          />
          <footer class="peditor-modal__actions">
            <button type="button" class="btn btn--ghost" @click="clearCover">Tanpa sampul</button>
            <button type="button" class="btn btn--primary" @click="coverPickerOpen = false">
              Selesai
            </button>
          </footer>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped src="./css/AdminProjectEditorView.css"></style>
