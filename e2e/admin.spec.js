import { test, expect } from '@playwright/test'

const media = [
  {
    id: 'm1',
    name: 'panggung.webp',
    url: '/images/stage.png',
    thumbUrl: '/images/stage.png',
    type: 'image/webp',
    folder: 'Event/Wedding',
    size: 204800,
    width: 1920,
    height: 1080,
    createdAt: '2026-07-01T10:00:00Z',
  },
  {
    id: 'm2',
    name: 'brosur.pdf',
    url: '/x.pdf',
    type: 'application/pdf',
    folder: '',
    size: 504800,
    createdAt: '2026-07-02T10:00:00Z',
  },
]

const project = {
  id: 'p1',
  slug: 'konser-a',
  title: 'Konser A',
  category: 'Konser',
  client: '',
  location: '',
  eventDate: '',
  excerpt: 'Ringkasan',
  content: '<p>Halo <strong>dunia</strong></p>',
  status: 'published',
  featured: true,
  cover: { id: 'm1' },
  gallery: [{ id: 'm1' }],
  media: [{ id: 'm2' }],
  createdAt: '2026-07-01T10:00:00Z',
  updatedAt: '2026-07-03T10:00:00Z',
}

async function mockApi(page, { onSave } = {}) {
  const items = media.map((item) => ({ ...item }))
  const folders = new Set(['Event', 'Event/Wedding'])
  const addChain = (value) => {
    const parts = String(value || '')
      .split('/')
      .filter(Boolean)
    let current = ''
    for (const part of parts) {
      current = current ? `${current}/${part}` : part
      folders.add(current)
    }
  }

  await page.route('**/api/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname
    const method = request.method()
    const json = (body, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
    const body = () => {
      try {
        return request.postDataJSON() || {}
      } catch {
        return {}
      }
    }

    if (path.endsWith('/auth/me')) return json({ csrfToken: 'test-token' })
    if (path.endsWith('/admin/media/folders')) {
      if (method === 'POST') {
        addChain(body().path)
        return json({ folder: body().path }, 201)
      }
      if (method === 'PATCH') {
        const { from, to } = body()
        const cut = `${from}/`
        for (const folder of [...folders]) {
          if (folder === from || folder.startsWith(cut)) {
            folders.delete(folder)
            folders.add(`${to}${folder.slice(from.length)}`)
          }
        }
        for (const item of items) {
          if (item.folder === from || String(item.folder || '').startsWith(cut)) {
            item.folder = `${to}${String(item.folder || '').slice(from.length)}`
          }
        }
        addChain(to)
        return json({ ok: true, from, to })
      }
      if (method === 'DELETE') {
        const target = url.searchParams.get('path') || ''
        const inFolder = items.some(
          (item) => item.folder === target || String(item.folder || '').startsWith(`${target}/`),
        )
        if (inFolder) return json({ error: 'Folder masih berisi media.' }, 400)
        for (const folder of [...folders]) {
          if (folder === target || folder.startsWith(`${target}/`)) folders.delete(folder)
        }
        return json({ ok: true })
      }
    }
    if (path.endsWith('/admin/media')) return json({ items, folders: [...folders], maxUploads: 8 })
    if (path.endsWith('/admin/media/move') && method === 'PATCH') {
      const { ids = [], folder = '' } = body()
      for (const item of items) {
        if (ids.includes(item.id)) item.folder = folder
      }
      addChain(folder)
      return json({ ok: true, moved: ids.length, folder })
    }
    if (path.includes('/admin/media/') && method === 'PATCH') {
      const id = path.split('/').pop()
      const item = items.find((entry) => entry.id === id)
      if (!item) return json({ error: 'Media tidak ditemukan.' }, 404)
      const changes = body()
      if (changes.name !== undefined) item.name = changes.name
      if (changes.folder !== undefined) {
        item.folder = changes.folder
        addChain(changes.folder)
      }
      return json({ item })
    }
    if (path.includes('/admin/media/') && method === 'DELETE') {
      const id = path.split('/').pop()
      const index = items.findIndex((entry) => entry.id === id)
      if (index >= 0) items.splice(index, 1)
      return json({ ok: true })
    }
    if (path.endsWith('/admin/projects')) {
      if (method === 'POST') {
        onSave?.(body())
        return json({ project }, 201)
      }
      return json({ items: [project] })
    }
    if (path.endsWith('/admin/projects/p1')) {
      onSave?.(body())
      return json({ project })
    }
    if (path.endsWith('/admin/settings')) {
      return json({
        settings: {
          email: '',
          location: '',
          mapsUrl: '',
          whatsappMessage: '',
          phones: [],
          socials: [],
        },
      })
    }
    return json({})
  })
}

