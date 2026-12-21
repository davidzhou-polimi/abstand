import type { ReactNode } from 'react'
import outer from '../../assets/sand/outer-ring-clean.webp'
import core from '../../assets/sand/core-ring.webp'
import s from './Cover.module.css'

/* Copertina unica delle schermate WIP (David, 21 dic: «sistematizzare le cover, tutte allo
   stesso livello»): l'anello di sabbia tagliato in alto che sfuma, poi il titolo sopra la
   sfumatura. Stessa altezza, stessa posizione dell'immagine e stessa sfumatura (più in alto
   di prima) su lista, Core, challenge, fine lezione e chiusure, chiare e scure. */
type Props = { ring?: 'outer' | 'core'; tone?: 'light' | 'dark'; plate?: string; children: ReactNode }

export function Cover({ ring = 'outer', tone = 'light', plate, children }: Props) {
  return (
    <>
      <div className={`${s.hero} ${tone === 'dark' ? s.dark : ''} ${ring === 'core' ? s.core : ''} ${plate ? s.plate : ''}`} aria-hidden="true">
        <img src={plate ?? (ring === 'core' ? core : outer)} alt="" />
      </div>
      <div className={s.top}>{children}</div>
    </>
  )
}
