/* [DRAFT-COUNT-HANDOVER] v6 §2. The comparison stays the published record.
   This is a projection over two days, independent of the issuing and history paths. */
import {
  canonicalContent, canonicalDiff, entryJump, inputRowIds, isList, peopleOf, placeJump,
  type DeltaEntry,
} from './canonical'
import { match, matchLines, pairOff, remembered, replaced, sameLines, type Entry } from './listmatch'
import { noteText } from './note'
import { drawnGround as drawnRows, ruleOrder } from './order'
import { ROW_LISTS } from './orderplaces'
import { whoId } from './people'
import { intimeFold, lineRead, parseReportingLines } from './reporting'
import { posKey, ridKey, rowsOf } from './rowids'
import type { Day, GroundRow, Wave } from './schema'
import { parseHM } from './time'

type Field = 'when' | 'what' | 'who' | 'line' | 'order'
type Address = { item: string, aspect: Field, unknown?: true }
// was means both row and cell are on the earlier day. Lists can close up
// after a departure. A seat keeps its live address unless its row is gone.
type Box = { addr: string, from: string | null, to: string | null, was?: true }
export interface Unit {
  item: string
  aspect: Field | 'add' | 'remove' | 'oil' | 'hide' | 'print' | 'brief' | 'kept' | 'withdrawn'
  // Only a "who" line: one name in two places, two names in one place, or a
  // name that only came or only left. Read off the pair, so no later reader
  // has to work it out from the boxes again.
  kind?: 'move' | 'replace' | 'in' | 'out'
  boxes: Box[]
  jump: string[]
  keys: string[]
}

const unique = (values: string[]) => [...new Set(values)]
const orderBox = (addr: string, before: string[], after: string[]): Box =>
  ({ addr, from: JSON.stringify(before), to: JSON.stringify(after) })

// Use the row's head address as its name. Works on either positional or stable
// keys. Keep the field lists closed so coverage catches a new suffix too.
export function aspectOf(addr: string): Address {
  const colon = addr.indexOf(':')
  const p = colon < 0 ? '' : addr.slice(0, colon)
  const a = addr.slice(colon + 1).split('.')
  const path = (n: number) => a.slice(0, n).join('.')
  const field = (item: string, aspect: Field, known: boolean): Address =>
    known ? { item, aspect } : { item, aspect: 'what', unknown: true }
  const row = (item: string, n: number, words: string[], times = ['str', 'end']) => {
    const time = times.includes(a[n])
    return field(item, time ? 'when' : 'what', a.length === n + 1 && (time || words.includes(a[n])))
  }
  const flight = 'ff:' + path(3) + '.cs'
  const programme = 'ap:' + path(2) + '.prog'
  const ground = 'gr:' + path(2) + '.prog'
  const sim = 'sr:' + path(3) + '.label'
  const duty = 'dr:' + path(3) + '.role'
  switch (p) {
    case 'wl': case 'it': case 'tr':
      return field('wl:' + path(2), p === 'wl' ? 'what' : 'line', a.length === 2)
    case 'ff': return row(flight, 3, ['cs', 'msn'], ['to', 'ld', 'br', 'rl'])
    case 'ar': case 'fa': case 'at': case 'ft':
      return field(flight, p === 'at' || p === 'ft' ? 'when' : 'what', a.length === 3)
    case 'fr': case 'st': case 'aa': case 'au':
      return field(flight, p === 'au' ? 'when' : 'what', a.length === 4)
    case '': return field(flight, 'who', a.length === 5 && /^[pw]$/.test(a[4]))
    case 'ap': return row(programme, 2, ['prog', 'sub', 'rmks'])
    case 'a': return field(programme, 'who', a.length === 3 && /^\d+$/.test(a[2]))
    case 'dl': return field('dl:' + path(2), 'what', a.length === 2)
    case 'dr': return row(duty, 3, ['role', 'rmks'])
    case 'd': return field(duty, 'who', a.length === 3 || (a.length === 4 && /^x\d+$/.test(a[3])))
    case 'gr': return row(ground, 2, ['prog', 'rmks'])
    case 'g': return field(ground, 'who', a.length === 2 || (a.length === 3 && /^x\d+$/.test(a[2])))
    case 'sr': return row(sim, 3, ['label', 'rmks'])
    case 's': return field(sim, 'who', /^(?:p|w|pax\.\d+|x\d+)$/.test(a.slice(3).join('.')))
    case 'dn': return field('dn:' + path(2), 'what', a.length === 2)
    case 'sn': case 'pn': case 'dtn': case 'gn': return field(p + ':' + a[0], 'what', a.length === 1)
    case 'mov': return field(addr, 'order', a.length === 2 &&
      ROW_LISTS.some(k => k === a[1]))
    default: return { item: addr, aspect: 'what', unknown: true }
  }
}

