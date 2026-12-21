/* Programma delle schermate WIP (21 dic 2026), dai mock del decisore «Settimana del programma»
   (lista22, challenge15, fine14, chiusura21, core15). Ogni settimana di Outer e Inner:
   2 lezioni (8 min), Exposure 15 minuti al giorno (obiettivo 5 giorni su 7) e una challenge
   dal vivo. Titoli e challenge dal doc «Abstand – Lezioni: titoli, descrizioni e prime lezioni».
   Core: video della settimana (uguale per tutti) + Exposure 5 minuti al giorno; i video usciti
   restano nel catalogo Explore.
   Schermate WIP: si rivedono una per una (user flow, UI/UX, coerenza). */
import { resultKey, userProfile } from './payload'

export type Challenge = {
  title: string
  when: string
  what: string
  example: string
  why: string
  /* domanda dopo «I did it» e le tre risposte */
  question: string
  answers: [string, string, string]
}

export type ProgLesson = { number: string; title: string; minutes: number; description: string }

export type ProgWeek = {
  number: number
  title: string
  lessons: [ProgLesson, ProgLesson]
  exposure: string
  challenge: Challenge
}

export type ProgModule = {
  id: 'outer' | 'inner'
  title: string
  description: string
  ring: 'outer' | 'inner'
  weeks: ProgWeek[]
}

const L = (number: string, title: string, description: string): ProgLesson => ({ number, title, minutes: 8, description })

export const OUTER: ProgModule = {
  id: 'outer',
  title: 'Outer',
  ring: 'outer',
  description: 'Learn to recognise other people’s emotions without your face reacting to them.',
  weeks: [
    {
      number: 1,
      title: 'The mechanism',
      lessons: [
        L('01', 'Your face, as others read it', 'When someone near you feels a strong emotion, your face reacts in a fraction of a second, before you have chosen anything. The people around you take that reaction as your answer, and the conversation follows it.'),
        L('02', 'How the face is trained', 'Holding your face still by force does not work: the effort shows. A face which meets other people’s emotions again and again reacts less each time. This lesson explains what Exposure changes in your face, and how you will notice the difference.'),
      ],
      exposure: 'Videos of all five emotions',
      challenge: {
        title: 'Noticing your face react',
        when: 'The first time this week someone you are talking to feels something strongly.',
        what: 'Notice the moment your face reacts, before you have chosen anything. Noticing it afterwards counts.',
        example: 'A colleague complains about a meeting that ran late, and you realise you are already frowning with her.',
        why: 'This week’s lessons are about the reaction itself and how others read it. This challenge asks you to notice that reaction in your own week.',
        question: 'Which emotion was it?',
        answers: ['A pleasant one', 'An unpleasant one', 'I’m not sure'],
      },
    },
    {
      number: 2,
      title: 'Euphoria and rage',
      lessons: [
        L('03', 'Euphoria: smiling along', 'When a room laughs, you often laugh with it before you know what the joke was. This lesson looks at how other people’s joy reaches your face, and what they conclude when they see you smile.'),
        L('04', 'Rage: the apologetic look', 'When someone is angry with you, your face often reacts with a look that seems to apologise, even when you have done nothing wrong. The angry person takes that look as a sign that they are right.'),
      ],
      exposure: 'Videos of euphoria and rage',
      challenge: {
        title: 'Euphoria and rage in conversation',
        when: 'The first time this week someone you are talking to is delighted or annoyed.',
        what: 'Stay in the conversation until they have finished, without changing the subject, and name to yourself what they feel.',
        example: 'A friend complains at length about a rude waiter. You let him finish and think: this is anger.',
        why: 'This week’s lessons are about euphoria and rage. Staying with them in person continues the work Exposure does every day.',
        question: 'Which emotion was it?',
        answers: ['Euphoria', 'Rage', 'Something else'],
      },
    },
    {
      number: 3,
      title: 'Despair and revulsion',
      lessons: [
        L('05', 'Despair: sympathy read as a promise', 'When someone near you is in despair, your face softens before they have finished speaking. They read in it that you will help, before you have decided whether you will.'),
        L('06', 'Revulsion: a look taken as agreement', 'When someone near you is repelled by a dish, a place or a person, your face reacts within a moment. To them, your expression says you agree, though you have not formed your own opinion yet.'),
      ],
      exposure: 'Videos of despair and revulsion',
      challenge: {
        title: 'Despair and revulsion in person',
        when: 'The first time this week someone you are talking to is low about something, or disgusted by something.',
        what: 'Stay in the conversation until they have finished, without changing the subject, and name to yourself what they feel.',
        example: 'A friend is down because the flat she wanted went to someone else. You stay, and think: this is despair.',
        why: 'This week’s lessons are about despair and revulsion, two emotions it is easy to look away from.',
        question: 'Which emotion was it?',
        answers: ['Despair', 'Revulsion', 'Something else'],
      },
    },
    {
      number: 4,
      title: 'Panic, close up',
      lessons: [
        L('07', 'Panic: alarm that spreads', 'One frightened face, and the people around it start looking for the danger. Your face shows alarm before you know whether there is any danger, and the next person sees it on you.'),
        L('08', 'Five emotions, close up', 'Watching someone’s emotion is different from being its target. When a person is furious with you, or desperate for your help, your face reacts faster, and they read it at once. This lesson looks at all five emotions when they are aimed at you.'),
      ],
      exposure: 'Videos of all five, close up',
      challenge: {
        title: 'Panic that spreads',
        when: 'The first time this week someone near you is in a rush, or worried that something has gone wrong.',
        what: 'Stay with them while they tell you, and name to yourself what they feel before you look for the problem yourself.',
        example: 'Your flatmate cannot find her keys and is late for work. You think: this is panic, and only then help her look.',
        why: 'This week’s lessons are about panic, the emotion that moves fastest from one person to the next.',
        question: 'Which emotion was it?',
        answers: ['Panic', 'Something else', 'I’m not sure'],
      },
    },
  ],
}

