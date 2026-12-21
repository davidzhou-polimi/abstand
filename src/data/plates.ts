/* Piatti di sabbia dei quattro profili, disegnati con la libreria della sabbia (disco pieno
   neutral/900, senza tacche né etichette). Provvisori: poi il piatto verrà dai dati del QR. */
import absolute from '../assets/piatti/absolute.webp'
import disguised from '../assets/piatti/disguised.webp'
import dramatic from '../assets/piatti/dramatic.webp'
import exposed from '../assets/piatti/exposed.webp'
import type { ProfileId } from './profiles'

export const PLATES: Record<ProfileId, string> = { 1: absolute, 2: disguised, 3: dramatic, 4: exposed }
