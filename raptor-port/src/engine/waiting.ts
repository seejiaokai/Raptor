/* WHO MADE EACH WAITING CHANGE ([ASTRA-LOOK-BACK-FAULTS], the second redesign; D99, D109, D119, D4585).
   "To go out" compares two whole days, and used to name a change by reading the history's sentences forward. A sentence says what was
   pressed, not what of the day it left different, so each act the reader could not follow (a line typed again, two lines alike, a
   plan switched) named the wrong hand or none. Now each act says it itself: the day before it and the day after it are compared once,
   by the count's own comparison and matching, and what differs is kept with the act's line in the history (ELogRow.did). Nothing here
   reads a sentence, and nothing here matches lines but the count's own body.
   Three parts: what is kept (DayDid), working it out as an act is kept (whatChanged), and reading it back (handsOf). Pure: two days in,
   and the acts; no store is read. */
import { canonicalDiff, inputRowIds, isPersonAddr, peopleOf } from './canonical'
import { match, matchLines, type Entry } from './listmatch'
import { noteText } from './note'
import { ridKey, rowIdsOfKey } from './rowids'
import type { Day, Wave } from './schema'
import { drawnGround, turnedByHand, waveMatch, type Unit } from './units'

/* ---- what one act did to one day ---- */
/** a list before and after an act, whole: `was` and `now` name its entries by their place in `lines`, so each is kept once */
export type ListDid = { lines: string[]; was: number[]; now: number[] }
/** `at`: each detail, before and after. `r|<row>` a row on the day ('1') or not (''); `b|<box>|<part>` a part of a box;
 *  `p|<place>|<person>` how many times a person stands on a place; `h|<warning>` a warning hidden ('h') or not (''). Of a row that
 *  came or went, the row and the people who stood on it as it did.
 *  `of`: each list whose entries or order moved: rows by their ids, people by theirs, lines and notes by their words. */
export type Did = { at?: Record<string, [was: string, now: string]>; of?: Record<string, ListDid> }
/** WHAT ONE STEP DID TO ONE DAY THAT IS OUT, as its history line keeps it. `at` and `of`: what it changed of the live day.
 *
 *  A DAY WITH SEVERAL PLANS IS NOT BUILT IN THE ORDER THINGS WERE PRESSED: each plan has its own stretches of acts, and a copy shares
 *  its original's up to the copy. So the step that parks a plan, and the step that puts one in, each say so, as it is done, in
 *  a few letters; and the acts that built the live day are found by following those back (lineOf), never by working the plans
 *  out again from what was pressed:
 *  `park`: on the step that parked a plan (a switch away from it, a copy of it), under the ticket the plan keeps of that parking
 *  (engine/drafts.ts parkedNow; never its id, which another plan takes after a delete): where the stretch that ends here began.
 *  The lineId of the putting-in the live day stood on; '' it stood on none, its acts are the day's own from the start; '?' not
 *  known (that putting-in had no line yet).
 *  `put`: on the step that put a parked plan in as the live day. `of`: the ticket of the parking it took up ('' nothing is known
 *  of what was done on that plan). `base`: what the plan differed by from the day that went out before anything was done on it
 *  since, which is what the putting-in itself brought (D99). The step's own `at` and `of` then tell only what the putting-in
 *  altered of the plan as it was parked (a row left out, a deleted person stripped).
 *  A copy puts nothing in, so it has no `put`: the live day goes on with the very acts it had. */
export type DayDid = Did & { put?: { of: string; base?: Did }; park?: Record<string, string> }

const U = '␟'
const dayAt = (d: Day, di: number): Day[] => { const days: Day[] = []; days[di] = d; return days }
const asList = <T>(x: T[] | undefined | null): T[] => (Array.isArray(x) ? x : [])
const entries = (list: string[]): Entry[] => list.map((word, at) => ({ word, at }))
const copiesOf = (list: readonly string[], word: string) => list.reduce((n, x) => n + (x === word ? 1 : 0), 0)
/* the row an address stands on and every row over it, by their ids */
const pathsOver = (key: string): string[] => rowIdsOfKey(key).map((_, i, ids) => ids.slice(0, i + 1).join('.'))

