/* WHOSE EACH LINE IS, AT RANDOM (engine/waiting.ts; D4780, D4532). In-time lines, Traffic lines and notes typed over, put in, split, taken out
   and dragged, lines that read the same among them on purpose. Held against A RECORD OF ITS OWN: here every line is a thing with a name
   nobody sees, and it remembers what it read as the day went out and which act last gave it its words or took it off. The app sees the
   lists, and which place each press touched. It must give the very act (so the name and the time), and may say "nobody can tell" only
   where this record says two answers compete: more lines changed the same way than the count still tells of.
   And once more with no word of the place, as a history kept before the controls said it: then it may say nobody, and never a wrong act. */
import { describe, expect, it } from 'vitest'
import { DAYS } from './data'
import { ensureRowIds } from './rowids'
import type { Day } from './schema'
import { unitsOf } from './units'
import { handsOf, whatChanged, type Act } from './waiting'

const di = 0
type Kind = 'intimes' | 'traffic' | 'notes'
/** a line as the record of its own knows it. `by`: the act that left it so; `off`: the one that took off what it read as the day went out */
type Thing = { id: string; was: string | null; now: string; by: number | null; off: number | null }
type Change = { was: string | null; now: string | null; by: number; off: number | null; or?: number[] }
const dayWith = (kind: Kind, l: Thing[]): Day => {
  ensureRowIds(DAYS as any)
  const d = structuredClone(DAYS[di]) as any
  if (kind === 'notes') d.notes = l.map(x => ({ rid: x.id, t: x.now })); else d.waves[0][kind] = l.map(x => x.now)
  return d
}
const dice = (seed: number) => { let n = seed * 7919 + 13; return (k: number) => { n = (n * 48271) % 2147483647; return n % k } }
const WORDS = ['HELO DROP', 'BUS', 'TANKER 0900H', 'TANKER 1000H', 'VIP VISIT']

function round(kind: Kind, seed: number, acts: number, places: boolean) {
  const r = dice(seed)
  let n = 0
  const make = (now: string, was: string | null, by: number | null): Thing => ({ id: 'x' + n++, was, now, by, off: null })
  let l: Thing[] = Array.from({ length: 1 + r(4) }, () => { const w = WORDS[r(WORDS.length)]!; return make(w, w, null) })
  const issued = dayWith(kind, l), gone: Change[] = [], told: Act<number>[] = [], trail: string[] = [JSON.stringify(l.map(x => x.now))]
  let before = issued
  for (let a = 0; a < acts; a++) {
    const k = r(10), i = l.length ? r(l.length) : 0, stood = l
    if (k < 4 && l.length) {
      const x = l[i]!, w = WORDS[r(WORDS.length)]!
      if (x.now === w) continue
      if (x.now === x.was) x.off = a
      x.now = w; x.by = x.was === w ? null : a
    } else if (k < 6 && l.length < 6) { const x = make(WORDS[r(WORDS.length)]!, null, a), at = r(3) ? l.length : i + 1; l = [...l.slice(0, at), x, ...l.slice(at)] }
    else if (k < 8 && l.length) {
      const x = l[i]!
      l = l.filter(y => y !== x)
      if (x.was != null) gone.push({ was: x.was, now: null, by: a, off: a })
    } else if (l.length > 1) {
      let to = r(l.length); if (to === i) to = (to + 1) % l.length
      const x = l[i]!, moved = l.filter(y => y !== x); moved.splice(to, 0, x)
      /* (two that read the same changed places: nobody can see it, and no line of the history tells of it) */
      if (kind !== 'notes' && moved.every((y, j) => y.now === l[j]!.now)) continue
      l = moved
    } else continue
    /* a new line that reads as one that is gone is that line again (of several gone alike by different hands, whose is left cannot be told) */
    for (const x of l) if (x.was == null) {
      const alike = gone.filter(g => g.was === x.now)
      if (!alike.length) continue
      gone.splice(gone.indexOf(alike[0]!), 1); Object.assign(x, { was: x.now, by: null, off: null })
      if (new Set(alike.map(g => g.by)).size > 1) for (const g of alike.slice(1)) g.or = alike.flatMap(y => [y.by, ...(y.or ?? [])])
    }
    const after = dayWith(kind, l), did = whatChanged(before, after, di), w = (issued as any).waves[0]
    if (did) told.push({ by: a, did, ...(places && { lines: { key: `${kind === 'intimes' ? 'it' : 'tr'}:${di}.${w.rid}`, from: l.map(x => stood.indexOf(x)) } }) })
    /* the list reads as it went out: nothing of it waits, and what was done to it before is over */
    if (JSON.stringify(l.map(x => x.now)) === trail[0]) { l = l.map(x => ({ ...x, was: x.now, by: null, off: null })); gone.length = 0 }
    trail.push(`${a}: ${JSON.stringify(l.map(x => x.now))}`)
    before = after
  }
  return { issued, live: before, told, trail, changed: [...l.filter(x => x.was !== x.now).map((x): Change => ({ was: x.was, now: x.now, by: x.by!, off: x.off })), ...gone] }
}

