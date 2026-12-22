import type { CSSProperties } from 'react'
import arrowRight from '../assets/icons/arrow-right.svg'
import arrowLeft from '../assets/icons/arrow-left.svg'
import arrowDiagonal from '../assets/icons/arrow-diagonal.svg'
import close from '../assets/icons/close.svg'
import menu from '../assets/icons/menu.svg'
import check from '../assets/icons/check.svg'
import lock from '../assets/icons/lock.svg'
import play from '../assets/icons/play.svg'
import volume from '../assets/icons/volume.svg'
import fullscreen from '../assets/icons/fullscreen.svg'
import fullscreenExit from '../assets/icons/fullscreen-exit.svg'
import rewind10 from '../assets/icons/rewind-10.svg'
import forward10 from '../assets/icons/forward-10.svg'
import settings from '../assets/icons/settings.svg'
import pause from '../assets/icons/pause.svg'
import volumeOff from '../assets/icons/volume-off.svg'
import lessonComplete from '../assets/icons/lesson-complete.svg'
import programme from '../assets/icons/programme.svg'
import exposure from '../assets/icons/exposure.svg'
import report from '../assets/icons/report.svg'
import membership from '../assets/icons/membership.svg'
/* Icone approvate da David il 21 dic (web-app/icone/svg). */
import challenge from '../assets/icons/challenge.svg'
import save from '../assets/icons/save.svg'
import transcript from '../assets/icons/transcript.svg'
import download from '../assets/icons/download.svg'
import captions_off from '../assets/icons/captions-off.svg'
import captions_on from '../assets/icons/captions-on.svg'
import search from '../assets/icons/search.svg'
import plus from '../assets/icons/plus.svg'
import minus from '../assets/icons/minus.svg'
import chevron_down from '../assets/icons/chevron-down.svg'
import chevron_right from '../assets/icons/chevron-right.svg'

/* Set Figma «Icona 24 / …» della pagina «Web app · v2.0». La forma è quella dell'SVG,
   il colore quello del testo (currentColor), come le istanze in Figma che seguono il colore del testo. */
const ICONS = {
  'arrow-right': arrowRight,
  'arrow-left': arrowLeft,
  'arrow-diagonal': arrowDiagonal,
  close,
  menu,
  check,
  lock,
  play,
  volume,
  'volume-off': volumeOff,
  pause,
  fullscreen,
  'fullscreen-exit': fullscreenExit,
  'rewind-10': rewind10,
  'forward-10': forward10,
  settings,
  /* menu in basso (Componenti nuovi, 18 dic) */
  programme,
  exposure,
  report,
  membership,
  /* 48 × 48, «Lezione completata · spunta» */
  'lesson-complete': lessonComplete,
  'challenge': challenge,
  'save': save,
  'transcript': transcript,
  'download': download,
  'captions-off': captions_off,
  'captions-on': captions_on,
  'search': search,
  'plus': plus,
  'minus': minus,
  'chevron-down': chevron_down,
  'chevron-right': chevron_right,
}

export type IconName = keyof typeof ICONS

type Props = { name: IconName; size?: number; className?: string }

export function Icon({ name, size = 24, className }: Props) {
  return (
    <span
      className={`icon ${className ?? ''}`}
      aria-hidden="true"
      style={{ '--icon': `url("${ICONS[name]}")`, width: size, height: size } as CSSProperties}
    />
  )
}
