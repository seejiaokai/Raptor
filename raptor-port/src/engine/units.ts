/* [DRAFT-COUNT-HANDOVER] v6 §2. The comparison stays the published record.
   This is a projection over two days, independent of the issuing and history paths. */
import {
  canonicalContent, canonicalDiff, entryJump, inputRowIds, isList, peopleOf, placeJump,
  type DeltaEntry,
} from './canonical'
import { onCommon } from './grouprows'
import { noteText } from './note'
import { groundOrder } from './order'
import { posKey, ridKey, rowsOf } from './rowids'
import type { Day } from './schema'

type Field = 'when' | 'what' | 'who' | 'line' | 'order'
type Address = { item: string, aspect: Field, unknown?: true }
// was means both row and cell are on the earlier day. Lists can close up
// after a departure. A seat keeps its live address unless its row is gone.
type Box = { addr: string, from: string | null, to: string | null, was?: true }
export interface Unit {
  item: string
  aspect: Field | 'add' | 'remove' | 'oil' | 'hide' | 'print' | 'brief' | 'kept' | 'withdrawn'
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
      ['wave', 'programme', 'ground', 'dutyblock', 'sim', 'formation', 'aircraft', 'duty'].includes(a[1]))
    default: return { item: addr, aspect: 'what', unknown: true }
  }
}

// Longest ordered match first. For lines, skipping either side or both
// costs one edit, so a gap costs max(old length, new length). For people
// leave the gaps to the day-wide moves. Last tie goes to unchanged cells.
function matchInOrder(a: string[], b: string[], match: (i: number, j: number) => void,
  sameCell?: (i: number, j: number) => boolean) {
  // Each priority outweighs every possible gain from the lower ones.
  const positions = Math.min(a.length, b.length) + 1
  const edit = sameCell ? 0 : positions
  const keep = positions + (a.length + b.length) * edit
  const score = Array.from({ length: a.length + 1 }, () => new Float64Array(b.length + 1))
  const diagonal = (i: number, j: number) => score[i + 1][j + 1] +
    (a[i] === b[j] ? keep + Number(sameCell ? sameCell(i, j) : i === j) : -edit)
  for (let i = a.length; i >= 0; i--) {
    for (let j = b.length; j >= 0; j--) {
      if (i === a.length || j === b.length) score[i][j] = -(a.length - i + b.length - j) * edit
      else score[i][j] = Math.max(diagonal(i, j), Math.max(score[i + 1][j], score[i][j + 1]) - edit)
    }
  }
  let i = 0, j = 0
  while (i < a.length && j < b.length) {
    if (score[i][j] === diagonal(i, j)) {
      if (a[i] === b[j]) match(i, j)
      i++
      j++
    } else if (score[i + 1][j] >= score[i][j + 1]) i++
    else j++
  }
}

// Subtract one copy at a time. Keep identical lines in their own positions
// first so a repeated line that stayed put never appears as an edit.
function onlyIn(lines: string[], other: string[]): Set<number> {
  const copies = new Map<string, number>()
  other.forEach((word, i) => {
    if (word !== lines[i]) copies.set(word, (copies.get(word) ?? 0) + 1)
  })
  const indices = new Set<number>()
  lines.forEach((word, i) => {
    if (word === other[i]) return
    const n = copies.get(word) ?? 0
    if (n) copies.set(word, n - 1)
    else indices.add(i)
  })
  return indices
}

