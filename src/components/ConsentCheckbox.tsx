import type { ReactNode } from 'react'
import { Icon } from './Icon'
import styles from './ConsentCheckbox.module.css'

/* Componente Figma «Modulo / Consenso» (682:2172): casella 20 × 20 con fondo
   color/background/surface, bordo 1 px color/border/strong e raggio radius/sm, testo Body/Small.
   Spuntata: fondo color/action/primary con «Icona 24 / Spunta» in color/action/on-primary. */
type Props = {
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode
}

export function ConsentCheckbox({ checked, onChange, children }: Props) {
  return (
    <label className={styles.row}>
      <input
        type="checkbox"
        className={styles.input}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className={`${styles.box} ${checked ? styles.checked : ''}`} aria-hidden="true">
        {checked && <Icon name="check" size={16} />}
      </span>
      <span className={`${styles.text} t-body-small`}>{children}</span>
    </label>
  )
}
