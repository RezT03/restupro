import { inject, reactive } from 'vue'

/**
 * State awal per-request/per-aplikasi.
 * Server mengisi state ini sebelum render agar HTML pertama sudah berisi data.
 * Client memakai state yang sama dari window.__INITIAL_STATE__ untuk hydration.
 */
export const APP_STATE_KEY = Symbol('restupro-app-state')

export function createAppState(initial = {}) {
  return reactive({
    homeProjects: initial.homeProjects ?? null,
    projects: initial.projects ?? null,
    project: initial.project ?? null,
    relatedProjects: initial.relatedProjects ?? null,
    pageProjects: initial.pageProjects ?? null,
    testimonials: initial.testimonials ?? null,
    projectMissing: Boolean(initial.projectMissing),
    routePath: initial.routePath || '',
  })
}

export function useAppState() {
  return inject(APP_STATE_KEY, null)
}
