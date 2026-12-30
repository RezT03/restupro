import { createSSRApp } from 'vue'
import App from './App.vue'
import { APP_STATE_KEY, createAppState } from './utils/app-state'
import { SEO_KEY, createSeoHead } from './utils/seo'
import { SETTINGS_KEY, createSettingsState } from './utils/settings'
import { reveal } from './utils/reveal'

/**
 * Factory aplikasi. Dipakai oleh client (hydration) dan server (renderToString).
 * Semua state dibuat baru per pemanggilan agar tidak ada kebocoran antar-request.
 */
export function createApp(router, initialState = {}) {
  const app = createSSRApp(App)
  const appState = createAppState(initialState)
  const settingsState = createSettingsState(initialState.settings)
  const seoHead = createSeoHead(settingsState.settings.value)

  app.provide(APP_STATE_KEY, appState)
  app.provide(SETTINGS_KEY, settingsState)
  app.provide(SEO_KEY, seoHead)

  app.use(router)
  app.directive('reveal', reveal)

  return { app, router, appState, settingsState, seoHead }
}
