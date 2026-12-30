/**
 * Client API kecil di atas fetch.
 * - Dev: Vite mem-proxy /api dan /media ke Express (lihat vite.config.js).
 * - Prod: Express menyajikan dist/, jadi origin tetap sama.
 * - CSRF token disimpan di memory (bukan localStorage) dan dikirim lewat header.
 */

let csrfToken = ''

const MUTATIONS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export function setCsrfToken(token) {
  csrfToken = token || ''
}

export function getCsrfToken() {
  return csrfToken
}

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

export async function apiFetch(path, options = {}) {
  const { method = 'GET', body, form, headers = {}, signal, ...rest } = options
  const requestHeaders = { ...headers, 'X-Requested-With': 'RestuPro' }

  if (MUTATIONS.has(method.toUpperCase()) && csrfToken) {
    requestHeaders['X-CSRF-Token'] = csrfToken
  }

  let payload = body
  if (body !== undefined && !(body instanceof FormData) && typeof body !== 'string') {
    requestHeaders['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: requestHeaders,
      body: form || payload,
      credentials: 'same-origin',
      signal,
      ...rest,
    })
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi Anda.', 0)
  }

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await response.json() : null

  if (!response.ok) {
    throw new ApiError(
      data?.error || `Permintaan gagal (${response.status})`,
      response.status,
      data,
    )
  }

  if (data?.csrfToken) setCsrfToken(data.csrfToken)
  return data
}

export const publicApi = {
  projects: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiFetch(`/projects${query ? `?${query}` : ''}`)
  },
  project: (slug) => apiFetch(`/projects/${encodeURIComponent(slug)}`),
  settings: () => apiFetch('/settings'),
  testimonials: () => apiFetch('/testimonials'),
  // keepalive:true (bukan sendBeacon) agar header CSRF/origin custom tetap terkirim dan req tak terpotong.
  trackWa: (body) => apiFetch('/track/wa', { method: 'POST', body, keepalive: true }),
}

export const adminApi = {
  me: () => apiFetch('/auth/me'),
  login: (username, password) =>
    apiFetch('/auth/login', { method: 'POST', body: { username, password } }),
  logout: () => apiFetch('/auth/logout', { method: 'POST' }),
  projects: () => apiFetch('/admin/projects'),
  media: () => apiFetch('/admin/media'),
  saveProject: (data, id) =>
    apiFetch(id ? `/admin/projects/${id}` : '/admin/projects', {
      method: id ? 'PUT' : 'POST',
      body: data,
    }),
  deleteProject: (id) => apiFetch(`/admin/projects/${id}`, { method: 'DELETE' }),
  uploadMedia: (files, { folder = '', paths = [] } = {}) => {
    const form = new FormData()
    files.forEach((file) => form.append('files', file))
    form.append('folder', folder)
    form.append('paths', JSON.stringify(paths))
    return apiFetch('/admin/media', { method: 'POST', form })
  },
  renameMedia: (id, name) => apiFetch(`/admin/media/${id}`, { method: 'PATCH', body: { name } }),
  moveMedia: (id, folder) => apiFetch(`/admin/media/${id}`, { method: 'PATCH', body: { folder } }),
  moveMediaMany: (ids, folder) =>
    apiFetch('/admin/media/move', { method: 'PATCH', body: { ids, folder } }),
  createMediaFolder: (path) => apiFetch('/admin/media/folders', { method: 'POST', body: { path } }),
  renameMediaFolder: (from, to) =>
    apiFetch('/admin/media/folders', { method: 'PATCH', body: { from, to } }),
  deleteMediaFolder: (path) =>
    apiFetch(`/admin/media/folders?path=${encodeURIComponent(path)}`, { method: 'DELETE' }),
  deleteMedia: (id) => apiFetch(`/admin/media/${id}`, { method: 'DELETE' }),
  getSettings: () => apiFetch('/admin/settings'),
  saveSettings: (settings) => apiFetch('/admin/settings', { method: 'PUT', body: { settings } }),
  waStats: (days = 30) =>
    apiFetch(`/admin/analytics/wa?days=${encodeURIComponent(String(days))}`),
  testimonials: () => apiFetch('/admin/testimonials'),
  saveTestimonial: (data, id) =>
    apiFetch(id ? `/admin/testimonials/${encodeURIComponent(id)}` : '/admin/testimonials', {
      method: id ? 'PUT' : 'POST',
      body: data,
    }),
  deleteTestimonial: (id) =>
    apiFetch(`/admin/testimonials/${encodeURIComponent(id)}`, { method: 'DELETE' }),
}

export default apiFetch
