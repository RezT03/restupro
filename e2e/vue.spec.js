import { test, expect } from '@playwright/test'

test('halaman utama menampilkan identitas Restu Production', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Restu Production/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Fokus ke acara Anda')
})

test('navigasi ke halaman proyek', async ({ page }) => {
  await page.goto('/project')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Setiap acara punya cerita')
})

test('halaman jangkauan wilayah menampilkan daftar kota', async ({ page }) => {
  await page.goto('/wilayah')
  await expect(page).toHaveTitle(/Jangkauan Wilayah/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sewa sound system')
  await expect(page.getByRole('link', { name: /Buka halaman Wonosobo/i }).first()).toBeVisible()
})

test('halaman wilayah Wonosobo menampilkan kata kunci dan layanan', async ({ page }) => {
  await page.goto('/wilayah/wonosobo')
  await expect(page).toHaveTitle(/EO Wonosobo/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Wonosobo')
  await expect(page.getByRole('link', { name: 'Sewa sound system Wonosobo' }).first()).toBeVisible()
  await expect(page.getByRole('link', { name: /EO Wonosobo/i }).first()).toBeVisible()
})

test('layanan EO Wonosobo tersedia', async ({ page }) => {
  await page.goto('/layanan/event-organizer-wonosobo')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('EO Wonosobo')
})
