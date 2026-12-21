/* Profili emotivi. Il numero è quello di cabina/muting.py (PROFILE_NAME):
   1 non influenzato, 2 solo la pelle, 3 solo il volto, 4 pelle e volto.
   Struttura dai frame «Test result — … · H Griglia alleggerita» della pagina «Web app · v2.0»;
   testi riscritti il 17 dic 2026 sul doc «Abstand – Come scriviamo» e sul Resonance Model
   (§3 profili): la descrizione racconta il profilo, non l'Assessment (quello sta nel referto).
   Niente chiusura sopra il pulsante: David l'ha tolta nella versione J;
   il simbolo (anelli aperti o chiusi) è in components/ProfileRings. */

export type ProfileId = 1 | 2 | 3 | 4

/* Senza QR (web app aperta dal sito) si mostra Exposed in tutta l'app: è il profilo dei dati di
   esempio del referto. Prima il risultato e il video dicevano Disguised, la registrazione e il
   programma Exposed. */
export const DEFAULT_PROFILE: ProfileId = 4

export type Profile = {
  name: string
  description: string
}

export const PROFILES: Record<ProfileId, Profile> = {
  /* Figma 1101:10743 */
  1: {
    name: 'Absolute',
    description:
      'You see what others feel, and you recognise it. Then you decide what to do with it. Tears, anger and joy reach you without taking over your face or your body. What our members train for, you already have.',
  },
  /* Figma 1101:10627 */
  2: {
    name: 'Disguised',
    description:
      'Nothing shows. Your face stays composed when others cry, shout or celebrate, and most people read you as calm. Your body tells a different story: it reacts before you notice, and goes on reacting after the conversation is over.',
  },
  /* Figma 1101:10685 */
  3: {
    name: 'Dramatic',
    description:
      'What others feel shows on your face first, and your expression changes before you choose. Inside, your body stays steady. The reaction stays on the surface, where everyone can see it.',
  },
  /* Figma 1101:10569 */
  4: {
    name: 'Exposed',
    description:
      'Other people’s emotions reach you completely. They show on your face before you choose and move through your body before you notice. When someone near you is upset, their emotion decides for you: what you show, and what you do next.',
  },
}
