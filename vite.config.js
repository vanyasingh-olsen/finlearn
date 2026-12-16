import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,json}'],
        navigateFallback: 'index.html',
        // news.json must stay fresh: network first, cache as fallback
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.endsWith('/news.json'),
            handler: 'NetworkFirst',
            options: { cacheName: 'news', networkTimeoutSeconds: 4 },
          },
        ],
      },
      manifest: {
        name: 'FinLearn',
        short_name: 'FinLearn',
        description: 'Daily finance learning for VC, IB and PE',
        theme_color: '#14110d',
        background_color: '#14110d',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' },
        ],
      },
    }),
  ],
  build: { chunkSizeWarningLimit: 700 },
});
