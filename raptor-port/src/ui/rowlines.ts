/* THE HISTORY LINES OF A ROW'S MARKS AND OF A LIST'S ORDER ([ASTRA-LOOK-BACK-FAULTS] R2-3, 28 Dec 26; the words his, D4135, D4078).
   Neither is a value typed in a box, so the funnel that writes every other line never saw them: a red box, Info only and a dragged
   list left no line, and "To go out" could name nobody. Each line says what it is in words, and keeps beside them its place (`pl`) and
   its value there before and after (`pv`), which is what "To go out" reads (ui/pendlist.ts). Every caller logs BEFORE
   afterSchedMutate, so the edit and its line are one saved group and one step of Undo. */
import { DAYS } from '../engine/data'
import { keyLabel, logAction } from '../engine/editlog'
import { onCommon } from '../engine/grouprows'
import { keyDay } from '../engine/keys'
import { groundOrder } from '../engine/order'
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
   ids, never its words, which two lists can share and a rename changes — with its name for the line and its rows' ids. */
type Order = { words: string; ids: string[] }
export type Orders = Map<string, Order>
type Row = { rid?: string }
export function ordersOf(di: number): Orders {
  ensureRowIds(DAYS as any)
  const d: any = DAYS[di], out: Orders = new Map()
  const add = (at: string, words: string, rows: Row[] | undefined) => out.set(`order:${at}`, { words, ids: (rows || []).map(r => String(r?.rid || '')) })
  add('wave', 'Flying waves', d.waves)
  for (const [gi, w] of (d.waves || []).entries()) {
    add(`formation.${w.rid}`, w.label || 'Wave', w.formations)
    for (const f of w.formations || []) add(`aircraft.${w.rid}.${f.rid}`, `${f.cs || 'Line'} ${f.msn || ''}`.trim(), f.aircraft)
    /* (lines of words, with no ids: they stand for themselves) */
    out.set(`order:intimes.${w.rid}`, { words: keyLabel(`it:${di}.${gi}`), ids: (w.intimes || []).map(String) })
  }
  add('dutyblock', 'Duties', d.dutywaves)
  for (const [wi, b] of (d.dutywaves || []).entries()) add(`duty.${b.rid}`, keyLabel(`dl:${di}.${wi}`), b.rows)
  for (const kind of Object.keys(d.sims || {})) add(`sim.${kind}`, `Sim · ${kind.toUpperCase()}`, d.sims[kind])
  add('programme', 'Programme', d.allhands)
  add('ground', 'Ground', groundOrder(d.ground || [], d.gman).map((x: any) => x.row).filter((r: any) => !onCommon(r)))
  add('note', 'Day notes', d.notes)
  return out
}
/* what a mover or a sorter did to the lists since `was`: one line, naming each list whose drawn order changed. `words`: a sort's own
   (it says itself, "Ground · Auto sorted"), whether or not a list is named. Nothing moved and no words: no line. An In-time line dragged
   has a line of its own (engine/reorder.ts moveInTime), so only a sort's names those lists. */
export function logOrders(di: number, was: Orders, words?: string): void {
  const moved = [...ordersOf(di)].flatMap(([at, now]) => {
    const old = was.get(at)
    return old && old.ids.join('␟') !== now.ids.join('␟') && (words || !at.startsWith('order:intimes.')) ? [{ at, now, old }] : []
  })
  if (!moved.length && !words) return
  logAction(di, words ?? `${moved.map(m => m.now.words).join(', ')} · order changed`, moved.length ? {
    pl: moved.map(m => m.at).join('|'), pv: [JSON.stringify(moved.map(m => m.old.ids)), JSON.stringify(moved.map(m => m.now.ids))],
  } : undefined)
}
