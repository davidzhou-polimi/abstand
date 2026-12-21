/* Exposure (18 dic, decisioni di David): un feed di video brevi (1–3 minuti) di persone vere
   che provano emozioni forti, fatto dal Resonance report. Si scorre almeno quindici minuti al
   giorno, poi si può continuare. I video qui sono segnaposto: le immagini le mette David. */
export type Emotion = 'Euphoria' | 'Rage' | 'Despair' | 'Revulsion' | 'Panic'

export type Clip = { emotion: Emotion; seconds: number }

/* Più rabbia e disperazione: è un esempio di composizione presa da un referto. */
export const FEED: Clip[] = [
  { emotion: 'Euphoria', seconds: 95 },
  { emotion: 'Rage', seconds: 100 },
  { emotion: 'Despair', seconds: 72 },
  { emotion: 'Rage', seconds: 140 },
  { emotion: 'Panic', seconds: 125 },
  { emotion: 'Despair', seconds: 110 },
  { emotion: 'Revulsion', seconds: 64 },
  { emotion: 'Rage', seconds: 88 },
  { emotion: 'Despair', seconds: 150 },
  { emotion: 'Panic', seconds: 76 },
]

/* Giorno della settimana di Exposure e tempo già guardato oggi nella demo (3:40 → «11:20 left today»). */
export const EXPOSURE_DAY = { day: 3, of: 7 }
export const DAILY_SECONDS = 15 * 60
export const WATCHED_BEFORE = 220

/* La prima volta che si apre Exposure si vede la spiegazione: lo ricorda il browser. */
const SEEN_KEY = 'abstand-exposure-seen'
let seen = false
export const exposureSeen = () => {
  try {
    return seen || localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return seen
  }
}
export const markExposureSeen = () => {
  seen = true
  try {
    localStorage.setItem(SEEN_KEY, '1')
  } catch {
    /* senza memoria del browser vale solo per questa apertura */
  }
}

export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
