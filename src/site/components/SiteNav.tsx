import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Logo } from './Logo'
import { CloseIcon, MenuIcon } from './MenuIcons'
import { SiteButton } from './SiteButton'
import { SiteLink } from './SiteLink'
import styles from './SiteNav.module.css'

/* Componente Figma «Sito / Navigazione». Prende il tono della sezione che ha sotto:
   Scuro sopra la hero scura e la chiusura, Chiaro altrove. Sotto i 1100 px le voci
   passano in un menu che si apre. */
export const menu = [
  { to: '/how-it-works', label: 'How it works' },
  { to: '/programme', label: 'Programme' },
  { to: '/research', label: 'Research' },
  { to: '/our-mission', label: 'Our mission' },
  { to: '/about-us', label: 'About us' },
]

function useToneUnderNav(forced?: 'light' | 'dark') {
  const [tone, setTone] = useState<'light' | 'dark'>('light')
  const { pathname } = useLocation()
  useEffect(() => {
    if (forced) return
    let raf = 0
    const check = () => {
      raf = 0
      const nav = document.querySelector('header[data-site-nav]')
      const y = (nav?.getBoundingClientRect().bottom ?? 89) + 1
      const sections = document.querySelectorAll<HTMLElement>('main > section, footer')
      let t: 'light' | 'dark' = 'light'
      for (const s of sections) {
        const r = s.getBoundingClientRect()
        if (r.top <= y && r.bottom > y) {
          t = s.dataset.tone === 'dark' ? 'dark' : 'light'
          break
        }
      }
      setTone(t)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [pathname, forced])
  return forced ?? tone
}

export function SiteNav({ tone: forced }: { tone?: 'light' | 'dark' }) {
  const tone = useToneUnderNav(forced)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  return (
    <header className={styles.nav} data-tone={tone} data-site-nav data-open={open || undefined}>
      <Link to="/" className={styles.logo}>
        <Logo />
      </Link>
      <nav aria-label="Main" className={styles.menu} id="site-menu">
        <ul className={styles.items}>
          {menu.map((item) => (
            <li key={item.to}>
              <SiteLink to={item.to}>{item.label}</SiteLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.actions}>
        <span className={styles.login}>
          <SiteLink to="/log-in">Log in</SiteLink>
        </span>
        <SiteButton to="/book">Book your assessment</SiteButton>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
    </header>
  )
}
