/* THE HISTORY LINES OF A ROW'S MARKS AND OF A LIST'S ORDER ([ASTRA-LOOK-BACK-FAULTS] R2-3, 28 Dec 26; the words his, D4135, D4078).
   Neither is a value typed in a box, so the funnel that writes every other line never saw them: a red box, Info only and a dragged
   list left no line, and "To go out" could name nobody. Each line says what it is in words, and keeps beside them its place (`pl`) and
   its value there before and after (`pv`), which is what "To go out" reads (ui/pendlist.ts). Every caller logs BEFORE
   afterSchedMutate, so the edit and its line are one saved group and one step of Undo. */
import { DAYS } from '../engine/data'
import { keyLabel, logAction } from '../engine/editlog'
import { onCommon } from '../engine/grouprows'
import { keyDay } from '../engine/keys'
import { noteText } from '../engine/note'
import { groundOrder } from '../engine/order'
import { orderPlace } from '../engine/orderplaces'
import { ensureRowIds, ridKey } from '../engine/rowids'

/* A ROW'S NAME, as its other lines of the history have it — "Ground · PLANNING · ", a jet of a line of two "RU ACM · #2 " — with
   room for what happened after it. A jet is marked by its remarks box, which names the callsign alone; its seat names the line. */
export function rowName(key: string): string {
  const jet = key.startsWith('fr:'), l = keyLabel(jet ? key.slice(3) + '.p' : key), i = l.lastIndexOf(' · ')
  return i < 0 ? l + ' · ' : l.slice(0, i + 3) + (jet ? l.slice(i + 3).replace(/FCP$/, '') : '')
}

/* the two marks a row wears apart from its cancel: what each is called, and its two states */
export const MARKS = { flag: ['red box', 'off', 'on'], info: ['information only', 'no', 'yes'] } as const
export type Mark = keyof typeof MARKS
export function logMark(key: string, mark: Mark, on: boolean): void {
  const [word, no, yes] = MARKS[mark], rk = ridKey(key, DAYS)
  logAction(keyDay(key), `${rowName(key).trim().replace(/ ·$/, '')} · ${word}`, {
    key: rk, pl: `mark:${mark}:${rk}`, pv: on ? ['', '1'] : ['1', ''], from: on ? no : yes, to: on ? yes : no,
  })
}

/* EVERY LIST OF A DAY, IN THE ORDER IT IS DRAWN: its address — the order unit's own (engine/units.ts listOrders), its parents by their
   ids, never its words, which two lists can share and a rename changes — with its name for the line and its rows' ids. It only LOOKS:
   the rows themselves are held, and their ids asked for once something is known to have moved (logOrders), so a sort of a day already in
   order leaves the day untouched — a row with no id yet is given one there, never here. */
type Order = { at: () => string; words: string; ids: () => string[] }
export type Orders = Order[]
type Row = { rid?: string }
export function ordersOf(di: number): Orders {
  const d: any = DAYS[di], out: Orders = []
  const add = (kind: string, words: string, rows: Row[] | undefined, ...parents: Row[]) => {
    const held = [...(rows || [])]
    out.push({ at: () => orderPlace(kind, ...parents.map(p => String(p.rid))), words, ids: () => held.map(r => String(r?.rid || '')) })
  }
  add('wave', 'Flying waves', d.waves)
  for (const [gi, w] of (d.waves || []).entries()) {
    add('formation', w.label || 'Wave', w.formations, w)
    for (const f of w.formations || []) add('aircraft', `${f.cs || 'Line'} ${f.msn || ''}`.trim(), f.aircraft, w, f)
    /* (lines of words, with no ids: they stand for themselves) */
    const lines = (w.intimes || []).map(String)
    out.push({ at: () => orderPlace('intimes', String(w.rid)), words: keyLabel(`it:${di}.${gi}`), ids: () => lines })
  }
  add('dutyblock', 'Duties', d.dutywaves)
  for (const [wi, b] of (d.dutywaves || []).entries()) add('duty', keyLabel(`dl:${di}.${wi}`), b.rows, b)
  for (const kind of Object.keys(d.sims || {})) add('sim', `Sim · ${kind.toUpperCase()}`, d.sims[kind], { rid: kind })
  add('programme', 'Programme', d.allhands)
  add('ground', 'Ground', groundOrder(d.ground || [], d.gman).map((x: any) => x.row).filter((r: any) => !onCommon(r)))
  /* (the day's notes by their words, as the count has them: two alike that changed places are the same list, and no line is written) */
  const notes = (d.notes || []).map(noteText)
  out.push({ at: () => orderPlace('note'), words: 'Day notes', ids: () => notes })
  return out
}
/* what a mover or a sorter did to the lists since `was`: one line, naming each list whose drawn order changed. `words`: a sort's own
   (it says itself, "Ground · Auto sorted"). No list anyone sees moved: no line, whatever the words, and the answer is false. An In-time
   line dragged has a line of its own (engine/reorder.ts moveInTime), so only a sort's names those lists. */
export function logOrders(di: number, was: Orders, words?: string): boolean {
  ensureRowIds(DAYS as any)
  const before = new Map(was.map(o => [o.at(), o.ids()]))
  const moved = ordersOf(di).flatMap(o => {
    const at = o.at(), now = o.ids(), old = before.get(at)
    return old && old.join('␟') !== now.join('␟') && (words || !at.startsWith('order:intimes.')) ? [{ at, words: o.words, now, old }] : []
  })
  if (!moved.length) return false
  logAction(di, words ?? `${moved.map(m => m.words).join(', ')} · order changed`, {
    pl: moved.map(m => m.at).join('|'), pv: [JSON.stringify(moved.map(m => m.old)), JSON.stringify(moved.map(m => m.now))],
  })
  return true
}
