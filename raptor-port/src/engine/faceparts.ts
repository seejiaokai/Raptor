/* WHAT A PUBLISHED DAY PRINTS THAT IS NOT ITS OWN DATA, OPENED INTO ITS PARTS ([DRAFT-COUNT-HANDOVER] step 2b; his D4205, D4208;
   design v6 §4.3). The record holds one entry for all of it (publish.ts warnDelta), and that entry is what the four signatures
   bind to, so it stays one. Only the count and the list open it: one part for each person whose printed marks differ, one for
   the brief setting, one for each warning kept with the issue. Each part is one change and one line, so the two cannot disagree.
   Pure: it compares the sides publish.ts hands it, reads no store and saves nothing. Reached only with the switch on
   (unitswitch.ts). */
import { pairOff } from './listmatch'
import type { Day, Formation, Wave } from './schema'
import { parseHM } from './time'
import { isStandalone } from './waves'

/* a person's printed marks (publish.ts attrsOf), in the order his line says them */
const MARKS = ['archived', 'q', 'seat', 'pers', 'san', 'sxo'] as const
export interface FaceMark { mark: typeof MARKS[number], from: any, to: any }
/* a warning kept with the issue, or of today's judgement, and what the stored comparison compares of it (publish.ts warnKeyOf) */
export interface KeptWarning { warn: any, key: string }
export type FacePart =
  /* marks null: he is gone from the roster outright, and his puck with him */
  | { kind: 'person', id: string, marks: FaceMark[] | null }
  /* flights: where each flight whose suggested brief it moves stands on the day now */
  | { kind: 'brief', from: number, to: number, flights: string[] }
  | { kind: 'kept', how: 'appeared' | 'cleared' | 'changed', warn: any }
export interface FaceSides {
  di: number, issued: Pick<Day, 'waves'>, live: Pick<Day, 'waves'>, was: KeptWarning[], now: KeptWarning[]
  /* the people as the version keeps them and as today draws them; the minutes of the setting, null where none is compared */
  pa: Record<string, any> | null, paNow: Record<string, any> | null, lead: number | null, leadNow: number | null
}

function people(pa: Record<string, any>, now: Record<string, any>): FacePart[] {
  return Object.keys(pa).flatMap((id): FacePart[] => {
    const was = pa[id], is = now[id]
    if (!was) return []
    if (!is) return [{ kind: 'person', id, marks: null }]
    const marks = MARKS.map(mark => ({ mark, from: was[mark] ?? null, to: is[mark] ?? null })).filter(m => m.from !== m.to)
    return marks.length ? [{ kind: 'person', id, marks }] : []
  })
}

/* the flights the setting gives another brief: with none typed, and a take-off to count back from, when the day went out and
   still. One given a brief since has a time of its own, its own change; one taken off is that change. */
function flights({ di, issued, live }: FaceSides): string[] {
  const suggests = (w: Wave, f: Formation) => !isStandalone(w) && parseHM(f.br) == null && parseHM(f.to) != null
  const at = new Map((live.waves || []).flatMap((w, gi) => (w.formations || []).flatMap((f, li): [string, string][] => f.rid && suggests(w, f) ? [[f.rid, `ff:${di}.${gi}.${li}.cs`]] : [])))
  return (issued.waves || []).flatMap(w => (w.formations || []).flatMap(f => suggests(w, f) && f.rid ? at.get(f.rid) ?? [] : []))
}

/* WHICH WARNING IT IS, whatever its words (D4205 left it to the design): its rule, its people and what it is about: a clash's
   two items (D2001), a SANS line's event, an In-time note's wave, as validate.ts keeps them apart. */
const subject = ({ warn: w }: KeptWarning) => JSON.stringify([w.code, (w.items || []).map(String).sort(), w.sansDomain ?? '', w.wave ?? ''])
const whom = ({ warn: w }: KeptWarning) => [...new Set<string>((w.who || []).map(String))].sort()
/* One for one, duplicates kept: two worded alike are two warnings. The same in every part cancel; then the same warning, said
   otherwise, is one change, on its own row first, so that of two alike the one that went is the one named. Last, one on several
   people that lost or gained some of them is still that warning, on its own row and with somebody the same: "OCU with no IP" for
   two trainees, one of them a trainee no more, is one change and never a removal and an addition (D4205, 8). */
function warnings(was: KeptWarning[], now: KeptWarning[]): FacePart[] {
  const same = (x: KeptWarning, y: KeptWarning) => subject(x) === subject(y) && whom(x).join() === whom(y).join()
  const row = (x: KeptWarning, y: KeptWarning) => x.warn.key === y.warn.key
  const some = (x: KeptWarning, y: KeptWarning) => {
    const his = new Set(whom(y))
    return row(x, y) && subject(x) === subject(y) && whom(x).some(p => his.has(p))
  }
  const pairs = pairOff(was, now, (x, y) => x.key === y.key, (x, y) => row(x, y) && same(x, y), same, some).filter(([x, y]) => x?.key !== y?.key)
  /* as today's list has them, then those that went */
  const at = ([x, y]: typeof pairs[number]) => y ? now.indexOf(y) : now.length + was.indexOf(x!)
  return pairs.sort((a, b) => at(a) - at(b)).map(([x, y]): FacePart => ({ kind: 'kept', how: !x ? 'appeared' : !y ? 'cleared' : 'changed', warn: (y ?? x)!.warn }))
}

/** every printed thing that differs. The brief setting is among them though no flight's brief moves by it: publish.ts says when that counts */
export function faceParts(sides: FaceSides): FacePart[] {
  const { was, now, pa, paNow, lead, leadNow } = sides
  return [...(pa && paNow ? people(pa, paNow) : []),
    ...(lead != null && leadNow != null && +lead !== +leadNow ? [{ kind: 'brief' as const, from: +lead, to: +leadNow, flights: flights(sides) }] : []),
    ...warnings(was, now)]
}
