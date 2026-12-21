import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { SERVER_PORT } from '@on-track/shared'

export default defineConfig({
  plugins: [react()],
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