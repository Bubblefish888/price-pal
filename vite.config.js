import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => ({
  base: process.env.VITE_BASE || '/',
  plugins: [
    vue(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', '.nojekyll'],
      manifest: {
        name: '比价小助手',
        short_name: '比价',
        description: '移动端比价决策工具，算清到手价，多维评分给推荐',
        theme_color: '#FF8A65',
        background_color: '#FAF7F2',
        display: 'standalone',
        orientation: 'portrait',
        start_url: process.env.VITE_BASE || '/',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
}))
