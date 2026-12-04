import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowIcon } from './ArrowIcon'
import styles from './TextLink.module.css'

/* Componente Figma «Sito / Link», Tipo = Freccia: testo e freccia a 8 px. */
export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className={`${styles.link} t-label-default`}>
      <span>{children}</span>
      <span className={styles.icon}>
        <ArrowIcon />
      </span>
    </Link>
  )
}