const words = (list: Entry[]) => list.map(x => x.word)

// What is no text (hand-made data) as the in-time reader reads it: a number is its figures, nothing is empty. An object with
// a toString of its own has no text at all, so it is said as it is stored. None of them stops the count.
const textOf = (x: unknown): string => {
  try { return String(x ?? '') } catch { return JSON.stringify(x) }
}

// D4531. Which formations an in-time names on its own day, as crew rest reads
// it: EVERY ROW whose callsign stands in the line, each by itself. Two formations
// may share a callsign (VL and vl), and a line that names it names both. Each
// goes by its own row where that row is on both days, and by its callsign where
// its row is new or gone: a row that stays never stands in for a namesake that
// left, and two namesakes that left are still two. A line naming none says nothing.
// The reader may give a line more than one reading (a row naming two formations,
// each with its own time), so a line names what all its readings name together.
// A CALLSIGN IS KNOWN AS TYPED AND AS THE IN-TIME BOX SAVES IT (D4531): the box puts a colon into three or four figures,
// so VIPER 101's own line is saved VIPER 01:01 and the reader, asked for the typed callsign alone, found no formation in
// it. Since 24 Dec 26 the box leaves the figures of a callsign the wave has as they are (intimeread.ts intimeFold), but a
// line typed before the formation had its callsign, or saved before that day, still has the colon: so the fold is asked
// here with no callsigns. The reader is not changed: it is handed each such row a second time under its saved callsign, and either names the row.
function formationsNamed(wave: Wave, other: Wave, lines: string[]): (line: string) => string | null {
  const callsign = (cs?: unknown) => textOf(cs).trim().toLowerCase()
  const saved = (cs?: unknown) => intimeFold(textOf(cs).trim(), [])
  const there = new Set((other.formations || []).map(f => f.rid).filter(Boolean))
  const rows = (wave.formations || []).map(f => ({ said: [callsign(f.cs), callsign(saved(f.cs))],
    name: f.rid && there.has(f.rid) ? 'row ' + f.rid : 'callsign ' + callsign(f.cs) }))
  if (!rows.length) return () => null
  const asSaved = (wave.formations || []).filter(f => saved(f.cs) !== textOf(f.cs).trim()).map(f => ({ ...f, cs: saved(f.cs) }))
  const said = lines.map(() => new Set<string>())
  for (const { index, targets } of parseReportingLines({ ...wave, formations: [...(wave.formations || []), ...asSaved], intimes: lines })) {
    for (const cs of targets) said[index].add(callsign(cs))
  }
  const named = new Map(lines.map((line, i) => {
    const names = rows.filter(r => r.said.some(cs => said[i].has(cs))).map(r => r.name)
    return [line, names.length ? JSON.stringify(names.sort()) : null]
  }))
  return line => named.get(line) ?? null
}

