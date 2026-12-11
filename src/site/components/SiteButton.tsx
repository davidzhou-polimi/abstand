import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowIcon } from './ArrowIcon'
import styles from './SiteButton.module.css'

/* Componenti Figma «Base / Pulsante» (variant="filled") e «Base / Pulsante contorno» (variant="outline").
   Nel sito le istanze sono larghe quanto il contenuto, con 24 px tra testo e freccia. */
type Props = {
  children: ReactNode
  to: string
  variant?: 'filled' | 'outline'
}

export function SiteButton({ children, to, variant = 'filled' }: Props) {
  return (
    <Link to={to} className={`${styles.button} ${styles[variant]} t-label-large`}>
      <span>{children}</span>
      <span className={styles.icon}>
        <ArrowIcon />
      </span>
    </Link>
  )
}
