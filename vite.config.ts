import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // GitHub Pages serves the site from a folder, not from the root: the build gets that path in BASE_PATH.
  base: process.env.BASE_PATH || '/',
  plugins: [
    vue(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // the app registers the worker itself: see src/offline/serviceWorker.ts
      injectRegister: null,
      manifest: {
        name: 'Science Lab',
        short_name: 'Science Lab',
        description:
          'Learn physics, chemistry and biology by looking inside things: zoom from everyday substances down to atoms, at every level.',
        start_url: '.',
        display: 'standalone',
        // the colours of the science-lab-dark theme, so the app does not flash white while it starts
        background_color: '#131a2b',
        theme_color: '#14389b',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  // Tauri loads the dev server from this fixed port (src-tauri/tauri.conf.json › devUrl) and prints its own output.
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
    // Android/iOS devices reach the dev server over the network: Tauri sets TAURI_DEV_HOST for them.
    host: process.env.TAURI_DEV_HOST || false,
    hmr: process.env.TAURI_DEV_HOST ? { protocol: 'ws', host: process.env.TAURI_DEV_HOST, port: 1421 } : undefined,
    watch: { ignored: ['**/src-tauri/**'] },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  define: {
    __VUE_I18N_FULL_INSTALL__: true,
    __VUE_I18N_LEGACY_API__: false,
    __INTLIFY_PROD_DEVTOOLS__: false,
  },
});