// D4531. The wave's own callsigns on either day, each as typed and as the In-time box saves it where it does not know the
// callsign (a colon put into three or four figures: VIPER 101 is saved VIPER 01:01, above). A figure standing in one of them is part of the name
// and no clock time, for this matching only (lineRead). Either day's, so that a line reads the same on both.
const callsigns = (...waves: Wave[]) => unique(waves.flatMap(w => (w.formations || []).map(f => textOf(f.cs).trim()))
  .filter(Boolean).flatMap(cs => [cs, intimeFold(cs, [])]))

// D4197, D4210, D4293, D4309. Each line changed, added or removed counts once,
// and a new order once for the list. The lines pair as the traffic marks beside
// them do (D3283, D3336). An absent line (null) differs from a blank one.
// D4531. Before that a line is known again wherever it now sits: by its words
// without their clock times, then, an in-time only, by the formations it names
// (a traffic line has none to go by). An empty line has no words, so it is
// never a line that lost its time: nobody moved it.
function waveLines(e: DeltaEntry, was: Wave, is: Wave, item: string, jump: string[], keys: string[]): Unit[] {
  const { addr } = e
  // A list that is none is a list of that one thing.
  const texts = (json: string): string[] => {
    const list: unknown = JSON.parse(json)
    return (Array.isArray(list) ? list : [list]).map(textOf)
  }
  const { a, b, reordered, lines } = waveMatch(addr.startsWith('it:'), was, is, texts(e.from!), texts(e.to!))
  const result: Unit[] = lines.map(([i, j]) => ({ item, aspect: 'line', jump, keys,
    boxes: [{ addr, from: i === undefined ? null : a[i].word, to: j === undefined ? null : b[j].word }] }))
  if (reordered) result.push({ item: keys[0], aspect: 'order', boxes: [orderBox(addr, words(a), words(b))], jump, keys })
  return result
}
/** WHICH LINE OF A WAVE'S LIST IS WHICH, between any two days: the one matching. The count asks it of the day that went out and the day
 *  as it stands, the history of one act's before and after (engine/waiting.ts). */
export function waveMatch(intime: boolean, was: Wave, is: Wave, from: string[], to: string[]) {
  const list = (lines: string[]): Entry[] => lines.map((word, at) => ({ word, at }))
  const a = list(from), b = list(to)
  const names = callsigns(was, is)
  const read = new Map([...from, ...to].map(line => [line, lineRead(line, names)]))
  const worded = (line: string) => line.trim() ? read.get(line)!.words : null
  // D4532. The same words with a mark where each clock stood: only figures that stand side by side are one number (sameLines).
  const apart = (line: string) => line.trim() ? read.get(line)!.apart : null
  const like = remembered()
  const { places, whole } = sameLines(from, to, [worded, worded],
    intime ? [formationsNamed(was, is, from), formationsNamed(is, was, to)] : undefined, like, line => read.get(line)!.times, [apart, apart])
  return withColours(a, b, matchLines(a, b, places, like, whole))
}

