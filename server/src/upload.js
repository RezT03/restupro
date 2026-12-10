import path from 'node:path'
import multer from 'multer'
import { config } from './config.js'
import { HttpError } from './http.js'
import { uploadLimits } from './store.js'

const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif|heic|heif|svg)$/i
const VIDEO_EXT = /\.(mp4|webm)$/i
const PDF_EXT = /\.pdf$/i

const ALLOWED_EXT = /\.(jpe?g|png|webp|gif|avif|heic|heif|svg|mp4|webm|pdf)$/i

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/heic',
  'image/heif',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
  'application/pdf',
])

/** Browser/OS kadang mengirim MIME generik untuk HEIC dan SVG. */
const GENERIC_MIME = new Set(['', 'application/octet-stream', 'binary/octet-stream'])

const upload = multer({
  storage: multer.memoryStorage(),
  limits: uploadLimits,
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname || '')
    const generic = GENERIC_MIME.has(String(file.mimetype || '').toLowerCase())
    const mimeAllowed = ALLOWED_MIME.has(file.mimetype)
    const extensionAllowed = ALLOWED_EXT.test(extension)

    if (!extensionAllowed || (!mimeAllowed && !generic)) {
      return callback(new HttpError(415, `Jenis file tidak didukung: ${file.originalname}`))
    }
    callback(null, true)
  },
})

export const uploadMediaFiles = upload.array('files', config.maxUploads)

/** Kategori ditentukan dari nama file juga, karena HEIC bisa datang sebagai octet-stream. */
export function uploadCategory(file) {
  const mime = String(file?.mimetype || '').toLowerCase()
  const extension = path.extname(file?.originalname || '')
  if (mime.startsWith('image/') || IMAGE_EXT.test(extension)) return 'image'
  if (mime.startsWith('video/') || VIDEO_EXT.test(extension)) return 'video'
  if (mime === 'application/pdf' || PDF_EXT.test(extension)) return 'pdf'
  return 'unknown'
}

export function normalizeUploadError(error) {
  if (error instanceof HttpError) return error
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return new HttpError(413, 'Ukuran file melebihi batas yang diizinkan.')
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return new HttpError(400, `Maksimal ${config.maxUploads} file per unggahan.`)
    }
    return new HttpError(400, `Unggahan tidak valid: ${error.message}`)
  }
  return null
}