function rowPaths(d: Day): Set<string> {
  const out = new Set<string>()
  const add = (rows: { rid?: string }[] | undefined, over = ''): string[] => asList(rows).map(r => {
    const path = r?.rid ? over + r.rid : ''
    if (path) out.add(path)
    return path && path + '.'
  })
  add(d.waves).forEach((w, gi) => { if (w) add(d.waves[gi].formations, w).forEach((f, li) => { if (f) add(d.waves[gi].formations[li].aircraft, f) }) })
  add(d.dutywaves).forEach((b, wi) => { if (b) add(d.dutywaves[wi].rows, b) })
  add(d.allhands); add(d.ground)
  for (const rows of Object.values(d.sims || {})) add(rows as { rid?: string }[])
  return out
}

/* A BOX IN THE PARTS THAT CHANGE BY THEMSELVES, by their place in it (engine/restore.ts dayKeys): a row's name, its cancel, its red box; a
   jet's stores, each by its own key. A box that grows a part grows it here with no word of it. */
function partsOf(addr: string, value: string | null | undefined): Map<string, string> {
  const s = value ?? ''
  if (addr.startsWith('st:')) {
    try {
      const stores: unknown = JSON.parse(s || '{}')
      if (stores && typeof stores === 'object') return new Map(Object.entries(stores).map(([k, v]) => [k, JSON.stringify(v)]))
    } catch { /* no list of stores: one value */ }
  }
  return new Map(s.split(U).map((x, i) => [String(i), x]))
}
const eachPart = (addr: string, from: string | null | undefined, to: string | null | undefined): [part: string, was: string, now: string][] => {
  const a = partsOf(addr, from), b = partsOf(addr, to)
  return [...new Set([...a.keys(), ...b.keys()])].map((k): [string, string, string] => [k, a.get(k) ?? '', b.get(k) ?? '']).filter(([, x, y]) => x !== y)
}

type Crowd = Map<string, Map<string, string>>
/* EVERY LIST OF A DAY THAT CAN BE PUT IN ANOTHER ORDER, under the very name the count gives a new order of it (Unit.item) */
function listsOf(d: Day, di: number, crowd: Crowd): Map<string, string[]> {
  const out = new Map<string, string[]>()
  const rows = (name: string, list: { rid?: string }[] | undefined) => out.set(`mov:${di}.${name}`, asList(list).map(r => String(r?.rid || '')))
  rows('wave', d.waves); rows('programme', d.allhands); rows('dutyblock', d.dutywaves); rows('ground', drawnGround(d))
  for (const [kind, list] of Object.entries(d.sims || {})) rows('sim.' + kind, list as { rid?: string }[])
  for (const w of asList(d.waves)) {
    rows('formation.' + w.rid, w.formations)
    for (const f of asList(w.formations)) rows(`aircraft.${w.rid}.${f.rid}`, f.aircraft)
    out.set(`it:${di}.${w.rid}`, asList(w.intimes).map(String))
    out.set(`tr:${di}.${w.rid}`, asList(w.traffic).map(String))
  }
  for (const b of asList(d.dutywaves)) rows('duty.' + b.rid, b.rows)
  out.set('dn:' + di, asList(d.notes).map(noteText))
  for (const [place, cells] of crowd) if (/\.[LP]$/.test(place)) out.set(place, [...cells.values()])
  return out
}
const waveOf = (d: Day, key: string): Wave | undefined => asList(d.waves).find(w => w.rid === key.split('.')[1])
/* which entry of a list is which between two days: a wave's lines and the notes as the count has them, the rest by what they are. Lists
   that hold the very same entries go by them alone, which is what the count's longer matching comes to */
function stoodIn(key: string, a: string[], b: string[], was: Day, now: Day): [was: number, now: number][] {
  const x = waveOf(was, key), y = waveOf(now, key), lines = /^(it|tr):/.test(key)
  if (a.length !== b.length || [...a].sort().join(U) !== [...b].sort().join(U)) {
    if (lines) return x && y ? waveMatch(key.startsWith('it:'), x, y, a, b).stood : []
    if (key.startsWith('dn:')) return matchLines(entries(a), entries(b)).stood
  }
  return match(entries(a), entries(b)).stood.filter(([i]) => a[i] || lines)
}
/* a scheduler note made public (D1588) keeps the choice while it has no words, and reads as changed only with them (engine/restore.ts
   dayKeys): so the choice is told by itself, never as part of what was typed */
