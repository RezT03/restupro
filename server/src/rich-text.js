import sanitizeHtml from 'sanitize-html'

/**
 * Whitelist HTML untuk isi proyek (rich text dari panel admin).
 * Semua tag di luar daftar ini dibuang, termasuk script/style/iframe.
 */
const RICH_TEXT_OPTIONS = {
  allowedTags: [
    'p',
    'br',
    'hr',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'del',
    'h2',
    'h3',
    'h4',
    'ul',
    'ol',
    'li',
    'blockquote',
    'a',
    'code',
    'pre',
  ],
  allowedAttributes: {
    a: ['href', 'title', 'target', 'rel'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowProtocolRelative: false,
  disallowedTagsMode: 'discard',
  transformTags: {
    b: 'strong',
    i: 'em',
    a: (tagName, attribs) => {
      void tagName
      const href = String(attribs.href || '').trim()
      const safe = /^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href)
      // Tetap pakai tag `a` (tanpa href) agar pasangan tag pembuka/penutup tidak rusak.
      if (!safe) return { tagName: 'a', attribs: {} }

      const next = { href, rel: 'noopener noreferrer' }
      if (attribs.title) next.title = attribs.title
      if (attribs.target === '_blank') next.target = '_blank'
      return { tagName: 'a', attribs: next }
    },
  },
}

const HTML_TAG = /<\/?[a-z][^>]*>/i
const PLAIN_TEXT_SANITIZER = { allowedTags: [], allowedAttributes: {} }

export function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[char],
  )
}

/**
 * Teks lama (plain text) tetap aman dan baris barunya dipertahankan.
 * HTML baru dibersihkan dengan whitelist di atas.
 */
export function normalizeRichText(value) {
  const raw = String(value ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/\u0000/g, '')
    .trim()
  if (!raw) return ''

  if (!HTML_TAG.test(raw)) {
    const text = escapeHtml(raw).replace(/\r\n?/g, '\n').replace(/\n/g, '<br>')
    return sanitizeHtml(text, RICH_TEXT_OPTIONS).trim()
  }

  return sanitizeHtml(raw, RICH_TEXT_OPTIONS).trim()
}

/** Panjang teks yang terlihat, bukan panjang markup. */
export function richTextLength(value) {
  return sanitizeHtml(String(value ?? ''), PLAIN_TEXT_SANITIZER)
    .replace(/\s+/g, ' ')
    .trim().length
}
