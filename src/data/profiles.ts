/* Profili emotivi. Il numero è quello di cabina/muting.py (PROFILE_NAME):
   1 non influenzato, 2 solo la pelle, 3 solo il volto, 4 pelle e volto.
   Testi dai frame «Test result — … · H Griglia alleggerita» della pagina «Web app · v2.0»;
   il simbolo (anelli aperti o chiusi) è in components/ProfileRings. */

export type ProfileId = 1 | 2 | 3 | 4

export type Profile = {
  name: string
  description: string
  /* Le due righe sopra il pulsante. */
  closing: [string, string]
}

export const PROFILES: Record<ProfileId, Profile> = {
  /* Figma 1101:10743 */
  1: {
    name: 'Absolute',
    description:
      'Your body is calm and your expression is quiet. Inner activation and outward emotion are both low: you’ve reached Absolute. Now the focus is on maintaining this low-interference state.',
    closing: ['Keep the interference low.', 'Maintain the calm you’ve reached.'],
  },
  /* Figma 1101:10627 */
  2: {
    name: 'Disguised',
    description:
      'You seem unshakable on the outside, but inside your mind is racing. You’ve mastered your expressions, but your body doesn’t lie: heightened inner arousal reveals a constant effort to stay in control.',
    closing: ['It’s time to align what you show', 'with what you truly feel.'],
  },
  /* Figma 1101:10685 */
  3: {
    name: 'Dramatic',
    description:
      'Your face tells an intense story, while your body stays quiet. Strong outward expression meets low inner activation: the emotion you show is greater than the disturbance you feel inside.',
    closing: ['Look beyond the expression.', 'Reconnect with what you feel inside.'],
  },
  /* Figma 1101:10569 */
  4: {
    name: 'Exposed',
    description:
      'Your body and your face tell the same story. High inner activation meets strong outward expression: what you feel is visible. You are exposed inside and out, at your most vulnerable.',
    closing: ['Make space for what you feel.', 'Start by reducing the interference.'],
  },
}
