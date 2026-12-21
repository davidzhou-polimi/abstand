import type { ReactNode } from 'react'
import type { ProfileId } from '../data/profiles'
import { INNER_DOTS, OPEN, OUTER_DOTS } from './ProfileRings'

/* Icone del percorso in «Your programme» (decisore «Settimana del programma», giro 23, A «la
   linea», scelta di David 21 dic): gli anelli semplificati, 24 × 24. Nel modulo è spesso l'anello
   che si allena; Absolute ha tutti e due gli anelli pieni. */
export type PathIcon = 'outer' | 'inner' | 'core' | 'absolute'

function Rings({ children, box }: { children: ReactNode; box: string }) {
  return (
    <svg width={24} height={24} viewBox={box} fill="none" stroke="currentColor" aria-hidden="true">
      {children}
    </svg>
  )
}

export function ModuleRings({ name }: { name: PathIcon }) {
  const outer = name === 'outer' || name === 'absolute' ? 1.5 : 0.5
  const inner = name === 'inner' || name === 'absolute' ? 1.5 : 0.5
  const full = name === 'core' || name === 'absolute'
  return (
    <Rings box="0 0 24.4 24.4">
      <circle cx={12.2} cy={12.2} r={11.45} strokeWidth={outer} />
      <circle cx={12.2} cy={12.2} r={5.86} strokeWidth={inner} />
      {full ? <circle cx={12.2} cy={12.2} r={2} fill="currentColor" stroke="none" /> : <circle cx={12.2} cy={12.2} r={1.15} strokeWidth={0.5} />}
    </Rings>
  )
}

/* Il simbolo del profilo a 24: tratto più spesso, perché da piccolo non sparisca. */
export function ProfileRingsSmall({ profile }: { profile: ProfileId }) {
  const { outer, inner } = OPEN[profile]
  return (
    <Rings box="0 0 132 132">
      {outer ? <path d={OUTER_DOTS} strokeWidth={9} strokeLinecap="round" /> : <circle cx={66} cy={66} r={62} strokeWidth={7} />}
      {inner ? <path d={INNER_DOTS} strokeWidth={9} strokeLinecap="round" /> : <circle cx={66} cy={66} r={36.5} strokeWidth={7} />}
      <circle cx={66} cy={66} r={10} fill="currentColor" stroke="none" />
    </Rings>
  )
}
