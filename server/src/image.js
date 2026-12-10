import sharp from 'sharp'
import heicConvert from 'heic-convert'
import { badRequest } from './http.js'

function matches(buffer, offset, bytes) {
  if (buffer.length < offset + bytes.length) return false
  return bytes.every((byte, index) => buffer[offset + index] === byte)
}

const ascii = (text) => [...text].map((char) => char.charCodeAt(0))
const HEIC_BRANDS = new Set(['heic', 'heix', 'hevc', 'hevx', 'heis', 'hevm', 'hevs'])
const HEIF_BRANDS = new Set(['mif1', 'msf1'])
const HEIC_MIMES = new Set(['image/heic', 'image/heif'])

/** Deteksi tipe dari magic bytes — bukan dari nama atau MIME yang dikirim klien. */
export function detectMime(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return null

  if (matches(buffer, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png'
  if (matches(buffer, 0, [0xff, 0xd8, 0xff])) return 'image/jpeg'
  if (
    ascii('RIFF').every((b, i) => buffer[i] === b) &&
    ascii('WEBP').every((b, i) => buffer[i + 8] === b)
  )
    return 'image/webp'
  if (
    ascii('GIF87a').every((b, i) => buffer[i] === b) ||
    ascii('GIF89a').every((b, i) => buffer[i] === b)
  )
    return 'image/gif'

  if (matches(buffer, 4, ascii('ftyp'))) {
    const brand = buffer.subarray(8, 12).toString('ascii').toLowerCase()
    if (['avif', 'avis'].includes(brand)) return 'image/avif'
    if (HEIC_BRANDS.has(brand)) return 'image/heic'
    if (HEIF_BRANDS.has(brand)) return 'image/heif'
    if (['mp42', 'isom', 'avc1', 'mp41', 'm4v '].includes(brand)) return 'video/mp4'
  }

  if (matches(buffer, 0, [0x1a, 0x45, 0xdf, 0xa3])) return 'video/webm'
  if (matches(buffer, 0, ascii('%PDF-'))) return 'application/pdf'

  const head = buffer
    .subarray(0, 2048)
    .toString('utf8')
    .replace(/^\uFEFF/, '')
  const svgStart =
    /^\s*(?:<\?xml[\s\S]*?\?>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i
  if (svgStart.test(head)) return 'image/svg+xml'

  return null
}

function category(mime) {
  if (mime.startsWith('image/')) return 'image'
  if (mime.startsWith('video/')) return 'video'
  if (mime === 'application/pdf') return 'pdf'
  return 'unknown'
}

async function decodeHeic(buffer) {
  try {
    const converted = await heicConvert({ buffer, format: 'JPEG', quality: 0.92 })
    return Buffer.from(converted)
  } catch {
    throw badRequest(
      'Gambar HEIC/HEIF tidak dapat dikonversi. Coba simpan ulang sebagai JPG atau PNG, lalu unggah kembali.',
    )
  }
}

/**
 * Gambar besar dikompres ke WebP (maks. 1920px) dan dibuat versi thumb 800px.
 * HEIC/HEIF didekode dulu ke JPEG (sharp bawaan tidak selalu punya codec HEIC),
 * sedangkan SVG dirasterisasi oleh sharp sehingga tidak ada script yang ikut tersimpan.
 * Metadata dihapus oleh sharp secara default.
 */
export async function processUpload(buffer, declaredMime) {
  const mime = detectMime(buffer)
  if (!mime) throw badRequest('Format file tidak dikenali atau file rusak.')

  const declaredCategory = category(declaredMime || '')
  if (declaredCategory !== 'unknown' && declaredCategory !== category(mime)) {
    throw badRequest('Jenis file tidak sesuai dengan isi file sebenarnya.')
  }

  if (!mime.startsWith('image/')) {
    const extension =
      mime === 'video/mp4'
        ? 'mp4'
        : mime === 'video/webm'
          ? 'webm'
          : mime === 'application/pdf'
            ? 'pdf'
            : null
    if (!extension) throw badRequest('Format file tidak didukung.')
    return {
      buffer,
      type: mime,
      extension,
      width: null,
      height: null,
      thumbBuffer: null,
    }
  }

  try {
    const source = HEIC_MIMES.has(mime) ? await decodeHeic(buffer) : buffer
    const pipeline = sharp(source, { failOn: 'error', limitInputPixels: 50_000_000 }).rotate()
    const metadata = await pipeline.metadata()
    const resize = (instance, width) =>
      instance.resize({ width, height: width, fit: 'inside', withoutEnlargement: true })

    let full = await resize(pipeline.clone(), 1920).webp({ quality: 80, effort: 4 }).toBuffer()
    if (full.length > buffer.length) {
      const smaller = await resize(pipeline.clone(), 1920)
        .webp({ quality: 62, effort: 4 })
        .toBuffer()
      if (smaller.length < full.length) full = smaller
    }
    const thumb = await resize(pipeline.clone(), 800).webp({ quality: 72, effort: 4 }).toBuffer()

    return {
      buffer: full,
      type: 'image/webp',
      extension: 'webp',
      width: metadata.width || null,
      height: metadata.height || null,
      thumbBuffer: thumb,
    }
  } catch (error) {
    if (error?.status) throw error
    throw badRequest(
      'Gambar tidak dapat diproses. Coba format JPG, PNG, WebP, HEIC, atau SVG lain.',
    )
  }
}
