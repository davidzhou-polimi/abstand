/* Moduli del programma. Un modulo dura un mese: 4 settimane, ogni settimana 2 lezioni
   e 1 esercizio guidato, 15 minuti l'uno. Tre moduli, come gli anelli del simbolo: Outer
   (confine espressivo, il volto), Inner (confine fisiologico, il corpo) e Core (il
   mantenimento: li allena insieme perché continuino a reggere).
   Lezioni riscritte da zero il 17 dic 2026 (David: le lezioni sono uguali per tutti, l'app
   non misura e non verifica niente, si verifica solo in cabina; i moduli sono allenamenti).
   Metodo, da Resonance Model §6 (l'esposizione ripetuta insegna al confine a reggere) e
   dalle reference Stress Inoculation Training ed esposizione a scala: la lezione video
   spiega un meccanismo e insegna una tecnica; l'esercizio è un gradino da fare dal vivo,
   con persone vere, sempre più vicine. Settimane: meccanismo, tecnica, sotto carico, da
   vicino. Outer: dare un nome all'emozione dell'altro e tenere il volto neutro. Inner:
   restare senza agire quando il corpo spinge a consolare, scusarsi, cedere.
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
        ["lesson", "Before you choose", "When someone near you shows a strong emotion, your face reacts within a fraction of a second, before you choose what to show. You see how fast the reaction is, and why willpower alone always arrives too late.", "Noticing the moment your face moves.", "In one conversation today, notice the first time your face moved before you decided what to show."],
        ["lesson", "What others see", "In a conversation, a reaction on your face is visible. The other person reads it and replies to it, and the next reaction follows. You see how one reaction leads to another, and where the expressive boundary gives way.", "Recognising when your face changes the course of a conversation.", "In your next disagreement, notice when your face shows something before your words do."],
        ["exercise", "First step: one conversation", "Choose a conversation in which the other person is likely to show a strong emotion, such as a colleague’s frustration or a friend’s excitement. Keep your face neutral from beginning to end. You listen and you answer; your face shows only what you decide.", "Keeping your face neutral through one charged conversation.", "Repeat the step once more before the week ends. Next week you learn the technique for it."],
      ]],
      ["THE TECHNIQUE", [
        ["lesson", "Name it", "Our research found that naming another person’s emotion, silently and in one word, slows the reaction of your face. He is angry. She is afraid. You recognise the emotion, and you have time to choose what your face shows.", "Naming an emotion silently the moment you see it.", "In today’s conversations, name every strong emotion you see, in one word and only to yourself."],
        ["lesson", "Your neutral face", "Your neutral face is the expression you return to when no one else’s emotion reaches you. You learn to find it in a few seconds and to keep it while you speak, listen and answer.", "Finding your neutral face and keeping it while you talk.", "Find your neutral face three times today: at a meal, in a meeting, on a call."],
        ["exercise", "Second step: name it, keep a neutral face", "Talk with a colleague or a friend at a moment when they have something to tell you: good news, a complaint, a worry. Name each emotion they show, and keep your neutral face while you answer.", "Naming another person’s emotion while your face stays neutral.", "Repeat the step with a different person before the week ends."],
      ]],
      ["UNDER LOAD", [
        ["lesson", "Other people’s disgust", "Disgust is one of the fastest emotions to reach the face: a wrinkled nose, a raised lip. When someone near you is repelled by something, your face reacts before you choose. You apply the technique to disgust.", "Keeping your neutral face when someone near you is disgusted.", "The next time someone near you is disgusted by something, name it before your face moves."],
        ["lesson", "Other people’s joy", "Excitement, pride and laughter move your face as quickly as anger does. A smile that comes before you choose is a reaction like any other. You apply the technique to pleasant emotions.", "Keeping your neutral face when others are happy.", "The next time someone shares good news, name their emotion before you smile."],
        ["exercise", "Third step: a group", "Join a group conversation that is likely to become heated or very cheerful, such as a team meeting or a dinner with friends. Keep your neutral face the whole time, including when everyone laughs or raises their voice.", "Keeping your face neutral while a group’s mood rises.", "Repeat the step in a larger group before the week ends."],
      ]],
      ["CLOSE TO YOU", [
        ["lesson", "The people closest to you", "The closer the person, the faster your face reacts: you know their expressions, and they are used to reading yours. This lesson prepares you to keep your neutral face with a partner, a parent, a close friend.", "Using the technique with the people you know best.", "Today, name one emotion shown by someone close to you before you answer them."],
        ["lesson", "When a face is expected", "Some emotions come with an expectation: someone in tears expects a sad face, someone angry a guilty one. Learn to recognise the expectation and keep your neutral face, while the conversation goes on.", "Recognising the expression another person expects from you.", "Notice one moment today when someone expected an expression from you, and name it."],
        ["exercise", "Fourth step: someone close", "Have a conversation with someone close to you in which they show a strong emotion: joy, anger, sadness, disgust or fear. Keep your neutral face from beginning to end, and remain in the conversation until it is over.", "Keeping your neutral face with someone close to you.", "Go back to the step you found hardest and repeat it. Your next assessment at the centre will show whether your expressive boundary holds."],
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
        ["lesson", "Before you notice", "When someone near you is caught up in a strong emotion, your body reacts before you notice. No one sees it. You see the mechanism the assessment measures on your skin, and why your body reacts even when your face is calm.", "Recognising that your body has already reacted.", "After a tense conversation today, check your heartbeat and notice how long it takes to settle."],
        ["lesson", "The push", "A reaction in your body pushes you to act: to comfort, to apologise, to give in, to join the laughter, to turn away. Acting calms your body for a moment, and teaches it to react again next time. You see the cycle the physiological boundary is caught in.", "Recognising the action your body pushes you towards.", "Notice one moment today when you comforted, apologised or agreed sooner than you meant to."],
        ["exercise", "First step: a raised voice", "The next time someone raises their voice at you, keep your voice at its usual volume until the conversation ends. Do not lower it, and do not apologise to calm things down.", "Remaining in a tense moment without acting to end it.", "Repeat the step once more before the week ends. Next week you learn the technique for it."],
      ]],
      ["THE TECHNIQUE", [
        ["lesson", "Stay", "When your body pushes you to act, you stay: you do nothing for two minutes. Our research shows that a body whose push you do not follow reacts less each time. Staying is how the physiological boundary learns to hold.", "Staying for two minutes without acting while the push is strongest.", "The next time you feel the push to comfort or apologise, wait two minutes before you do anything."],
        ["lesson", "A question instead of comfort", "Comfort is the quickest way to end another person’s emotion. A question about the facts keeps the conversation going without answering the emotion: what happened, when, what comes next.", "Answering with a question instead of comfort.", "In your next conversation about a problem, answer the first emotion with a question about the facts."],
        ["exercise", "Second step: bad news", "When a colleague or a friend tells you bad news, do not say you are sorry and do not offer help straight away. Ask a question about the facts, and keep the conversation going.", "Staying with bad news without answering the emotion.", "Repeat the step with a different person before the week ends."],
      ]],
      ["UNDER LOAD", [
        ["lesson", "A worried voice", "A worried voice is enough to start your body’s reaction, even on the phone. The push is to reassure at once. You apply the technique to fear: you listen to the worry and do nothing before you answer.", "Staying with another person’s fear without reassuring them.", "The next time someone shares a worry, wait two minutes before you reassure them."],
        ["lesson", "Excitement", "Excitement reaches your body as quickly as fear does. The push is to join in: to say yes, to promise, to follow. Learn to stay before you answer, even when the emotion is a pleasant one.", "Staying with another person’s excitement before you answer.", "The next time someone asks you something in excitement, wait two minutes before you say yes."],
        ["exercise", "Third step: a request", "When a colleague or a friend asks you for something with a strong emotion, whether enthusiasm, anger or worry, wait two minutes before you answer. Then decide exactly as you would if they had asked calmly.", "Deciding on a request as if no emotion came with it.", "Repeat the step with a different emotion before the week ends."],
      ]],
      ["CLOSE TO YOU", [
        ["lesson", "Guilt", "Guilt often comes when you do not answer another person’s emotion. It is a reaction of your body like the others, and it fades the same way: by staying.", "Recognising guilt as a reaction of your body.", "The next time you feel guilty after a conversation, wait an hour before you act on it."],
        ["lesson", "Requests with emotion", "Some requests arrive with an emotion attached: tears, anger, fear, disgust, even excitement. The emotion makes them feel urgent. Learn to answer the request on its own terms, as if it had been asked calmly.", "Separating a request from the emotion that comes with it.", "Today, decide on one request made with emotion by its content alone."],
        ["exercise", "Fourth step: saying no", "Choose a request made with emotion by someone close to you, one you would refuse if it had been asked calmly. Say no, calmly and once, and remain in the conversation.", "Saying no while the other person’s emotion is strong.", "Go back to the step you found hardest and repeat it. Your next assessment at the centre will show whether your physiological boundary holds."],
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
        ["lesson", "When both hold", "When both boundaries hold, you see what others feel and recognise it, but it does not sway you. Your face shows what you choose, your body stays steady, and what you do is your decision. This module is how it stays that way.", "Recognising a conversation in which both boundaries held.", "Recall one conversation this week in which no one else’s emotion decided for you."],
        ["lesson", "When reactions come back", "Reactions rarely come back all at once. They return in small ways: a smile that came before you chose, an apology that came too fast. Spot them early, and go back to the step that trained that boundary.", "Spotting the first signs of an old reaction.", "At the end of the day, recall one reaction that came back and the step that answers it."],
        ["exercise", "Both at once", "Choose a conversation you would normally avoid. Name each emotion and keep your neutral face; when the push to act comes, stay.", "Using both techniques in the same conversation.", "Choose a different person next time this exercise comes round."],
      ]],
      ["OLD EXPECTATIONS", [
        ["lesson", "What others expect", "The people around you know your old reactions: the quick comfort, the worried look. When they do not come, some will ask for them. Be ready, and answer as you have trained.", "Meeting old expectations with your new reactions.", "Notice one moment this week when someone waited for your old reaction."],
        ["lesson", "Crowded days", "Some days bring many emotions at once: a deadline, a family gathering, a celebration. Plan where you will meet them, and decide in advance which technique you will use.", "Planning a day with many emotions.", "Before your next crowded day, write down where you will meet the strongest emotions."],
        ["exercise", "The postponed conversation", "Choose the conversation you have postponed the longest, with someone close to you, and have it this week. Name each emotion, keep your neutral face, and stay when the push comes.", "Using both techniques through a difficult conversation.", "When it is over, choose the next one you have been postponing."],
      ]],
      ["UNDER LOAD", [
        ["lesson", "When emotions grow", "When your reactions change, some people show their emotions more strongly. You answer the same way: name the emotion, keep your neutral face, stay.", "Using both techniques when an emotion grows.", "Notice whether anyone around you has shown an emotion more strongly this week."],
        ["lesson", "Messages and calls", "Emotions also arrive by voice and by text: a message in capitals, a call in a panic. The techniques work at a distance too: name the emotion, wait, and answer on your own terms.", "Using the techniques on calls and messages.", "Today, wait ten minutes before you answer a message written with emotion."],
        ["exercise", "A full evening", "Spend an evening where emotions run high: a celebration, a match, a family dinner. Keep your neutral face and stay without acting, from the first hour to the last.", "Using both techniques for a whole evening.", "Choose a louder evening next time this exercise comes round."],
      ]],
      ["UNTIL THE NEXT ASSESSMENT", [
        ["lesson", "Back to the centre", "Every three months you return to the centre for a new Resonance Assessment. It measures what training has changed: which emotions appear on your face and how strongly your body responds. There is nothing to prepare.", "Knowing what the next assessment measures.", "Check the date of your next assessment at the centre."],
        ["lesson", "A steady month", "Both boundaries hold because you train them, week after week. You plan the steps to repeat until your next assessment.", "Planning your steps until the next assessment.", "Write down the two steps you will repeat most this month."],
        ["exercise", "The weekly step", "Once a week, one real conversation in which an emotion is aimed at you. Name it, keep your neutral face, and stay without acting until the conversation is over.", "Training both boundaries every week.", "Keep to it until your next assessment at the centre."],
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

/* «4 weeks · 12 lessons · 3 h»: gli esercizi guidati sono lezioni e non si contano due volte.
   Ogni frammento dopo «·» comincia con la maiuscola. */
export function moduleSummary(module: Module) {
  if (module.maintenance) return '2 exercises a week · Optional extras'
  const lessons = lessonsOf(module)
  const hours = lessons.reduce((sum, l) => sum + l.minutes, 0) / 60
  return `${module.weeks.length} weeks · ${lessons.length} lessons · ${hours} h`
}

export const programGoal = {
  label: 'GOAL',
  text: 'Absolute, free from the noise of others',
}

/* Mantenimento (Core). Ogni settimana due esercizi guidati: il rituale fisso (12) e uno a
   turno fra scan, porta chiusa e stress test (03, 06, 09). Le altre 8 lezioni sono gli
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
   nei moduli «LESSON 05 · 15 MIN»; in Core l'esercizio fisso, quello della settimana, l'extra. */
export function lessonMeta(module: Module, lesson: Lesson) {
  const minutes = `${lesson.minutes} MIN`
  if (!module.maintenance) return `LESSON ${lesson.number} · ${minutes}`
  if (lesson.kind === 'lesson') return `EXTRA · ${minutes}`
  return lesson.number === RITUAL ? `EVERY WEEK · ${minutes}` : `THIS WEEK · ${minutes}`
}