// D4165. Matched by their words, as a wave's lines are. Hidden ids and words
// disagree as soon as a note is retyped, and nobody can see an id, so it never
// moves the number: it only says which note a changed one was.
export function noteMatch(base: Day, now: Day) {
  const list = (d: Day): Entry[] => (d.notes || []).map((n, at) => ({ word: noteText(n), at, id: n?.rid }))
  const a = list(base), b = list(now)
  return withColours(a, b, matchLines(a, b))
}
// Only a painter asks for kept. The count and history take lines and stood unchanged.
// D98, D2618: take the issued copies from the count's ordered pairs, and leave its changed
// and added cells on the live side alone. Pair the rest of each word in order. The count
// can trade two equal partners to name a cell, but that must never exchange their colours.
function withColours(a: Entry[], b: Entry[], match: ReturnType<typeof matchLines>) {
  return { a, b, ...match, get kept() {
    const { stood, lines } = match
    const changed = new Set(lines.map(([, j]) => j))
    const sources = new Set(stood.filter(([i, j]) => a[i].word === b[j].word).map(([i]) => i))
    const live = new Map(b.map((x, j) => [x.id, { word: x.word, changed: changed.has(j) }]))
    // Notes alone can settle which copy was deleted. A missing note, or one now keeping
    // a different issued word, yields to an identical survivor. Leave actual edits to the
    // count's pairs. Never follow a mere exchange of identities between equal words.
    a.forEach(({ id, word }, i) => {
      if (!id || sources.has(i) || live.get(id)?.word !== word) return
      const gone = [...sources].find(k => {
        const now = live.get(a[k].id)
        return a[k].word === word && !now?.changed && now?.word !== word
      })
      if (gone !== undefined) { sources.delete(gone); sources.add(i) }
    })
    const copies = new Map<string, number[]>()
    a.forEach(({ word }, i) => {
      if (!sources.has(i)) return
      if (!copies.has(word)) copies.set(word, [])
      copies.get(word)!.push(i)
    })
    return b.map(({ word }, j) => changed.has(j) ? -1 : copies.get(word)?.shift() ?? -1)
  } }
}
function writtenNotes(base: Day, now: Day, di: number): Unit[] {
  const prefix = 'dn:' + di
  const { a, b, reordered, lines } = noteMatch(base, now)
  const result: Unit[] = lines.map(([i, j]) => {
    const old = i === undefined ? undefined : a[i], live = j === undefined ? undefined : b[j]
    // editlog's stable place (pl) and its positional key are distinct.
    const { at, id } = live ?? old!
    const addr = prefix + '.' + at
    return { item: id ? 'note:' + id : addr, aspect: !live ? 'remove' : !old ? 'add' : 'what',
      boxes: [{ addr, from: old?.word ?? null, to: live?.word ?? null, ...(!live && { was: true as const }) }],
      jump: live ? [addr] : [], keys: live ? [addr] : [] }
  })
  if (reordered) {
    result.push({ item: prefix, aspect: 'order', boxes: [orderBox(prefix, words(a), words(b))],
      jump: [], keys: b.map(x => prefix + '.' + x.at) })
  }
  return result
}

// The rows drawn on the Ground Programme on both days, each day's in its own
// order. An input's row that becomes ALL AVAIL leaves that list (D955), and
// nobody put the others in a new order by it.
/** the Ground Programme's rows as it is drawn, less an input's row on the Common Programme */
export const drawnGround = (d: Day): GroundRow[] => drawnRows(d).map(x => x.row)
function groundOnBoth(base: Day, now: Day): [GroundRow[], GroundRow[]] {
  const drawn = drawnGround
  const before = drawn(base), after = drawn(now)
  const on = (rows: GroundRow[], other: GroundRow[]) => rows.filter(r => r.rid && other.some(x => x.rid === r.rid))
  return [on(before, after), on(after, before)]
}

// D4165, D4882. A new time moves no line by itself, but Auto sort, and an input that comes to the day, put rows by their starts, so a
// time typed and the list sorted is the time alone. Their times did it where the rule the sort goes by (order.ts) has the two as
// they went out by the starts of that day, and as they stand now by today's. Anything else is an order somebody gave them.
/** Two ground rows that changed places, x above y as the day went out: is it an order somebody gave them, or their times? */
export const turnedByHand = (x: GroundRow, y: GroundRow, xNow: GroundRow, yNow: GroundRow): boolean => {
  const was = ruleOrder(x, y), is = ruleOrder(yNow, xNow)
  return !(was <= 0 && is <= 0 && (was || is))   // (0 only where their ids do not say which came first: then one of the two days must)
}
function groundReordered(before: GroundRow[], after: GroundRow[]): boolean {
  const place = new Map(after.map((r, i) => [r.rid, i]))
  return before.some((x, i) => before.slice(i + 1).some(y => {
    const p = place.get(x.rid)!, q = place.get(y.rid)!
    return p >= q && turnedByHand(x, y, after[p]!, after[q]!)
  }))
}