const PUBLIC = ['pn', 'sn', 'gn', 'dtn']
const isPublic = (d: Day, blk: string): string => asList(d.npub).includes(blk) ? 'public' : ''

/** WHAT ONE ACT DID TO A DAY, from the day before it and the day after it. Null where nobody could see a difference. */
export function whatChanged(was: Day, now: Day, di: number): Did | null {
  const diff = canonicalDiff(was, now, di), shown = PUBLIC.filter(k => isPublic(was, k) !== isPublic(now, k))
  if (!diff.length && !shown.length) return null
  const before = dayAt(was, di), after = dayAt(now, di), at: NonNullable<Did['at']> = {}, of: NonNullable<Did['of']> = {}
  const had = rowPaths(was), has = rowPaths(now)
  for (const p of had) if (!has.has(p)) at['r|' + p] = ['1', '']
  for (const p of has) if (!had.has(p)) at['r|' + p] = ['', '1']
  for (const e of diff) {
    if (e.kind !== 'change' || isPersonAddr(e.addr) || /^(dn|it|tr):/.test(e.addr)) continue
    const key = ridKey(e.addr, e.was ? before : after)
    for (const [part, x, y] of eachPart(e.addr, e.from, e.to)) if (part !== '1' || !PUBLIC.includes(key.split(':')[0]!)) at[`b|${key}|${part}`] = [x, y]
  }
  for (const k of shown) at[`b|${k}:${di}|1`] = [isPublic(was, k), isPublic(now, k)]
  const inputs = inputRowIds(was, now), crowds = [peopleOf(was, di, inputs), peopleOf(now, di, inputs)]
  for (const place of new Set(crowds.flatMap(c => [...c.keys()]))) {
    const [x, y] = crowds.map(c => [...(c.get(place)?.values() ?? [])])
    for (const person of new Set([...x, ...y])) {
      const n = copiesOf(x, person), m = copiesOf(y, person)
      if (person && n !== m) at[`p|${place}|${person}`] = [String(n), String(m)]
    }
  }
  const [old, live] = [listsOf(was, di, crowds[0]), listsOf(now, di, crowds[1])]
  for (const key of new Set([...old.keys(), ...live.keys()])) {
    const a = old.get(key) ?? [], b = live.get(key) ?? []
    if (a.length === b.length && a.every((x, i) => x === b[i])) continue
    const lines = [...new Set([...a, ...b])], place = new Map(lines.map((x, i) => [x, i]))
    of[key] = { lines, was: a.map(x => place.get(x)!), now: b.map(x => place.get(x)!) }
  }
  return Object.keys(at).length || Object.keys(of).length ? { ...(Object.keys(at).length && { at }), ...(Object.keys(of).length && { of }) } : null
}

/* ---- whose act a waiting change is ---- */
/** null: something changed it since and left no record, so nobody can be named. undefined: no act here tells of it. */
type Hand = number | null | undefined
export type Act<R> = { by: R; did: Did }
export interface Hands<R> {
  /** whose a line of "To go out" is: a box, a row, a line, a note or an order. */
  unit(u: Unit): R | null
  /** whose it is that a person came to a place, or left it. null: changed since with no record. undefined: no act here tells of it. */
  person(u: Unit, place: string, person: string, came: boolean): R | null | undefined
  /** whose it is that a warning is hidden, or flagged again. */
  hide(warning: string, hidden: boolean): R | null
}

