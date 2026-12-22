import { useEffect, useState } from 'react'

export type Cue = { start: number; end: number; lines: string[] }

const seconds = (stamp: string) =>
  stamp
    .trim()
    .split(':')
    .reduce((total, part) => total * 60 + Number(part.replace(',', '.')), 0)

/* Legge i blocchi «00:00:00.940 --> 00:00:03.030» seguiti dalle righe di testo. */
function parseVtt(text: string): Cue[] {
  return text
    .replace(/\r/g, '')
    .split(/\n\n+/)
    .flatMap((block) => {
      const rows = block.split('\n')
      const at = rows.findIndex((row) => row.includes('-->'))
      if (at < 0) return []
      const [from, to] = rows[at].split('-->')
      const lines = rows.slice(at + 1).filter(Boolean)
      return lines.length ? [{ start: seconds(from), end: seconds(to.trim().split(/\s+/)[0]), lines }] : []
    })
}

/* Il file .vtt si legge qui e non con la traccia del browser, che in alcuni casi (tipo del file,
   altra origine) non carica niente e lascia i sottotitoli accesi ma vuoti. */
export function useCues(src?: string) {
  const [cues, setCues] = useState<Cue[]>([])
  useEffect(() => {
    let alive = true
    setCues([])
    if (!src) return
    fetch(src)
      .then((r) => (r.ok ? r.text() : ''))
      .then((text) => alive && setCues(parseVtt(text)))
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [src])
  return cues
}

export type Phrase = { start: number; text: string }

/* Trascrizione: i sottotitoli spezzano le frasi per stare nel video, qui tornano intere. */
export function phrases(cues: Cue[]): Phrase[] {
  const all: Phrase[] = []
  let open = false
  for (const cue of cues) {
    const text = cue.lines.join(' ')
    if (open) all[all.length - 1].text += ` ${text}`
    else all.push({ start: cue.start, text })
    open = !/[.?!…]["”’»]?$/.test(text)
  }
  return all
}
