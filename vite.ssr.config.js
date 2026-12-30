import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

/**
 * Build khusus SSR. Bundle Vue ikut di-inline agar hasil build bisa jalan di
 * hosting Node tanpa perlu memasang dependency frontend di folder publik.
 * Output: dist/ssr/entry-server.js
 */
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  ssr: {
    noExternal: true,
  },
  build: {
    ssr: 'src/entry-server.js',
    // SSR bundle hanya berisi JS server; jangan salin ulang public/ (gambar & zip)
    // ke dist/ssr/ agar ukuran build kecil dan aset tidak tersaji ganda.
    copyPublicDir: false,
    outDir: 'dist/ssr',
    emptyOutDir: true,
    target: 'node20',
    minify: false,
    rollupOptions: {
      output: {
        entryFileNames: 'entry-server.js',
      },
    },
  },
})
