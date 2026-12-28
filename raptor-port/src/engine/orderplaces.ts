/* EVERY LIST OF A DAY THAT CAN BE PUT IN ANOTHER ORDER, NAMED ONCE ([ASTRA-LOOK-BACK-FAULTS] R2-3, redesigned 28 Dec 26).
   Three places each kept their own list of lists: the count (engine/units.ts), the history's writer (ui/rowlines.ts) and "To go
   out"'s reader (ui/pendlist.ts). Nothing compared them, so the day's notes and a sorted wave's In-time lines were counted and
   written, and nobody read who did it. All three take the lists, and a list's address in the history, from here; a list added
   without a reader and a door fails ui/orderplaces.test.tsx. */
import { ridKey } from './rowids'
import type { Day } from './schema'
import type { Unit } from './units'

/* the lists of rows with ids of their own, which the count names `mov:<day>.<list>` */
export const ROW_LISTS = ['wave', 'programme', 'ground', 'dutyblock', 'sim', 'formation', 'aircraft', 'duty'] as const
export const ORDER_KINDS = [...ROW_LISTS, 'note', 'intimes', 'traffic', 'people'] as const
export type OrderKind = typeof ORDER_KINDS[number]

/* a list's address in the history: its kind, then its parents by their ids */
export const orderPlace = (kind: string, ...parents: string[]): string => ['order:' + kind, ...parents].join('.')

/* where the history of a counted new order stands, and what its entries are: rows by their ids, lines of words, or people */
export type OrderEvidence = { kind: OrderKind; read: 'ids' | 'words' | 'people'; place: string }
export function orderEvidence(u: Pick<Unit, 'item' | 'boxes'>, days: Day[]): OrderEvidence | null {
  const row = /^mov:\d+\.([a-z]+)((?:\..+)?)$/.exec(u.item)
  if (row) {
    const kind = ROW_LISTS.find(k => k === row[1])
    return kind ? { kind, read: 'ids', place: orderPlace(kind) + row[2]! } : null
  }
  if (/^dn:\d+$/.test(u.item)) return { kind: 'note', read: 'ids', place: orderPlace('note') }
  const addr = u.boxes[0]?.addr || ''
  if (/^(it|tr):/.test(addr)) {
    const kind = addr.startsWith('it:') ? 'intimes' : 'traffic'
    return { kind, read: 'words', place: orderPlace(kind, String(ridKey(addr, days)).split('.')[1] || '') }
  }
  return /\.[LP]$/.test(u.item) ? { kind: 'people', read: 'people', place: u.item } : null
}
