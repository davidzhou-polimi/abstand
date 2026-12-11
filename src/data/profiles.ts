/* Profili emotivi. Il numero è quello di cabina/muting.py (PROFILE_NAME):
   1 non influenzato, 2 solo la pelle, 3 solo il volto, 4 pelle e volto.
   Testi dai frame «Test result — … · H Griglia alleggerita» della pagina «Web app · v2.0»;
   il simbolo (anelli aperti o chiusi) è in components/ProfileRings.
   Testi riscritti l'11 dic con le regole «How we write» del Brand book: descrizione = la scena
   (volto e corpo), chiusura = quale confine tiene e quale modulo lo allena, in forma parallela. */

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
      'Your face keeps its own expression and your body its own rhythm. The emotions around you reach you, and stop there.',
    closing: ['Both boundaries hold.', 'Core keeps them steady.'],
  },
  /* Figma 1101:10627 */
  2: {
    name: 'Disguised',
    description:
      'Your face stays calm, but your body tells another story. The emotions around you never show, yet your skin and heartbeat take them on.',
    closing: ['Your face holds, your body gives way.', 'Inner trains your body to hold.'],
  },
  /* Figma 1101:10685 */
  3: {
    name: 'Dramatic',
    description:
      'Your face tells an intense story while your body stays calm. The emotions around you show on your face more than you feel them.',
    closing: ['Your body holds, your face gives way.', 'Outer trains your face to hold.'],
  },
  /* Figma 1101:10569 */
  4: {
    name: 'Exposed',
    description:
      'Your face and your body tell the same story. The emotions around you show on your face and run through your body.',
    closing: ['Both boundaries give way.', 'Outer and Inner train them to hold.'],
  },
}
