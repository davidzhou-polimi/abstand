import { NavLink } from 'react-router'
import { Icon, type IconName } from './Icon'
import styles from './BottomNav.module.css'

/* Componente Figma «Menu in basso» (Componenti nuovi, 1672:8366): quattro voci del Lexicon.
   Voce attiva = testo pieno e pallino 4 × 4 radius/xs sotto l'etichetta, niente forme dietro.
   Fondo «light» = canvas con filo in alto 0,5; «video» = sopra il feed di Exposure, senza fondo
   piatto né filo, con una sfumatura verso color/background/inverse che parte space/48 più in alto.
   Report e Membership per ora si premono ma non aprono niente (David, 22 dic). */
export type NavItem = 'programme' | 'exposure' | 'report' | 'membership'

const ITEMS: { id: NavItem; label: string; to?: string }[] = [
  { id: 'programme', label: 'Programme', to: '/training' },
  { id: 'exposure', label: 'Exposure', to: '/exposure' },
  { id: 'report', label: 'Report' },
  { id: 'membership', label: 'Membership' },
]

type Props = { active: NavItem; tone?: 'light' | 'dark' | 'video' }

export function BottomNav({ active, tone = 'light' }: Props) {
  return (
    <nav className={`${styles.nav} ${styles[tone]}`} aria-label="Main">
      {ITEMS.map((item) => {
        const props = {
          className: `${styles.item} ${item.id === active ? styles.active : ''}`,
          'aria-current': item.id === active ? ('page' as const) : undefined,
        }
        const content = (
          <>
            <Icon name={item.id as IconName} />
            <span className="t-label-small">{item.label}</span>
            <span className={styles.dot} aria-hidden="true" />
          </>
        )
        return item.to ? (
          <NavLink key={item.id} to={item.to} {...props}>
            {content}
          </NavLink>
        ) : (
          <button key={item.id} type="button" {...props}>
            {content}
          </button>
        )
      })}
    </nav>
  )
}
