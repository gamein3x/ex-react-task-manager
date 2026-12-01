import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Deve coincidere con il nome del repository su GitHub Pages
  base: '/ex-react-task-manager/',
  plugins: [react()],
})
