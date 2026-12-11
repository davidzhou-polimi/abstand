import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/typography.css'
import './styles/base.css'
import { App } from './App'
import { captureFromUrl } from './data/payload'

captureFromUrl()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* La web app sta in /app/ (la radice è il sito desktop). */}
    <BrowserRouter basename={`${import.meta.env.BASE_URL}app`}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
