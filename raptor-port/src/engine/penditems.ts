/* WHAT WAITS ON A PUBLISHED DAY, COUNTED IN THE UNITS OF units.ts ([DRAFT-COUNT-HANDOVER] step 2; design v6 §2). Reached
   only with the switch on (unitswitch.ts); publish.ts keeps the count of before whole beside it. The day head and the
   load's "Discard N edits" both come here, so the two cannot count differently.
   It works on the two days and the changed inputs it is handed, reads no store and saves nothing. The day's OIL line, its
   warnings and its hidden warnings are publish.ts's to add. It never walks a day: what it knows of one is what the stored
   comparison says of it (canonical.ts), so a list a day may carry and the comparison leaves out cannot count. */
import type { DeltaEntry } from './canonical'
import { idsOf, inpWhatKey, inpWhenKey, isDownchit } from './inputs'
import { whoId } from './people'
import type { PendItem } from './publish'
import { posKey, ridKey } from './rowids'
import type { Day } from './schema'
import { unitsOf, type InputPeople, type Unit } from './units'

/* one input whose filing (`fil`) or details (`val`) moved since the day went out: the record as it was and as it is, null
   where the day has none, and the records of the people cut out of it since (inputs.ts frozenInputMatch) */
export interface InputChange { id: string, fil?: DeltaEntry, val?: DeltaEntry, was: any, now: any, cut?: any[] }

const unique = (list: string[]) => [...new Set(list)]
/* not on the day at all: no record, or parked by a scheduler's Reject */
const off = (r: any) => !r || r.acc === 'r'
const people = (r: any): string[] => idsOf(r).map((p: any) => String(whoId(p) || p)).sort()
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i])
/* the input's row on the day's Ground Programme, by its place there; a dead `kept` row is the scheduler's own */
const rowOf = (d: Day, id: string) => (d.ground || []).findIndex(r => r && r.src && !r.kept && String(r.src) === id)
const deadRow = (d: Day, id: string) => (d.ground || []).some(r => r && r.src && r.kept && String(r.src) === id)
/* the input a person's box belongs to (units.ts: `iu:<id>~<person>`) */
const inputOfBox = (addr?: string) => addr?.startsWith('iu:') ? addr.slice(3, addr.lastIndexOf('~')) : ''
const recordId = (r: any) => String(r.iid ?? '')

/* A PERSON'S OWN PART WHERE THE INPUT IT WAS CUT FROM IS OFF THE DAY (D736: his leaving it and the part he now has are one act;
   D114, D174: deleted or moved off the day reads as taken off does). inputs.ts frozenInputMatch finds a part beside a record that
   goes on, and is left as it is: today's count and what is stored read it. Where that record is gone the part comes as an input
   filed since, or, where he was its first person, as what the record became. Both are his own part here, told as it is there: a
   copy of the record for one of its people, of the same kind, placed at the same moment. Who placed it is asked only where the
   moment is not known: it passes on when he leaves the input (D759), and the record that would say so is gone. */
function partsOfGone(changes: InputChange[]): InputChange[] {
  const parts = new Map<string, any[]>(), taken = new Set<InputChange>()
  const partOf = (c: InputChange, r: any) => {
    const w = c.was, him = people(r)
    return !off(w) && !off(r) && him.length === 1 && people(w).length > 1 && people(w).includes(him[0]!) && recordId(r) !== c.id
      && (w.type === r.type || (isDownchit(w.type) && isDownchit(r.type))) && (w.at ? w.at === r.at : !r.at && String(w.by ?? '') === String(r.by ?? ''))
  }
  for (const c of changes) {
    if (c.was && c.now && partOf(c, c.now)) parts.set(c.id, [c.now])
  }
  for (const f of changes) {
    if (f.was || !f.now) continue
    const c = changes.find(x => (!x.now || parts.has(x.id)) && partOf(x, f.now))
    if (!c) continue
    parts.set(c.id, [...(parts.get(c.id) || []), f.now])
    taken.add(f)
  }
  if (!parts.size) return changes
  return changes.filter(c => !taken.has(c)).map(c => parts.has(c.id) ? { ...c, now: null, cut: parts.get(c.id) } : c)
}

