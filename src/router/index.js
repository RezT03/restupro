import { createRouter } from 'vue-router'
import HomeView from '../views/HomeView.vue'

export const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { title: 'Beranda' } },
  {
    path: '/layanan',
    name: 'services',
    component: () => import('../views/ServiceIndexView.vue'),
    meta: { title: 'Layanan' },
  },
  {
    path: '/layanan/:slug',
    name: 'service-detail',
    component: () => import('../views/ServiceView.vue'),
    meta: { title: 'Layanan' },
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
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export function createAppRouter(history) {
  return createRouter({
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
}

export default createAppRouter
