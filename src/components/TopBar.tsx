import { Link } from 'react-router'
import { Logo } from '../site/components/Logo'
import { Icon } from './Icon'
import styles from './TopBar.module.css'

/* Componente Figma «Barra in alto / Allenamento»: a sinistra il logotipo (alto 8,736, come
   nella testata) o la freccia indietro («Dettaglio»); al centro l'etichetta Label/Small;
   a destra il menu o la chiusura («Fine lezione»).
   Il menu per ora non si apre: il suo contenuto è ancora da progettare. */
type Left = { logo: true } | { back: string } | null
type Right = { menu: true } | { close: string; label: string } | null

type Props = {
  left: Left
  label: string
  right: Right
}

export function TopBar({ left, label, right }: Props) {
  return (
    <nav className={styles.bar}>
      <span className={`${styles.slot} ${styles.start}`}>
        {left && 'logo' in left && <Logo height={8.736} />}
        {left && 'back' in left && (
          <Link to={left.back} className={styles.icon} aria-label="Back">
            <Icon name="arrow-left" />
          </Link>
        )}
      </span>
      <p className={`${styles.label} t-label-small`}>{label}</p>
      <span className={`${styles.slot} ${styles.end}`}>
        {right && 'menu' in right && (
          <button type="button" className={`${styles.icon} ${styles.inert}`} aria-label="Menu" aria-disabled="true">
            <Icon name="menu" />
          </button>
        )}
        {right && 'close' in right && (
          <Link to={right.close} className={styles.icon} aria-label={right.label}>
            <Icon name="close" />
          </Link>
        )}
      </span>
    </nav>
  )
}