export function pendItemsOf(base: Day, now: Day, di: number, found: InputChange[]): PendItem[] {
  const changes = partsOfGone(found)
  const before: Day[] = [], after: Day[] = []
  before[di] = base
  after[di] = now
  const byId = new Map(changes.map(c => [c.id, c]))
  /* A PERSON GIVEN HIS OWN PART (D736): his record is one line, his alone. One a scheduler has rejected is off the day. Its row
     is where that line's tap goes and nothing more: never the shared input's row, never a row added. */
  const cutFrom = new Map(changes.flatMap(c => (c.cut || []).filter(r => !off(r)).map(record => [recordId(record), { c, record }] as const)))
  const ownRow = new Map<string, Unit[]>()

  /* AN INPUT'S PEOPLE ARE ONE PLACE (D4166), under its id, whether or not its row stands on the day. Where its record names
     the same people on both days and its row is on both, dead or alive, the row's own cells speak: a row that says otherwise is
     said. So do they where the input is gone and its row stands on without it (a load puts back the row of a deleted input): its
     people are still there. */
  const stands = (d: Day, id: string) => rowOf(d, id) >= 0 || deadRow(d, id)
  const given = changes.flatMap((c): InputPeople[] => {
    const was = off(c.was) ? null : people(c.was), is = off(c.now) ? null : people(c.now)
    const cut = (c.cut || []).filter(r => !off(r)).map((r): [string, string] => [recordId(r), people(r)[0]])
    if (!was && !is) return []
    if (!was ? deadRow(base, c.id) : !is && deadRow(now, c.id)) return cut.length ? [{ id: c.id, was: null, now: null, cut }] : []
    if (was && is && same(was, is) && stands(base, c.id) && stands(now, c.id)) return []
    return [{ id: c.id, was, now: is, cut }]
  })

  /* the input whose ground row a unit is about, '' for a row nobody filed. A dead row is the scheduler's own, but put on
     or taken off with its input's filing it is one act with it (D114): a load hands its row in so, before it files it back
     (drafts.ts dayAsLoadLeaves). */
  const inputOfRow = (u: Unit): string => {
    if (!u.item.startsWith('gr:')) return ''
    const whole = u.aspect === 'add' || u.aspect === 'remove'
    for (const days of u.aspect === 'remove' ? [before] : [after, before]) {
      const at = posKey(u.item, days), r = at && days[di].ground[+at.split('.')[1]]
      if (r && r.src && (!r.kept || (whole && byId.get(String(r.src))?.fil))) return String(r.src)
    }
    return ''
  }

  const items: PendItem[] = [], ofRow = new Map<string, Unit[]>(), who: Unit[] = []
  for (const u of unitsOf(base, now, di, given)) {
    if (u.aspect === 'who') { who.push(u); continue }
    const id = inputOfRow(u), c = byId.get(id)
    if (cutFrom.has(id)) ownRow.set(id, [...(ownRow.get(id) || []), u])
    else if (c) ofRow.set(c.id, [...(ofRow.get(c.id) || []), u])
    else {
      const item = contentItem(u, before, after, di)
      /* what an input's row says and its record's details do not hold: the scheduler's red box (D760) */
      items.push(id && item.kind === 'change' ? { ...item, kind: 'input', axis: 'input' } : item)
    }
  }
  const said = new Set<string>()
  for (const c of changes) {
    const made = inputItems(c, ofRow.get(c.id) || [], base, now, di)
    if (made.length) said.add(c.id)
    items.push(...made)
  }
  for (const u of who) {
    const left = inputOfBox(u.boxes.find(b => b.from)?.addr), came = inputOfBox(u.boxes.find(b => b.to)?.addr)
    const own = cutFrom.get(came), to = own?.c ?? byId.get(came), from = byId.get(left), c = to ?? from
    if (!c) { items.push(contentItem(u, before, after, di)); continue }
    said.add(c.id)
    if (from) said.add(from.id)
    const p = u.boxes.map(b => b.to || b.from).find(Boolean)!
    const role = own ? 'off' : u.kind === 'in' ? 'on' : u.kind === 'out' ? 'off' : u.kind === 'move' && to && from ? 'move' : null
    const row = own ? ownRow.get(came) || [] : []
    items.push({ kind: 'input', addr: '', jump: unique([...u.jump, ...row.flatMap(x => x.jump)]), keys: unique([...u.keys, ...row.flatMap(x => x.keys)]), entry: (c.val ?? c.fil)!, axis: 'input', unit: u,
      ...(c.val && { val: c.val }), was: c.was, now: c.now, ...(own && { own: own.record }),
      ...(role && { pp: { p, role, ...(role === 'move' && { from: from!.was || from!.now }) } }) })
  }
  /* NEVER 0 BESIDE A CHANGE. What is stored of an input and no unit says has a line of its own. (What is stored of the
     day's content always has a unit: units.ts.) */
  for (const c of changes) if (!said.has(c.id)) items.push(inputItem(c, { item: 'iu:' + c.id, aspect: 'what', boxes: [], jump: [], keys: [] }, []))
  return items
}

/* the input's own lines: whole (D114), or its times and its words apart (D4165). `rows`: the units of its ground row. What
   its landing wrote there is the input's change and never a second one. */
