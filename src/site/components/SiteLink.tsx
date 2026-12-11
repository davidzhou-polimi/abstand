import { NavLink } from 'react-router'
import styles from './SiteLink.module.css'

/* Componente Figma «Sito / Link», Tipo = Menu: voce della navigazione.
   Nella pagina corrente (Selezionato = Sì) sotto l'etichetta c'è il quadratino del logo
   (4 × 4, raggio 1,6), come i pallini della griglia. */
export function SiteLink({ to, children }: { to: string; children: string }) {
  return (
    <NavLink to={to} className={({ isActive }) => `${styles.link} ${isActive ? styles.selected : ''} t-label-default`}>
      {children}
    </NavLink>
  )
}
