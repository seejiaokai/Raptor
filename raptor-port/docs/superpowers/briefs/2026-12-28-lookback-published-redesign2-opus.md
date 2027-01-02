# "To go out": who is named. Second redesign (Opus 5.6, extra high, blind)

**State.** This is built as a trial and run, not only drawn. No app file was changed. The trial files lie over the app's own from `D:/raptor-work/628/pub/r-design-opus/raptor-port/scratch-read/over/src/…`, run with `scratch-read/mine.config.ts` beside them. The trial files pass a strict type check, which I proved by planting an error.

**What the runs show**
- The reader's tests for faults 1–4, 6, 7 and 9–11 pass. Fault 5 only prints its answer, and it now prints Hunter. Fault 8 is a reading (§3).
- The failures left in those files:
  - The stores, bubble, grip, phone-hint and In-time heading/wording tests. None is about who is named, and all failed before my change.
  - Two expectations that must change (§6).
- 72 doors pressed one by one by one hand on a published day all name that hand (`scratch-read/src/doors.test.tsx`).
- Random rounds (`random.test.tsx`), each counting wrong or blank names:

| Round | Today | Redesign |
|---|---|---|
| One hand, 60 rounds | 38 lines | 0 |
| Plan put away and brought back, 60 rounds | 237 lines | 0 |
| Three hands, 170 rounds, 827 lines | 262 with nobody named | 0 |

- About 30 of the app's own test files pass, `units-match` (587), `units-count` and `listmatch` among them, so the count does not move. The one failure is the `BOX_PARTS` test, whose table goes.
- In the random rounds, lines typed, added, deleted or moved were written the way the controls write them, not through the boxes on screen.

## 1. For the owner
1. The names kept going wrong because the app worked out who made a change afterwards, by reading its history sentences, and a sentence says what was pressed, not what became different from the schedule that went out.
2. So any press the sentences could not explain (a line typed again, two lines that read the same, a plan switched) got the wrong name or none, and each repair only covered the presses we had thought of.
3. From now on each press keeps, with its own history line, exactly what it changed on that day, before and after, measured the same way "N pending" is counted.
4. "To go out" then names whoever last made each thing stand as it does now, and where something changed with no record kept, it names nobody rather than guess.
5. Only the names change on screen: the number stays as it is, and changes made before this goes live may read "earlier".

## 2. The design

**Why it came back.** The count compares two whole days with one matcher. The namer replayed sentences with a second matcher. It was patched for joined strings, plan switches and whole-value boxes, so each act it could not translate was a new fault.

**What each act saves.** One new field goes on the first history line kept of its step, worked out centrally, so no control has to remember it:

`ELogRow.did?: Record<isoDay, DayDid>`

It comes from the command's own record of the day before and after. It is an act-to-act comparison, not act-to-issue, so it stays true after an Unpublish. It is kept only for days that are out, and not for the publish or unpublish step itself.

**How the name is decided.** The lines read are those after the last "Published — …" line of the version now out, with undone steps left out, exactly as today.
1. **Box:** split into its parts. For each part, take the newest act that tells of it. If its "after" is not what stands, nobody is named. A row that came back brought its boxes with it.
2. **Person on a place, line, note:** by number of copies. The newest act that took the number past the level is named, so two alike by two hands get one name each.
3. **Order:** for every two entries the count's own matching says changed places, the newest act after which they stand so and before which they did not. A line only retimed is still that line. The newest over the pairs is named.
4. **Row added or removed:** the newest act that says so, of it or of a row over it.
5. **Several parts:** the newest hand. If one part was changed since with no record, nobody is named.