// mov: names only the kind. Recover the particular lists in the same order
// and with the same survivor test as canonicalDiff's movIf.
function listOrders(base: Day, now: Day, di: number, moves: DeltaEntry[]): Unit[] {
  type Row = { rid?: string }
  const idsOf = (d: Day) => new Set(rowsOf(d).map(r => r.rid).filter(Boolean))
  const was = idsOf(base), live = idsOf(now)
  const survivors = (rows: Row[] | undefined, other: Set<string>) =>
    (rows || []).map(r => r.rid).filter((id): id is string => !!id && other.has(id))
  const orders = new Map<string, Unit[]>()
  const compare = (kind: string, before: Row[] | undefined, after: Row[] | undefined, parent = '') => {
    const old = survivors(before, live), ids = survivors(after, was)
    if (ids.length <= 1 || ids.join('') === old.join('')) return
    const addr = 'mov:' + di + '.' + kind
    const item = parent ? addr + '.' + parent : addr
    const list = orders.get(addr) ?? []
    list.push({ item, aspect: 'order', boxes: [orderBox(addr, old, ids)], jump: [], keys: [] })
    orders.set(addr, list)
  }
  compare('wave', base.waves, now.waves)
  compare('programme', base.allhands, now.allhands)
  compare('dutyblock', base.dutywaves, now.dutywaves)
  const [beforeGround, afterGround] = groundOnBoth(base, now)
  if (groundReordered(beforeGround, afterGround)) compare('ground', beforeGround, afterGround)
  else moves = moves.filter(e => e.addr !== 'mov:' + di + '.ground')
  // An absent sim kind is an empty list. A missing parent, in contrast,
  // owns its whole subtree. Only compare children under the same parent.
  const sims: Record<string, Row[]> = base.sims || {}
  for (const [kind, rows] of Object.entries(now.sims || {})) compare('sim', sims[kind], rows, kind)
  const byId = <T extends Row>(rows: T[]) => new Map((rows || []).map(r => [r.rid, r]))
  const waves = byId(base.waves), blocks = byId(base.dutywaves)
  for (const w of now.waves || []) {
    const prior = w.rid && waves.get(w.rid)
    if (!prior) continue
    compare('formation', prior.formations, w.formations, w.rid)
    const formations = byId(prior.formations)
    for (const f of w.formations || []) {
      const old = f.rid && formations.get(f.rid)
      if (old) compare('aircraft', old.aircraft, f.aircraft, w.rid + '.' + f.rid)
    }
  }
  for (const block of now.dutywaves || []) {
    const old = block.rid && blocks.get(block.rid)
    if (old) compare('duty', old.rows, block.rows, block.rid)
  }
  // The record decides how many. Even a future kind we cannot expand
  // must keep its entry, without inventing either list.
  return moves.map(({ addr }) => orders.get(addr)?.shift() ??
    { item: addr, aspect: 'order', boxes: [{ addr, from: null, to: null }], jump: [], keys: [] })
}

// The record gives just the head of a new or deleted subtree. Attach its
// contents once, including jet children even though edits belong to the line.
function wholeRows(entries: DeltaEntry[], days: Day[], di: number): Unit[] {
  if (!entries.length) return []
  const heads = new Map<string, Unit>()
  for (const e of entries) {
    const item = ridKey(e.addr, days)
    heads.set(e.addr, { item, aspect: e.kind === 'add' ? 'add' : 'remove',
      boxes: [], jump: entryJump(e), keys: [] })
  }
  for (const [addr, value] of canonicalContent(days[di], di)) {
    const { item } = aspectOf(addr)
    const parts = addr.slice(addr.indexOf(':') + 1).split('.')
    let owner = heads.get(item)
    if (item.startsWith('ff:')) {
      owner ??= heads.get('wl:' + parts.slice(0, 2).join('.'))
      if (/^(?:\d|(?:fr|st|aa|au):)/.test(addr)) owner ??= heads.get('fr:' + parts.slice(0, 4).join('.'))
    }
    if (item.startsWith('dr:')) owner ??= heads.get('dl:' + parts.slice(0, 2).join('.'))
    if (!owner) continue
    const add = owner.aspect === 'add'
    owner.boxes.push(add ? { addr, from: null, to: value } : { addr, from: value, to: null, was: true })
    owner.keys.push(ridKey(entryJump({ addr, kind: 'change' })[0], days))
  }
  for (const unit of heads.values()) unit.keys = unique(unit.keys)
  return [...heads.values()]
}