export const INNER: ProgModule = {
  id: 'inner',
  title: 'Inner',
  ring: 'inner',
  description: 'Learn to base your decisions on facts, not on how others feel.',
  weeks: [
    {
      number: 1,
      title: 'The mechanism',
      lessons: [
        L('01', 'The body behind a decision', 'When another person’s emotion reaches you, your body responds before you notice, and no one sees the response. That response can make you give in, hold back or keep your distance, and the decision that follows is no longer only yours.'),
        L('02', 'How the body is trained', 'Telling yourself to stay calm does not reach a body that has already responded. What changes it is meeting other people’s emotions at moments when you do not have to act on them. This lesson explains why Exposure asks nothing of you, and why that is what works.'),
      ],
      exposure: 'Videos of all five emotions',
      challenge: {
        title: 'Looking back at a decision',
        when: 'After the first conversation this week in which you decided something while the other person felt something strongly.',
        what: 'Think back to that decision. Ask yourself whether you would have decided the same if they had been calm.',
        example: 'A friend, excited, asked you to join a concert next month, and you said yes on the spot. That evening you ask yourself: would I have said yes if she had asked calmly?',
        why: 'This week’s lessons show that the body reacts before you decide. Looking back at one decision shows you a moment when that happened.',
        question: 'Would you have decided the same?',
        answers: ['Yes', 'Partly', 'No'],
      },
    },
    {
      number: 2,
      title: 'Euphoria and rage',
      lessons: [
        L('03', 'Euphoria: agreeing too soon', 'Pleasant emotions sway you as much as the others. When a friend is thrilled by an idea, you tend to agree before you have asked what it involves.'),
        L('04', 'Rage: conceding to anger', 'People concede more to someone who is angry. Your body responds to the anger before you have weighed the argument.'),
      ],
      exposure: 'Videos of euphoria and rage',
      challenge: {
        title: 'An excited or angry request',
        when: 'The first time this week someone asks you for something while angry or excited.',
        what: 'Give the answer you would have given if they had asked calmly, and give it straight away.',
        example: 'A colleague, annoyed about a delay, asks you to finish his report before yours. Asked calmly, you would have said no, so you say no, kindly, now.',
        why: 'This week’s lessons are about euphoria and rage. When someone asks you for something, your body’s reaction to their excitement or anger can become your answer.',
        question: 'Was the answer your own?',
        answers: ['Yes', 'Partly', 'No'],
      },
    },
    {
      number: 3,
      title: 'Despair and revulsion',
      lessons: [
        L('05', 'Despair: rearranging your plans', 'Someone else’s despair reaches your body, and you try to make them feel better. You cancel your plans, take on their work, or go back on a choice you had already made.'),
        L('06', 'Revulsion: harsher judgements', 'When someone near you is repelled by a person or a place, your body responds too, and your own judgements become harsher.'),
      ],
      exposure: 'Videos of despair and revulsion',
      challenge: {
        title: 'Plans and judgements',
        when: 'The first time this week someone who is low or disgusted asks you to change a plan, or expects you to agree with them.',
        what: 'Decide on the facts, as you would have before they spoke, and decide straight away.',
        example: 'The evening before an exam, a friend calls, upset about a row with her flatmate, and asks you to come over. If she had asked calmly, you would have said you need to study. So you say it now, and offer to call her tomorrow.',
        why: 'This week’s lessons are about despair and revulsion, which change plans and make judgements harsher.',
        question: 'Was the decision your own?',
        answers: ['Yes', 'Partly', 'No'],
      },
    },
    {
      number: 4,
      title: 'Panic, at full strength',
      lessons: [
        L('07', 'Panic: hurried decisions', 'When someone panics, everything starts to feel urgent. Your body speeds up, and you decide on their timetable rather than yours.'),
        L('08', 'Five emotions, at full strength', 'Some emotions come with a request. Your body responds to the emotion while you are still deciding what to say. This lesson looks at answering the question itself, as you would if it had been asked calmly.'),
      ],
      exposure: 'Videos of all five, close up',
      challenge: {
        title: 'A decision rushed by panic',
        when: 'The first time this week someone in a hurry wants a decision from you now.',
        what: 'Decide when you would have decided with no one rushing you. If the facts make it urgent, decide now.',
        example: 'A colleague insists the slides must go out tonight. Nothing has changed except his hurry, and you would send them tomorrow morning, so you say: tomorrow at nine.',
        why: 'This week’s lessons are about panic, which makes every decision feel urgent.',
        question: 'Was the decision your own?',
        answers: ['Yes', 'Partly', 'No'],
      },
    },
  ],
}

