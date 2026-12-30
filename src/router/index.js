import { createRouter } from 'vue-router'
import { RENTAL_ITEM_SLUGS, canonicalPublicRedirect } from '../../server/src/seo-pages.js'
import HomeView from '../views/HomeView.vue'

export const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { title: 'Beranda' } },
  {
    path: '/layanan',
    name: 'services',
    component: () => import('../views/ServiceIndexView.vue'),
    meta: { title: 'Layanan' },
  },
  // Halaman induk per item (mis. /layanan/sewa-sound-system).
  ...RENTAL_ITEM_SLUGS.map((slug) => ({
    path: `/layanan/${slug}`,
    name: `rental-hub-${slug}`,
    component: () => import('../views/RentalItemHubView.vue'),
    props: { slug },
    meta: { title: 'Layanan' },
  })),
  // Halaman SEO per item × per wilayah (mis. /layanan/sewa-sound-system/banjarnegara).
  {
    path: '/layanan/:itemSlug/:areaSlug',
    name: 'item-area',
    component: () => import('../views/ItemAreaView.vue'),
    meta: { title: 'Layanan' },
  },
  // 5 halaman layanan lama (/layanan/*-wonosobo) dan fallback slug satu segmen.
  {
    path: '/layanan/:slug',
    name: 'service-detail',
    component: () => import('../views/ServiceView.vue'),
    meta: { title: 'Layanan' },
  },
  {
    path: '/pricelist',
    name: 'pricelist',
    component: () => import('../views/PricelistView.vue'),
    meta: { title: 'Pricelist' },
  },
  {
    path: '/wilayah',
    name: 'areas',
    component: () => import('../views/AreaIndexView.vue'),
    meta: { title: 'Jangkauan Wilayah' },
  },
  {
    path: '/wilayah/:slug',
    name: 'area-detail',
    component: () => import('../views/AreaView.vue'),
    meta: { title: 'Wilayah' },
  },
  {
    path: '/project',
    name: 'projects',
    component: () => import('../views/ProjectView.vue'),
    meta: { title: 'Proyek' },
  },
  {
    path: '/project/:slug',
    name: 'project-detail',
    component: () => import('../views/ProjectDetailView.vue'),
    meta: { title: 'Detail Proyek' },
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('../views/AboutView.vue'),
    meta: { title: 'Tentang Kami' },
  },
  {
    path: '/invoice',
    name: 'invoice',
    component: () => import('../views/InvoiceView.vue'),
    meta: { title: 'Invoice' },
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('../views/AdminView.vue'),
    meta: { title: 'Admin', bare: true, noindex: true },
  },
  {
    path: '/admin/projects/new',
    name: 'admin-project-new',
    component: () => import('../views/AdminProjectEditorView.vue'),
    meta: { title: 'Proyek Baru', bare: true, noindex: true },
  },
  {
    path: '/admin/projects/:id/edit',
    name: 'admin-project-edit',
    component: () => import('../views/AdminProjectEditorView.vue'),
    meta: { title: 'Ubah Proyek', bare: true, noindex: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
    meta: { title: 'Halaman tidak ditemukan' },
  },
]

export function createAppRouter(history) {
  const router = createRouter({
    history,
    routes,
    scrollBehavior(to, from, savedPosition) {
      if (savedPosition) return savedPosition
      if (to.hash) {
        return { el: to.hash, top: 84, behavior: 'smooth' }
      }
      return { top: 0 }
    },
  })

  // Saat pengguna berpindah rute di sisi client, tetap arahkan alias/non-canonical ke URL resmi.
  router.beforeEach((to) => {
    const target = canonicalPublicRedirect(to.path)
    if (target) return { path: target, query: to.query, hash: to.hash, replace: true }
    return true
  })

  return router
}

export default createAppRouter