test('proyek baru dibuka sebagai halaman penuh dan bisa disimpan', async ({ page }) => {
  let saved = null
  await mockApi(page, { onSave: (body) => (saved = body) })

  await page.goto('/admin/projects/new')
  await expect(page.getByRole('button', { name: 'Simpan proyek' })).toBeVisible()
  await expect(page.locator('.peditor__side')).toBeVisible()

  await page.getByPlaceholder('Judul acara').fill('Acara Uji')
  await page.getByPlaceholder('Satu atau dua kalimat').fill('Ringkasan uji')
  await page.getByRole('button', { name: 'Simpan proyek' }).click()

  await expect(page).toHaveURL(/\/admin\?tab=projects&saved=created/)
  expect(saved?.title).toBe('Acara Uji')
  expect(saved?.excerpt).toBe('Ringkasan uji')
})

test('halaman ubah proyek memuat data dan media terpilih', async ({ page }) => {
  let saved = null
  await mockApi(page, { onSave: (body) => (saved = body) })

  await page.goto('/admin/projects/p1/edit')
  await expect(page.locator('.peditor__title input')).toHaveValue('Konser A')

  const galleryCard = page.locator('.peditor__card').filter({ hasText: 'Galeri gambar' })
  await galleryCard.locator('.mbrowser__folder', { hasText: 'Event' }).click()
  await galleryCard.locator('.mbrowser__folder', { hasText: 'Wedding' }).click()
  await expect(galleryCard.locator('.mbrowser__item.is-selected')).toHaveCount(1)

  const mediaCard = page.locator('.peditor__card').filter({ hasText: 'Media lainnya' })
  await expect(mediaCard.locator('.mbrowser__item.is-selected')).toHaveCount(1)

  await page.locator('.peditor__title input').fill('Konser A Baru')
  await page.getByRole('button', { name: 'Simpan proyek' }).click()

  await expect(page).toHaveURL(/saved=updated/)
  expect(saved?.title).toBe('Konser A Baru')
})