### `engine/waiting.ts` (new, 266 lines, whole)
```ts
import { canonicalDiff, inputRowIds, isPersonAddr, peopleOf } from './canonical'
import { match, matchLines, type Entry } from './listmatch'
import { noteText } from './note'
import { ridKey, rowIdsOfKey } from './rowids'
import type { Day, Wave } from './schema'
import { drawnGround, turnedByHand, waveMatch, type Unit } from './units'

/** a list before and after an act, whole; `as`: the lines that read differently now and are the same line (a time moved), by place */
export type ListDid = { was: string[]; now: string[]; as?: [was: number, now: number][] }
/** `at`: `r|<row>` a row on the day ('1') or not (''); `b|<box>|<part>` a part of a box; `p|<place>|<person>` how many times a person
 *  stands on a place. Of a row that came or went, the row alone. `of`: each list whose entries or order moved: rows and people by
 *  their ids, lines and notes by their words. */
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
/* A BOX IN THE PARTS THAT CHANGE BY THEMSELVES, by their place in it (restore.ts dayKeys); a jet's stores each by its own key */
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

/** null: something changed it since and left no record, so nobody can be named. undefined: no act here tells of it. */
type Hand = number | null | undefined
export type Act<R> = { by: R; did: DayDid }
export interface Hands<R> {
  /** whose a line of "To go out" is: a box, a row, a line, a note or an order */
  unit(u: Unit): R | null
  /** whose it is that a person came to a place, or left it (null and undefined as above) */
  person(u: Unit, place: string, person: string, came: boolean): R | null | undefined
}
/* how many times one of `xs` stands above one of `ys`. Of two that read the same nobody can say which is above */
function above(list: readonly string[], xs: ReadonlySet<string>, ys: ReadonlySet<string>): number {
  const over: string[] = []
  let n = 0
  for (const word of list) {
    if (ys.has(word)) n += over.filter(x => x !== word).length
    if (xs.has(word)) over.push(word)
  }
  return n
}

/** `acts`: oldest first, those still standing, on this day since it went out */
export function handsOf<R>(acts: readonly Act<R>[], issued: Day, live: Day, di: number): Hands<R> {
  const inputs = inputRowIds(issued, live), crowds = [peopleOf(issued, di, inputs), peopleOf(live, di, inputs)]
  const lists = [listsOf(issued, di, crowds[0]), listsOf(live, di, crowds[1])], days = [dayAt(issued, di), dayAt(live, di)]
  const rowsNow = rowPaths(live)
  const newest = (hands: Hand[]): Hand => hands.includes(null) ? null : hands.reduce<Hand>((a, b) => a == null ? b : b == null ? a : Math.max(a, b), undefined)
  /* the acts that tell of a place, newest first. A row come back brings all that stands on it, and one gone takes it */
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
  /* who took a number past a level, back from what it is now */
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
  /* A LINE OR A NOTE, by how many of its words the list holds. Where the count says a line became one that was there all along (lines
     alike that changed places, D4532), it reads so since lines last changed places by it. */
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
     which it did not. A line whose time moved is still that line, so back past its move it is looked for as it read then (`same`). Where
     that finds nobody, the words alone are asked. */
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
```

### `engine/listmatch.ts`: the matcher says which lines stood; no number changes
```ts
// in match(), straight after `reordered` and BEFORE the "same cell on both days" swap; `stood` is added to what it returns
const stood = inTurn(a, to)
/* where each entry that stood stands now, equal ones in the order they stand on both days: two copies never changed places. Two entries
   that did are here exactly where `reordered` is true: were there none, the run would have been longer */
function inTurn(a: Entry[], to: number[]): Place[] {
  const copies = new Map<string, number[]>()
  a.forEach((x, i) => { if (to[i] >= 0) copies.set(x.word, [...(copies.get(x.word) ?? []), i]) })
  return [...copies.values()].flatMap(is => { const js = is.map(i => to[i]).sort((x, y) => x - y); return is.map((i, k): Place => [i, js[k]]) })
}
```
- `sameLines` also returns `known: Place[]`: its places less the lines typed over by something unlike them (its rule 1B). At the two "words added" exits that is `places.filter(([i, j]) => kin(i, j))`; at the other three it is `places`. Without this a typed-over line passed as the same line.
- The body of `pairLines` becomes `matchLines(...)`, returning `{ reordered, lines, stood }`. `pairLines` returns the first two, so its tests stand.

### `engine/units.ts`
- `waveLines` hands its matching to `export function waveMatch(intime: boolean, was: Wave, is: Wave, from: string[], to: string[])`. The body is the same and returns `{ a, b, known, ...matchLines(...) }`.
- `drawnGround(d)` is lifted out of `groundOnBoth` and exported.

