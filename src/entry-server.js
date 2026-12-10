import { renderToString } from 'vue/server-renderer'
import { createMemoryHistory } from 'vue-router'
import { createApp } from './app'
import { createAppRouter } from './router'
import { renderHeadTags, safeJson } from './utils/seo'

/**
 * Entry server: satu instance aplikasi + router memory per request.
 * Data awal dikirim server Express agar katalog/proyek sudah ada di HTML pertama.
 */
export async function render(url, initialState = {}) {
  const router = createAppRouter(createMemoryHistory())
  const { app, seoHead } = createApp(router, initialState)
  const routePath = new URL(url, 'https://restuproduction.com').pathname

  await router.push(routePath)
  await router.isReady()

  const html = await renderToString(app)

  return {
    html,
    headHtml: renderHeadTags(seoHead),
    stateJson: safeJson(initialState),
  }
}

export default render
