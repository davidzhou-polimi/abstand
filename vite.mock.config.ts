import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
/* MOCK: solo le pagine in mock/, con percorsi relativi, da mettere nel decisore. */
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: '/tmp/flusso', emptyOutDir: true, copyPublicDir: false, rollupOptions: { input: readdirSync('mock').map((f) => resolve(__dirname, 'mock', f)) } },
})