/* ---- the acts that built the live day ---- */
/** a history line, as far as this reads it */
export type Told = { lineId: string; did?: Record<string, DayDid> }
/** THE LINES WHOSE ACTS BUILT THE LIVE DAY, oldest first, as places in `rows` (the history, oldest first). `put`: the place of the
 *  putting-in the live day stands on (-1 none).
 *
 *  With no plan put in: every line that tells of the day. After one: the newest stretch runs from that putting-in to now. Its
 *  `of` names the parking it took up; that parking's record names the putting-in its own stretch began with; and so back, one
 *  stretch for each time the plan (or the plan it was copied from) was the live day. Each link was written by the step that made
 *  it, from the command's own record. Nothing here knows a plan's id or name, or infers which plan an act was done on: a plan
 *  looked at, copied, renamed or deleted cannot change the answer, because nothing asks. Where a link is missing the walk stops,
 *  and what was done before it is nobody's ("earlier"), never another plan's.
 *  `active`: not an Undo's or a Redo's own line, nor one taken back. `wall`: the first place past every record that will not read
 *  (engine/editlog.ts elogStanding): a stretch with no putting-in to start it starts there, for that record may be a putting-in's. */
export function lineOf<T extends Told>(rows: readonly T[], iso: string, active: (r: T) => boolean, wall = 0): { put: number; at: number[] } {
  const did = (i: number) => (active(rows[i]!) ? rows[i]!.did?.[iso] : undefined)
  let put = rows.length - 1
  while (put >= wall && !did(put)?.put) put--
  if (put < wall) put = -1
  /* the stretches, newest first: each from its putting-in (or the wall) up to, not with, the line that parked it (or now) */
  const runs: [from: number, to: number][] = []
  let parks: Map<string, number> | undefined, puts: Map<string, number> | undefined
  for (let s = put, to = rows.length; ;) {
    runs.push([s < 0 ? wall : s, to])
    const ticket = s < 0 ? '' : did(s)!.put!.of
    if (!ticket) break
    if (!parks) { parks = new Map(); puts = new Map(); rows.forEach((r, i) => { const d = did(i); if (d?.put) puts!.set(r.lineId, i); for (const k of Object.keys(d?.park ?? {})) parks!.set(k, i) }) }
    const p = parks.get(ticket), on = p == null || p > s ? '?' : did(p)!.park![ticket]!
    if (on === '?') break
    const a = on ? puts!.get(on) : -1
    /* (its putting-in kept, and not standing or not before it: not known. Not kept at all: it went with all that was older, the
       history's limit taking the oldest first, so the stretch is what is left up to the parking) */
    if (a == null ? rows.some(r => r.lineId === on) : a >= p!) break
    to = p!
    s = a ?? -1
  }
  const at: number[] = []
  for (const [from, to] of runs.reverse()) for (let i = from; i < to; i++) if (did(i)) at.push(i)
  return { put, at }
}
/** …AS ACTS, for the day as it went out last: `out` is the place of the line that put it out (-1: not kept). What a plan put in
 *  brought is the first of them and is its putter's; each line after gives what it changed itself. A line from before the day
 *  went out tells of nothing that waits, wherever it stands. */
export function actsOf<T extends Told>(rows: readonly T[], iso: string, line: { put: number; at: number[] }, out: number): Act<T>[] {
  const acts: Act<T>[] = [], base = line.put > out ? rows[line.put]!.did![iso]!.put!.base : undefined
  if (base) acts.push({ by: rows[line.put]!, did: base })
  for (const i of line.at) {
    const { at, of } = rows[i]!.did![iso]!
    if (i > out && (at || of)) acts.push({ by: rows[i]!, did: { ...(at && { at }), ...(of && { of }) } })
  }
  return acts
}

/* how many times one of `xs` stands above one of `ys` in a list. Of two that read the same nobody can say which is above */
function above(list: readonly string[], xs: ReadonlySet<string>, ys: ReadonlySet<string>): number {
  const over: string[] = []
  let n = 0
  for (const word of list) {
    if (ys.has(word)) n += over.filter(x => x !== word).length
    if (xs.has(word)) over.push(word)
  }
  return n
}

