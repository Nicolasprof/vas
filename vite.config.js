import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // base relativo: funciona em subpath (GitHub Pages) e também na Vercel.
  base: './',
  plugins: [react()],
})
