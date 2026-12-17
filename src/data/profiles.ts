/* Profili emotivi. Il numero è quello di cabina/muting.py (PROFILE_NAME):
   1 non influenzato, 2 solo la pelle, 3 solo il volto, 4 pelle e volto.
   Struttura dai frame «Test result — … · H Griglia alleggerita» della pagina «Web app · v2.0»;
   testi riscritti il 17 dic 2026 sul doc «Abstand – Come scriviamo» e sul Resonance Model
   (§3 profili, §6 moduli): descrizione = cosa hanno fatto volto e corpo durante l'Assessment,
   chiusura = da quale modulo parte il programma;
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
      'Throughout the assessment, what others felt left no trace on your face or in your body.',
    closing: ['Your programme is Core,', 'so both boundaries keep holding.'],
  },
  /* Figma 1101:10627 */
  2: {
    name: 'Disguised',
    description:
      'Throughout the assessment, your face stayed composed. Your body reacted to what others felt, before you noticed.',
    closing: ['Your programme starts with Inner,', 'the module that trains your body.'],
  },
  /* Figma 1101:10685 */
  3: {
    name: 'Dramatic',
    description:
      'Throughout the assessment, your body stayed steady. Your face reacted to what others felt, before you chose what to show.',
    closing: ['Your programme starts with Outer,', 'the module that trains your face.'],
  },
  /* Figma 1101:10569 */
  4: {
    name: 'Exposed',
    description:
      'Throughout the assessment, your face and your body both reacted to what others felt: your face before you chose what to show, your body before you noticed.',
    closing: ['Your programme starts with Outer,', 'then Inner, one boundary at a time.'],
  },
}
