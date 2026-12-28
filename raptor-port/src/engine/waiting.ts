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
/** a list before and after an act, whole; `as`: the lines that read differently now and are the same line (a time moved), by place */
export type ListDid = { was: string[]; now: string[]; as?: [was: number, now: number][] }
/** `at`: each detail, before and after. `r|<row>` a row on the day ('1') or not (''); `b|<box>|<part>` a part of a box;
 *  `p|<place>|<person>` how many times a person stands on a place. Of a row that came or went, the row alone.
 *  `of`: each list whose entries or order moved: rows by their ids, people by theirs, lines and notes by their words. */
export type DayDid = { at?: Record<string, [was: string, now: string]>; of?: Record<string, ListDid> }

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
/* a wave's lines between two days, matched as the count matches them */
function linesOf(key: string, a: string[], b: string[], was: Day, now: Day) {
  const x = waveOf(was, key), y = waveOf(now, key)
  return /^(it|tr):/.test(key) && x && y ? waveMatch(key.startsWith('it:'), x, y, a, b) : null
}
/* which entry of a list is which between two days: a wave's lines and the notes as the count has them, the rest by what they are */
function stoodIn(key: string, a: string[], b: string[], was: Day, now: Day): [was: number, now: number][] {
  if (/^(it|tr):/.test(key)) return linesOf(key, a, b, was, now)?.stood ?? []
  if (key.startsWith('dn:')) return matchLines(entries(a), entries(b)).stood
  return match(entries(a), entries(b)).stood.filter(([i]) => a[i])
}

/** WHAT ONE ACT DID TO A DAY, from the day before it and the day after it. Null where nobody could see a difference. */
export function whatChanged(was: Day, now: Day, di: number): DayDid | null {
  const diff = canonicalDiff(was, now, di)
  if (!diff.length) return null
  const before = dayAt(was, di), after = dayAt(now, di), at: NonNullable<DayDid['at']> = {}, of: NonNullable<DayDid['of']> = {}
  const had = rowPaths(was), has = rowPaths(now)
  for (const p of had) if (!has.has(p)) at['r|' + p] = ['1', '']
  for (const p of has) if (!had.has(p)) at['r|' + p] = ['', '1']
  for (const e of diff) {
    if (e.kind !== 'change' || isPersonAddr(e.addr) || /^(dn|it|tr):/.test(e.addr)) continue
    const key = ridKey(e.addr, e.was ? before : after)
    for (const [part, x, y] of eachPart(e.addr, e.from, e.to)) at[`b|${key}|${part}`] = [x, y]
  }
  const inputs = inputRowIds(was, now), crowds = [peopleOf(was, di, inputs), peopleOf(now, di, inputs)]
  for (const place of new Set(crowds.flatMap(c => [...c.keys()]))) {
    if (pathsOver(place).some(p => 'r|' + p in at)) continue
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
    const as = (linesOf(key, a, b, was, now)?.known ?? []).filter(([i, j]) => a[i] !== b[j])
    of[key] = { was: a, now: b, ...(as.length && { as }) }
  }
  return { ...(Object.keys(at).length && { at }), ...(Object.keys(of).length && { of }) }
}

/* ---- whose act a waiting change is ---- */
/** null: something changed it since and left no record, so nobody can be named. undefined: no act here tells of it. */
type Hand = number | null | undefined
export type Act<R> = { by: R; did: DayDid }
export interface Hands<R> {
  /** whose a line of "To go out" is: a box, a row, a line, a note or an order. */
  unit(u: Unit): R | null
  /** whose it is that a person came to a place, or left it. null: changed since with no record. undefined: no act here tells of it. */
  person(u: Unit, place: string, person: string, came: boolean): R | null | undefined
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

/** `acts`: oldest first, those still standing, on this day since it went out. */
export function handsOf<R>(acts: readonly Act<R>[], issued: Day, live: Day, di: number): Hands<R> {
  const inputs = inputRowIds(issued, live), crowds = [peopleOf(issued, di, inputs), peopleOf(live, di, inputs)]
  const lists = [listsOf(issued, di, crowds[0]), listsOf(live, di, crowds[1])], days = [dayAt(issued, di), dayAt(live, di)]
  const rowsNow = rowPaths(live)
  /* THE NEWEST OF ITS PARTS, and nobody where one of them has been changed since by something with no record */
  const newest = (hands: Hand[]): Hand => hands.includes(null) ? null : hands.reduce<Hand>((a, b) => a == null ? b : b == null ? a : Math.max(a, b), undefined)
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
    const alike = ranks.get(key) ?? []
    if (!alike.includes(u)) ranks.set(key, [...alike, u])
    return ranks.get(key)!.indexOf(u)
  }
  const changes = (key: string) => acts.flatMap(({ did }, i) => did.of?.[key] ? [{ i, ...did.of[key] }] : []).reverse()

