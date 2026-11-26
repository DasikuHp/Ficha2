import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base relativa para que la build funcione igual en GitHub Pages (/Ficha2/) y en local.
export default defineConfig({
  base: './',
  plugins: [react()],
})
