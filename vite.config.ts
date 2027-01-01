import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    target: ['es2019', 'safari13.1', 'chrome80'],
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'react-vendor'
          }
          if (id.includes('/src/data/seedCatalog') || id.includes('\\src\\data\\seedCatalog')) {
            return 'seed-catalog'
          }
        },
      },
    },
  },
})