type Person = { token: string, key: string, place: string, item: string, kept: boolean }

// D736, D4166. An input whose people may have changed since the day went out.
// They are one place, under the input's id, on both days, whether or not its
// row stands there: null on a day the input is not on. Its row's own cells are
// then left out, so nobody is counted from both. cut: the record each person
// given his own part now has, and that person (D4540). null on both days: only
// the parts are news, and what stands on the day of the input itself speaks.
// nowId: the id its record has now, where it was deleted and filed again.
export interface InputPeople { id: string, was: string[] | null, now: string[] | null, cut?: [record: string, person: string][], nowId?: string }
const INPUT = 'iu:'

// The rows that are an input's on either day, each by its hidden id, or by its
// number where it has none. Either day, so that the number is the same both ways.
function inputRows(base: Day, now: Day): Set<string> {
  const rows = inputRowIds(base, now)
  for (const d of [base, now]) (d.ground || []).forEach((r, i) => { if (r.src && !r.kept && !r.rid) rows.add(String(i)) })
  return rows
}

// A person on a place is one box. A swap of two seats thus has two separate
// lines, each carrying just that person's departure and arrival (D109).
// spoken: the items that already have a line of their own.
// given: the inputs whose people are handed in, each one place like any other.
function people(before: Day[], after: Day[], di: number, spoken: Set<string>, given: InputPeople[]): Unit[] {
  const inputs = inputRows(before[di], after[di])
  const mine = new Set(given.flatMap(x => [...(x.was || x.now ? [x.id, x.nowId ?? x.id] : []), ...(x.cut || []).map(([id]) => id)]))
  // their rows on either day: one may stand on without its input, dead, on the other
  const rows = new Set([before[di], after[di]].flatMap(d => (d.ground || []).flatMap((r, i) => r.src && !r.kept && mine.has(String(r.src)) ? [r.rid || String(i)] : [])))
  const placed = (d: Day) => {
    const places = peopleOf(d, di, inputs)
    if (rows.size) for (const place of [...places.keys()]) if (place.startsWith('g:') && rows.has(place.split('.')[1])) places.delete(place)
    return places
  }
  const a = placed(before[di]), b = placed(after[di])
  const result: Unit[] = []
  const off: Person[] = [], on: Person[] = []
  const keysOf = (pl: string) => unique([...(a.get(pl)?.keys() || []), ...(b.get(pl)?.keys() || [])])
  for (const place of unique([...a.keys(), ...b.keys()])) {
    const old = [...(a.get(place) || [])], live = [...(b.get(place) || [])]
    if (old.length === live.length && old.every(([k, v], i) => live[i][0] === k && live[i][1] === v)) continue
    const key = (live[0] ?? old[0])[0]
    const kept = !!posKey(key, before) && !!posKey(key, after)
    const item = aspectOf(key).item
    // An empty box is no word. Each word keeps its own cell, gaps and all.
    const filled = (cells: [string, string][]) => cells.filter(([, word]) => word).map(([at, word]) => ({ at, word }))
    const prior = filled(old), current = filled(live)
    const { reordered, left, came } = match(prior, current)
    const event = ({ at, word }: { at: string, word: string }): Person => ({ token: word, key: at, place, item, kept })
    off.push(...left.map(x => event(prior[x.i])))
    on.push(...came.map(x => event(current[x.i])))
    // The same people, in another order or with an empty box more or less. That
    // is all the record holds of the list, so it counts, or a change waiting to
    // go out would read as none.
    const same = !left.length && !came.length
    // An input's people are drawn A to Z (D727), so nobody can see their order.
    // It is said only where nothing else about the row is.
    const input = key.startsWith('g:') && inputs.has(key.split('.')[1])
    if (kept && (input ? same && !spoken.has(item) : same || reordered)) {
      // It names nobody: where the place's first cell is empty now, to the
      // first person still standing there.
      const to = placeJump(place, after), stand = current.map(x => posKey(x.at, after)!)
      result.push({ item: place, aspect: 'order', jump: stand.length && !stand.includes(to[0]) ? unique([stand[0], ...to]) : to, keys: keysOf(place),
        boxes: [orderBox(posKey(place, after)!, old.map(x => x[1]), live.map(x => x[1]))] })
    }
  }

  // Departures already follow the earlier day. Arrivals follow the later
  // day, including its new rows. Hidden ids never settle equal moves.
  const position = new Map([...b.keys()].map((place, i) => [place, i]))
  // D4540. Leaving the shared input and the part of it he now has are one act,
  // paired here before anything else can take either end, whatever became of
  // the input itself. A part always has its line: nothing else says it.
  const own: [Person | undefined, Person][] = []
  // The inputs come last on both. Who is on one is compared, not the order they joined in.
  for (const { id, was, now, cut = [] } of given) {
    const at = (record: string, token: string, kept: boolean): Person =>
      ({ token, key: INPUT + record + '~' + token, place: INPUT + record, item: INPUT + record, kept })
    const stays = !!was && !!now
    position.set(INPUT + id, position.size)
    const left = (was || []).filter(p => !now?.includes(p)).map(p => at(id, p, stays))
    for (const [record, p] of cut) {
      const i = left.findIndex(x => x.token === p)
      own.push([i < 0 ? undefined : left.splice(i, 1)[0], at(record, p, false)])
    }
    off.push(...left)
    on.push(...(now || []).filter(p => !was?.includes(p)).map(p => at(id, p, stays)))
  }
  // To the person's own cell, where he stands or where he stood, then to the
  // place. A tap on a line about someone taken off a list never lands on a
  // person who was there all along (D733; as canonical.ts manAt has it).
  const jumpTo = (x: Person) => {
    if (x.place.startsWith(INPUT)) return inputJump(x, after[di], di)
    const cell = posKey(x.key, after), place = placeJump(x.place, after)
    return cell ? unique([cell, ...place]) : place
  }
  on.sort((x, y) => position.get(x.place)! - position.get(y.place)!)
  const waiting = replaced(off, on)
  const move = (x: Person, y: Person) => x.token === y.token && !waiting.has(x) && !waiting.has(y)
  // D4166, D4308. One seat or one list. One person out of one place and
  // another into a different one are two changes, even on one flight.
  const here = (x: Person, y: Person) => x.kept && y.kept && x.place === y.place
  const pairs = pairOff(off, on,
    (x, y) => move(x, y) && x.kept && y.kept,
    (x, y) => move(x, y) && (x.kept || y.kept),
    (x, y) => here(x, y) && x.key === y.key,
    here)
  // Only on an added or a removed row: that row's own line says it.
  for (const [left, came] of [...pairs.filter(([x, y]) => x?.kept || y?.kept), ...own]) {
    const target = came ?? left!
    const boxes: Box[] = []
    if (left?.place.startsWith(INPUT)) boxes.push({ addr: left.key, from: left.token, to: '', was: true })
    else if (left && left.key !== came?.key) {
      // Off a list, or off a cell the later day no longer has: named where it was.
      const addr = !isList(left.place) && b.get(left.place)?.has(left.key) && posKey(left.key, after)
      boxes.push(addr ? { addr, from: left.token, to: '' }
        : { addr: posKey(left.key, before)!, from: left.token, to: '', was: true })
    }
    if (came?.place.startsWith(INPUT)) boxes.push({ addr: came.key, from: '', to: came.token })
    else if (came) boxes.push({ addr: posKey(came.key, after)!, from: left?.key === came.key ? left.token : '', to: came.token })
    result.push({ item: target.item, aspect: 'who',
      kind: !left ? 'in' : !came ? 'out' : left.token === came.token ? 'move' : 'replace',
      boxes, jump: jumpTo(target),
      keys: unique([...(left ? keysOf(left.place) : []), ...(came ? keysOf(came.place) : [])]) })
  }
  return result
}

