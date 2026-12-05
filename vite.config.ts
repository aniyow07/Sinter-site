import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // three.js is one lazy chunk (~250 kB gzipped) loaded after the page shows
    chunkSizeWarningLimit: 1000,
  },
})