function inputItems(c: InputChange, rows: Unit[], base: Day, now: Day, di: number): PendItem[] {
  const add = rows.find(u => u.aspect === 'add'), gone = rows.find(u => u.aspect === 'remove')
  const row = add && gone ? undefined : add ?? gone
  if (off(c.was) !== off(c.now) || c.fil || row) {
    const aspect = off(c.was) ? 'add' : off(c.now) ? 'remove' : 'what'
    return [inputItem(c, row ?? { item: 'iu:' + c.id, aspect, boxes: [], jump: [], keys: [] }, rows, row && (row === add ? now : base), di)]
  }
  const out: PendItem[] = []
  const line = (aspect: 'when' | 'what', from: string, to: string, ride: Unit[]) => out.push(inputItem(c,
    { item: 'iu:' + c.id, aspect, boxes: [{ addr: 'iu:' + c.id + '.' + aspect, from, to }, ...ride.flatMap(u => u.boxes)], jump: rowJump(now, c.id, di), keys: [] }, ride))
  const times = [inpWhenKey(c.was), inpWhenKey(c.now)], words = [inpWhatKey(c.was), inpWhatKey(c.now)]
  /* the scheduler's red box is on the row alone, no part of the record's details (D760; inputs.ts inpDetailKey) */
  const at = [rowOf(base, c.id), rowOf(now, c.id)], red = at[0] >= 0 && at[1] >= 0 && !!base.ground[at[0]].flag !== !!now.ground[at[1]].flag
  const isWhen = times[0] !== times[1], isWhat = words[0] !== words[1] || red
  /* the row prints the last day in its remark, so its words can move with the times alone */
  if (isWhen) line('when', times[0], times[1], rows.filter(u => u.aspect === 'when' || !isWhat))
  if (isWhat) line('what', words[0], words[1], rows.filter(u => u.aspect !== 'when' || !isWhen))
  /* a row taken off and put on again for the same input is the same row to a reader: no line of its own */
  if (!out.length) for (const u of rows) if (!(add && gone) || (u !== add && u !== gone)) out.push(inputItem(c, u, [u]))
  return out
}
const rowJump = (d: Day, id: string, di: number) => { const i = rowOf(d, id); return i < 0 ? [] : [`gr:${di}.${i}.prog`] }

/* `onDay`: the day the added or removed row stands on, which names it */
function inputItem(c: InputChange, unit: Unit, rows: Unit[], onDay?: Day, di = 0): PendItem {
  const jump = unique([...rows.flatMap(u => u.jump), ...unit.jump]), keys = unique([...rows.flatMap(u => u.keys), ...unit.keys])
  const days: Day[] = []
  if (onDay) days[di] = onDay
  const head = onDay && posKey(unit.item, days), row = unit.aspect === 'add' ? 'add' : 'delete'
  /* its people, less those with a part of their own: this line is not about them */
  const parted = new Set((c.cut || []).filter(r => !off(r)).flatMap(people)), names = idsOf(c.now || c.was).map(String).filter(p => !parted.has(String(whoId(p) || p)))
  return { kind: head ? row : 'input', addr: head && row === 'add' ? head : '', jump, keys, unit, axis: head ? 'content' : c.fil ? 'filing' : 'input',
    entry: head ? { addr: head, kind: row } : (c.fil ?? c.val)!,
    ...(head && c.fil && { inp: c.fil }), ...(c.val && { val: c.val }), was: c.was, now: c.now,
    people: names, pplApart: true }
}

/* a unit of the day's content, in the shape the count's readers know */
function contentItem(unit: Unit, before: Day[], after: Day[], di: number): PendItem {
  const { aspect, boxes, jump, keys, item } = unit, box = boxes[0]
  const of = (kind: PendItem['kind'], more: Partial<PendItem>): PendItem => ({ kind, addr: jump[0] ?? '', jump, keys, axis: 'content', unit, ...more })
  if (aspect === 'add' || aspect === 'remove') {
    const kind = aspect === 'add' ? 'add' : 'delete', addr = item.startsWith('note:') ? box.addr : posKey(item, aspect === 'add' ? after : before) ?? item
    return of(kind, { entry: { addr, kind } })
  }
  if (aspect === 'order' && item.startsWith('mov:')) return of('move', { entry: { addr: box.addr, kind: 'move' } })
  /* the same people in another order (canonical.ts: a list's place ends in .L or .P) */
  if (aspect === 'order' && /\.[LP]$/.test(item)) return of('people', { order: true, place: jump[0] ?? '' })
  if (aspect !== 'who') return of('change', { entry: { addr: box.addr, kind: 'change', from: box.from ?? '', to: box.to ?? '' } })
  const left = boxes.find(b => b.from), came = boxes.find(b => b.to)
  if (unit.kind !== 'move') return of('people', { place: jump[0] ?? '', off: left ? [left.from!] : [], on: came ? [came.to!] : [] })
  const from = left!.was ? posKey(ridKey(left!.addr, before), after) ?? '' : left!.addr
  return of('reseat', { token: came!.to!, from, to: jump[0] ?? '', fromIssued: from ? '' : left!.addr })
}
