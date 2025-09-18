import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 40310,
    proxy: {
      '/api': {
        target: 'http://localhost:40311', // port naszego serwera backend
        changeOrigin: true,
      },
    },
  },
})