// D4197, D4210, D4293, D4309. If the longest ordered match misses any
// common copies, count one reorder for this list. Pair the remaining lines
// at the same position first, then in order. Otherwise keep each gap separate.
function waveLines(e: DeltaEntry, item: string, jump: string[], keys: string[]): Unit[] {
  const { addr } = e
  const a: string[] = JSON.parse(e.from!)
  const b: string[] = JSON.parse(e.to!)
  const before = onlyIn(a, b), after = onlyIn(b, a)
  const common = a.length - before.size
  const matches: [number, number][] = []
  // The record already says the lists differ. A pure reorder needs no search.
  if (before.size || after.size) matchInOrder(a, b, (i, j) => matches.push([i, j]))
  const result: Unit[] = []
  const change = (from: string | null, to: string | null) => {
    result.push({ item, aspect: 'line', boxes: [{ addr, from, to }], jump, keys })
  }
  if (matches.length < common) {
    result.push({ item: keys[0], aspect: 'order', boxes: [orderBox(addr, a, b)], jump, keys })
    for (const i of before) {
      if (!after.delete(i)) continue
      before.delete(i)
      change(a[i], b[i])
    }
    const old = [...before], live = [...after]
    for (let i = 0; i < Math.max(old.length, live.length); i++) {
      // An absent line (null) differs from a blank one.
      change(a[old[i]] ?? null, b[live[i]] ?? null)
    }
    return result
  }
  let left = 0, right = 0
  const gap = (i: number, j: number) => {
    while (left < i || right < j) {
      const from = left < i ? a[left++] : null
      const to = right < j ? b[right++] : null
      change(from, to)
    }
    left = i + 1
    right = j + 1
  }
  for (const [i, j] of matches) gap(i, j)
  gap(a.length, b.length)
  return result
}

// Keep surviving identities first. Among the rest, a note retyped with
// identical words takes its earlier identity for this comparison only.
function writtenNotes(base: Day, now: Day, di: number): Unit[] {
  const prefix = 'dn:' + di
  const notes = (d: Day) => new Map((d.notes || []).map((n, i) =>
    [n.rid || '#' + i, { addr: prefix + '.' + i, text: noteText(n), rid: n.rid }] as const))
  const a = notes(base), current = notes(now)
  const missing = [...a.keys()].filter(id => !current.has(id))
  const b = new Map([...current].map(([id, note]) => {
    const i = a.has(id) ? -1 : missing.findIndex(old => a.get(old)!.text === note.text)
    return [i < 0 ? id : missing.splice(i, 1)[0], note] as const
  }))
  const result: Unit[] = []
  for (const id of unique([...a.keys(), ...b.keys()])) {
    const old = a.get(id), live = b.get(id)
    if (old?.text === live?.text) continue
    // editlog's stable place (pl) and its positional key are distinct.
    const { addr, rid } = live ?? old!
    const item = rid ? 'note:' + rid : addr
    result.push({ item, aspect: !live ? 'remove' : !old ? 'add' : 'what',
      boxes: [{ addr, from: old?.text ?? null, to: live?.text ?? null, ...(!live && { was: true }) }],
      jump: live ? [addr] : [], keys: live ? [addr] : [] })
  }
  const before = [...a.keys()].filter(id => b.has(id))
  const after = [...b.keys()].filter(id => a.has(id))
  // Compare the two orders with the words held fixed. If either day's
  // words make the switch invisible, the edits alone describe it.
  const changedOrder = (notes: typeof a) => before.some((id, i) => notes.get(id)!.text !== notes.get(after[i])!.text)
  if (changedOrder(a) && changedOrder(b)) {
    result.push({ item: prefix, aspect: 'order', boxes: [orderBox(prefix, before, after)],
      jump: [], keys: after.map(id => b.get(id)!.addr) })
  }
  return result
}