// A person's cell on an input's row. Where he has left it, a cell nobody holds,
// so that the tap lands on the row and on no one still in it (D733), then the
// row's name box and its head. None where its row does not stand on the day.
function inputJump(x: Person, d: Day, di: number): string[] {
  const id = x.place.slice(INPUT.length)
  const i = (d.ground || []).findIndex(r => r.src && !r.kept && String(r.src) === id)
  if (i < 0) return []
  const r = d.ground[i], cell = `g:${di}.${i}`, is = (v: unknown) => (whoId(v) || v) === x.token
  if (is(r.who)) return [cell]
  const more = r.more || [], n = more.findIndex(is), free = more.findIndex(v => !v)
  return n < 0 ? [cell + '.x' + (free < 0 ? more.length : free), cell, `gr:${di}.${i}.prog`] : [cell + '.x' + n]
}

// given: the inputs whose people are compared by their records (InputPeople).
// The day's content alone does not hold them.
export function unitsOf(base: Day, now: Day, di: number, given: InputPeople[] = []): Unit[] {
  const diff = canonicalDiff(base, now, di)
  if (!diff.length && !given.length) return []
  const before: Day[] = [], after: Day[] = []
  before[di] = base
  after[di] = now
  const result: Unit[] = []
  const added: DeltaEntry[] = [], removed: DeltaEntry[] = [], moves: DeltaEntry[] = []
  const groups = new Map<string, Unit>()
  let notes = false, crew = false
  for (const e of diff) {
    const { addr } = e
    const { item, aspect, unknown } = aspectOf(addr)
    if (!unknown && addr.startsWith('dn:')) { notes = true; continue }
    if (e.kind === 'move') { moves.push(e); continue }
    if (e.kind === 'add') { added.push(e); continue }
    if (e.kind === 'delete') { removed.push(e); continue }
    if (aspect === 'who') { crew = true; continue }
    const days = e.was ? before : after
    const id = ridKey(item, days)
    const jump = entryJump(e)
    const keys = jump.map(k => ridKey(k, days))
    if (aspect === 'line') {
      // The entry names the wave by its place on the later day. On the earlier it is the one with the same hidden id or,
      // as the stored comparison has it, the one in the same place where that day's rows have none.
      const wave = (d: Day, key: string) => d.waves[+key.split('.')[1]]
      const lines = waveLines(e, wave(base, posKey(id, before) ?? item), wave(now, item), id, jump, keys)
      // Two lists that differ only in a line that is no text (nothing where the other day has a blank line) read the same.
      // The record still holds a change, and a stored change is never left unsaid: it is one line, below, as it is stored.
      if (lines.length) {
        result.push(...lines)
        continue
      }
    }
    // An unrecognised field also reaches this path, as "what".
    const group = aspect + ':' + id
    let unit = groups.get(group)
    if (!unit) {
      unit = { item: id, aspect, boxes: [], jump: [], keys: [] }
      groups.set(group, unit)
      result.push(unit)
    }
    unit.boxes.push({ addr, from: e.from ?? null, to: e.to ?? null })
    unit.jump = unique([...unit.jump, ...jump])
    unit.keys = unique([...unit.keys, ...keys])
  }
  result.push(...wholeRows(added, after, di), ...wholeRows(removed, before, di))
  if (notes) result.push(...writtenNotes(base, now, di))
  if (moves.length) result.push(...listOrders(base, now, di, moves))
  if (crew || given.length) result.push(...people(before, after, di, new Set(result.map(u => u.item)), given))
  return result
}