test('pemilih sampul memakai folder untuk menjelajah gambar', async ({ page }) => {
  await mockApi(page)
  await page.goto('/admin/projects/p1/edit')

  await page.getByRole('button', { name: 'Ganti sampul' }).click()
  const dialog = page.getByRole('dialog', { name: 'Pilih gambar sampul' })
  await expect(dialog).toBeVisible()

  await dialog.locator('.mbrowser__folder', { hasText: 'Event' }).click()
  await dialog.locator('.mbrowser__folder', { hasText: 'Wedding' }).click()
  await expect(dialog.locator('.mbrowser__item', { hasText: 'panggung.webp' })).toBeVisible()

  await dialog.locator('.mbrowser__item', { hasText: 'panggung.webp' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('.peditor__cover img')).toBeVisible()
})

test('media menampilkan folder dan navigasi ke subfolder', async ({ page }) => {
  await mockApi(page)
  await page.goto('/admin?tab=media')

  await expect(page.locator('.media-folder__open', { hasText: 'Event' })).toBeVisible()
  await page.locator('.media-folder__open', { hasText: 'Event' }).click()
  await expect(page.locator('.media-folder__open', { hasText: 'Wedding' })).toBeVisible()

  await page.locator('.media-folder__open', { hasText: 'Wedding' }).click()
  await expect(page.locator('.media-item', { hasText: 'panggung.webp' })).toBeVisible()
  await expect(page.locator('.media-breadcrumbs')).toContainText('Event')
  await expect(page.locator('.media-breadcrumbs')).toContainText('Wedding')
})

test('membuat folder baru dan menghapus folder kosong', async ({ page }) => {
  await mockApi(page)
  await page.goto('/admin?tab=media')

  await page.getByRole('button', { name: '+ Folder baru' }).click()
  const createDialog = page.locator('.app-dialog')
  await expect(createDialog).toBeVisible()
  await createDialog.locator('input').fill('Baru')
  await createDialog.getByRole('button', { name: 'Buat folder' }).click()
  await expect(page.locator('.media-folder__open', { hasText: 'Baru' })).toBeVisible()

  await page
    .locator('.media-folder', { hasText: 'Baru' })
    .getByRole('button', { name: 'Hapus' })
    .click()
  const deleteDialog = page.locator('.app-dialog')
  await expect(deleteDialog).toBeVisible()
  await deleteDialog.getByRole('button', { name: 'Hapus', exact: true }).click()
  await expect(page.locator('.media-folder__open', { hasText: 'Baru' })).toHaveCount(0)
})

test('memindahkan media ke folder lain', async ({ page }) => {
  await mockApi(page)
  await page.goto('/admin?tab=media')

  await page.locator('.media-folder__open', { hasText: 'Event' }).click()
  await page.locator('.media-folder__open', { hasText: 'Wedding' }).click()
  await page
    .locator('.media-item', { hasText: 'panggung.webp' })
    .getByRole('button', { name: 'Pindah' })
    .click()

  await expect(page.getByRole('dialog', { name: 'Pindahkan media' })).toBeVisible()
  await page.getByLabel('Folder tujuan').selectOption('')
  await page.getByRole('button', { name: 'Pindahkan', exact: true }).click()

  await page.locator('.media-breadcrumbs button', { hasText: 'Media' }).first().click()
  await expect(page.locator('.media-item', { hasText: 'panggung.webp' })).toBeVisible()
  await expect(page.locator('.media-item', { hasText: 'panggung.webp' })).toContainText(
    'Media utama',
  )
})

test('memindahkan media dengan tarik dan lepas ke folder', async ({ page }) => {
  await mockApi(page)
  await page.goto('/admin?tab=media')

  const source = page.locator('.media-item', { hasText: 'brosur.pdf' })
  const target = page.locator('.media-folder', { hasText: 'Event' })
  await expect(source).toBeVisible()

  const dataTransfer = await page.evaluateHandle(() => new DataTransfer())
  await source.dispatchEvent('dragstart', { dataTransfer })
  await target.dispatchEvent('dragover', { dataTransfer })
  await target.dispatchEvent('drop', { dataTransfer })
  await source.dispatchEvent('dragend', { dataTransfer })

  await expect(page.locator('.media-item', { hasText: 'brosur.pdf' })).toHaveCount(0)

  await page.locator('.media-folder__open', { hasText: 'Event' }).click()
  await expect(page.locator('.media-item', { hasText: 'brosur.pdf' })).toBeVisible()
})

test('memilih beberapa media lalu memindahkannya sekaligus', async ({ page }) => {
  await mockApi(page)
  await page.goto('/admin?tab=media')

  await page.locator('.media-folder__open', { hasText: 'Event' }).click()
  await page.locator('.media-folder__open', { hasText: 'Wedding' }).click()
  await page.locator('.media-item', { hasText: 'panggung.webp' }).click()

  await expect(page.locator('.media-selection')).toContainText('1 media dipilih')
  await page.getByRole('button', { name: 'Pindahkan', exact: true }).click()

  const dialog = page.getByRole('dialog', { name: 'Pindahkan media' })
  await expect(dialog).toContainText('1 media')
  await dialog.getByLabel('Folder tujuan').selectOption('')
  await dialog.getByRole('button', { name: 'Pindahkan', exact: true }).click()
  await expect(dialog).toHaveCount(0)

  await page.locator('.media-breadcrumbs button', { hasText: 'Media' }).first().click()
  await expect(page.locator('.media-item', { hasText: 'panggung.webp' })).toBeVisible()
})
