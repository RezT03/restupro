export function formatDate(value, options = {}) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  }).format(date)
}

export function formatBytes(bytes) {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`
}

/** Hanya dipakai untuk menampilkan teks; Vue sudah escape secara default. */
export function truncate(text, length = 120) {
  if (!text) return ''
  // Isi proyek bisa berupa HTML dari editor; kartu hanya butuh teksnya.
  const plain = String(text)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return plain.length > length ? `${plain.slice(0, length).trimEnd()}…` : plain
}

/**
 * URL WebP untuk <img> aset statis di /images/ (PNG tetap dipakai untuk og:image
 * dan tautan lama agar tidak ada URL gambar yang putus).
 */
export function webpSrc(src) {
  const value = String(src || '')
  if (value.startsWith('/images/') && value.toLowerCase().endsWith('.png')) {
    return `${value.slice(0, -4)}.webp`
  }
  return value
}