/** `acts`: those that built this day since it went out, in the order they built it (actsOf). */
export function handsOf<R>(acts: readonly Act<R>[], issued: Day, live: Day, di: number): Hands<R> {
  const inputs = inputRowIds(issued, live), crowds = [peopleOf(issued, di, inputs), peopleOf(live, di, inputs)]
  const lists = [listsOf(issued, di, crowds[0]), listsOf(live, di, crowds[1])], days = [dayAt(issued, di), dayAt(live, di)]
  const rowsNow = rowPaths(live)
  /* THE NEWEST OF ITS PARTS, and nobody where one of them has been changed since by something with no record. The newest by the order
     the acts built the day, never by the clock: what a plan brought stood there before all that was typed on it, however late it was put
     in, so a look at another plan cannot take a time whose other half somebody typed (D99) */
  const newest = (hands: Hand[]): Hand => hands.includes(null) ? null : hands.reduce<Hand>((a, b) => a == null ? b : b == null ? a : a > b ? a : b, undefined)
  /* the acts that tell of a place, newest first. A row come back brings all that stands on it, and one gone takes it. */
  function* told(key: string, paths: string[]): Generator<{ i: number; v?: [string, string]; stands: boolean }> {
    for (let i = acts.length - 1; i >= 0; i--) {
      const at = acts[i].did.at, v = at?.[key], over = at && !v ? paths.find(p => at['r|' + p]) : undefined
      if (v || over) yield { i, v, stands: !over || !!at!['r|' + over][1] === rowsNow.has(over) }
    }
  }
  const one = (key: string, paths: string[], value: string): Hand => {
    for (const { i, v, stands } of told(key, paths)) return stands && (!v || v[1] === value) ? i : null
    return undefined
  }
  /* WHO TOOK A NUMBER PAST A LEVEL, back from what it is now: of two copies put on by two people, each has his own */
  const past = (steps: Iterable<{ i: number; was: number; now: number }>, stands: number, level: number, up: boolean): Hand => {
    let next = stands
    for (const { i, was, now } of steps) {
      if (now !== next) return null
      if (up ? was < level && now >= level : was >= level && now < level) return i
      next = was
    }
    return undefined
  }
  /* two lines of "To go out" that read the same are the first and the second of their kind, the newest first */
  const ranks = new Map<string, Unit[]>()
  const rank = (key: string, u: Unit): number => {
    const had = ranks.get(key) ?? [], alike = had.includes(u) ? had : [...had, u]
    ranks.set(key, alike)
    return alike.indexOf(u)
  }
  const asked = new Map<string, { i: number; was: string[]; now: string[] }[]>()
  const changes = (key: string) => {
    if (!asked.has(key)) asked.set(key, acts.flatMap(({ did }, i) => {
      const l = did.of?.[key]
      return l ? [{ i, was: l.was.map(x => l.lines[x]!), now: l.now.map(x => l.lines[x]!) }] : []
    }).reverse())
    return asked.get(key)!
  }

  const person = (u: Unit, place: string, who: string, came: boolean): Hand => {
    const key = `p|${place}|${who}`, n = copiesOf([...(crowds[1].get(place)?.values() ?? [])], who), k = rank(key + came, u)
    let next = n
    const level = came ? n - k : n + 1 + k
    for (const { i, v } of told(key, [])) {
      if (!v || +v[1] !== next) return null
      if (came ? +v[0] < level && next >= level : +v[0] >= level && next < level) return i
      next = +v[0]
    }
    return undefined
  }

  /* A LINE OR A NOTE, by how many of its words the list holds: one more now than went out, or one fewer. Where the count says a line
     became one that was there all along (lines alike that changed places, D4532), it reads so since lines last changed places by it. */
  const lineHand = (u: Unit): Hand => {
    const box = u.boxes[0]!, key = box.addr.startsWith('dn:') ? 'dn:' + di : ridKey(box.addr, days[box.was ? 0 : 1])
    const [a, b] = lists.map(l => l.get(key) ?? []), of = changes(key)
    const side = (word: string | null, came: boolean): Hand => {
      if (word == null) return undefined
      const n = copiesOf(a, word), m = copiesOf(b, word), k = rank(`${key}|${word}|${came}`, u)
      const steps = of.map(x => ({ i: x.i, was: copiesOf(x.was, word), now: copiesOf(x.now, word) }))
      if (came ? m > n : m < n) return past(steps, m, came ? m - k : m + 1 + k, came)
      const its = new Set([word])
      return of.find(({ was, now }) => was.includes(word) && now.some(y => was.includes(y) && above(now, its, new Set([y])) !== above(was, its, new Set([y]))))?.i
    }
    const hand = newest([side(box.from, false), side(box.to, true)])
    /* emptied by one and its blank line then taken off by another: the line is gone since that one's act */
    if (hand == null || !box.from || box.to != null) return hand
    const cleared = of.find(x => x.i === hand)
    if (!cleared || copiesOf(cleared.now, '') <= copiesOf(cleared.was, '')) return hand
    return of.find(x => x.i > hand && copiesOf(x.now, '') < copiesOf(x.was, ''))?.i ?? hand
  }

  /* WHO PUT TWO ENTRIES THE OTHER WAY ROUND. After each act the count's own matching says where each entry of the day that went out stood,
     so which pairs of them stood the other way round is read the same way at every step as it is today: the newest act after which a
     pair did, and before which it did not (one of them was not there, or they stood as they went out). By the entry, never its words:
     of two lines alike each has its own place. */
  const orderHand = (u: Unit): Hand => {
    const key = u.item, [a, b] = lists.map(l => l.get(key) ?? [])
    const row = (d: Day) => new Map(asList(d.ground).map(r => [r.rid, r])), ground = key === `mov:${di}.ground` ? [row(issued), row(live)] : null
    /* (each list matched once, however many acts left it so) */
    const known = new Map<string, Map<number, number>>()
    const placesIn = (list: string[]): Map<number, number> => {
      const k = list.join(U)
      if (!known.has(k)) known.set(k, new Map(stoodIn(key, a, list, issued, live)))
      return known.get(k)!
    }
    const crossed = (places: Map<number, number>, i: number, p: number) => (places.get(i) ?? -1) > (places.get(p) ?? Infinity)   // a[i] went out above a[p], and stands below it
    const steps: { i: number; was: Map<number, number>; now: Map<number, number> }[] = []
    const pair = (i: number, p: number): Hand => {
      for (const [n, x] of changes(key).entries()) {
        const s = steps[n] ??= { i: x.i, was: placesIn(x.was), now: placesIn(x.now) }
        if (!crossed(s.now, i, p)) return null
        if (!crossed(s.was, i, p)) return s.i
      }
      return undefined
    }
    const today = placesIn(b), stood = [...today.keys()].sort((x, y) => x - y), hands: Hand[] = []
    for (const [k, i] of stood.entries()) for (const p of stood.slice(k + 1)) {
      if (!crossed(today, i, p)) continue
      const [x, y] = [b[today.get(i)!]!, b[today.get(p)!]!]
      if (ground && !turnedByHand(ground[0].get(a[i])!, ground[0].get(a[p])!, ground[1].get(x)!, ground[1].get(y)!)) continue
      hands.push(pair(i, p))
    }
    if (hands.length) return newest(hands)
    /* nobody passed anybody: only an empty box more or less among the same people */
    const last = changes(key)[0]
    return last && last.now.join(U) === b.join(U) ? last.i : null
  }

  const said = (i: Hand): R | null => (i == null ? null : acts[i].by)
  return {
    person: (u, place, who, came) => { const i = person(u, place, who, came); return i == null ? i : acts[i].by },
    hide: (warning, hidden) => said(one('h|' + warning, [], hidden ? 'h' : '')),
    unit: u => {
      if (u.aspect === 'order') return said(orderHand(u))
      const boxes = u.boxes.filter(b => !b.addr.startsWith('iu:'))
      if (boxes.length && /^(dn|it|tr):/.test(boxes[0].addr)) return said(lineHand(u))
      if (u.aspect === 'add' || u.aspect === 'remove') {
        const paths = pathsOver(u.item)
        return said(one('r|' + paths.at(-1), paths.slice(0, -1), u.aspect === 'add' ? '1' : ''))
      }
      return said(newest(boxes.flatMap(b => {
        const key = ridKey(b.addr, days[b.was ? 0 : 1])
        return eachPart(b.addr, b.from, b.to).map(([part, , now]) => one(`b|${key}|${part}`, pathsOver(key), now))
      })))
    },
  }
}
