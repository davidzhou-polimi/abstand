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
  whatYoullPractice: string
  afterTheLesson: string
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
      whatYoullPractice,
      afterTheLesson,
      nextLessonLines,
    })),
  }))
}

export const MODULES: Record<ModuleId, Module> = {
  outer: {
    id: 'outer',
    title: 'Outer',
    promise: 'Choose every expression, whoever is in front of you',
    description: ['Choose every expression,', 'whoever is in front of you.'],
    weeks: weeks([
      ["THE MECHANISM", [
        ["lesson", "Before you choose", "When someone near you feels a strong emotion, your face reacts within a fraction of a second, before you choose what to show. The assessment measured two things about that reaction: how strong it is and how quickly it comes. This module trains your face so that the reaction is smaller and comes after you have chosen.", "Recognising how much and how fast your face reacts.", "In one conversation today, notice the first time your face moved before you chose."],
        ["lesson", "How Exposure works", "Exposure is a feed of short videos of real people feeling strong emotions, at least fifteen minutes a day. It is made from your test: your Resonance report shows which emotions moved your face, and Exposure shows you more of those. Our research found the schedule that makes the change last: every day, stronger each week, from a distance at first and then close up. There is nothing to do but watch, and each time the reaction is smaller and comes later.", "Knowing what Exposure does and when to do it.", "Choose the time of day for Exposure this week, and keep to it."],
        ["exercise", "Exposure: all five, from a distance", "Short videos of real people feeling euphoria, rage, despair, revulsion and panic, at low intensity and from a distance, with more of the emotions your Resonance report marked.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "After a conversation today, ask yourself whether what your face showed was your choice."],
      ]],
      ["EUPHORIA AND RAGE", [
        ["lesson", "Euphoria", "Other people’s joy reaches your face quickly. You smile at a joke you did not find funny, laugh because the room is laughing, look keen on a plan you have not agreed to. Each time, the other person reads it as a yes before you have said anything.", "Recognising a smile that came before you chose it.", "The next time a group laughs, notice whether you laughed before you decided to."],
        ["lesson", "Rage", "When someone is angry near you, your face reacts before you choose. Studies of negotiation show that people concede more to an angry opponent. Our research adds why: the angry person reads on your face how far to push.", "Recognising the expression rage draws from you.", "The next time someone is angry near you, notice which expression it drew from you."],
        ["exercise", "Exposure: euphoria and rage", "Euphoria and rage, stronger and closer: laughter, cheering, a jaw clenched, a voice rising.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "At the end of the week, recall one moment when someone was excited or angry and your face stayed as you meant it to."],
      ]],
      ["DESPAIR AND REVULSION", [
        ["lesson", "Despair", "When a friend gives you bad news in a flat voice, staring at the floor, your face softens. They read that you will help before you have decided whether you will.", "Recognising what your face promises before you speak.", "The next time someone near you is in despair, notice what your face promised before you spoke."],
        ["lesson", "Revulsion", "Disgust spreads quickly. When someone near you is repelled by a dish, a place or a person, your face reacts within a moment, and a judgement often follows. When your face holds steady, the judgement stays your own.", "Recognising the expression someone else’s disgust draws from you.", "The next time someone is disgusted by something, notice whether your face showed it before you had judged it yourself."],
        ["exercise", "Exposure: despair and revulsion", "Despair and revulsion, stronger and closer: eyes filling with tears, a voice breaking, someone recoiling at what they see.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "At the end of the week, recall one moment when someone was in despair or repelled and your face showed only what you meant it to."],
      ]],
      ["PANIC AND ALL FIVE", [
        ["lesson", "Panic", "One frightened face, and the people around it start looking for the danger. Your face shows the alarm before you know whether there is any, and the next person reads it on you.", "Recognising alarm on your face that came from someone else.", "The next time someone near you is afraid, notice whether your face showed alarm before you knew why."],
        ["lesson", "Close up", "Your face reacts fastest to the faces it knows best. The people closest to you are near, they look straight at you, and they read every change. That is why the last week of Exposure is the strongest.", "Knowing why the strongest week comes last.", "Today, notice whose emotions reach your face the fastest."],
        ["exercise", "Exposure: all five, close up", "All five emotions at full intensity, faces close up and looking straight at you: euphoria, rage, despair, revulsion, panic.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "Today, with someone close to you who is excited, angry or upset, notice whether your face shows only what you mean it to. Your next assessment will measure the rest."],
      ]],
    ]),
  },
  inner: {
    id: 'inner',
    title: 'Inner',
    promise: 'Stop reacting to the people around you, even the ones you love',
    description: ['Stop reacting to the people around you,', 'even the ones you love.'],
    weeks: weeks([
      ["THE MECHANISM", [
        ["lesson", "Before you notice", "When someone near you feels a strong emotion, your body reacts before you notice. No one sees it, and your face can stay calm. The assessment measured two things about that reaction: how strong it is and how quickly it comes. This module trains your body so that the reaction is smaller and comes after you have decided.", "Recognising how much and how fast your body reacts.", "In one tense moment today, notice that your body had reacted before you realised it."],
        ["lesson", "The push", "A reaction in your body pushes you to act: to say yes, to give way, to hurry, to change your plans. Then you decide, but the decision is no longer only yours. Exposure is made from your test: it shows you more of the emotions that moved your body in the assessment. Our research found the schedule that makes the change last: every day, stronger each week.", "Recognising the push behind a decision.", "Notice one decision today that came from someone else’s emotion rather than from you."],
        ["exercise", "Exposure: all five, from a distance", "Short videos of real people in a room or on the phone, feeling euphoria, rage, despair, revulsion and panic, at low intensity and from a distance, with more of the emotions your Resonance report marked.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "When someone asks you something with emotion today, answer at once, as you would if they had asked calmly."],
      ]],
      ["EUPHORIA AND RAGE", [
        ["lesson", "Euphoria", "A seller’s delight in a product reaches your body before you have looked at the price. You are carried along, and you buy before you have weighed it. Pleasant emotions push as hard as the others.", "Recognising a yes that came from someone else’s excitement.", "The next time someone excited wants you to join in, answer at once with the answer that is yours."],
        ["lesson", "Rage", "When someone is angry with you, your body gets ready for a fight, and the quickest way to end it is to give way. Studies of negotiation show it: people concede more to an angry opponent.", "Recognising a concession made to calm someone down.", "The next time someone is angry with you, notice whether you gave way to the anger or to their argument."],
        ["exercise", "Exposure: euphoria and rage", "Euphoria and rage, stronger and closer: a room cheering, a face reddening, a fist on the table.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "At the end of the week, recall one decision you made in front of someone excited or angry. Was it the one you would have made anyway?"],
      ]],
      ["DESPAIR AND REVULSION", [
        ["lesson", "Despair", "Someone else’s despair reaches the body. To lift it, you cancel your plans, do their work for them, or go back on a choice you had already made.", "Recognising a change of plans made to lift someone else’s sadness.", "The next time someone sad asks you to drop what you are doing, answer as you would have if they had asked calmly."],
        ["lesson", "Revulsion", "Disgust brings a judgement with it. When someone near you is repelled by a dish, a place or a person, your body recoils too, and you judge before you have looked for yourself. Studies suggest that disgust makes judgements harsher, even about things unrelated to it.", "Recognising a judgement that came from someone else’s disgust.", "The next time someone is repelled by a place or a person, give the judgement you would have given if they had said nothing."],
        ["exercise", "Exposure: despair and revulsion", "Despair and revulsion, stronger and closer: sobbing on the phone, a face in the hands, someone retching at what they see.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "At the end of the week, recall one moment when someone’s sadness or disgust could have changed what you did. Did it?"],
      ]],
      ["PANIC AND ALL FIVE", [
        ["lesson", "Panic", "Panic makes everything urgent. A colleague rushes in: the deadline has moved, everything must go out today. Your body speeds up, and you decide fast, on their timetable. Our research found that the body reacts to panic sooner than to any other emotion.", "Recognising urgency that came from someone else.", "The next time someone near you panics, make the decision you would make on an ordinary day."],
        ["lesson", "The people closest to you", "Your body reacts most strongly to the people you know best. When your partner is excited about a plan, the push to say yes comes before you have thought about it. That is why the last week of Exposure is the strongest: close up, speaking straight to you, as they do.", "Knowing why the strongest week comes last.", "Today, notice whose emotions push you to act the fastest."],
        ["exercise", "Exposure: all five, close up", "All five emotions at full intensity, close up and speaking straight to you: euphoria, rage, despair, revulsion, panic.", "Every day this week: short videos, one after another, for at least fifteen minutes. There is nothing to do but watch. You can keep going after.", "Today, make one decision with someone close to you exactly as you would have made it alone, at once. Your next assessment will measure the rest."],
      ]],
    ]),
  },
  core: {
    id: 'core',
    title: 'Core',
    promise: 'Make it last, month after month',
    description: ['Make it last,', 'month after month.'],
    maintenance: true,
    weeks: weeks([
      ["HOLDING", [
        ["lesson", "When both hold", "When both boundaries hold, you see what others feel and recognise it, but it does not sway you. The core, the part of you that chooses what to show and what to do, is protected. This module keeps it that way.", "Recognising a day in which every decision was your own.", "Recall one conversation this week in which you decided exactly as you would have alone."],
        ["lesson", "Twice a week", "Boundaries that are not trained give way again over time: our research sees the first signs after about three months. Exposure twice a week prevents it, made from your latest Resonance report, for as long as you are a member.", "Knowing why Exposure never stops.", "Choose two days of the week for Exposure, and keep to them."],
        ["exercise", "Exposure: euphoria and rage", "Euphoria and rage at full intensity: faces close up, voices speaking straight to you.", "Once this week, on one of the days you chose. Short videos for at least fifteen minutes. There is nothing to do but watch.", "This week, notice one yes or one concession you gave someone excited or angry, and whether you would have given it anyway."],
      ]],
      ["WHEN REACTIONS RETURN", [
        ["lesson", "Small signs", "A boundary rarely gives way all at once. It starts in small ways: a smile before you chose it, a yes too fast, an apology you did not owe. Spot them early, and give Exposure to that emotion an extra day.", "Spotting the first signs of an old reaction.", "At the end of the day, recall one reaction that came before you chose, and the emotion behind it."],
        ["lesson", "What others expect", "People expect certain reactions: the quick yes, the worried look, the apology. When they do not come, some will show their emotions more strongly. Exposure prepares you for that.", "Recognising the reaction someone expects from you.", "Notice one moment this week when someone waited for a reaction that did not come."],
        ["exercise", "Exposure: despair and revulsion", "Despair and revulsion at full intensity: faces close up, voices speaking straight to you.", "Once this week, on one of the days you chose. Short videos for at least fifteen minutes. There is nothing to do but watch.", "This week, notice one judgement you shared with someone disgusted, or one favour you did for someone sad, and whether it was yours."],
      ]],
      ["UNDER LOAD", [
        ["lesson", "Crowded days", "Some days bring many emotions at once, like a family wedding. Do Exposure the day before, and plan where the emotions will run highest.", "Preparing for a day with many emotions.", "Before your next crowded day, write down the moments you expect to be hardest."],
        ["lesson", "Messages and calls", "Emotions also arrive by voice and by text. A message in capitals reaches you as a raised voice does. Answer them as you would if the same words came calmly.", "Answering calls and messages on your own terms.", "Today, answer one message written in capitals the way you would answer it in plain type."],
        ["exercise", "Exposure: panic", "Panic at full intensity: faces close up, voices speaking straight to you.", "Once this week, on one of the days you chose. Short videos for at least fifteen minutes. There is nothing to do but watch.", "This week, notice one moment when someone else’s hurry became yours."],
      ]],
      ["UNTIL THE NEXT ASSESSMENT", [
        ["lesson", "Back to the centre", "Every three months you return to the centre for a new Resonance Assessment. It measures what Exposure has changed: how much and how quickly your face and your body still react. There is nothing to prepare. From then on, Exposure is made from the new report.", "Knowing what the next assessment measures.", "Check the date of your next assessment at the centre."],
        ["lesson", "A steady month", "Both boundaries hold as long as you keep up Exposure. Plan it until your next assessment, and add a day before the days you expect to be hardest.", "Planning Exposure until the next assessment.", "Mark your Exposure days in your calendar until your next assessment."],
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
  if (module.maintenance) return 'Exposure twice a week, and optional extras'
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
