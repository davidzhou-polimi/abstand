import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/typography.css'
import './styles/base.css'
import './styles/app.css'
import { App } from './App'
import { watchScreenGrid } from './components/screenGrid'
import { captureFromUrl } from './data/payload'
import { restoreDemo } from './data/programme'

restoreDemo(captureFromUrl())

/* QR aperto in una scheda dove la web app è già in questa pagina: cambia solo il «#», quindi si
   ricarica per leggere il nuovo referto. */
window.addEventListener('hashchange', () => {
  if (/[#&]d=/.test(window.location.hash)) window.location.reload()
})

watchScreenGrid()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* La web app sta in /app/ (la radice è il sito desktop). */}
    <BrowserRouter basename={`${import.meta.env.BASE_URL}app`}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
