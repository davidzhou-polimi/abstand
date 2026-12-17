import { NavLink } from 'react-router'
import { Icon, type IconName } from './Icon'
import styles from './BottomNav.module.css'

/* Componente Figma «Menu in basso» (Componenti nuovi, 1672:8366): quattro voci del Lexicon.
   Voce attiva = testo pieno e pallino 4 × 4 radius/xs sotto l'etichetta, niente forme dietro.
   Fondo «light» = canvas con filo in alto 0,5; «video» = sopra il feed di Exposure, senza fondo
   piatto né filo, con una sfumatura verso color/background/inverse che parte space/48 più in alto. */
export type NavItem = 'programme' | 'exposure' | 'report' | 'membership'

const ITEMS: { id: NavItem; label: string; to: string }[] = [
  { id: 'programme', label: 'Programme', to: '/training' },
  { id: 'exposure', label: 'Exposure', to: '/exposure' },
  { id: 'report', label: 'Report', to: '/report' },
  { id: 'membership', label: 'Membership', to: '/profile' },
]

type Props = { active: NavItem; tone?: 'light' | 'dark' | 'video' }

export function BottomNav({ active, tone = 'light' }: Props) {
  return (
    <nav className={`${styles.nav} ${styles[tone]}`} aria-label="Main">
      {ITEMS.map((item) => (
        <NavLink
          key={item.id}
          to={item.to}
          className={`${styles.item} ${item.id === active ? styles.active : ''}`}
          aria-current={item.id === active ? 'page' : undefined}
        >
          <Icon name={item.id as IconName} />
          <span className="t-label-small">{item.label}</span>
          <span className={styles.dot} aria-hidden="true" />
        </NavLink>
      ))}
    </nav>
  )
}
