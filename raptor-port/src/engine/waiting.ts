/* WHO MADE EACH WAITING CHANGE ([ASTRA-LOOK-BACK-FAULTS], the second redesign; D99, D109, D119, D4585).
   "To go out" compares two whole days, and used to name a change by reading the history's sentences forward. A sentence says what was
   pressed, not what of the day it left different, so each act the reader could not follow (a line typed again, two lines alike, a
   plan switched) named the wrong hand or none. Now each act says it itself: the day before it and the day after it are compared once,
   by the count's own comparison and matching, and what differs is kept with the act's line in the history (ELogRow.did). Nothing here
   reads a sentence, and nothing here matches lines but the count's own body.
   Three parts: what is kept (DayDid), working it out as an act is kept (whatChanged), and reading it back (handsOf). Pure: two days in,
   and the acts; no store is read.

   WHICH SHELF A LINE ASKS (D4780). The one rule, and everything that names a waiting change goes by it (ui/pendlist.ts): a waiting change
   is named by what it belongs to, and that stands on one of three shelves.
   - ITS PLAN: what each plan has its own copy of. Every row, box, seat, line and note, and their order. Asked of the acts that built the
     live plan, and of no act done on another.
   - THE WHOLE DAY: what its plans share. The warnings hidden on it. Asked of every act since the day went out, whichever plan was live.
   - THE MEETING (any input) OR THE PERSON IT IS ABOUT. An input's record, times, people, filing and red box; a person's marks and their
     going. Asked of the history's lines about it, whichever plan was live. A plan's copy of an input's row never answers for the
     input: the row is on every plan of the day or on none (D4781, D4783). Where those lines are silent, nobody is named.
   A line with parts on two shelves names the newest part, each by its own time (newestPart). What a plan brought is the one exception, and
   only beside what was typed on that same plan: it stood there before any of that, however late the plan was put in (D99). */
import { canonicalDiff, inputRowIds, isPersonAddr, peopleOf } from './canonical'
import { match, matchLines, type Entry } from './listmatch'
import { noteText } from './note'
import { oilDecisionsOf } from './oilev'
import { isSpecial } from './people'
import { ridKey, rowIdsOfKey } from './rowids'
import type { Day, Wave } from './schema'
import { drawnGround, turnedByHand, waveMatch, type Unit } from './units'

/* ---- what one act did to one day ---- */
/** a list before and after an act, whole: `was` and `now` name its entries by their place in `lines`, so each is kept once */
export type ListDid = { lines: string[]; was: number[]; now: number[] }
/** `at`: each detail, before and after. `r|<row>` a row on the day ('1') or not (''); `b|<box>|<part>` a part of a box;
 *  `p|<place>|<person>` how many times a person stands on a place; `c|<place>|<cell>` who stands in one cell of it, where a placeholder came to
 *  that cell or left it (two of them can stand on a row at once); `h|<warning>` a warning hidden ('h') or not (''); `o|<decision>`
 *  an OIL decision of the scheduler's on the day ('' none; engine/oilev.ts oilDecisionsOf); `m|<input>` an input's line that the
 *  step brought to the day ('1') or took off it (''), by its dates or its filing (state/sched-commit.ts linesMoved). Of a row that
 *  came or went, the row and the people who stood on it as it did.
 *  `of`: each list whose entries or order moved: rows by their ids, people by theirs, lines and notes by their words; and beside the
 *  notes' words, under `nid:<day>`, the notes' own ids in the same order, for two notes can read the same. */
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
 *  AN AMENDMENT CAN BE TAKEN BACK, and then an older issue is the day that went out: so `vs` says which issue `base` was measured
 *  against, and `back` keeps the same for each older one the plan was parked before ({}: it differed in nothing).
 *  A copy puts nothing in, so it has no `put`: the live day goes on with the very acts it had.
 *  Nothing in it at all: the step changed the day, and the app put it all back at once (state/changelines.ts). */