### The record
```ts
// engine/hooks.ts, beside elogStep; installed in state/store.ts as HOOKS.elogDid = elogDidNow
elogDid: (): Record<string, import('./waiting').DayDid> | null => null,

// engine/editlog.ts push().keep; `did?: Record<string, DayDid>` on ELogRow
const did = row.rv || u !== UNIT ? null : HOOKS.elogDid()
const r = { ...row, u, lineId: mintLineId(), seq: ELOG.next++, ...(st != null ? { step: elogStepId(st) } : {}), ...(did && { did }) } as ELogRow
// elogLoad: `const did = didIn(x.did); if (did) r.did = did`. didIn drops any day that does not read whole.

// state/changelines.ts. noteTurnStep also keeps TURN_ENV = env beside TURN_STEP, cleared with it
const DID_TOLD = new WeakSet<CommitEnvelope>(), DID_OWED = new WeakMap<CommitEnvelope, Record<string, DayDid>>()
/* a step whose change to a day is worked out after it, and is in no command's record (a person deleted), says itself how it will leave the day */
export function owesDay(di: number, after: Day): void {
  const env = activeEnvelope(), did = env && dayApproved(di) ? whatChanged(DAYS[di] as Day, after, di) : null
  if (env && did) DID_OWED.set(env, { ...DID_OWED.get(env), [dayIso(CURWEEK, di)]: did })
}
export function elogDidNow(): Record<string, DayDid> | null {
  const running = activeEnvelope(), env = running?.type === 'elog.line' ? TURN_ENV : running
  if (!env || DID_TOLD.has(env) || (env.origin !== 'user' && env.origin !== 'projection')) return null
  DID_TOLD.add(env)
  const out: Record<string, DayDid> = { ...DID_OWED.get(env) }
  for (const c of env.changes) {
    if (c.collection !== 'days' || !c.before || !c.after) continue
    const { unit, local } = split(String(c.id)), [week, n] = local.split('#'), di = +n!
    const book: any = env.changes.find(b => b.collection === 'sched.book' && b.id === c.id)
    if (unit !== UNIT || week !== CURWEEK || !dayApproved(di) || (book && !same(book.before?.cv, book.after?.cv))) continue
    const did = whatChanged(c.before as Day, c.after as Day, di)
    if (did) out[dayIso(week, di)] = did
  }
  return Object.keys(out).length ? out : null
}
// state/person-delete.ts applyDelete, after its seat lines for a day:
const left = structuredClone(DAYS[di]); stripPersonFromDay(left, id, new Set()); owesDay(di, left)
```
**The person-delete call is needed.** A deleted person's seats are emptied after the command, in nobody's record. Without the call, a name shown rightly today turned to "earlier" (I met this in the trial).

### `ui/pendlist.ts` (28 lines in, 458 out)
```ts
// historyFor's loop:
const did = r.did?.[iso]; if (did) acts.push({ by: r, did })
if (r.iid) input(r)
else if (iso && r.date === iso && /^hide(-row)?:/.test(r.pl || '')) { /* as now */ }
// it returns:
const get = (key: string, value: string) => { const e = facts.get(key); return e?.value === value ? e.row : null }
return { di, issued, inputRows, get, facts, own, marks, postings, filed, hands: handsOf(acts, issued[di], DAYS[di], di) }
// personEdit, a place that is not an input's:
const by = h.hands.person(u, place, person, on); if (by) found.push(by); else if (by === null) unknown = true
// …at its end: return unknown ? null : newest(found)
// inputEdit, in the branch for a new record (faults 5 and 10), after the 'record' and 'day' facts:
const put = idsOf(now).map(x => h.get(placeKey('member', 'iu:' + id, personValue(x)), '1'))
if (put.every(Boolean)) found.push(...put)     // nobody it was filed for is in it any more
// editRowOf, an input's line (pplApart):
const by = inputEdit(h, it, it.was, it.now), whole = u.aspect === 'add' || u.aspect === 'remove'
if (u.item.startsWith('iu:') || (by && !whole)) return by
return newest([by, h.hands.unit(u)])
// the red box of an input's row: return newest([...found, h.hands.unit(u)]); everything else: return h.hands.unit(u)
```
- **Goes:** `changedPlan`, `wordCounts`, `clockValue`, the board half of `historyFor` (`member`, `turn`, `list`, `board`, `resolve`, `cell`), `structuralEdit`, `peopleOrderEdit`, `rowOrderEdit`, `lineStep`, `copies`, `lineOrderEdit`, `orderEdit`, `listEdit`, `BOX_PARTS`, `boxEdit`. Also `orderEvidence` in `orderplaces.ts`, which only a test then uses.
- **Stays:** every input fact, `partGone`, `faceEdit`, hides, the boundary, Undo, all words, and `pl`/`pv` on lines.