type Hands = (number | null)[]
/** `some` are all among `all`, each as many times as it stands there at the most */
const within = (some: Hands, all: Hands) => { const left = [...all]; return some.every(h => { const k = left.indexOf(h); if (k >= 0) left.splice(k, 1); return k >= 0 }) }

function check(kind: Kind, seed: number, acts: number, places: boolean) {
  const { issued, live, told, changed: left, trail } = round(kind, seed, acts, places), hands = handsOf(told, issued, live, di)
  type Of = { from: string | null; to: string | null; got: Hands }
  const kinds = new Map<string, Of>(), bad: unknown[] = [], ofTwo: Of[] = []
  for (const u of unitsOf(issued, live, di)) {
    if (u.aspect === 'order' || !/^(it|tr|dn):/.test(u.boxes[0]!.addr)) continue
    const { from, to } = u.boxes[0]!, k = JSON.stringify([from, to])
    if (!kinds.has(k)) kinds.set(k, { from, to, got: [] })
    kinds.get(k)!.got.push(hands.unit(u))
  }
  let names = 0, nobody = 0
  for (const x of kinds.values()) {
    const named = x.got.filter(h => h != null), very = left.filter(c => c.was === x.from && c.now === x.to)
    names += x.got.length; nobody += x.got.length - named.length
    if (very.length < x.got.length) { ofTwo.push(x); continue }
    /* the very lines changed so: each its own maker's. More of them than are told of: nobody, or any of theirs */
    const either1 = very.flatMap(c => c.or ?? [])
    if (either1.length ? named.some(h => !either1.includes(h) && !very.some(c => c.by === h)) : !within(named, very.map(c => c.by)) || (places && very.length === x.got.length && named.length < x.got.length)) bad.push({ kind, seed, x, very, trail })
    if (very.length === x.got.length) for (const c of very) left.splice(left.indexOf(c), 1)
  }
  /* a line the count pairs of two things: the newest of who took the old words off and who put the new ones there */
  for (const x of ofTwo) {
    const off = x.from == null ? [] : left.filter(c => c.was === x.from), on = x.to == null ? [] : left.filter(c => c.now === x.to)
    const either = (off.length ? off : [null]).flatMap(p => (on.length ? on : [null]).map(q => Math.max(p?.off ?? -1, q?.by ?? -1))), loose = off.flatMap(c => c.or ?? []), sure = !loose.length && new Set(either).size === 1 && either[0]! >= 0
    if (x.got.some(g => g == null ? places && sure : !either.includes(g) && !loose.includes(g))) bad.push({ kind, seed, x, off, on, trail })
  }
  return { bad, names, nobody }
}

describe('lines followed at random', { timeout: 120_000 }, () => {
  it.each([['intimes', true], ['traffic', true], ['notes', true], ['intimes', false], ['traffic', false]] as const)('%s, the place each press touched kept: %s', (kind, places) => {
    const bad: unknown[] = []
    let names = 0, nobody = 0
    for (let seed = 1; seed <= 600 && bad.length < 4; seed++) { const x = check(kind, seed, 2 + seed % 7, places); bad.push(...x.bad); names += x.names; nobody += x.nobody }
    expect(bad.slice(0, 4).map(b => JSON.stringify(b))).toEqual([])
    expect(names).toBeGreaterThan(900)
    expect(nobody / names, `${nobody} of ${names}`).toBeLessThan(places ? 0.01 : 0.12)
  })
})
