import { Logo } from '../site/components/Logo'
import styles from './AppHeader.module.css'

/* «Testata · Abstand» delle schermate del percorso iniziale: logotipo (lo stesso disegno
   del sito, alto 8,736 come l'istanza a scala 12/16) e a destra il nome della schermata
   in Overline. Alta 44, filo in basso da 0,5 px color/border/default (sul fondo scuro
   color/border/subtle), senza fondo: la griglia ci passa sotto.
   inset="grid": margini 36 (space/32 + 4), come sulle schermate con la griglia
   («Test result», «Onboarding complete»); inset="j": testi a 20 (space/20) come nelle
   versioni J/K/L; altrimenti 24. */
type Props = {
  label: string
  inset?: 'grid' | 'page' | 'j'
}

export function AppHeader({ label, inset = 'page' }: Props) {
  return (
    <header className={`${styles.header} ${inset === 'grid' ? styles.grid : ''} ${inset === 'j' ? styles.j : ''}`}>
      <Logo height={8.736} />
      <p className={`${styles.label} t-overline`}>{label}</p>
    </header>
  )
}
