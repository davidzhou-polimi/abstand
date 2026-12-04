import { copyFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/* GitHub Pages non conosce i percorsi dell'app (/profile, /training…): risponde
   con 404.html. Una copia di index.html con quel nome apre comunque l'app. */
function spaFallback(): Plugin {
  return {
    name: 'spa-fallback',
    apply: 'build',
    closeBundle() {
      const dist = resolve(__dirname, 'dist')
      copyFileSync(resolve(dist, 'index.html'), resolve(dist, '404.html'))
      /* Il sito desktop (sito/index.html) ha percorsi suoi: ogni pagina riceve una copia
         della sua index.html, così si apre anche ricaricando o da un link diretto. */
      for (const page of sitePages) {
        mkdirSync(resolve(dist, 'sito', page), { recursive: true })
        copyFileSync(resolve(dist, 'sito/index.html'), resolve(dist, 'sito', page, 'index.html'))
      }
    },
  }
}

/* Pagine del sito desktop, come i percorsi di src/site/SiteApp.tsx. */
const sitePages = ['how-it-works', 'programme', 'research', 'our-mission', 'about-us']

export default defineConfig({
  /* Cartella del sito: «/» in locale, «/abstand/» su GitHub Pages (BASE_PATH nel workflow). */
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), spaFallback()],
  /* Due pagine: la web app (index.html) e il sito desktop (sito/index.html). */
  build: {
    rollupOptions: {
      input: {
        app: resolve(__dirname, 'index.html'),
        sito: resolve(__dirname, 'sito/index.html'),
      },
    },
  },
})
