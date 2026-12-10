import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    // `npm run dev`: forward /api to a local credshed-api (or tests/mock-api/server.mjs)
    proxy: {
      '/api': process.env.CREDSHED_API_PROXY || 'http://127.0.0.1:8787'
    }
  },
  test: {
    environment: 'happy-dom',
    include: ['tests/unit/**/*.test.js']
  }
})