export type Put = { of: string; base?: Did; vs?: number; back?: Record<string, Did> }
export type DayDid = Did & { put?: Put; park?: Record<string, string> }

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
/* (an input's line with the number of its arrival, schema.ts Came: one that left and came back since an act no longer stands where that act put it) */
const plainRow = (x: string): string => x.split('@')[0]!
function listsOf(d: Day, di: number, crowd: Crowd): Map<string, string[]> {
  const out = new Map<string, string[]>()
  const rows = (name: string, list: { rid?: string }[] | undefined) => out.set(`mov:${di}.${name}`, asList(list).map(r => String(r?.rid || '')))
  rows('wave', d.waves); rows('programme', d.allhands); rows('dutyblock', d.dutywaves); out.set(`mov:${di}.ground`, drawnGround(d).map(r => String(r.rid || '') + (r.arr ? '@' + r.arr : '')))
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
  const [had1, has1] = [was, now].map(d => oilDecisionsOf(d.oild)), decided = [...new Set([...had1!.keys(), ...has1!.keys()])].filter(k => had1!.get(k) !== has1!.get(k))
  if (!diff.length && !shown.length && !decided.length) return null
  const before = dayAt(was, di), after = dayAt(now, di), at: NonNullable<Did['at']> = {}, of: NonNullable<Did['of']> = {}
  for (const k of decided) at['o|' + k] = [had1!.get(k) ?? '', has1!.get(k) ?? '']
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
    for (const cell of new Set(crowds.flatMap(c => [...(c.get(place)?.keys() ?? [])]))) {
      const [p, q] = crowds.map(c => c.get(place)?.get(cell) ?? '')
      if (p !== q && [p, q].some(isSpecial)) at[`c|${place}|${cell}`] = [p!, q!]
    }
  }
  const [old, live] = [listsOf(was, di, crowds[0]), listsOf(now, di, crowds[1])]
  for (const key of new Set([...old.keys(), ...live.keys()])) {
    const a = old.get(key) ?? [], b = live.get(key) ?? []
    if (a.length === b.length && a.every((x, i) => x === b[i])) continue
    const lines = [...new Set([...a, ...b])], place = new Map(lines.map((x, i) => [x, i]))
    of[key] = { lines, was: a.map(x => place.get(x)!), now: b.map(x => place.get(x)!) }
  }
  /* (beside the notes' words whenever those moved, and whenever the ids did: the next act then says which of two notes alike it met) */
  const ids = [was, now].map(d => asList(d.notes).map(n => String(n?.rid || '')))
  if (of['dn:' + di] || ids[0]!.join(U) !== ids[1]!.join(U)) {
    const lines = [...new Set(ids.flat())], place = new Map(lines.map((x, i) => [x, i]))
    of['nid:' + di] = { lines, was: ids[0]!.map(x => place.get(x)!), now: ids[1]!.map(x => place.get(x)!) }
  }
  return Object.keys(at).length || Object.keys(of).length ? { ...(Object.keys(at).length && { at }), ...(Object.keys(of).length && { of }) } : null
}

/* ---- whose act a waiting change is ---- */
/** null: something changed it since and left no record, so nobody can be named. undefined: no act here tells of it. */
type Hand = number | null | undefined
/** `put`: the act is a plan put in: with `base` it tells what that plan brought, else what the putting-in altered of it */
export type Act<R> = { by: R; did: Did; put?: true; base?: true; lines?: Placed; sort?: true }
/** WHICH LINE OF A WAVE'S LIST A PRESS TOUCHED, as the control that did it says (a line has no id, and two can read the same): `from`, for
 *  each line after it, the place it stood at before (-1: a new line); `key`, the list. (`sort`, on the act: Auto sort and Sort all keep lines that
 *  read the same in their own order) */
export type Placed = { key: string; from: number[] }
export interface Hands<R> {
  /** whose a line of "To go out" is: a box, a row, a line or a note; of an order, whoever turned something last. */
  unit(u: Unit): R | null
  /** whose a new order is: everybody whose turn of two of its entries still stands, the newest last; null where one of them cannot be told. */
  turned(u: Unit): R[] | null
  /** the act by which a person came to a place, or left it (`other`: who the line says left it, or came, for them). null: changed since
   *  with no record. undefined: no act here tells of it. `doubt`: it is one of several people's, and this is the newest it can be. */
  person(u: Unit, place: string, person: string, came: boolean, other?: string): (Act<R> & { doubt?: true }) | null | undefined
  /** whose act put a whole row on the day, or took it off: a filing, a change of its dates, a version loaded. For an input's row, which no plan brings (D4781, D363). */
  loaded(u: Unit): R | null
  /** …of an input still on the programme, whose row came to this day or left it: the last act that moved that row, by its dates too. */
  moved(u: Unit, input: string, came: boolean): R | null
  /** who pressed the newest of these OIL decisions (engine/oilev.ts oilDecisionsMoved), null where nobody can be named for one of them. */
  decided(keys: readonly string[]): R | null
  /** whose it is that a warning is hidden, or flagged again. */
  hide(warning: string, hidden: boolean): R | null
}
/** one part of a line: whose, since when, and where it was done: on this plan (`typed`), by putting the plan in (`brought`), or on no
 *  plan (a deletion, an input's own line). `doubt`: whose it is cannot be told, only that it is no newer than this */
export type Part<R> = { by: R; t: number; on?: 'typed' | 'brought'; doubt?: boolean }
/** THE NEWEST PART OF A LINE, each by its own time; but what a plan brought is older than all that was typed on that plan (the rule above).
 *  Nobody where the newest is one that cannot be told */
export function newestPart<R extends { seq: number }>(parts: readonly Part<R>[]): R | null {
  const typed = parts.some(p => p.on === 'typed')
  let best: Part<R> | null = null
  for (const p of parts) if (!(typed && p.on === 'brought') && (!best || p.t > best.t || (p.t === best.t && p.by.seq > best.by.seq))) best = p
  return best && parts.some(p => p.by === best!.by && !p.doubt) ? best.by : null
}

/* ---- the acts that built the live day ---- */
/** a history line, as far as this reads it (`key`, `pl`: the box it is about, and which of its lines: engine/publish.ts markLines) */
export type Told = { lineId: string; did?: Record<string, DayDid>; key?: string; pl?: string }
const placedBy = ({ key, pl }: Told): Placed | undefined => key && pl?.startsWith('lines:') ? { key, from: pl.slice(6).split(',').filter(Boolean).map(Number) } : undefined
/* a sort's own line names the In-time lists it moved (ui/rowlines.ts logOrders); a drag's never does, for it has a line of its own, with the places */
const isSort = ({ pl }: Told): boolean => !!pl?.split('|').some(x => x.startsWith('order:intimes.'))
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
/** …AS ACTS, for the day as it went out last: `out` is the place of the line that put it out (-1: not kept), `issue` its number. What a
 *  plan put in brought is the first of them and is its putter's; each line after gives what it changed itself. A line from before the
 *  day went out tells of nothing that waits, wherever it stands. */