/* Core (frase approvata da David, 20 dic) */
export const CORE_DESCRIPTION = 'Train both boundaries together, so they keep holding in the hardest situations.'

/* Il primo modulo del percorso del profilo (Absolute inizia da Core). */
export function demoModule(): ProgModule {
  return userProfile() === 2 ? INNER : OUTER
}
export function startsWithCore() {
  return userProfile() === 1
}

/* Teaser della prima lezione di ogni modulo (i video ~50 s di Chiara). */
export const TEASERS = {
  outer: { src: 'video/lezioni/outer-01.mp4', poster: 'video/lezioni/outer-01.webp', captions: 'video/lezioni/outer-01.vtt' },
  inner: { src: 'video/lezioni/inner-01.mp4', poster: 'video/lezioni/inner-01.webp', captions: 'video/lezioni/inner-01.vtt' },
  core: { src: 'video/lezioni/core-01.mp4', poster: 'video/lezioni/core-01.webp', captions: 'video/lezioni/core-01.vtt' },
} as const

/* ---------- Stato della demo (nella scheda del browser: ricaricando resta, con un nuovo QR si riparte) ----------
   Si parte il lunedì della settimana 1. ?demo=w2 nella lista mette lo stato dei mock:
   settimana 1 fatta, settimana 2 giovedì, lezione 03 fatta, Exposure 3 giorni. */
type State = {
  week: number
  today: number // 0 = lunedì
  lessons: Set<string>
  exposure: Record<number, number[]> // giorni fatti per settimana
  challenges: Record<number, string | true> // risposta o true
  weekSeen: Set<number> // chiusura della settimana già mostrata
}

const state: State = { week: 1, today: 0, lessons: new Set(), exposure: {}, challenges: {}, weekSeen: new Set() }
const justDone = new Set<string>()

const DEMO_KEY = 'abstand-demo'

