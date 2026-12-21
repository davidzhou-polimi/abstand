import { Logo } from '../site/components/Logo'
import styles from './AppHeader.module.css'

/* «Testata · Abstand» delle schermate del percorso iniziale: logotipo (lo stesso disegno
   del sito, alto 8,736 come l'istanza a scala 12/16) e a destra il nome della schermata
   in Overline. Alta 44, filo in basso da 0,5 px color/border/default (sul fondo scuro
   color/border/subtle), senza fondo: la griglia ci passa sotto.
   Margini space/20 su tutte le schermate, con o senza griglia (testi a 20 ovunque). */
type Props = {
  label: string
  /** Non più usato: i margini sono space/20 ovunque. */
  inset?: 'grid' | 'page' | 'j'
}

export function AppHeader({ label }: Props) {
  return (
    <header className={styles.header}>
      <Logo height={8.736} />
      <p className={`${styles.label} t-overline`}>{label}</p>
    </header>
  )
}
