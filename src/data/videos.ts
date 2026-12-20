/* Video di prova della web app: l'introduzione di ogni profilo (Intro … V3, 18 dic 2026: la V2 con 1,6 s di logotipo finale),
   compressa per il web (H.264 720p, video a 0,7 Mbit/s, audio AAC 128 kbit/s) in
   public/video. Si resta su MP4: WebM (VP9) su iPhone non è affidabile (17 dic).
   Finché non ci sono i video delle lezioni, anche il player delle lezioni mostra
   l'introduzione del profilo. Senza QR il profilo è quello del mock, Disguised. */
import { cabinResult } from './payload'
import type { ProfileId } from './profiles'

const FILES: Record<ProfileId, string> = {
  1: 'absolute',
  2: 'disguised',
  3: 'dramatic',
  4: 'exposed',
}

export type Video = {
  src: string
  /* Sottotitoli WebVTT, mostrati dentro il video */
  captions: string
  poster: string
}

export function introVideo(): Video {
  const name = FILES[cabinResult()?.profile ?? 2]
  const dir = `${import.meta.env.BASE_URL}video/`
  return {
    src: `${dir}intro-${name}.mp4`,
    captions: `${dir}intro-${name}.vtt`,
    poster: `${dir}intro-poster.webp`,
  }
}
