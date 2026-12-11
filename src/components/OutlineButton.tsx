import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Icon } from './Icon'
import styles from './OutlineButton.module.css'

/* Componente Figma «Pulsante contorno» (682:2044): fondo color/background/surface,
   bordo 1 px color/border/strong, raggio radius/sm, testo Label/Large e
   «Icona 24 / Freccia sinistra» a destra. */
type Props = {
  children: ReactNode
  to?: string
  onClick?: () => void
}

export function OutlineButton({ children, to, onClick }: Props) {
  const className = `${styles.button} t-label-large`
  const content = (
    <>
      <span className={styles.label}>{children}</span>
      <Icon name="arrow-left" />
    </>
  )
  if (to) {
    return (
      <Link to={to} className={className}>
        {content}
      </Link>
    )
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  )
}
