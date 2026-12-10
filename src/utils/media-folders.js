/**
 * Helper folder media yang dipakai bersama oleh panel admin dan editor proyek.
 * Folder adalah path virtual ("Event/Wedding 2026"), bukan folder fisik.
 */

/** Semua folder eksplisit + folder induk yang dipakai media. */
export function buildFolderPaths(items = [], folders = []) {
  const set = new Set()
  const add = (value) => {
    const parts = String(value || '')
      .split('/')
      .filter(Boolean)
    let path = ''
    for (const part of parts) {
      path = path ? `${path}/${part}` : part
      set.add(path)
    }
  }
  for (const folder of folders) add(folder)
  for (const item of items) add(item.folder)
  return [...set].sort((a, b) => a.localeCompare(b, 'id'))
}

/** Subfolder langsung di bawah sebuah path. */
export function childFoldersOf(paths = [], path = '') {
  const prefix = path ? `${path}/` : ''
  return paths
    .filter((entry) => entry.startsWith(prefix) && entry !== path)
    .filter((entry) => !entry.slice(prefix.length).includes('/'))
    .map((entry) => ({ path: entry, name: entry.split('/').pop() || entry }))
}

/** Breadcrumb dari root "Media" sampai path aktif. */
export function mediaFolderBreadcrumbs(path = '') {
  const segments = String(path || '')
    .split('/')
    .filter(Boolean)
  const list = [{ name: 'Media', path: '' }]
  let current = ''
  for (const segment of segments) {
    current = current ? `${current}/${segment}` : segment
    list.push({ name: segment, path: current })
  }
  return list
}

/** Jumlah media di sebuah folder, termasuk subfoldernya. */
export function countMediaInFolder(items = [], path = '') {
  return items.filter(
    (item) => item.folder === path || String(item.folder || '').startsWith(`${path}/`),
  ).length
}