export function actsOf<T extends Told>(rows: readonly T[], iso: string, line: { put: number; at: number[] }, out: number, issue?: number): Act<T>[] {
  const acts: Act<T>[] = [], put = line.put > out ? rows[line.put]!.did![iso]!.put! : undefined
  const base = put && (issue == null || put.vs == null || put.vs === issue ? put.base : put.back?.[issue])
  if (base && (base.at || base.of)) acts.push({ by: rows[line.put]!, did: base, put: true, base: true })
  for (const i of line.at) {
    const { at, of, put: puts } = rows[i]!.did![iso]!
    const lines = placedBy(rows[i]!), sort = isSort(rows[i]!)
    if (i > out && (at || of)) acts.push({ by: rows[i]!, did: { ...(at && { at }), ...(of && { of }) }, ...(puts && { put: true as const }), ...(lines && { lines }), ...(sort && { sort: true as const }) })
  }
  return acts
}
/** …AND THE WHOLE DAY'S: every line that stands and tells of it since it went out, whichever plan was live */
export function dayActs<T extends Told>(rows: readonly T[], iso: string, active: (r: T) => boolean, wall: number, out: number): Act<T>[] {
  return rows.flatMap((r, i) => { const d = i > out && i >= wall && active(r) ? r.did?.[iso] : undefined; return d?.at ? [{ by: r, did: { at: d.at }, ...(d.put && { put: true as const }) }] : [] })
}

