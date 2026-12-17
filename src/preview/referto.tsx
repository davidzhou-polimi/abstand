/* Anteprima del referto (giro 5) da pubblicare come artifact: la web app in un MemoryRouter
   che parte da /report/cinque, in una colonna larga come il telefono (402). */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import '../styles/fonts.css'
import '../styles/tokens.css'
import '../styles/typography.css'
import '../styles/base.css'
import { App } from '../App'

const style = document.createElement('style')
style.textContent = `html{background:#2d2d2d}#root{max-width:402px;margin:0 auto;min-height:100dvh;box-shadow:0 0 0 1px #4a4a4a}`
document.head.appendChild(style)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MemoryRouter initialEntries={['/report/cinque?s=1']}>
      <App />
    </MemoryRouter>
  </StrictMode>,
)