### `ui/rowlines.ts`
`ordersOf` lists the day's notes by their words, not their hidden ids, so two alike swapped write no line:
`const notes = (d.notes || []).map(noteText); out.push({ at: () => orderPlace('note'), words: 'Day notes', ids: () => notes })`

### What each event does to it
| Event | Effect |
|---|---|
| Undo / Redo | the undone step's line is left out, or counted again, as today |
| Reload | `did` is read back |
| Week left and back | keyed by calendar day |
| Publish | the boundary moves |
| Unpublish | older lines count again; the values are real ones, so they stay true |
| 2,000-line limit | the oldest leave first and only those read "earlier" (tested) |

**Speed**, measured in the test runner on his PC:
- About 1.9 ms per act on a published day, 1.65 of it the count's own comparison.
- Naming over 211 acts: 1.3 ms. The whole list of 28 changes drawn: 5.6 ms.
- The record is usually about 120 characters; the largest single edit was 379, a plan switch 2,164.
- Not measured on a phone.

**Database:** one optional text column on the history table, no new store.

## 3. Each fault
A, B, C are lines as the day went out.
1. Saber's drag gives A,C,B. Hunter deletes A, then types it at the foot: C,B,A. C-over-A and B-over-A began when A came back. **Hunter.**
2. B,A,C → A,A,C → A,C,C → A,C,B. In C-over-B, B was not on the list before the last act. **Hunter.**
3. The switch changes nothing, so it keeps no record. The drag has its own, and lines are kept as a list, so " / " means nothing. **The dragger.**
4. The same words in the same order: no line, no record. **Saber stays.**
5. The only person now in the input was put in after the filing. **Hunter, who handed it on.**
6. B typed over A gives B,B,C, then A over the second gives B,A,C. A was absent before the last act. Same for Traffic and notes. **Hunter.**
7. The last switch's own before and after hold the order and the red box. **Hunter, on both lines.**
8. **The person who loaded it.** D4167 already rules this: "Loading a saved version or template works the same way" as a plan switch. The load made those differences and has its own history line. "Earlier" in the as-built plan §4 was only what a broken trail said.
9. TPOD and NAV are separate parts. NAV came and went. TPOD's newest act is Saber's. **Saber.**
10. "Hex taken out" is Hunter's already. The new man's "filed" goes by the rule in 5. **Hunter, Hunter.**
11. Copies of the words went from two to one in Hunter's act. **Hunter.**

## 4. Every way in
All go through one funnel: the command, then the first line kept. So the table is what I proved, not a list to wire. **P** = pressed by its own door in my tests.

| Control | Function | |
|---|---|---|
| Any text box: callsign, times, names, remarks, the four section notes, day note | `writeText` | P |
| Area, area time, bombs | `textedit.ts` | written as that code writes them, not by leaving the real box |
| In-time typed, cleared, split | `textedit.ts` `boxLeft` | P (real focus-out) |
| In-time add, ✕ / arrow | `interactions.ts` itadd, itdel / `applyMove` | P |
| Traffic window | `Modals.tsx` `airEdit` | P (real window) |
| Row, wave, note moves by arrow | `applyMove` | P (waves, programme, In-time, notes, Ground); others by `orderplaces.test` |
| Drag grip | `rowdrag.ts` | P (notes, In-time) |
| A section's Auto sort, Sort all | `boardMbtn` sortsec, `sortAllCommit` | P |
| Every add and remove | `boardMbtn` | P, except new wave and new duty block |
| Red box, info only, CX | `logMark`, `cxCommit` | P |
| Store chips / note made public | `interactions.ts` | P |
| Person put on, moved off, seat emptied | `writeSlot`, `writeFill` | P |
| Puck drag and swap, keyboard Delete | `drag.ts`, `Shell.tsx` | same funnel, not pressed |
| Wave title list, duty role list, Main/Spare, Flies | `board.ts`, `interactions.ts` | write a line in their command; not pressed one by one |
| Plan switched | `switchDraft` | P |
| Older version loaded | `interactions.ts` restore | P |
| Plan duplicated or deleted, section order | – | change nothing that goes out |
| Day template | – | refused on a published day |
| Person deleted | `applyDelete` | P (needs `owesDay`) |
| Inputs, all doors | `changelines.ts` `inputLines` | unchanged; own test files pass |
| Undo, Redo, Publish, Unpublish | – | P; keep no record, by design |

