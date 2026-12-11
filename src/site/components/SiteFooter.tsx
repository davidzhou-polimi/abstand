import { Link } from 'react-router'
import { Logo } from './Logo'
import styles from './SiteFooter.module.css'

/* Componente Figma «Sito / Footer». */
const columns = [
  {
    title: 'Explore',
    links: [
      { to: '/how-it-works', label: 'How it works' },
      { to: '/programme', label: 'Programme' },
      { to: '/research', label: 'Research' },
      { to: '/our-mission', label: 'Our mission' },
      { to: '/#stories', label: 'Member stories' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/about-us', label: 'About us' },
      { to: '/#press', label: 'Press' },
      { to: '/careers', label: 'Careers' },
      { to: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Members',
    links: [
      { to: '/book', label: 'Book your assessment' },
      { to: '/log-in', label: 'Log in' },
      { to: '/how-it-works#faq', label: 'FAQ' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        <div className={styles.brand}>
          <Link to="/" className={styles.logo}>
            <Logo height={12} />
          </Link>
          {/* senza «Abstand» davanti: la parola è già nel logotipo sopra */}
          <p className="t-label-large">Center for Cognitive Development</p>
          <p className={`t-body-small ${styles.secondary}`}>
            Rämistrasse 101, 8001 Zürich
            <br />
            Since 1992
          </p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} className={styles.column} aria-label={col.title}>
            <p className={`t-overline ${styles.secondary}`}>{col.title}</p>
            <ul>
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className={`t-label-default ${styles.link}`}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className={`t-caption ${styles.legal}`}>
        <span>© 2026 Abstand AG</span>
        <span>Privacy · Terms · Imprint</span>
      </div>
    </footer>
  )
}
