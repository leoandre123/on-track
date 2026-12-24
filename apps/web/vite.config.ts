import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { SERVER_PORT } from '@on-track/shared'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    // @/ → src/ (must match "paths" in tsconfig.app.json)
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    proxy: {
      '/socket.io': { target: `http://localhost:${SERVER_PORT}`, ws: true },
      '/media': `http://localhost:${SERVER_PORT}`,
      '/api': `http://localhost:${SERVER_PORT}`,
    },
  },
  css: {
    modules: {
      localsConvention: "camelCaseOnly",
    },
  },
})