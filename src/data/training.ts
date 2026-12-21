/* Moduli del programma. Un modulo dura un mese: 4 settimane, ogni settimana 2 lezioni
   e 1 dose (lezioni 15 minuti; la dose è un feed di video brevi, 1–3 min, da scorrere almeno 15 minuti al giorno, poi si può continuare – David, 17 dic 23:07). Tre moduli, come gli anelli del simbolo: Outer (confine
   espressivo, il volto), Inner (confine fisiologico, il corpo) e Core (il mantenimento:
   li allena insieme perché continuino a reggere).
   Lezioni di teoria uguali per tutti; le dosi sono composte dal referto, come l'immunoterapia
   dopo il test allergologico: più emozioni su cui il volto (Outer) o il corpo (Inner) hanno
   ceduto (David, 17 dic 21:47). L'app non misura e non verifica niente, si verifica solo in
   cabina. Base speculativa approvata da David il 17 dic 2026, «le dosi»: le emozioni degli
   altri si trattano come un contagio e Abstand desensibilizza come con le allergie. Seme
   reale: una risposta si indebolisce allo stimolo ripetuto (repetition suppression).
   Salto inventato: con il calendario giusto (una dose al giorno, più forte ogni settimana,
   da lontano e poi da vicino) la risposta più piccola e più lenta resta. Si allenano
   quanto si reagisce e in quanto tempo (le due cose che la cabina misura). La lezione
   spiega il meccanismo di un'emozione e il suo effetto reale (modello EASI di Van Kleef:
   l'euforia fa dire sì, la rabbia ottiene concessioni, la disperazione cambia i piani, il
   disgusto indurisce i giudizi, il panico mette fretta); la dose si subisce e basta; il
   «dopo» è un controllo dal vivo: la decisione è quella che avresti preso comunque, subito.
   Settimane: meccanismo, euforia e rabbia, disperazione e disgusto, panico e dose piena
   (ordine delle emozioni: euphoria, rage, despair, revulsion, panic). Core: richiami.
   Testi nel doc «Abstand – Come scriviamo» (inglese britannico, «you»). */
import { cabinResult } from './payload'
import { completedLessons } from './progress'
import type { ProfileId } from './profiles'

export type LessonKind = 'lesson' | 'exercise'

export type Lesson = {
  /* 01–12 dentro il mese */
  number: string
  title: string
  kind: LessonKind
  minutes: number
  inThisLesson: string
  /* Solo per Exposure: «How it works» e «After Exposure». Le lezioni non li hanno più (David, 19 dic:
     la pagina della lezione è titolo, durata e «In this lesson»; cosa segue lo dice la fine della lezione). */
  whatYoullPractice?: string
  afterTheLesson?: string
  /* A capo del titolo nella scheda «Next lesson», dove Figma lo spezza a mano. */
  nextLessonLines?: string[]
}

export type Week = {
  number: number
  title: string
  lessons: Lesson[]
}

export type ModuleId = 'outer' | 'inner' | 'core'

export type Module = {
  id: ModuleId
  title: string
  /* La frase sotto il titolo nella schermata del programma */
  promise: string
  /* La stessa frase in due righe, sotto il titolo nella lista delle lezioni */
  description: [string, string]
  weeks: Week[]
  /* Core è il mantenimento: non insegna, ogni settimana dà esercizi ed extra facoltativi. */
  maintenance?: boolean
}

type Row = [LessonKind, string, string, string, string, string[]?]

const MINUTES = 15

function weeks(list: [string, Row[]][]): Week[] {
  return list.map(([title, rows], w) => ({
    number: w + 1,
    title,
    lessons: rows.map(([kind, lessonTitle, inThisLesson, whatYoullPractice, afterTheLesson, nextLessonLines], i) => ({
      number: String(w * 3 + i + 1).padStart(2, '0'),
      title: lessonTitle,
      kind,
      minutes: MINUTES,
      inThisLesson,
      whatYoullPractice: whatYoullPractice || undefined,
      afterTheLesson: afterTheLesson || undefined,
      nextLessonLines,
    })),
  }))
}