// mov: names only the kind. Recover the particular lists in the same order
// and with the same survivor test as canonicalDiff's movIf.
function listOrders(base: Day, now: Day, di: number, moves: DeltaEntry[], retimed: Set<string>): Unit[] {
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
  const ground = (d: Day) => groundOrder(d.ground, d.gman).filter(x => !onCommon(x.row)).map(x => x.row)
  compare('wave', base.waves, now.waves)
  compare('programme', base.allhands, now.allhands)
  compare('dutyblock', base.dutywaves, now.dutywaves)
  const beforeGround = ground(base), afterGround = ground(now)
  compare('ground', beforeGround, afterGround)
  // D4165. Only starts already counted in a "when" unit can explain an
  // automatic move. Keep a separate reshuffle of the other surviving rows.
  if (!base.gman && !now.gman && retimed.size) {
    const old = survivors(beforeGround, live), ids = survivors(afterGround, was)
    const still = new Set(ids)
    const moved = new Set(old.filter(id => retimed.has(id) && still.has(id)))
    const others = (list: string[]) => list.filter(id => !moved.has(id))
    if (moved.size && JSON.stringify(others(old)) === JSON.stringify(others(ids))) {
      moves = moves.filter(e => e.addr !== 'mov:' + di + '.ground')
    }
  }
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

type Person = {
  token: string
  key: string
  place: string
  item: string
  kept: boolean
  used: boolean
}

// After the moves, only max(0, kept departures - all arrivals) of a
// token can still leave a surviving row, and likewise for arrivals. Which
// copies stay matters: several tokens can compete for the same replacement.
// Find the most replacements at once by sending one unit per pair through
// departure token -> shared place -> arrival token, within those limits.
// A reverse edge lets a later pair displace an earlier choice.
function reserveReplacements(off: Person[], on: Person[]): Set<Person> {
  const surplus = (side: Person[], other: Person[]) => {
    const counts = new Map<string, number>()
    for (const p of side) if (p.kept) counts.set(p.token, (counts.get(p.token) ?? 0) + 1)
    for (const p of other) counts.set(p.token, (counts.get(p.token) ?? 0) - 1)
    return counts
  }
  const left = surplus(off, on), right = surplus(on, off)
  const reserved = new Set<Person>()
  // Without an ambiguous move the ordinary same-cell pass suffices.
  if (!on.some(p => left.get(p.token)! > 0) && !off.some(p => right.get(p.token)! > 0)) return reserved

  type Edge = { to: Node, capacity: number, reverse: Edge }
  type Node = Edge[]
  const source: Node = [], sink: Node = []
  function connect(from: Node, to: Node, capacity: number) {
    const edge = { to, capacity } as Edge
    edge.reverse = { to: from, capacity: 0, reverse: edge }
    from.push(edge)
    to.push(edge.reverse)
    return edge
  }
  const places = new Map<string, Node>()
  const cells = new Map<Person, Edge>()
  function side(events: Person[], counts: Map<string, number>, leaving: boolean) {
    const tokens = new Map<string, Node>()
    // Reserve later rows first, so earlier rows move first on a tie.
    for (const p of [...events].reverse()) {
      const limit = counts.get(p.token) ?? 0
      if (!p.kept || limit <= 0) continue
      let token = tokens.get(p.token)
      if (!token) {
        token = []
        tokens.set(p.token, token)
        if (leaving) connect(source, token, limit)
        else connect(token, sink, limit)
      }
      const place = places.get(p.place) ?? []
      places.set(p.place, place)
      cells.set(p, leaving ? connect(token, place, 1) : connect(place, token, 1))
    }
  }
  side(off, left, true)
  side(on, right, false)
  function augment(node: Node, seen: Set<Node>): boolean {
    if (node === sink) return true
    seen.add(node)
    for (const edge of node) {
      if (!edge.capacity || seen.has(edge.to) || !augment(edge.to, seen)) continue
      edge.capacity--
      edge.reverse.capacity++
      return true
    }
    return false
  }
  while (augment(source, new Set())) { /* one more replacement */ }
  for (const [p, edge] of cells) if (!edge.capacity) reserved.add(p)
  return reserved
}

// A person on a place is one box. A swap thus has two separate lines,
// each carrying just that person's departure and arrival (D109).
function people(before: Day[], after: Day[], di: number): Unit[] {
  const inputs = inputRowIds(before[di], after[di])
  const a = peopleOf(before[di], di, inputs), b = peopleOf(after[di], di, inputs)
  const result: Unit[] = []
  const off: Person[] = [], on: Person[] = []
  const keysOf = (pl: string) => unique([...(a.get(pl)?.keys() || []), ...(b.get(pl)?.keys() || [])])
  for (const place of unique([...a.keys(), ...b.keys()])) {
    const old = [...(a.get(place) || [])], live = [...(b.get(place) || [])]
    if (old.length === live.length && old.every(([k, v], i) => live[i][0] === k && live[i][1] === v)) continue
    const key = (live[0] ?? old[0])[0]
    const kept = !!posKey(key, before) && !!posKey(key, after)
    const item = aspectOf(key).item
    const event = (key: string, token: string): Person => ({ key, token, place, item, kept, used: false })
    // Preserve the original cell keys across gaps. Only a further pair
    // after the longest ordered match proves a reorder.
    const prior = old.filter(([, token]) => token), current = live.filter(([, token]) => token)
    const stayed = new Set<number>(), matched = new Set<number>()
    matchInOrder(prior.map(x => x[1]), current.map(x => x[1]), (i, j) => {
      stayed.add(i)
      matched.add(j)
    }, (i, j) => prior[i][0] === current[j][0])
    let reordered = false, changed = false
    // People crossing the ordered match can include identical tokens.
    // Keep an untouched cell before pairing the rest of that reorder.
    prior.forEach(([key, token], i) => {
      if (stayed.has(i)) return
      const j = current.findIndex(([k, t], j) => k === key && t === token && !matched.has(j))
      if (j < 0) return
      stayed.add(i)
      matched.add(j)
      reordered = true
    })
    prior.forEach(([k, token], i) => {
      if (stayed.has(i)) return
      const index = current.findIndex(([, t], j) => token === t && !matched.has(j))
      if (index < 0) {
        off.push(event(k, token))
        changed = true
      } else {
        matched.add(index)
        reordered = true
      }
    })
    current.forEach(([k, token], i) => {
      if (!matched.has(i)) {
        on.push(event(k, token))
        changed = true
      }
    })
    if (kept && (reordered || !changed)) {
      const addr = posKey(place, after)!
      result.push({ item: place, aspect: 'order', jump: placeJump(place, after), keys: keysOf(place),
        boxes: [orderBox(addr, old.map(x => x[1]), live.map(x => x[1]))] })
    }
  }

  const emit = (left?: Person, came?: Person) => {
    const target = came ?? left!
    const boxes: Box[] = []
    const keys: string[] = []
    if (left) {
      left.used = true
      keys.push(...keysOf(left.place))
      if (left.key !== came?.key) {
        const addr = !isList(left.place) && posKey(left.key, after)
        boxes.push(addr ? { addr, from: left.token, to: '' }
          : { addr: posKey(left.key, before)!, from: left.token, to: '', was: true })
      }
    }
    if (came) {
      came.used = true
      keys.push(...keysOf(came.place))
      boxes.push({ addr: posKey(came.key, after)!, from: left?.key === came.key ? left.token : '', to: came.token })
    }
    result.push({ item: target.item, aspect: 'who', boxes, jump: placeJump(target.place, after), keys: unique(keys) })
  }
  const pair = (matches: (x: Person, y: Person) => boolean) => {
    for (const x of off) {
      if (x.used) continue
      const y = on.find(y => !y.used && matches(x, y))
      if (y) emit(x, y)
    }
  }
  // Departures already follow the earlier day. Arrivals follow the later
  // day, including its new rows. Hidden ids never settle equal moves.
  const position = new Map([...b.keys()].map((place, i) => [place, i]))
  on.sort((x, y) => position.get(x.place)! - position.get(y.place)!)
  const reserved = reserveReplacements(off, on)
  const move = (x: Person, y: Person) => x.token === y.token && !reserved.has(x) && !reserved.has(y)
  pair((x, y) => move(x, y) && x.kept && y.kept)
  pair((x, y) => move(x, y) && (x.kept || y.kept))
  // D4166, D4308. One seat or one list. One person out of one place and
  // another into a different one are two changes, even on one flight.
  pair((x, y) => x.kept && y.kept && x.key === y.key)
  pair((x, y) => x.kept && y.kept && x.place === y.place)
  for (const x of off) if (x.kept && !x.used) emit(x)
  for (const y of on) if (y.kept && !y.used) emit(undefined, y)
  return result
}

export function unitsOf(base: Day, now: Day, di: number): Unit[] {
  const diff = canonicalDiff(base, now, di)
  if (!diff.length) return []
  const before: Day[] = [], after: Day[] = []
  before[di] = base
  after[di] = now
  const result: Unit[] = []
  const added: DeltaEntry[] = [], removed: DeltaEntry[] = [], moves: DeltaEntry[] = []
  const groups = new Map<string, Unit>()
  const retimed = new Set<string>()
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
      result.push(...waveLines(e, id, jump, keys))
      continue
    }
    // D4165. An unrecognised field also reaches this path, as "what".
    if (aspect === 'when' && addr.startsWith('gr:') && addr.endsWith('.str')) {
      const rid = now.ground[Number(addr.split('.')[1])]?.rid
      if (rid) retimed.add(rid)
    }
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
  if (moves.length) result.push(...listOrders(base, now, di, moves, retimed))
  if (crew) result.push(...people(before, after, di))
  return result
}
