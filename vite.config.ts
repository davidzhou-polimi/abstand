import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/* Cartella del sito: «/» in locale, «/abstand/» su GitHub Pages (BASE_PATH nel workflow). */
const base = process.env.BASE_PATH ?? '/'

/* Pagine del sito desktop, come i percorsi di src/site/SiteApp.tsx. */
const sitePages = ['how-it-works', 'programme', 'research', 'our-mission', 'about-us']

/* Primo pezzo dei percorsi della web app (src/App.tsx), che prima stavano nella radice. */
const oldAppPaths = ['report', 'profile', 'program', 'training']

/* Indirizzi:
   – «/» è il sito desktop (index.html → src/site/), con le pagine in «/how-it-works/» ecc.;
   – «/app/» è la web app (app/index.html → src/), dove arriva il QR della cabina.
   GitHub Pages non conosce i percorsi delle due app e risponde con 404.html. */
function pagesFallback(): Plugin {
  /* 404.html: dentro /app/ apre la web app (/app/profile, /app/training/video/3…);
     altrove manda al posto giusto gli indirizzi vecchi (/sito/…, /profile…) e il resto alla home. */
  const redirect = `<script>
      (function () {
        var b = '${base}', p = location.pathname
        if (p.indexOf(b) !== 0) return
        var r = p.slice(b.length)
        if (r === 'app' || r.indexOf('app/') === 0) return
        var to = b
        var sito = r.match(/^sito(?:\\/(.*))?$/)
        if (sito) to = b + (sito[1] || '')
        else if (/^(${oldAppPaths.join('|')})(\\/|$)/.test(r)) to = b + 'app/' + r
        location.replace(to + location.search + location.hash)
      })()
    </script>`
  return {
    name: 'pages-fallback',
    apply: 'build',
    closeBundle() {
      const dist = resolve(__dirname, 'dist')
      const app = readFileSync(resolve(dist, 'app/index.html'), 'utf8')
      writeFileSync(resolve(dist, '404.html'), app.replace('<head>', `<head>\n    ${redirect}`))
      /* Ogni pagina del sito riceve una copia della sua index.html, così si apre anche
         ricaricando o da un link diretto. */
      for (const page of sitePages) {
        mkdirSync(resolve(dist, page), { recursive: true })
        copyFileSync(resolve(dist, 'index.html'), resolve(dist, page, 'index.html'))
      }
    },
  }
}

/* In locale (npm run dev) i percorsi interni della web app (/app/profile…) aprono app/index.html. */
function devAppFallback(): Plugin {
  return {
    name: 'dev-app-fallback',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url ?? ''
        const path = url.split('?')[0]
        if (path.startsWith(`${base}app/`) && !path.includes('.') && path !== `${base}app/`) {
          req.url = `${base}app/index.html`
        }
        next()
      })
    },
  }
}

export default defineConfig({
  base,
  plugins: [react(), pagesFallback(), devAppFallback()],
  /* Due pagine: il sito desktop (index.html) e la web app (app/index.html). */
  build: {
    rollupOptions: {
      input: {
        sito: resolve(__dirname, 'index.html'),
        app: resolve(__dirname, 'app/index.html'),
      },
    },
  },
})