export const MODULES: Record<ModuleId, Module> = {
  outer: {
    id: 'outer',
    title: 'Outer',
    promise: 'Learn to recognise other people’s emotions without your face reacting to them.',
    description: ['Learn to recognise other people’s emotions', 'without your face reacting to them.'],
    weeks: weeks([
      ["THE MECHANISM", [
        ["lesson", "Your face, as others read it", "When someone near you feels a strong emotion, your face reacts in a fraction of a second, before you have chosen anything. The people around you take that reaction as your answer, and the conversation follows it.", "", ""],
        ["lesson", "How the face is trained", "Holding your face still by force does not work: the effort shows. Our research found that a face which meets other people’s emotions again and again reacts less each time. This lesson explains what Exposure changes in your face, and how you will notice the difference.", "", ""],
        ["exercise", "Exposure: all five, from a distance", "Short videos of real people feeling euphoria, rage, despair, revulsion and panic, at low intensity and from a distance, with more of the emotions your Resonance report marked.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "After a conversation today, ask yourself whether what your face showed was your choice."],
      ]],
      ["EUPHORIA AND RAGE", [
        ["lesson", "Euphoria: smiling along", "When a room laughs, you often laugh with it before you know what the joke was. This lesson looks at how other people’s joy reaches your face, and what they conclude when they see you smile.", "", ""],
        ["lesson", "Rage: the apologetic look", "When someone is angry with you, your face often reacts with a look that seems to apologise, even when you have done nothing wrong. The angry person takes that look as a sign that they are right.", "", ""],
        ["exercise", "Exposure: euphoria and rage", "Euphoria and rage, stronger and closer: laughter, cheering, a jaw clenched, a voice rising.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "At the end of the week, recall one moment when someone was excited or angry and your face stayed as you meant it to."],
      ]],
      ["DESPAIR AND REVULSION", [
        ["lesson", "Despair: sympathy read as a promise", "When someone near you is in despair, your face softens before they have finished speaking. They read in it that you will help, before you have decided whether you will.", "", ""],
        ["lesson", "Revulsion: a look taken as agreement", "When someone near you is repelled by a dish, a place or a person, your face reacts within a moment. To them, your expression says you agree, though you have not formed your own opinion yet.", "", ""],
        ["exercise", "Exposure: despair and revulsion", "Despair and revulsion, stronger and closer: eyes filling with tears, a voice breaking, someone recoiling at what they see.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "At the end of the week, recall one moment when someone was in despair or repelled and your face showed only what you meant it to."],
      ]],
      ["PANIC AND ALL FIVE", [
        ["lesson", "Panic: alarm that spreads", "One frightened face, and the people around it start looking for the danger. Your face shows alarm before you know whether there is any danger, and the next person sees it on you.", "", ""],
        ["lesson", "Five emotions, close up", "Watching someone’s emotion is different from being its target. When a person is furious with you, or desperate for your help, your face reacts faster, and they read it at once. This lesson looks at all five emotions when they are aimed at you.", "", ""],
        ["exercise", "Exposure: all five, close up", "All five emotions at full intensity, faces close up and looking straight at you: euphoria, rage, despair, revulsion, panic.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "Today, with someone close to you who is excited, angry or upset, notice whether your face shows only what you mean it to. Your next assessment will measure the rest."],
      ]],
    ]),
  },
  inner: {
    id: 'inner',
    title: 'Inner',
    promise: 'Learn to base your decisions on facts, not on how others feel.',
    description: ['Learn to base your decisions on facts,', 'not on how others feel.'],
    weeks: weeks([
      ["THE MECHANISM", [
        ["lesson", "The body behind a decision", "When another person’s emotion reaches you, your body responds before you notice, and no one sees the response. That response can make you give in, hold back or keep your distance, and the decision that follows is no longer only yours.", "", ""],
        ["lesson", "How the body is trained", "Telling yourself to stay calm does not reach a body that has already responded. What changes it is meeting other people’s emotions at moments when you do not have to act on them. This lesson explains why Exposure asks nothing of you, and why that is what works.", "", ""],
        ["exercise", "Exposure: all five, from a distance", "Short videos of real people in a room or on the phone, feeling euphoria, rage, despair, revulsion and panic, at low intensity and from a distance, with more of the emotions your Resonance report marked.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "When someone asks you something with emotion today, answer at once, as you would if they had asked calmly."],
      ]],
      ["EUPHORIA AND RAGE", [
        ["lesson", "Euphoria: agreeing too soon", "Pleasant emotions sway you as much as the others. When a friend is thrilled by an idea, you tend to agree before you have asked what it involves. This lesson looks at decisions carried along by someone else’s excitement.", "", ""],
        ["lesson", "Rage: conceding to anger", "We have found that people concede more to someone who is angry. Your body responds to the anger before you have weighed the argument. This lesson is about telling a concession made to the anger from one made to the argument.", "", ""],
        ["exercise", "Exposure: euphoria and rage", "Euphoria and rage, stronger and closer: a room cheering, a face reddening, a fist on the table.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "At the end of the week, recall one decision you made in front of someone excited or angry. Was it the one you would have made anyway?"],
      ]],
      ["DESPAIR AND REVULSION", [
        ["lesson", "Despair: rearranging your plans", "Someone else’s despair reaches your body, and you try to make them feel better. You cancel your plans, take on their work, or go back on a choice you had already made.", "", ""],
        ["lesson", "Revulsion: harsher judgements", "When someone near you is repelled by a person or a place, your body responds too. Our research shows that your own judgements then become harsher, even about things that have nothing to do with that person or place.", "", ""],
        ["exercise", "Exposure: despair and revulsion", "Despair and revulsion, stronger and closer: sobbing on the phone, a face in the hands, someone retching at what they see.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "At the end of the week, recall one moment when someone’s sadness or disgust could have changed what you did. Did it?"],
      ]],
      ["PANIC AND ALL FIVE", [
        ["lesson", "Panic: hurried decisions", "When someone panics, everything starts to feel urgent. A colleague rushes in: the deadline has moved, everything must go out today. Your body speeds up, and you decide on their timetable rather than yours.", "", ""],
        ["lesson", "Five emotions, at full strength", "Some emotions come with a request. A customer on the phone is furious and wants a refund today. Your flatmate has had a bad day and asks you to stay in with him tonight, though you had plans to go out. Your body responds to the emotion while you are still deciding what to say. This lesson looks at answering the question itself, as you would if it had been asked calmly.", "", ""],
        ["exercise", "Exposure: all five, close up", "All five emotions at full intensity, close up and speaking straight to you: euphoria, rage, despair, revulsion, panic.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "Today, make one decision with someone close to you exactly as you would have made it alone, at once. Your next assessment will measure the rest."],
      ]],
    ]),
  },
  core: {
    id: 'core',
    title: 'Core',
    promise: 'Train both boundaries together, so they keep holding in the hardest situations.',
    description: ['Train both boundaries together,', 'so they keep holding in the hardest situations.'],
    maintenance: true,
    weeks: weeks([
      ["HOLDING", [
        ["lesson", "When both hold", "When both boundaries hold, you see what others feel and recognise it, but it does not sway you. The core, the part of you that chooses what to show and what to do, is protected. This module keeps it that way.", "", ""],
        ["lesson", "Twice a week", "Boundaries that are not trained give way again over time: our research sees the first signs after about three months. Exposure twice a week prevents it, made from your latest Resonance report, for as long as you are a member.", "", ""],
        ["exercise", "Exposure: euphoria and rage", "Euphoria and rage at full intensity: faces close up, voices speaking straight to you.", "Once this week, on one of the days you chose. Short videos for at least fifteen minutes. There is nothing to do but watch.", "This week, notice one yes or one concession you gave someone excited or angry, and whether you would have given it anyway."],
      ]],
      ["WHEN REACTIONS RETURN", [
        ["lesson", "Small signs", "A boundary rarely gives way all at once. It starts in small ways: a smile before you chose it, a yes too fast, an apology you did not owe. Spot them early, and give Exposure to that emotion an extra day.", "", ""],
        ["lesson", "What others expect", "People expect certain reactions: the quick yes, the worried look, the apology. When they do not come, some will show their emotions more strongly. Exposure prepares you for that.", "", ""],
        ["exercise", "Exposure: despair and revulsion", "Despair and revulsion at full intensity: faces close up, voices speaking straight to you.", "Once this week, on one of the days you chose. Short videos for at least fifteen minutes. There is nothing to do but watch.", "This week, notice one judgement you shared with someone disgusted, or one favour you did for someone sad, and whether it was yours."],
      ]],
      ["UNDER LOAD", [
        ["lesson", "Crowded days", "Some days bring many emotions at once, like a family wedding. Do Exposure the day before, and plan where the emotions will run highest.", "", ""],
        ["lesson", "Messages and calls", "Emotions also arrive by voice and by text. A message in capitals reaches you as a raised voice does. Answer them as you would if the same words came calmly.", "", ""],
        ["exercise", "Exposure: panic", "Panic at full intensity: faces close up, voices speaking straight to you.", "Once this week, on one of the days you chose. Short videos for at least fifteen minutes. There is nothing to do but watch.", "This week, notice one moment when someone else’s hurry became yours."],
      ]],
      ["UNTIL THE NEXT ASSESSMENT", [
        ["lesson", "Back to the centre", "Every three months you return to the centre for a new Resonance Assessment. It measures what Exposure has changed: how much and how quickly your face and your body still react. There is nothing to prepare. From then on, Exposure is made from the new report.", "", ""],
        ["lesson", "A steady month", "Both boundaries hold as long as you keep up Exposure. Plan it until your next assessment, and add a day before the days you expect to be hardest.", "", ""],
        ["exercise", "Weekly Exposure: all five", "All five emotions at full intensity, faces close up and voices speaking straight to you: euphoria, rage, despair, revulsion, panic.", "Every week, on the other day you chose. Short videos for at least fifteen minutes. There is nothing to do but watch.", "Keep to it until your next assessment at the centre."],
      ]],
    ]),
  },
}

/* Moduli di ogni profilo, mese per mese (guida viva e schermate «Program» della riga H):
   Exposed fa Outer, Inner e poi Core; Disguised Inner e poi Core; Dramatic Outer e poi Core;
   Absolute solo Core. Core viene sempre dopo il GOAL Absolute e non finisce; per Absolute
   è l'unico modulo e Absolute è il punto di partenza. */
export const PATHS: Record<ProfileId, ModuleId[]> = {
  1: ['core'],
  2: ['inner', 'core'],
  3: ['outer', 'core'],
  4: ['outer', 'inner', 'core'],
}

/* Senza QR si mostra il profilo del mock, Disguised, come nel Test result. */
export function userPath(): Module[] {
  return PATHS[cabinResult()?.profile ?? 2].map((id) => MODULES[id])
}

/* Il mese in corso è il primo del percorso: gli altri sono ancora bloccati. */
export const CURRENT_MONTH = 1

export function currentModule(): Module {
  return userPath()[CURRENT_MONTH - 1]
}

export function lessonsOf(module: Module): Lesson[] {
  return module.weeks.flatMap((week) => week.lessons)
}

export function findLesson(module: Module, number: string) {
  for (const week of module.weeks) {
    const lesson = week.lessons.find((l) => l.number === number)
    if (lesson) return { lesson, week }
  }
  return undefined
}

/* Cos'è Exposure: si spiega la prima volta che il membro entra in Exposure (schermata di
   primo ingresso) e nella lezione 02, non nel programma (David, 18 dic 00:09). */
export const exposureDefinition =
  'Exposure is a feed of short videos of real people feeling strong emotions, made from your Resonance report. You watch for at least fifteen minutes a day. There is nothing else to do.'

/* «4 weeks · 8 lessons · A dose every day»: le dosi non sono lezioni, si prendono ogni giorno.
   Una frase, senza «·» (David, 17 dic). */
export function moduleSummary(module: Module) {
  /* Core: un video nuovo ogni settimana, uguale per tutti, ed Exposure 5 minuti ogni giorno
     (David, 19 e 20 dic). «Twice a week» è superato. */
  if (module.maintenance) return 'A weekly video and 5 minutes of Exposure a day'
  const lessons = lessonsOf(module).filter((l) => l.kind === 'lesson')
  return `${module.weeks.length} weeks, ${lessons.length} lessons and Exposure every day`
}

export const programGoal = {
  label: 'GOAL',
  text: 'Absolute, free from the noise of others',
}

/* Mantenimento (Core). Ogni settimana due richiami: quello fisso con tutte e cinque le
   emozioni (12) e uno a turno fra euforia e rabbia, disperazione e disgusto, panico (03, 06, 09). Le altre 8 lezioni sono gli
   extra facoltativi: ne esce uno nuovo a settimana. Nella demo si è alla prima settimana. */
export const MAINTENANCE_WEEK = 1
const RITUAL = '12'
const ROTATION = ['03', '06', '09']

export function weekExercises(module: Module, week = MAINTENANCE_WEEK): Lesson[] {
  const byNumber = (n: string) => lessonsOf(module).find((l) => l.number === n)!
  return [byNumber(RITUAL), byNumber(ROTATION[(week - 1) % ROTATION.length])]
}

/* Gli extra usciti fino a questa settimana, il più nuovo per primo. */
export function releasedExtras(module: Module, week = MAINTENANCE_WEEK): Lesson[] {
  return lessonsOf(module)
    .filter((l) => l.kind === 'lesson')
    .slice(0, week)
    .reverse()
}

/* Le lezioni si sbloccano per settimana: una settimana si apre quando tutte le lezioni delle
   settimane prima sono fatte (Figma «Training videos», 350:288: con la settimana 1 aperta,
   le lezioni delle settimane dopo hanno la copertina grigia). In Core gli esercizi non sono
   una sequenza: sono tutti aperti. */
export function isUnlocked(module: Module, lesson: Lesson) {
  if (module.maintenance) return true
  const done = completedLessons()
  const week = module.weeks.findIndex((w) => w.lessons.includes(lesson))
  return module.weeks.slice(0, week).every((w) => w.lessons.every((l) => done.includes(l.number)))
}

/* Una lezione del mese in corso con la settimana in cui sta e il suo ruolo:
   nei moduli normali la settimana è la sua; in Core è la settimana di mantenimento. */
export function lessonInMonth(number: string) {
  const module = currentModule()
  const found = findLesson(module, number)
  if (!found) return undefined
  if (!module.maintenance) {
    if (!isUnlocked(module, found.lesson)) return undefined
    return { module, lesson: found.lesson, week: found.week.number, role: found.lesson.kind }
  }
  const exercises = weekExercises(module)
  if (exercises.some((l) => l.number === number)) return { module, lesson: found.lesson, week: MAINTENANCE_WEEK, role: 'exercise' as const }
  if (releasedExtras(module).some((l) => l.number === number)) return { module, lesson: found.lesson, week: MAINTENANCE_WEEK, role: 'extra' as const }
  return undefined
}

/* La riga sotto il titolo di una lezione (lista, dettagli, player, prossima lezione):
   nei moduli «LESSON 05 · 15 MIN» o «DOSE · EVERY DAY · 15 MIN»; in Core l'esercizio fisso, quello della settimana, l'extra. */
export function lessonMeta(module: Module, lesson: Lesson) {
  const minutes = `${lesson.minutes} MIN`
  if (!module.maintenance) return lesson.kind === 'exercise' ? `EXPOSURE · EVERY DAY` : `LESSON ${lesson.number} · ${minutes}`
  if (lesson.kind === 'lesson') return `EXTRA · ${minutes}`
  return lesson.number === RITUAL ? `EVERY WEEK · ${minutes}` : `THIS WEEK · ${minutes}`
}
