import './assets/main.css'
import '@fortawesome/fontawesome-free/css/fontawesome.min.css'
import '@fortawesome/fontawesome-free/css/solid.min.css'
import '@fortawesome/fontawesome-free/css/brands.min.css'

import { createWebHistory } from 'vue-router'
import { createApp } from './app'
import { createAppRouter } from './router'

// Terapkan tema sebelum mount agar Navbar membaca kondisi yang benar dan tidak berkedip.
try {
  if (localStorage.getItem('darkMode') === 'true') {
    document.documentElement.classList.add('dark-mode')
  }
} catch {
  /* localStorage bisa diblokir; abaikan */
}

// State awal dikirim server sebagai blok JSON agar tidak melanggar CSP.
let initialState = {}
const stateEl = document.getElementById('__INITIAL_STATE__')
if (stateEl?.textContent) {
  try {
    initialState = JSON.parse(stateEl.textContent)
  } catch {
    initialState = {}
  }
}

const router = createAppRouter(createWebHistory(import.meta.env.BASE_URL))
const { app } = createApp(router, initialState)

router.isReady().then(() => app.mount('#app'))
