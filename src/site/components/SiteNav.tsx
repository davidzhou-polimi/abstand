import { Link } from 'react-router'
import { Logo } from './Logo'
import { SiteButton } from './SiteButton'
import { SiteLink } from './SiteLink'
import styles from './SiteNav.module.css'

/* Componente Figma «Sito / Navigazione». Tono Chiaro su fondo chiaro, Scuro sopra fondi scuri. */
export const menu = [
  { to: '/how-it-works', label: 'How it works' },
  { to: '/programme', label: 'Programme' },
  { to: '/research', label: 'Research' },
  { to: '/our-mission', label: 'Our mission' },
  { to: '/about-us', label: 'About us' },
]

export function SiteNav({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return (
    <header className={styles.nav} data-tone={tone}>
      <Link to="/" className={styles.logo}>
        <Logo />
      </Link>
      <nav aria-label="Main">
        <ul className={styles.items}>
          {menu.map((item) => (
            <li key={item.to}>
              <SiteLink to={item.to}>{item.label}</SiteLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.actions}>
        <SiteLink to="/log-in">Log in</SiteLink>
        <SiteButton to="/book">Book your assessment</SiteButton>
      </div>
    </header>
  )
}