function save() {
  try {
    sessionStorage.setItem(
      DEMO_KEY,
      JSON.stringify({ ...state, key: resultKey(), lessons: [...state.lessons], weekSeen: [...state.weekSeen], justDone: [...justDone] }),
    )
  } catch {
    /* senza memoria del browser lo stato vale solo finché la pagina resta aperta */
  }
}

/* All'avvio (main.tsx), dopo aver letto il QR. */
export function restoreDemo(newScan: boolean) {
  try {
    if (newScan) return sessionStorage.removeItem(DEMO_KEY)
    const s = JSON.parse(sessionStorage.getItem(DEMO_KEY) ?? 'null')
    if (s?.key !== resultKey()) return
    Object.assign(state, {
      week: s.week,
      today: s.today,
      lessons: new Set(s.lessons),
      exposure: s.exposure,
      challenges: s.challenges,
      weekSeen: new Set(s.weekSeen),
    })
    s.justDone.forEach((n: string) => justDone.add(n))
  } catch {
    /* stato illeggibile: si parte dall'inizio */
  }
}

export function demoPreset(name: string | null) {
  if (name === 'w2') {
    Object.assign(state, {
      week: 2,
      today: 3,
      lessons: new Set(['01', '02', '03']),
      exposure: { 1: [0, 1, 2, 4, 5], 2: [0, 1, 2] },
      challenges: { 1: true },
      weekSeen: new Set([1]),
    })
  }
  /* settimana 1, giovedì: lezioni fatte, Exposure 3 giorni, manca la challenge */
  if (name === 'w1') {
    Object.assign(state, { week: 1, today: 3, lessons: new Set(['01', '02']), exposure: { 1: [0, 1, 2] }, challenges: {}, weekSeen: new Set() })
  }
  if (name === 'start') Object.assign(state, { week: 1, today: 0, lessons: new Set(), exposure: {}, challenges: {}, weekSeen: new Set() })
}

export const demo = {
  get week() { return state.week },
  get today() { return state.today },
  lessonDone: (n: string) => state.lessons.has(n),
  markLesson: (n: string) => { state.lessons.add(n); save() },
  exposureDays: (w: number) => state.exposure[w] ?? [],
  markExposureToday: () => {
    const d = state.exposure[state.week] ?? []
    if (!d.includes(state.today)) state.exposure[state.week] = [...d, state.today]
    save()
  },
  challenge: (w: number) => state.challenges[w],
  markChallenge: (w: number, answer: string | true) => { state.challenges[w] = answer; save() },
  weekComplete: (m: ProgModule, w: number) => {
    const wk = m.weeks[w - 1]
    return wk.lessons.every((l) => state.lessons.has(l.number)) && state.challenges[w] !== undefined
  },
  weekSeen: (w: number) => state.weekSeen.has(w),
  markWeekSeen: (w: number) => { state.weekSeen.add(w); save() },
  /* Continue nella chiusura: lunedì della settimana dopo */
  advanceWeek: () => { state.week += 1; state.today = 0; justDone.clear(); save() },
}

/* Una lezione è disponibile se la settimana è aperta e la lezione prima è fatta da almeno un
   giorno: nella demo la lezione dopo resta «Available tomorrow» (deciso da David, 21 dic: le
   lezioni si vedono nell'elenco ma si sbloccano a tempo, non si blocca il player). */
/* Solo la prima lezione di ogni modulo ha il suo video: le altre si vedono nell'elenco ma non si
   aprono (David, 22 dic). */
export const lessonReady = (n: string) => n === '01'

export function lessonState(m: ProgModule, n: string): 'done' | 'open' | 'tomorrow' | 'later' {
  if (state.lessons.has(n)) return 'done'
  const all = m.weeks.flatMap((w) => w.lessons)
  const i = all.findIndex((l) => l.number === n)
  const week = Math.floor(i / 2) + 1
  if (week > state.week) return 'later'
  if (i === 0 || state.lessons.has(all[i - 1].number)) {
    /* la lezione prima fatta oggi: questa si apre domani */
    return !lessonReady(n) || justDone.has(all[i - 1]?.number ?? '') ? 'tomorrow' : 'open'
  }
  return 'tomorrow'
}
export function markLessonToday(n: string) { state.lessons.add(n); justDone.add(n); save() }

export const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