/* worked out once for each list asked of */
const remember = <T>(f: (key: string) => T): ((key: string) => T) => {
  const known = new Map<string, T>()
  return key => { if (!known.has(key)) known.set(key, f(key)); return known.get(key)! }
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

/* EACH LINE OF A LIST IS FOLLOWED FROM ACT TO ACT (D4780; the lines alike of 29 Dec 26). A line is not its words: of two lines given the
   same words by two people each is its own maker's, and counting copies of the words named the newer of them for both. So a line is
   the thing in its place, and each act takes some lines to another place, to other words, or off the list.
   `at`: its place on the list as the day went out (-1: it was not there). `now`: what it reads (null: it is gone). `by`: the act that
   left it so, and `off` the one that took the words off that it went out with, or the line itself (undefined: none, it reads as it
   went out; null: something with no record). */
type Line = { at: number; now: string | null; off: Hand; by: Hand }
/* ONE WAY IT CAN ALL HAVE BEEN: the lines as they stand, and those that went out and are gone. Where no control said which line it touched
   (Placed), of lines that read the same the list alone does not say which was taken out or dragged: so every way is followed on, and
   a name is given only where all of them give it. */
type Way = { lines: Line[]; gone: Line[] }
/* The most ways one group of words (below) is followed in. Past it nobody can be named for that group until its lines read as they went out again:
   ways that come to look the same later say nothing of those that were let go. */
const MOST_WAYS = 64
/* one change of a list: `from`, where each line stood before it, where that is known */
type Step = { by: Hand; was: string[]; now: string[]; from?: number[]; back?: number[] }
/* IN GROUPS OF WORDS THAT HAVE TO DO WITH EACH OTHER: two words are of one group once an act took one off and put the other on. Each group is
   followed by itself, over the list with only its own words left in: eight pairs of lines alike are eight small questions and never one of 256
   ways, and a line taken off beside them keeps its name. The group of a word, by a word that stands for it */
function groupsOf(steps: readonly Step[]): (word: string) => string {
  const over = new Map<string, string>()
  const top = (x: string): string => { let y = x; while (over.has(y)) y = over.get(y)!; return y }
  const join = (x: string, y: string) => { const [p, q] = [top(x), top(y)]; if (p !== q) over.set(p, q) }
  const less = (a: readonly string[], b: readonly string[]) => { const left = [...b]; return a.filter(x => { const i = left.indexOf(x); if (i >= 0) left.splice(i, 1); return i < 0 }) }
  for (const { was, now, from } of steps) {
    const off = less(was, now), on = less(now, was)
    for (const x of off) for (const y of on) join(x, y)
    from?.forEach((i, j) => { if (i >= 0) join(was[i]!, now[j]!) })
  }
  return top
}

/* WHERE EACH LINE STOOD BEFORE ONE ACT, in every way it can have been: one line typed over, put in, taken out or dragged is found from the two
   lists, and a version or a plan that differs in one line alone goes the same way. Anything more in one act is all one person's: the lines
   that read the same stay, as the count pairs them, the others went and others came. Which of those became which nothing says, so none
   is taken for another. */
function placesOf(a: readonly string[], b: readonly string[], pairs: () => [was: number | undefined, now: number | undefined][]): number[][] {
  const all = a.map((_, i) => i), fits = (way: number[]) => way.every((i, j) => i < 0 || a[i] === b[j])
  let ways: number[][] = []
  if (a.length === b.length) {
    if (a.filter((x, i) => x !== b[i]).length < 2) return [all]
    ways = all.flatMap(r => all.map(s => { const way = all.filter(i => i !== r); way.splice(s, 0, r); return way }))
  } else if (a.length === b.length + 1) ways = all.map(r => all.filter(i => i !== r))
  else if (a.length + 1 === b.length) ways = b.map((_, s) => [...all.slice(0, s), -1, ...all.slice(s)])
  ways = ways.filter(fits)
  if (ways.length) return ways
  const way = b.map(() => -1)
  for (const [i, j] of pairs()) if (i != null && j != null && a[i] === b[j]) way[j] = i
  return [way]
}
/* one act on a list, done one way (`out`: the list as the day went out; `its`: the place there of a note that comes back, by its id). A NEW LINE
   THAT READS AS ONE THAT IS GONE IS THAT LINE AGAIN, as the count has it: nothing of it waits, and whoever takes it off next took it off.
   Never an empty one: that is only a new line before anything is typed in it.
   Of several gone alike it is the last to go; taken off by several people (`whose`), it can be any one's. */
function passOn({ lines, gone }: Way, out: readonly string[], next: readonly string[], by: Hand, from: number[], its: readonly number[], whose: (h: Hand) => unknown): Way[] {
  const made = (l: Line, now: string | null): Line => ({ at: l.at, now, off: l.at >= 0 && (now == null || l.by === undefined) ? by : l.off, by })
  const back = new Set(its), kept = new Set(from)
  const typed = (l: Line, now: string): Line => now === out[l.at] ? { at: l.at, now, off: undefined, by: undefined } : made(l, now)
  let ways: Way[] = [{
    lines: next.map((now, j): Line => {
      const l = lines[from[j]!] ?? gone.find(g => g.at === its[j])
      return !l ? { at: -1, now, off: undefined, by } : l.now === now ? l : typed(l, now)
    }),
    gone: [...gone.filter(g => !back.has(g.at)), ...lines.filter((l, i) => l.at >= 0 && !kept.has(i)).map(l => made(l, null))],
  }]
  for (const j of next.keys()) if (ways.length <= MOST_WAYS) ways = ways.flatMap(w => {
    const l = w.lines[j]!, alike = l.at < 0 && l.now ? w.gone.filter(g => out[g.at] === l.now) : [], again = alike.filter(g => !alike.some(x => x !== g && whose(x.by) === whose(g.by) && ((x.by ?? -1) > (g.by ?? -1) || (x.by === g.by && x.at < g.at))))
    return again.length ? again.map(g => ({ lines: w.lines.map((x, i) => (i === j ? typed(g, l.now!) : x)), gone: w.gone.filter(x => x !== g) })) : [w]
  })
  return ways
}
const readsAs = ({ lines, gone }: Way) => JSON.stringify([lines, [...gone].sort((x, y) => x.at - y.at)], (_, x: unknown) => x === undefined ? 'none' : x)

/** `acts`: those that built this day since it went out, in the order they built it (actsOf). `whole`: the whole day's (dayActs).
 *  `whose`: the person an act is by, for of several acts that can each have made a change all may be one person's.
 *  `given`: whoever last put the input of this row on the day (`before` that act, else with no act on the day). */
export function handsOf<R>(acts: readonly Act<R>[], issued: Day, live: Day, di: number, whole: readonly Act<R>[] = acts, whose: (by: R) => unknown = by => by, given: (row: string, before?: R) => R | null = () => null): Hands<R> {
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

  const personOf = (h: Hand) => h == null ? h : whose(acts[h]!.by)
  const agreed = (hands: Hand[]): Hand => hands.every(h => personOf(h) === personOf(hands[0])) ? newest(hands) : null
  /* A PLACEHOLDER CAN STAND ON A PLACE TWICE ("ALL AVAIL" for Ranger, and another for Nomad), put on by two people, so it is followed by the cell it
     stands in: a cell emptied stays empty and the others keep theirs (engine/slots.ts), so nobody has to work out which of two alike went.
     `was`: who stood in the cell as the day went out. `by`: the act that put there who stands in it, `off` the one that took off who went out in it. A
     placeholder that comes to a cell when one alike has gone from another is that one again (`home`), as the count has it, so it goes again with
     whoever takes it off there, and is one more once somebody puts one back where it stood: of several gone, the last to go; and of several gone by
     different people nobody can tell which are left gone (`doubt`). */
  type Cell = { was: string; now: string; by: Hand; off: Hand; doubt?: true; home?: string }
  const cellsOn = remember((place): Cell[] => {
    const [a, b] = crowds.map(c => c.get(place) ?? new Map<string, string>()), at = `c|${place}|`
    const cells = new Map<string, Cell>([...a!].map(([cell, x]) => [cell, { was: x, now: x, by: undefined, off: undefined }]))
    const turn = (cell: string, now: string, i: Hand) => {
      const { home, ...l }: Cell = cells.get(cell) ?? { was: '', now: '', by: undefined, off: undefined }
      if (home) { const { doubt: _, ...x } = cells.get(home)!; cells.set(home, { ...x, off: i }) }
      cells.set(cell, now === l.was ? { was: l.was, now, by: undefined, off: undefined } : { ...l, now, by: i, off: l.now === l.was ? i : l.off })
      if (now === l.was) for (const [k, { home: its, ...x }] of cells) if (its === cell) cells.set(k, { ...x, by: i })
      if (now === l.was || !isSpecial(now)) return
      const gone = [...cells.entries()].filter(([, x]) => x.was === now && x.now !== now && x.off !== undefined).sort(([, x], [, y]) => (y.off ?? -1) - (x.off ?? -1)), back = gone[0]
      if (!back) return
      cells.set(cell, { ...cells.get(cell)!, by: undefined, home: back[0] })
      cells.set(back[0], { ...back[1], off: undefined })
      if (new Set(gone.map(([, x]) => personOf(x.off))).size > 1) for (const [k, x] of gone.slice(1)) cells.set(k, { ...x, doubt: true })
    }
    /* (a person who comes to a cell or leaves it for another is told by `p|`, and stands here only as whom a placeholder came for) */
    const meet = (cell: string, x: string) => { const l = cells.get(cell); if (l ? l.now !== x : x) { if (isSpecial(x) || (l && isSpecial(l.now))) turn(cell, x, null); else cells.set(cell, { was: '', by: undefined, off: undefined, ...l, now: x }) } }
    for (const [i, { did }] of acts.entries()) for (const [k, [x, y]] of Object.entries(did.at ?? {})) if (k.startsWith(at)) { const cell = k.slice(at.length); meet(cell, x); turn(cell, y, i) }
    for (const cell of new Set([...cells.keys(), ...b!.keys()])) meet(cell, b!.get(cell) ?? '')
    return [...cells.values()]
  })
  const placeholder = (u: Unit, place: string, who: string, came: boolean, other: string): [Hand, doubt: boolean] => {
    const its = cellsOn(place).filter(l => (came ? l.now === who && l.was !== who && l.by !== undefined : l.was === who && l.now !== who && l.off !== undefined))
      .map(l => ({ hand: came ? l.by : l.off, other: came ? l.was : l.now, doubt: !!l.doubt })).sort((x, y) => (y.hand ?? -1) - (x.hand ?? -1))
    /* (two lines that read the same are the first and the second of their kind, the newest first; more of them than cells turned just so: of those left) */
    const very = its.filter(l => l.other === other), k = rank(place + who + came + '|' + other, u), rest = its.filter(l => l.other !== other), l = very[k]
    if (l) return [l.hand, l.doubt]
    const hands = (rest.length ? rest : its).map(x => x.hand)
    return [newest(hands), (rest.length ? rest : its).some(x => x.doubt) || (!hands.includes(null) && agreed(hands) === null)]
  }
  /* A PERSON ON A PLACE is there once, and the newest act that put them there, or took them off it, is the one */
  const person = (u: Unit, place: string, who: string, came: boolean, other = ''): [Hand, doubt: boolean] => {
    if (isSpecial(who)) return placeholder(u, place, who, came, other)
    const key = `p|${place}|${who}`, n = copiesOf([...(crowds[1]!.get(place)?.values() ?? [])], who), level = came ? n - rank(key + came, u) : n + 1 + rank(key + came, u)
    let next = n
    for (const { i, v } of told(key, [])) {
      if (!v || +v[1] !== next) return [null, false]
      if (came ? +v[0] < level && next >= level : +v[0] >= level && next < level) return [i, false]
      next = +v[0]
    }
    return [undefined, false]
  }

  /* A WAVE'S LINES OR THE NOTES AS THE COUNT PAIRS THEM: which entry of the one list each line of "To go out" says became which of the other */
  const linesOf = (key: string, a: string[], b: string[], ids: string[][] = []): [was: number | undefined, now: number | undefined][] => {
    if (key.startsWith('dn:')) { const [x, y] = [a, b].map((l, side) => l.map((word, at): Entry => ({ word, at, id: ids[side]?.[at] }))); return matchLines(x!, y!).lines }
    const x = waveOf(issued, key), y = waveOf(live, key)
    return x && y ? waveMatch(key.startsWith('it:'), x, y, a, b).lines : []
  }
  const noteIds = (d: Day): string[] => asList(d.notes).map(n => String(n?.rid || ''))
  /* EVERY WAY EACH LINE CAN HAVE COME, from the day that went out to the day as it stands: a note by its own id, a line by its place. Where a
     list is not as the last act left it, something with no record changed it since, and what it changed is nobody's.
     By the group: `ways` (null: too many to follow), and where each of its lines stands on the whole list as it went out, and today. */
  type Followed = { ways: Way[] | null; a: number[]; b: number[] }
  const stepsOf = (key: string): Step[] => {
    const notes = key.startsWith('dn:'), [a, b] = lists.map(l => l.get(key) ?? []), out: Step[] = []
    let words = a!, ids = notes ? noteIds(issued) : []
    const step = (next: string[], now: string[], by: Hand, said?: number[], sort?: true) => {
      const byId = notes && ids.length === words.length && now.length === next.length && [ids, now].every(l => l.every(Boolean) && new Set(l).size === l.length)
      if (next.length !== words.length || next.some((x, i) => x !== words[i]) || (byId && now.some((x, i) => x !== ids[i]))) {
        const known = said?.length === next.length && new Set(said.filter(i => i >= 0)).size === said.filter(i => i >= 0).length && said.every(i => i < words.length) ? said : undefined
        const free = words.map((_, i) => i), sorted = sort && next.map(x => { const i = free.findIndex(p => words[p] === x); return i < 0 ? -1 : free.splice(i, 1)[0]! })
        const from = byId ? now.map(x => ids.indexOf(x)) : known ?? sorted
        out.push({ by, was: words, now: next, ...(from && { from }), ...(byId && { back: now.map(x => noteIds(issued).indexOf(x)) }) })
      }
      words = next; ids = now
    }
    for (const [i, { did, lines, sort }] of acts.entries()) {
      const l = did.of?.[key], n = notes ? did.of?.['nid:' + di] : undefined, [idWas, idNow] = n ? [n.was, n.now].map(p => p.map(x => n.lines[x]!)) : [ids, ids]
      if (l) { step(l.was.map(x => l.lines[x]!), idWas!, null); step(l.now.map(x => l.lines[x]!), idNow!, i, lines?.key === key ? lines.from : undefined, sort) }
    }
    step(b!, notes ? noteIds(live) : [], null)
    return out
  }
  const followed = (key: string): { of: (word: string) => string; groups: Map<string, Followed> } => {
    /* (a note goes by its id, so there is one way and no need of groups) */
    const [a, b] = lists.map(l => l.get(key) ?? []), steps = stepsOf(key), of = key.startsWith('dn:') ? () => '' : groupsOf(steps)
    const groups = new Map<string, Followed>()
    for (const g of new Set([...a!, ...b!, ...steps.flatMap(s => s.now)].map(of))) {
      const mine = (l: string[]) => l.flatMap((x, i) => (of(x) === g ? [i] : [])), out = mine(a!).map(i => a![i]!)
      const asIssued = (): Way[] => [{ lines: out.map((x, at): Line => ({ at, now: x, off: undefined, by: undefined })), gone: [] }]
      let ways: Way[] | null = asIssued()
      for (const s of steps) {
        const p = mine(s.was), q = mine(s.now), had = p.map(i => s.was[i]!), next = q.map(j => s.now[j]!), from = s.from && q.map(j => p.indexOf(s.from![j]!))
        if (from ? from.length === p.length && from.every((i, j) => i === j && had[i] === next[j]) : had.length === next.length && had.every((x, i) => x === next[i])) continue
        /* (once they read as they went out nothing of them waits, so all that was done to them before is over: who changed them next is asked) */
        if (next.length === out.length && next.every((x, i) => x === out[i])) { ways = asIssued(); continue }
        if (!ways) continue
        const places = from ? [from] : placesOf(had, next, () => [...linesOf(key, s.was, s.now), ...stoodIn(key, s.was, s.now, issued, live)].map(([i, j]) => [i == null ? undefined : p.indexOf(i), j == null ? undefined : q.indexOf(j)]))
        const back = (s.back ?? []).map(i => i), then = new Map<string, Way>()
        for (const w of ways) for (const l of places) if (then.size <= MOST_WAYS) for (const x of passOn(w, out, next, s.by, l, back, personOf)) then.set(readsAs(x), x)
        ways = then.size > MOST_WAYS ? null : [...then.values()]
      }
      groups.set(g, { ways, a: mine(a!), b: mine(b!) })
    }
    return { of, groups }
  }
  /* WHOSE EACH LINE OF "TO GO OUT" IS. The count says which entry became which, and the traffic marks stand on the very same (D3336): so each
     waiting line goes by its own pair of entries, and never by how many copies of its words there are.
     1. The line in that place is one that somebody changed so: the same words before, the same after. It is theirs.
     2. It is not, but another line was changed so and no waiting line has it: the count took one of two alike for the other.
     3. No line was changed so: the count pairs two that were never one line (one taken out, another typed). Then it is made of two,
        and is theirs who did the later: who took the old words off, and who put the new ones there. And where it says a line
        became one that was there all along (lines alike that changed places, D4532), it reads so since lines last changed places by it.
     Where several could be meant and are not one person's, it is nobody's. */
  const newestFirst = (hands: Hand[]) => hands.sort((p, q) => (q ?? -1) - (p ?? -1))
  const lineHands = remember(key => {
    const [a, b] = lists.map(l => l.get(key) ?? []), notes = key.startsWith('dn:')
    const pairs = linesOf(key, a!, b!, notes ? [noteIds(issued), noteIds(live)] : undefined), kindOf = pairs.map(([i, j]) => JSON.stringify([i == null ? null : a![i], j == null ? null : b![j]]))
    const passed = (word: string): Hand => {
      const its = new Set([word])
      return changes(key).find(({ was, now }) => was.includes(word) && now.some(y => was.includes(y) && above(now, its, new Set([y])) !== above(was, its, new Set([y]))))?.i
    }
    const { of, groups } = followed(key)
    /* one way of one group: whose each line of its own is; and of a line made of two groups' words, its own half: who took the old words off,
       or who put the new ones there */
    type Told1 = { hand?: Hand; off?: Hand[]; on?: Hand[] }
    const oneWay = (g: string, { a: ofA, b: ofB }: Followed, w: Way): Map<number, Told1> => {
      const all = [...w.lines, ...w.gone], out = new Map<number, Told1>(), told = new Set<Line>(), stood = (i: number) => all.find(l => l.at === ofA.indexOf(i))!, stands = (j: number) => w.lines[ofB.indexOf(j)]!
      const word = (l: Line) => a![ofA[l.at]!]!, kind = (l: Line) => l.by === undefined ? '' : JSON.stringify([l.at < 0 ? null : word(l), l.now])
      const mineA = (i?: number) => i != null && of(a![i]!) === g, mineB = (j?: number) => j != null && of(b![j]!) === g
      const its = pairs.flatMap(([i, j], n) => (mineA(i) || mineB(j) ? [n] : [])), wholly = (n: number) => { const [i, j] = pairs[n]!; return (i == null || mineA(i)) && (j == null || mineB(j)) }
      let rest = its.filter(wholly).filter(n => {
        const [i, j] = pairs[n]!, l = j == null ? stood(i!) : stands(j)
        if (kind(l) !== kindOf[n]) return true
        out.set(n, { hand: l.by }); told.add(l)
        return false
      })
      for (const k of new Set(rest.map(n => kindOf[n]!))) {
        const very = all.filter(l => !told.has(l) && kind(l) === k), mine = rest.filter(n => kindOf[n] === k)
        if (very.length > mine.length) { for (const n of mine) out.set(n, { hand: agreed(very.map(l => l.by)) }); rest = rest.filter(n => kindOf[n] !== k) }
        else for (const [x, l] of very.entries()) { out.set(mine[x]!, { hand: l.by }); told.add(l); rest = rest.filter(n => n !== mine[x]) }
      }
      const other = (hands: Hand[], x: string) => hands.length ? hands : [passed(x)]
      for (const n of [...rest, ...its.filter(n => !wholly(n))]) {
        const [i, j] = pairs[n]!, old = mineA(i) ? stood(i!) : undefined, now = mineB(j) ? stands(j!) : undefined
        const off = !old ? undefined : old.off !== undefined && !told.has(old) ? [old.off] : other(all.filter(l => !told.has(l) && l.off !== undefined && l.at >= 0 && word(l) === a![i!]).map(l => l.off), a![i!]!)
        const on = !now ? undefined : now.by !== undefined && !told.has(now) ? [now.by] : other(all.filter(l => !told.has(l) && l.by !== undefined && l.now === b![j!]).map(l => l.by), b![j!]!)
        out.set(n, { ...(off && { off }), ...(on && { on }) })
      }
      return out
    }
    const ways = remember(g => { const f = groups.get(g)!; return f.ways && f.ways.map(w => oneWay(g, f, w)) })
    /* every way a kind of line can have come, as whose each of its lines is; a line made of two groups' words, each way of the one with each of the other */
    const waysOf = (ns: number[]): Hand[][] => {
      const [i, j] = pairs[ns[0]!]!, two = [...new Set([...(i == null ? [] : [of(a![i]!)]), ...(j == null ? [] : [of(b![j]!)])])].map(ways)
      if (two.some(x => !x)) return []
      const [mine, others] = two.map(l => [...new Map(l!.map(w => ns.map(n => w.get(n)!)).map(x => [JSON.stringify(x, (_, v: unknown) => v === undefined ? 'none' : v), x])).values()])
      const both = others ? mine!.flatMap(x => others.map(y => ns.map((_, n): Told1 => ({ ...x[n], ...y[n] })))) : mine!
      return both.map(l => l.map(({ hand, off = [undefined], on = [undefined] }) => (hand !== undefined ? hand : agreed(off.flatMap(p => on.map(q => newest([p, q])))))))
    }
    const kinds = new Map<string, number[]>()
    for (const [n, k] of kindOf.entries()) kinds.set(k, [...(kinds.get(k) ?? []), n])
    /* (a note has a place of its own on the page; of a wave's lines that read the same the list says as many, the newest first) */
    if (notes && ways('')?.length === 1) return (u: Unit) => { const box = u.boxes[0]!, at = +box.addr.split('.')[1]!, n = pairs.findIndex(([i, j]) => box.was ? j == null && i === at : j === at); return n < 0 ? undefined : waysOf([n])[0]![0] }
    const hands = new Map<string, Hand[]>()
    for (const [k, ns] of kinds) {
      const each = waysOf(ns).map(l => newestFirst([...l])), his = (l: Hand[], who: unknown) => l.filter(h => h != null && personOf(h) === who)
      /* (theirs who are named every way it can have been, as many times as in all of them; and of one person's presses that can each be meant, the newest) */
      hands.set(k, [...new Set((each[0] ?? []).filter(h => h != null).map(personOf))].flatMap(who => {
        const its = each.map(l => his(l, who))
        return Array.from({ length: Math.min(...its.map(l => l.length)) }, (_, n) => Math.max(...its.map(l => l[n]!)))
      }))
    }
    return (u: Unit) => { const k = JSON.stringify([u.boxes[0]!.from, u.boxes[0]!.to]); return newestFirst(hands.get(k) ?? [])[rank(key + '|' + k, u)] }
  })
  const lineHand = (u: Unit): Hand => {
    const box = u.boxes[0]!
    return lineHands(box.addr.startsWith('dn:') ? 'dn:' + di : ridKey(box.addr, days[box.was ? 0 : 1]))(u)
  }

  /* WHO PUT TWO ENTRIES THE OTHER WAY ROUND. After each act the count's own matching says where each entry of the day that went out stood,
     so which pairs of them stood the other way round is read the same way at every step as it is today: the newest act after which a
     pair did, and before which it did not (one of them was not there, or they stood as they went out). By the entry, never its words:
     of two lines alike each has its own place. */
  type Turn = { i: number; by: R } | null | undefined
  /* A TURN IS WHOEVER'S ACT MADE IT (D4780, D4785): a drag, a sort, an Accept (its input goes to its time: D4882), the pick that brought in a plan on
     which it stood. One filed, or moved to the day, goes to its time with no act on the day at all: then it is whoever put the input there last
     (`given`). So it is too where a pick altered the plan it brought in: what a plan held as the day went out is its picker's (`base`), but what the
     pick then moves on it is an input that came on again since, on every plan alike (D4781), and the picker did nothing to it. An input that has stood
     on the day since it went out has done nothing: where the plan never held it, the order is that plan's, and its picker's.
     Where both are inputs' and two people did so, it cannot be told. */
  const numbers = [issued, live].map(d => new Map(asList(d.ground).map(r => [String(r.rid || ''), r.arr])))
  const turnOf = (i: number | null, ids: string[]): Turn => {
    const act = i == null ? undefined : acts[i]!, own = ids.filter(id => inputs.has(id)), again = own.filter(id => numbers[0]!.get(id) !== numbers[1]!.get(id))
    if (act && !(act.put && !act.base && again.length)) return { i: i!, by: act.by }
    const last = (act ? again : own).map(id => given(id, act?.by)).filter(x => x != null) as R[]
    return last.length && last.every(x => whose(x) === whose(last[0]!)) ? { i: i ?? acts.length, by: last[0]! } : null
  }
  const orderHands = (u: Unit): Turn[] => {
    const key = u.item, [wentOut, stands] = lists.map(l => l.get(key) ?? []), [a, b] = [wentOut!.map(plainRow), stands!.map(plainRow)]
    const row = (d: Day) => new Map(asList(d.ground).map(r => [r.rid, r])), ground = key === `mov:${di}.ground` ? [row(issued), row(live)] : null
    /* (each list matched once, however many acts left it so) */
    const known = new Map<string, Map<number, number>>()
    const placesIn = (list: string[]): Map<number, number> => {
      const k = list.join(U)
      if (!known.has(k)) known.set(k, new Map(stoodIn(key, a, list.map(plainRow), issued, live)))
      return known.get(k)!
    }
    const crossed = (places: Map<number, number>, i: number, p: number) => (places.get(i) ?? -1) > (places.get(p) ?? Infinity)   // a[i] went out above a[p], and stands below it
    const steps: { i: number; was: Map<number, number>; now: Map<number, number> }[] = []
    const pair = (i: number, p: number): Turn => {
      for (const [n, x] of changes(key).entries()) {
        const s = steps[n] ??= { i: x.i, was: placesIn(x.was), now: placesIn(x.now) }
        if (!crossed(s.now, i, p)) return turnOf(null, ground ? [a[i]!, a[p]!] : [])
        /* (one of the two left after this act and came back: its coming put them so) */
        const since = ground ? [a[i]!, a[p]!].filter(r => (x.now.find(y => plainRow(y) === r) ?? r) !== stands!.find(y => plainRow(y) === r)) : []
        if (since.length) return turnOf(null, since)
        if (!crossed(s.was, i, p)) return turnOf(s.i, ground ? [a[i]!, a[p]!] : [])
      }
      return turnOf(null, ground ? [a[i]!, a[p]!] : [])
    }
    const today = placesIn(b), stood = [...today.keys()].sort((x, y) => x - y), hands: Turn[] = []
    for (const [k, i] of stood.entries()) for (const p of stood.slice(k + 1)) {
      if (!crossed(today, i, p)) continue
      const [x, y] = [b[today.get(i)!]!, b[today.get(p)!]!]
      if (ground && !turnedByHand(ground[0].get(a[i])!, ground[0].get(a[p])!, ground[1].get(x)!, ground[1].get(y)!)) continue
      hands.push(pair(i, p))
    }
    if (hands.length) return hands
    /* nobody passed anybody: only an empty box more or less among the same people */
    const last = changes(key)[0]
    return [last && last.now.join(U) === stands!.join(U) ? { i: last.i, by: acts[last.i]!.by } : null]
  }
  const turned = (u: Unit): R[] | null => {
    const its = orderHands(u)
    return its.some(t => t == null) ? null : [...new Set((its as { i: number; by: R }[]).sort((x, y) => x.i - y.i).map(t => t.by))]
  }

  const said = (i: Hand): R | null => (i == null ? null : acts[i].by)
  /* the last act of the whole day's that put a row on it or took it off, where it left the row as it is now */
  const rowBy = (u: Unit, came: boolean, ...more: string[]): R | null => {
    const keys = ['r|' + pathsOver(u.item).at(-1), ...more]
    for (const x of [...whole].reverse()) {
      const key = x.put ? undefined : keys.find(k => x.did.at?.[k])
      if (key) return x.did.at![key]![1] === (came ? '1' : '') ? x.by : null
    }
    return null
  }
  return {
    person: (u, place, who, came, other) => { const [i, doubt] = person(u, place, who, came, other); return i == null ? i : { ...acts[i]!, ...(doubt && { doubt }) } },
    loaded: u => rowBy(u, u.aspect === 'add'),
    moved: (u, input, came) => rowBy(u, came, 'm|' + input),
    decided: keys => { const now = oilDecisionsOf(live.oild), its = keys.map(k => one('o|' + k, [], now.get(k) ?? '') ?? null); return its.length ? said(newest(its)) : null },
    hide: (warning, hidden) => {
      const last = whole.filter(x => x.did.at?.['h|' + warning]).at(-1)
      return last?.did.at!['h|' + warning]![1] === (hidden ? 'h' : '') ? last.by : null
    },
    turned,
    unit: u => {
      if (u.aspect === 'order') return turned(u)?.at(-1) ?? null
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
