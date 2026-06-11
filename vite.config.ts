/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // На GitHub Pages приложение живёт в подпапке /<repo>/, поэтому в проде
  // нужен соответствующий base. Локально (dev/preview) — обычный корень.
  base: process.env.NODE_ENV === 'production' ? '/rm-explorer/' : '/',
  plugins: [vue()],
  server: {
    // Не следим за генерируемыми папками — иначе dev-сервер постоянно
    // перезагружает страницу после прогона тестов/сборки.
    watch: {
      ignored: ['**/coverage/**', '**/dist/**'],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
          query: ['@tanstack/vue-query'],
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/_variables.scss" as *;`,
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // Стили компонентов не нужны для тестов логики/разметки.
    css: false,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      reportsDirectory: './coverage',
      include: ['src/**/*.{ts,vue}'],
      exclude: [
        'src/**/*.test.ts',
        'src/test/**',
        'src/types/**',
        'src/main.ts',
        'src/env.d.ts',
      ],
    },
  },
})
