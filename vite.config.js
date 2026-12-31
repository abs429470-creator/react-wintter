import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages מפרסם את הפרויקט תחת /<שם-ה-repo>/ ולא בשורש.
  base: '/react-wintter/',
})