**Not checked:**
- A person only posted out (not deleted) whose later seats empty after the command. I expect "earlier", as I read today's code.
- Two devices.

**The standing guard.** I also ran 14 of the app's test files with a rule: a step that changes a published day must leave a record. Of 361 steps, 6 broke it. The ones I opened were changes a test writes straight into the day, or a test world with no history. Build this rule in beside `history-rule.ts`.

## 5. What it cannot know, and what the list says
In each case nobody is named, in today's words ("earlier", or blank for an added row, a removed row or an order of rows):
- Lines saved before this build, past the 2,000 limit, or cleared in Admin → Data.
- An act that left no history line. In this copy the "—" store chip still leaves none, so its fix must be in.
- Something changed since by a step with no record.

Known edges where someone is named:
- Of two lines that read the same, which copy is whose. One of two "Alpha" taken by Saber, the other taken and typed back by Hunter, names Saber.
- An order line has one name, the newest hand among the pairs still turned.
- If only the middle of the history is cleared, an older hand could be read.

## 6. Tests to write first
**Each fault**
- F1 a line deleted and typed again: In-time, Traffic, notes.
- F2 three lines, Saber's swap retyped away and another pair turned.
- F3 a switch that brings nothing owns no later drag, with " / " in a line.
- F4 two notes alike swapped: no line, no new hand.
- F5 filed, then handed on.
- F6 a swap by typing over both boxes: In-time, the Traffic window, notes.
- F7 plan B, A, B: the order and the red box.
- F8 an older version loaded names the loader.
- F9 a store ticked and unticked by another hand.
- F10 a cut part handed on.
- F11 the first of two alike deleted.

**Hands**
- One hand at random: every line theirs, none "earlier".
- Two hands and three hands at random, each order of them.
- Saber's plan put away and brought back by Hunter: all Hunter's.
- Hunter switches to the plan that went out and works there: nothing is Saber's.

**The record**
- Undo gives the names of before, Redo those after.
- Reload, and week left and back, change no name.
- Unpublish brings the older hand back.
- Past the 2,000 limit the newest still speak.
- An unreadable `did` names nobody and breaks nothing.
- The same value in both plans keeps its hand.
- Two persons put on one list by two hands.
- A person deleted names the admin.

**Guards**
- Every changed published day leaves a record.
- Every unit of the count has a key in the record (replaces the `BOX_PARTS` test).
- The `stood` pairs cross exactly where `reordered` is true.
- Every door in §4, one hand.

**Expectations that change**
- `proof`, "older issue loaded…": from "earlier" to the loader.
- `second`, "an overwritten line keeps its hand": from Hunter to Saber. Hunter's moved line was typed over, so it is said on its own row under Hunter's name. The two lines still turned were turned by Saber.

## 7. Size, risks, the argument against
**Size:** 266 lines new, 139 added elsewhere, 482 removed: 77 fewer in all, plus about 250 lines of tests. Papers to correct: `data-schema.md` §Edit log, `data-model.md` EditLog, `file-map.md`, as-built plan §4.

**What else it could break**
- Large plan switches make bigger history rows, and the browser's store is finite.
- A line given after its command and picked up by the next command would carry the wrong step. That risk exists today for Undo too.
- Any test comparing whole history rows; none I ran does.
- About 2 ms is added to each edit on a published day. Measure it on a phone.

**Strongest argument against.** The truth now rests on every act leaving a line, and on the record being right the moment it is made; a wrong one cannot be worked out again later. I still recommend it. A missing record gives nobody, not a wrong name. The guard test finds an act that leaves none. The other road, a "who" map kept inside the day, would touch the saved-week format, Undo and the published record.

**New wording a person would see:** none.

FINDS: none
(The eleven are the host's own. Ten are answered above, and fault 8 is settled by D4167. I found no further fault.)