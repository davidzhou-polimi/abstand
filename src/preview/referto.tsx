/* Anteprima del referto (giro 6) da pubblicare come artifact: la web app in un MemoryRouter
   che parte da /report/sei, in una colonna larga come il telefono (402). */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import '../styles/fonts.css'
import '../styles/tokens.css'
import '../styles/typography.css'
import '../styles/base.css'
import { App } from '../App'

const style = document.createElement('style')
style.textContent = `html,body{background:#2d2d2d}#root{max-width:402px;margin:0 auto;min-height:100dvh;box-shadow:0 0 0 1px #4a4a4a}@media (min-width:500px) and (min-height:860px){#root{--app-h:812px;width:402px;height:812px;min-height:0;margin:24px auto;overflow:auto}}`
document.head.appendChild(style)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MemoryRouter initialEntries={['/report/step?n=1']}>
      <App />
    </MemoryRouter>
  </StrictMode>,
)
