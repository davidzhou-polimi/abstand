import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router'
import '../styles/fonts.css'
import './styles/tokens.css'
import './styles/typography.css'
import './styles/base.css'
import { SiteApp } from './SiteApp'

/* Sito desktop di Abstand: è la home (index.html), separato dalla web app (app/index.html),
   con i token del design system nuovo. */
/* VITE_SITE_HASH=1 serve solo all'anteprima pubblicata come pagina singola (artifact),
   dove i percorsi veri non esistono: lì le pagine passano dall'hash. */
const app = <SiteApp />
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {import.meta.env.VITE_SITE_HASH ? (
      <HashRouter>{app}</HashRouter>
    ) : (
      <BrowserRouter basename={import.meta.env.BASE_URL}>{app}</BrowserRouter>
    )}
  </StrictMode>,
)
