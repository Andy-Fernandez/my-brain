import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      injectRegister: false,
      includeManifestIcons: false,
      manifest: {
        id: '/',
        name: 'Mi día · Autoconocimiento',
        short_name: 'Mi día',
        lang: 'es',
        description: 'App personal de autoconocimiento.',
        start_url: '/',
        display: 'standalone',
        theme_color: '#080808',
        background_color: '#080808',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,png,svg,woff2}'],
      },
    }),
  ],
})
