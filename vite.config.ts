/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// Hosting under a sub-path (e.g. https://example.com/space-hackerz/ or a GitHub Pages
// project site) needs every asset URL and the client router to agree on that prefix.
// Set VITE_BASE_PATH=/space-hackerz/ at build time; the default keeps root hosting working.
const basePath = process.env.VITE_BASE_PATH ?? '/'

export default defineConfig({
  base: basePath,
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@simulation': path.resolve(__dirname, './src/simulation'),
      '@data': path.resolve(__dirname, './src/data'),
      '@ai': path.resolve(__dirname, './src/ai'),
      '@game': path.resolve(__dirname, './src/game'),
      '@store': path.resolve(__dirname, './src/store'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      'e2e/**',
      'src/game/**',
      'src/game3d/**',
    ],
  },
})
