import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import autoprefixer from 'autoprefixer'

export default defineConfig({
  base: './',
  build: {
    outDir: 'build',
    cssCodeSplit: true,
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks: app deploys don't invalidate library caches.
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|react-redux|redux|scheduler)[\\/]/, priority: 30 },
            { name: 'vendor-charts', test: /node_modules[\\/](chart\.js|@coreui[\\/]react-chartjs|@coreui[\\/]chartjs)[\\/]/, priority: 25 },
            { name: 'vendor-coreui', test: /node_modules[\\/](@coreui|@popperjs|simplebar|simplebar-react)[\\/]/, priority: 20 },
            { name: 'vendor-exceljs', test: /node_modules[\\/]exceljs[\\/]/, priority: 40 },
          ],
        },
      },
    },
  },
  css: {
    postcss: {
      plugins: [autoprefixer({})],
    },
  },
  plugins: [react()],
  resolve: {
    alias: [{ find: 'src/', replacement: `${path.resolve(__dirname, 'src')}/` }],
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.scss'],
  },
  server: {
    port: 5173,
  },
})
