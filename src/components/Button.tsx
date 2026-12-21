import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Icon } from './Icon'
import styles from './Button.module.css'

/* Componente Figma «Base / Pulsante» (682:2035): fondo color/action/primary, raggio radius/sm,
   testo Label/Large a sinistra e «Icona 24 / Freccia destra» a destra.
   tone="inverse": l'istanza sulle schermate scure («Onboarding complete»), fondo
   color/background/surface e testo color/text/primary. */
type Props = {
  children: ReactNode
  to?: string
  onClick?: () => void
  tone?: 'primary' | 'inverse'
  type?: 'button' | 'submit'
  disabled?: boolean
}

export function Button({ children, to, onClick, tone = 'primary', type = 'button', disabled }: Props) {
  const className = `${styles.button} ${styles[tone]} t-label-large`
  const content = (
    <>
      <span className={styles.label}>{children}</span>
      <Icon name="arrow-right" />
    </>
  )
  if (to) {
    return (
      <Link to={to} className={className} onClick={onClick}>
        {content}
      </Link>
    )
  }
  return (
    <button type={type} onClick={onClick} className={className} disabled={disabled}>
      {content}
    </button>
  )
}
