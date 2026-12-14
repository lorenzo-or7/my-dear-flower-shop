import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base relativa: o mesmo build roda na raiz ou em subdiretório (GitHub Pages)
export default defineConfig({ base: './', plugins: [react()], build: { target: 'es2022' } })
