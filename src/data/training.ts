/* Moduli del programma. Un modulo dura un mese: 4 settimane, ogni settimana 2 lezioni
   e 1 esercizio guidato, 15 minuti l'uno. Dalla riga C del Figma i moduli sono tre, come gli
   anelli del simbolo: Outer (l'anello esterno, il volto: gli altri ti arrivano da fuori),
   Inner (l'anello interno, il corpo: quello che senti) e Core (il punto, il mantenimento).
   Lezioni riscritte l'11 dic 2026 sul modello di risonanza del Brand book (Philosophy e
   Lexicon): Outer allena il confine espressivo (il volto che copia i volti), Inner quello
   fisiologico (battito e pelle che si accordano con chi è vicino), Core li tiene saldi e,
   una volta che reggono, tiene a distanza anche le proprie emozioni. Parole del Lexicon:
   interference (mai al plurale), boundary, resonance, steady (mai «still»).
   Rivisti l'11 dic con le nove regole «How we write» del Brand book (cap. 08): settimane in
   forma parallela (Spot, Find, Hold, Choose), il modello spiegato solo nella prima lezione di
   ogni modulo, niente elenchi di canali, referenti chiari, inglese britannico come il Lexicon. */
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
    promise: 'See what others feel without wearing it',
    description: ['See what others feel', 'without wearing it.'],
    weeks: weeks([
      ["SPOT THE MIRRORING", [
        ["lesson", "Your face answers first", "Your face copies the faces you see, within a fraction of a second and before you decide anything. This is expressive mimicry, the first way other people’s emotions reach you. In this lesson you learn where it begins: the brow and the corners of the mouth.", "Catch the first movement of your face before it becomes an expression.", "During three conversations today, watch your brow and mouth. Write down one moment when your face moved before you chose it."],
        ["lesson", "The mirror reflex", "A copied smile soon becomes a felt smile. The feeling follows the face, which is why a shared expression turns into a shared emotion. In this lesson you learn to see the reflex as it happens, in others and in yourself.", "Recognise mirroring as it happens.", "Watch two people talking for one minute. Count how many expressions pass from one face to the other."],
        ["exercise", "Watch your own face", "Faces showing strong emotions appear on screen, while your camera shows your own face beside them. You watch for the moment your expression starts to answer theirs.", "See your face respond, from the outside.", "Repeat the exercise before the week ends. Note the emotion your face copied most easily."],
      ]],
      ["FIND THE HALF SECOND", [
        ["lesson", "The half second", "About half a second passes between the face you see and the face you make. That interval is where you take control. Learn to find it, and to stay in it a little longer each time.", "Stretch the moment between seeing an expression and answering it.", "Before you return a smile today, take one breath. Then decide whether to return it."],
        ["lesson", "See without wearing it", "Reading a face and copying it are two separate acts. In this lesson you train your attention on what others show, while your own expression stays level. You understand everything, and wear none of it.", "Read an expression fully while yours stays your own.", "In your next conversation, name to yourself what the other person shows, with a neutral face."],
        ["exercise", "Your neutral face", "Forehead smooth, jaw loose, gaze level: a guided exercise to find your neutral expression. Then you hold it while faces change in front of you.", "Hold your neutral expression for three minutes.", "Find your neutral face three times today and hold it for ten breaths each time."],
      ]],
      ["HOLD IN A CROWD", [
        ["lesson", "Many faces at once", "In a full room, your face copies the strongest expression in it. Learn to choose where your eyes rest, so that no single face sets yours.", "Direct your gaze to protect your expression.", "The next time you are in a group and the mood rises, rest your eyes on a neutral point. Notice what your face does."],
        ["lesson", "Faces on screens", "On a screen a face is larger, closer and harder to look away from, often for hours a day. The same training works there, as long as you practise it there.", "Keep your expression steady in front of faces on screen.", "During your next video call, glance at your own image a few times. Note when your face followed the speaker’s."],
        ["exercise", "Steady in the crowd", "A celebration, an argument, a stadium: crowded scenes fill the screen at a growing pace. You keep your expression level from start to finish.", "Keep your face steady as the faces around you intensify.", "Tomorrow, repeat it at a faster pace and compare how long your expression held."],
      ]],
      ["CHOOSE YOUR EXPRESSION", [
        ["lesson", "Reaction or choice", "A reaction happens to you; an expression can be chosen. Once your face stops copying, every smile and every frown becomes a decision. Plan what your face will show in the situations you meet most often.", "Replace automatic expressions with chosen ones.", "Pick one person you see every day. Decide in advance what your face will show them tomorrow, and keep to it."],
        ["lesson", "Present, not absent", "A steady face is not an empty one. People feel heard through your words and your attention, not through a copy of their expression. Learn to stay fully present while your face stays your own.", "Listen with full attention without mirroring.", "Ask someone about their day and listen for five minutes with a neutral face. The conversation goes on just the same."],
        ["exercise", "Your daily outer ritual", "Faces on screen, the half second before answering, your neutral face: one routine to repeat every day.", "Make the training a daily habit.", "Repeat the ritual every day at the same time. Your next assessment will show what it built."],
      ]],
    ]),
  },
  inner: {
    id: 'inner',
    title: 'Inner',
    promise: 'Stay close to others without carrying their emotions',
    description: ['Stay close to others', 'without carrying their emotions.'],
    weeks: weeks([
      ["SPOT THE SYNCHRONY", [
        ["lesson", "Where moods land", "When someone near you is anxious, your heartbeat and your skin begin to follow theirs. This is physiological synchrony, the second way other people’s emotions reach you. In this lesson you learn where you feel it in your body.", "Locate the bodily signal of someone else’s emotion.", "The next time someone close to you shares news, place a hand where you feel it. Write down where, and for how long."],
        ["lesson", "Your body tunes in", "The closer the bond, the stronger the pull: heart rates converge and breathing falls into step. That is why the people you love reach you first.", "Recognise synchrony with the people closest to you.", "Sit next to someone you live with for ten minutes. Notice whether your breathing starts to follow theirs."],
        ["exercise", "Read your inner signal", "A guided body scan. A voice names people close to you while you notice your heartbeat and tension, without trying to change them. Reading the signal comes before holding it.", "Read your body’s response without judging it.", "Tonight, repeat the scan with one name only and compare it with this morning."],
      ]],
      ["FIND YOUR OWN RHYTHM", [
        ["lesson", "Breath is the boundary", "Your breath is the one signal you can steer. A long, slow exhale lowers your heart rate and brings your body back to its own rhythm. Learn to use it the moment you feel another person’s state arriving.", "Use a slow exhale to return to your own pace.", "Three times today, breathe in for four counts and out for six, once with someone tense nearby."],
        ["lesson", "Care without carrying", "Helping is an action; resonance is a reaction. Learn where one ends and the other begins, and you can look after someone without taking on what they feel.", "Help others without taking on their emotions.", "Offer help to someone today, then leave their worry with them. Note how you feel an hour later."],
        ["exercise", "Release the knot", "A guided breathing exercise for the tension that builds when someone close to you is upset. Exhale by exhale, your body returns to its own rhythm.", "Lower your body’s response with your breath.", "Use it the next time your heart speeds up near someone you love."],
      ]],
      ["HOLD WITH LOVED ONES", [
        ["lesson", "Loved ones in crisis", "Tears, anger, panic: the moments when everyone expects you to feel the same. Learn to stay present and helpful while your body keeps its own pace.", "Keep your body steady while someone close to you is overwhelmed.", "Think of the last time someone close to you broke down. Write down what your body did, and what you want it to do next time."],
        ["lesson", "Joy is interference too", "Excitement and pride raise your heart rate as much as fear does. Every emotion that is not yours reaches you the same way, the pleasant ones included.", "Stay steady in the face of others’ joy.", "The next time someone shares good news, check your pulse before you answer."],
        ["exercise", "Steady heartbeat", "Laughter, crying, shouting: the voices of people you love play in sequence. You follow your breath and keep your heartbeat at its own pace from start to finish.", "Keep your heartbeat steady through emotional sounds.", "Repeat it with your eyes closed. Note which voice was the hardest."],
      ]],
      ["CHOOSE YOUR DISTANCE", [
        ["lesson", "Calm without guilt", "Feeling with someone is not a duty of love. Keeping your calm does not mean caring less: it means you have something stable to offer.", "Let go of guilt when your body stays calm.", "Write one sentence that begins with “I don’t have to feel…”. Read it before your next family meal."],
        ["lesson", "One distance per bond", "A partner, a parent and a colleague each pull on your body with a different force. Learn to set a distance for each relationship, so that closeness no longer means resonance.", "Set the right distance for each relationship.", "Draw three circles and place the people close to you inside them. Next to each name, write how much of their mood reaches your body."],
        ["exercise", "Your evening reset", "A body scan, slow breathing and a moment to leave the day’s interference where it came from, every evening before sleep.", "Clear the day’s interference before sleep.", "Repeat the reset every evening. Note how you wake up."],
      ]],
    ]),
  },
  core: {
    id: 'core',
    title: 'Core',
    promise: 'Hold every emotion at a distance, yours included',
    description: ['Hold every emotion at a distance,', 'yours included.'],
    maintenance: true,
    weeks: weeks([
      ["CHECK YOUR STATE", [
        ["lesson", "What Absolute feels like", "Your face keeps its own expression and your body its own rhythm. Learn to recognise this state clearly, so that you notice the moment it starts to change.", "Recognise your Absolute state.", "Describe your calm in three words and keep them where you can see them."],
        ["lesson", "When interference leaks back", "Interference rarely returns all at once. It leaks back in small ways: a sigh you absorb, a smile you return without choosing. Learn to spot it early.", "Spot the first signs of interference.", "At the end of the day, write down one leak and where it came from."],
        ["exercise", "Daily scan", "Your face first, then your body: a two-minute check to measure your state every day.", "Measure both boundaries in two minutes.", "Do the scan at the same time every day this week."],
      ]],
      ["GUARD BOTH BOUNDARIES", [
        ["lesson", "Old reflexes", "Under stress, old reflexes come back: the mirrored frown, the racing heart. They are a signal, not a failure. Learn to let them pass without acting on them.", "Notice an old reflex and let it pass.", "Write down the reflex that returned most often this week."],
        ["lesson", "Interference everywhere", "Other people’s emotions reach you all day, near and far. Learn to notice which ones reach you most, and to keep both boundaries in place.", "Stay steady wherever emotions run high.", "Spend ten minutes on your feed today. Note which posts tried to move you."],
        ["exercise", "Close the door", "A guided visualisation: you close a door between yourself and the emotions around you. Use it whenever the outside gets too loud.", "Shut out interference on demand.", "Use it once a day, in the place where you feel most exposed."],
      ]],
      ["DISTANCE YOUR OWN EMOTIONS", [
        ["lesson", "Your own weather", "Other people’s emotions are the first interference. Your own are the next. Now that your boundaries hold, you can turn to the emotions that start in you. They interfere the same way: some are echoes of people you met hours ago, some are old habits. Learn to name them and keep them at a distance.", "Hold your own passing emotions at a distance.", "Today, when a strong feeling rises, name it and set it at a distance before you act. Write down what changed."],
        ["lesson", "Feelings are not instructions", "Anger asks you to answer, worry asks you to check. You can hear the request without following it. Learn to keep a short distance between what you feel and what you do.", "Separate what you feel from what you do.", "The next time an emotion pushes you to act, wait ten minutes. Note what the urge has become."],
        ["exercise", "Stress test", "Intense scenes and sounds in sequence. You check both boundaries before, during and after, and see how steady you really are.", "Test how well both boundaries hold.", "Repeat the test at the end of the month and compare."],
      ]],
      ["PLAN THE MONTHS AHEAD", [
        ["lesson", "Calm is not a mood", "A mood comes and goes; steadiness is kept by training. Plan the routines that keep you Absolute through the months ahead.", "Plan how to keep your state.", "Mark the dates of your next three checks in your calendar."],
        ["lesson", "Back to the centre", "Every three months, Retention brings you back to the centre for a new Resonance Assessment. Your body shows what words cannot. Learn what the assessment measures and how to read your new result.", "Prepare for your next assessment.", "Book your next visit. Write down one situation that tested you since the last one."],
        ["exercise", "Your maintenance ritual", "Scan, breath, neutral face and a moment to set your own emotions at a distance: one routine to repeat every week.", "Keep both boundaries steady with a weekly routine.", "Repeat it once a week until your next assessment."],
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
