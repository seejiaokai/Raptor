import { activeEnvelope } from '../../command'

/* D1142, D263 — the bell names the half by its grid code. Changes groups the same
   days by the leave type on the Input. Only Move knows exactly which days travelled. */
export interface MovedDay {
  personId: string
  type: string
  code: string
  from: string
  to: string
  /** the Input it left: two leaves of one morning share a code, so only its id says which of them travelled */
  iid?: string
  /** the hours of a leave of set hours (leavewar/leavewords.ts leaveHours): two of one morning have one code */
  hours?: string
}

/* A refused Move never reaches Changes. Keep its days with its command so even
   another Move made immediately cannot inherit them. Neither reader consumes them. */
const carried = new WeakMap<object, MovedDay[]>()

export function noteLeaveMoved(days: readonly MovedDay[]): void {
  const cmd = activeEnvelope()
  if (!cmd) return
  const prior = carried.get(cmd)
  if (prior) prior.push(...days)
  else carried.set(cmd, [...days])
}

export function movedIn(cmd: object | null): readonly MovedDay[] {
  return cmd ? carried.get(cmd) ?? [] : []
}

/* ---- WHAT A RECORD BECAME (D263; round 15's history redesign, 23 Dec 26) ----
   Refusing, approving, re-typing, cutting or sharing out an absence ends one record and starts another under a new id. Which
   new one an old one became was once worked out by the hours each held: two leaves of one morning have the same hours, and
   one that runs past noon has its neighbour's, so the change history told a remark nobody had changed. Hours cannot say it.
   The body that MINTS the new id says it here, and nobody works it out. `from` is now, or is now part of, `to`: an input
   by `inputRef`, a request on the war by `bidRef`. No words, no days, no squadron.
   KEPT BY THE IDS IT NAMES, the oldest dropped past BECAME_MAX, not in a list of the running command: a lone bid is made
   before its command begins. The history believes a note only between a record its own command had before and one it has
   after; ids are never used twice, so the note of a refused command, whose new record never was, says nothing. One kind of
   note does name a record that stays: an approval joined to the leave beside it, which keeps its id. So each note also
   says which command it was said in, and another command never reads it.
   What becomes nothing says nothing: a refused bid replaced by new leave (D4098), a bid an input is filed over (D3044), one
   withdrawn or deleted. A new body that mints for something that goes on and says nothing is found by
   state/history-relation.test.ts. */
export const inputRef = (iid: unknown): string => `i:${String(iid ?? '')}`
export const bidRef = (id: unknown): string => `b:${String(id ?? '')}`
const became = new Map<string, Map<string, number>>()
const BECAME_MAX = 4000
/* a number for each command, 0 for none running: a kept note never keeps its command alive */
const numbers = new WeakMap<object, number>()
let lastNumber = 0
const numberOf = (cmd: object | null): number => {
  if (!cmd) return 0
  let n = numbers.get(cmd)
  if (!n) numbers.set(cmd, n = ++lastNumber)
  return n
}

export function noteBecame(from: string, to: string): void {
  if (from.length < 3 || to.length < 3 || from === to) return
  const notes = became.get(from) ?? new Map<string, number>()
  notes.set(to, numberOf(activeEnvelope()))
  /* (put back at the end: the newest notes are the last to go) */
  became.delete(from)
  became.set(from, notes)
  if (became.size > BECAME_MAX) became.delete(became.keys().next().value as string)
}
/** Everything this record became in this command, through any that never reached the saved copy (a bid re-typed and approved in
 *  one press), in the order it was said; `stands` says which of them are there after it. */
export function becameIn(cmd: object, from: string, stands: (ref: string) => boolean): string[] {
  const mine = numberOf(cmd), out: string[] = [], seen = new Set([from]), todo = [from]
  for (let ref = todo.shift(); ref; ref = todo.shift()) {
    for (const [to, said] of became.get(ref) ?? []) {
      if (seen.has(to) || (said && said !== mine)) continue
      seen.add(to)
      if (stands(to)) out.push(to)
      todo.push(to)
    }
  }
  return out
}
