import { reactive } from 'vue'

/**
 * Dialog global yang menggantikan window.confirm/prompt/alert.
 * Satu dialog aktif pada satu waktu; pemanggil menerima Promise.
 */
export const dialogState = reactive({
  open: false,
  mode: 'confirm',
  title: '',
  message: '',
  label: '',
  placeholder: '',
  value: '',
  error: '',
  confirmLabel: 'OK',
  cancelLabel: 'Batal',
  danger: false,
  validate: null,
  resolve: null,
})

function openDialog(options) {
  // Dialog sebelumnya (jika ada) dianggap dibatalkan.
  if (dialogState.resolve) dialogState.resolve(null)
  Object.assign(dialogState, {
    open: true,
    mode: 'confirm',
    title: '',
    message: '',
    label: '',
    placeholder: '',
    value: '',
    error: '',
    confirmLabel: 'OK',
    cancelLabel: 'Batal',
    danger: false,
    validate: null,
    resolve: null,
    ...options,
  })
  return new Promise((resolve) => {
    dialogState.resolve = resolve
  })
}

export function confirmDialog({
  title,
  message = '',
  confirmLabel = 'Ya',
  cancelLabel = 'Batal',
  danger = false,
} = {}) {
  return openDialog({ mode: 'confirm', title, message, confirmLabel, cancelLabel, danger })
}

export function promptDialog({
  title,
  message = '',
  label = 'Nama',
  value = '',
  placeholder = '',
  confirmLabel = 'Simpan',
  cancelLabel = 'Batal',
  validate = null,
} = {}) {
  return openDialog({
    mode: 'prompt',
    title,
    message,
    label,
    value,
    placeholder,
    confirmLabel,
    cancelLabel,
    validate,
  })
}

export function alertDialog({ title, message = '', confirmLabel = 'Mengerti' } = {}) {
  return openDialog({ mode: 'confirm', title, message, confirmLabel, cancelLabel: '' })
}

/** Menutup dialog dan meneruskan hasil ke pemanggil. */
export function settleDialog(result) {
  if (!dialogState.open) return
  const resolve = dialogState.resolve
  dialogState.open = false
  dialogState.resolve = null
  if (resolve) resolve(result)
}