  const person = (u: Unit, place: string, who: string, came: boolean): Hand => {
    const key = `p|${place}|${who}`, paths = pathsOver(place), n = copiesOf([...(crowds[1].get(place)?.values() ?? [])], who), k = rank(key + came, u)
    let next = n
    const level = came ? n - k : n + 1 + k
    for (const { i, v, stands } of told(key, paths)) {
      if (!v) return stands ? i : null
      if (+v[1] !== next) return null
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
    return newest([side(box.from, false), side(box.to, true)])
  }

  /* WHO PUT TWO ENTRIES THE OTHER WAY ROUND: the newest act after which x stands above y more often than as the day went out, and before
     which it did not (one of them was not there yet, or they stood as they went out). A line whose time moved is still that line, so back
     past its move it is looked for as it read then (`same`). Where that finds nobody, the words alone are asked: lines alike can be one
     another's to the count and not to the acts. */
  const turned = (key: string, x: string, y: string, went: number, same: boolean): Hand => {
    let xs = new Set([x]), ys = new Set([y]), next = above(lists[1].get(key) ?? [], xs, ys)
    for (const { i, was, now, as = [] } of changes(key)) {
      if (above(now, xs, ys) !== next) return null
      if (next <= went) return undefined
      const then = (words: Set<string>) => new Set([...[...words].filter(w => was.includes(w)), ...(same ? as : []).filter(([, j]) => words.has(now[j])).map(([k]) => was[k])])
      xs = then(xs); ys = then(ys); next = above(was, xs, ys)
      if (next <= went) return i
    }
    return undefined
  }
  const orderHand = (u: Unit): Hand => {
    const key = u.item, [a, b] = lists.map(l => l.get(key) ?? []), stood = stoodIn(key, a, b, issued, live)
    const row = (d: Day) => new Map(asList(d.ground).map(r => [r.rid, r])), ground = key === `mov:${di}.ground` ? [row(issued), row(live)] : null
    const hands: Hand[] = [], asked = new Set<string>()
    for (const [i, j] of stood) for (const [p, q] of stood) {
      if (!(i < p && j > q)) continue                          // a[i] went out above a[p], and stands below it now
      if (ground && !turnedByHand(ground[0].get(a[i])!, ground[0].get(a[p])!, ground[1].get(b[j])!, ground[1].get(b[q])!)) continue
      const pair = JSON.stringify([b[q], b[j]])
      if (asked.has(pair)) continue
      asked.add(pair)
      /* how often two lines that read so now stood so as the day went out: more than none only where lines read alike */
      const went = stood.reduce((n, [k, m]) => n + (b[m] === b[q] ? stood.filter(([l, o]) => b[o] === b[j] && k < l).length : 0), 0), hand = turned(key, b[q], b[j], went, true)
      hands.push(hand === undefined ? turned(key, b[q], b[j], above(a, new Set([b[q]]), new Set([b[j]])), false) : hand)
    }
    if (hands.length) return newest(hands)
    /* nobody passed anybody: only an empty box more or less among the same people */
    const last = changes(key)[0]
    return last && last.now.join(U) === b.join(U) ? last.i : null
  }

  const said = (i: Hand): R | null => (i == null ? null : acts[i].by)
  return {
    person: (u, place, who, came) => { const i = person(u, place, who, came); return i == null ? i : acts[i].by },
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
