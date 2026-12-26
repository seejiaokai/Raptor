/* D4240, D4276, D3613. The drag window saves one person's edits with a real press or on close.
   Discard and the retry after a posting must count exactly the entries that can take them.
   Only these two commands may call keep. The button supplies its own test for a real change
   (dragwords-keeper.test.tsx checks each one). */
import { CmdRefused } from '../../command'
import { HOOKS } from '../../engine/hooks'
import { remarksTyped, tillShown } from '../../engine/inputs'
import { PEOPLE } from '../../engine/people'
import { setLeaveRemarks } from '../../ui/inputedit'
import { inputDates, type WarInput } from '../absences'
import type { RequestRec } from '../engine'
import { MAX_CARRIED_REMARK, MAX_REQ_DOCS, tooManyFiles } from '../engine/warrecs'
import { notThisWarsDay, putBackOn, recordsAt, setRemarksOn, tooManyIfPlaced, warPress, wordsMayGoOn, type WarPressType } from '../state/store'
import { inputById, leaveInputsAt, rowDocIds, warDayFact } from '../sync'
import { compactSpan } from './bidhelpers'
import { hearing, lockedWeekOf, weekKeeps, type Refusal } from './blockedwords'

type Cell = { personId: string; date: string }
/** what he typed that is his to save: the remark (empty — none typed), the till tick (undefined — not chosen), files added */
export type TypedWords = { t: string; till: boolean | undefined; docs: readonly string[] }
/** THE KEEPER'S ANSWER, where the command was not refused:
 *  - `none`      nothing typed — there was nothing to keep;
 *  - `nowhere`   typed, and none of his days holds an entry that may take them (the close loses them: the Discard card's);
 *  - `unchanged` every home already holds exactly these;
 *  - `saved`     written on every home. */
export type WordsKept = 'none' | 'nowhere' | 'unchanged' | 'saved'
/** A press either went through, did nothing or was refused. Only the first saves anything. */
export type Pressed<T> =
  | { went: true; out: T; words: WordsKept }
  | { went: false; why: 'nothing'; out: T }
  | { went: false; why: 'refused'; refusal: Refusal }
/** the words saved by themselves: the keeper's answer, or the refusal */
export type WordsAlone = { kept: WordsKept } | { kept: 'refused'; refusal: Refusal }

const typed = (w: TypedWords): boolean => !!w.t || w.till !== undefined || w.docs.length > 0

/** EVERY KIND OF WORD HE CAN TYPE, by its name in the window and on the entry that keeps it. `missing` below reads each one
 *  back; a new kind does not compile until it is here. */
export const WORD_KINDS = { t: 'remarks', docs: 'docIds', till: 'till' } as const satisfies Record<keyof TypedWords, string>
/** `asKept` — how this entry keeps a remark typed as this: the app prints a leave's till date from its own days, so a leave cuts
 *  "till 11 Feb" out of his words (D948, D953) and a bid keeps them as typed. Asked of the entry, never worked out here: his
 *  typed words compared with what a leave had made of them read as refused, and stopped every press (round 15's six reads) */
type Held = { remarks: string; docIds: readonly string[]; till: boolean; asKept: (typed: string) => string }
/** what of his words an entry does not hold */
const missing = (h: Held, w: TypedWords): boolean =>
  (!!w.t && h[WORD_KINDS.t] !== h.asKept(w.t))
  || new Set([...h[WORD_KINDS.docs], ...w.docs]).size > new Set(h[WORD_KINDS.docs]).size
  || (w.till !== undefined && h[WORD_KINDS.till] !== w.till)
const heldByBid = (r: RequestRec): Held => ({ remarks: r.remarks ?? '', docIds: r.docIds ?? [], till: r.till ?? true, asKept: t => t.slice(0, MAX_CARRIED_REMARK).trim() })
const heldByLeave = (row: WarInput): Held => ({ remarks: remarksTyped(row.remarks, row), docIds: rowDocIds(row), till: tillShown(row), asKept: t => remarksTyped(t, row) })

/** WHERE HIS WORDS GO: each bid he may write and each leave approved on the war, one entry a leave. `stop` — the first dragged
 *  day holding a bid of his that is another squadron's now: his words cannot go on it, so they go nowhere (D4279). */
export function wordsHomes(cells: readonly Cell[]): { bids: Array<Cell & { id: string }>; leaves: WarInput[]; stop: Cell | null } {
  const bids: Array<Cell & { id: string }> = []
  const leaves: WarInput[] = []
  const seen = new Set<string>()
  let stop: Cell | null = null
  for (const c of [...cells].sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0))) {
    for (const r of recordsAt(c.personId, c.date)) {
      if (r.kind !== 'request' || !wordsMayGoOn(c.personId, c.date, r)) continue
      if (notThisWarsDay(c.personId, c.date)) stop ??= c
      else bids.push({ personId: c.personId, date: c.date, id: r.id })
    }
    for (const row of leaveInputsAt(c.personId, c.date)) {
      /* a leave filed on the Inputs page keeps its words there — its own window says they are changed on that page
         (D1177's reading; the night's walk, W4): only a leave approved on the war takes the drag window's words */
      if (!row.lw || seen.has(String(row.iid))) continue
      seen.add(String(row.iid))
      leaves.push(row)
    }
  }
  return { bids, leaves, stop }
}
/** could a save of his words keep them? — what "Discard what you typed?" and the retry after a posting count by. A day that is
 *  another squadron's now would refuse them all, so they count as lost. */
export function wordsHaveHome(cells: readonly Cell[]): boolean {
  const h = wordsHomes(cells)
  return !h.stop && (h.bids.length > 0 || h.leaves.length > 0)
}
/** …and whether that day is why */
export const wordsStopped = (cells: readonly Cell[]): boolean => wordsHomes(cells).stop !== null

/* A HOME THAT WILL NOT TAKE HIS WORDS STOPS THE WHOLE COMMAND AND SAYS ITS OWN REASON: raised as the app raises any refusal
   (`hearing` holds it), so the one grey note prints it — `next`, what he can do about it */
function refuse(why: string, next: string): never {
  HOOKS.toast(why, 'warn', undefined, { next })
  throw new CmdRefused(why)
}
function refuseAway(cells: readonly Cell[], stop: Cell): never {
  const f = warDayFact(stop.personId, stop.date)
  if (!f) refuse('one of the days you picked is another squadron’s now', '')
  refuse(`${f.cs} is ${f.theirs}’s from ${f.from}, so what you typed can’t go on the days in ${f.theirs}`,
    cells.some(c => !notThisWarsDay(c.personId, c.date)) ? `Drag only the days in ${f.ours}.` : '')
}
/* D4338: past 20 files no new one goes on, and none is dropped without a word */
const filesNext = 'Take a file off or add fewer.'
function filesWhy(at: Cell, would: number): string {
  const cs = String((PEOPLE as Record<string, { cs?: unknown }>)[at.personId]?.cs ?? at.personId)
  return `${cs}’s leave on ${compactSpan(at.date, at.date)} would have ${would} files, and it can hold only ${MAX_REQ_DOCS}`
}
const refuseFiles = (at: Cell, would: number): never => refuse(filesWhy(at, would), filesNext)
/** …the same refusal for the tapped day's window, which asks before it saves */
export function filesRefusal(at: Cell, would: number): Refusal {
  const why = filesWhy(at, would)
  return { reason: 'refused', message: why, heard: [[why, 'warn', undefined, { next: filesNext }]] }
}
/** THE WEEK THAT KEEPS A LEAVE WHERE IT IS (D4273), and its words: asked of every day of the war's leaves still standing on
 *  these cells, since one may run into a damaged week the picked days are not in. Null: no such week. */
export function keptByWeek(cells: readonly { personId: string; date: string }[]): { days: string[]; monday: string; lock: 'unreadable' | 'older'; words: string } | null {
  const days = cells.flatMap(c => leaveInputsAt(c.personId, c.date)).filter(r => r.lw).flatMap(r => inputDates(r))
  const week = lockedWeekOf(days)
  if (!week?.monday) return null
  const monday = compactSpan(week.monday, week.monday)
  return { days, monday, lock: week.lock, words: weekKeeps(monday, week.lock) }
}

/** what a press now running has said, and the days of the entry that refused it */
type Said = { heard: Refusal['heard']; days?: readonly string[] }

/* THE KEEPER (D1339, D1341, D3249, D953): on one man's drag every bid he may write and every war-approved leave on those
   days takes his typed remark, added files and choice of till. An empty box leaves the remarks alone. It runs only
   inside the two commands below, and answers from what the entries HOLD afterwards, never from what a writer returned. */
function keep(cells: readonly Cell[], w: TypedWords, said: Said): WordsKept {
  if (!typed(w)) return 'none'
  const homes = wordsHomes(cells)
  if (homes.stop) refuseAway(cells, homes.stop)
  if (!homes.bids.length && !homes.leaves.length) return 'nowhere'
  const bidAt = (h: Cell & { id: string }) => recordsAt(h.personId, h.date).find((r): r is RequestRec => r.kind === 'request' && r.id === h.id)
  const room = (at: Cell, has: readonly string[]) => {
    const would = tooManyFiles(has, [...has, ...w.docs])
    if (would) refuseFiles(at, would)
  }
  for (const h of homes.bids) room(h, bidAt(h)?.docIds ?? [])
  const pid = cells[0]!.personId
  for (const row of homes.leaves) room({ personId: pid, date: inputDates(row)[0]! }, rowDocIds(row))
  let changed = setRemarksOn([...cells], {
    ...(w.t ? { remarks: w.t } : {}),
    ...(w.docs.length ? { docIds: [...w.docs] } : {}),
    ...(w.till !== undefined ? { till: w.till } : {}),
  }) > 0
  for (const h of homes.bids) {
    const r = bidAt(h)
    if (!r || missing(heldByBid(r), w)) throw new CmdRefused('lw: a bid does not hold his words')
  }
  for (const row of homes.leaves) {
    const was = heldByLeave(row)
    // A write stamps the editor and time, so skip a leave that already has everything.
    if (!missing(was, w)) continue
    const days = inputDates(row), from = said.heard.length
    const took = setLeaveRemarks(row, w.t || was.remarks, pid, [...new Set([...was.docIds, ...w.docs])], w.till)
    // (by its own id: a leave may begin before the first period, where no day of the war's shows it)
    const now = took ? inputById(row.iid) : null
    if (!now || missing(heldByLeave(now), w)) {
      // Inputs says why and answers no. Its own sentence is the reason, and the leave's days name the week.
      said.days = days
      const own = said.heard.slice(from).find(([, kind]) => kind === 'warn')?.[0]
      throw new CmdRefused(typeof own === 'string' ? own : 'lw: his words were refused where they go')
    }
    changed = true
  }
  return changed ? 'saved' : 'unchanged'
}
/* …and before a leave is placed: the bids it replaces hand it their files, all of them (D4338), so only his new ones count */
function roomToPlace(cells: readonly Cell[], code: string, added: readonly string[]): void {
  for (const c of cells) {
    const would = tooManyIfPlaced(c.personId, c.date, code, added)
    if (would) refuseFiles(c, would)
  }
}

/* …and before an approved leave goes back to a bid, which holds 20 files: one holding more (they are added on the Inputs page,
   which has no limit) would drop the rest without a word, whoever's it is, with nothing added here */
function roomToPutBack(cells: readonly Cell[], added: readonly string[]): void {
  for (const it of putBackOn(cells)) {
    const row = leaveInputsAt(it.personId, it.date).find(r => String(r.iid) === it.iid)
    const would = row ? new Set([...rowDocIds(row), ...added]).size : 0
    if (would > MAX_REQ_DOCS) refuseFiles(it, would)
  }
}

/** A PRESS AND ITS WORDS, ONE COMMAND, ONE UNDO (D4240). `did` — whether the act itself changed anything: where it did
 *  not, everything is taken back, the words too. `order` — "words first" where the act reads the words off the entries
 *  (an approval carries them onto the leave; a filing and a grant keep one Undo); "act first" where the act makes or
 *  removes the entries the words go on (placing a leave, Delete). */
export function pressWithWords<T>(p: {
  type: WarPressType
  cells: readonly Cell[]
  words: TypedWords
  act: () => T
  did: (out: T) => boolean
  order: 'words first' | 'act first'
  /** the leave the act places, where it places one */
  places?: string
  /** the act sends approved leave back to a bid (Refuse) */
  putsBack?: boolean
}): Pressed<T> {
  let kept: WordsKept = 'none'
  let said: Said = { heard: [] }
  const { out: res, heard, say } = hearing(live => warPress(p.type, () => {
    said = { heard: live }
    if (p.places) roomToPlace(p.cells, p.places, p.words.docs)
    if (p.putsBack) roomToPutBack(p.cells, p.words.docs)
    if (p.order === 'words first') kept = keep(p.cells, p.words, said)
    const out = p.act()
    const did = p.did(out)
    if (did && p.order === 'act first') kept = keep(p.cells, p.words, said)
    return { out, did }
  }, r => !r.did))
  if (!res.saved && res.why === 'refused') return { went: false, why: 'refused', refusal: { reason: res.reason, message: res.message, heard, days: said.days } }
  say()
  return res.saved ? { went: true, out: res.out.out, words: kept } : { went: false, why: 'nothing', out: res.out.out }
}

/** HIS WORDS SAVED BY THEMSELVES, one command: the window's close, Move, and after a posting (a posting has its own
 *  history — D350). The command goes to the last save step even where the keeper found nothing to write, so a refusal
 *  there is still heard, as before. */
export function saveWordsAlone(cells: readonly Cell[], words: TypedWords): WordsAlone {
  if (!typed(words)) return { kept: 'none' }
  let kept: WordsKept = 'none'
  let said: Said = { heard: [] }
  const { out: res, heard, say } = hearing(live => warPress('lw.reqmeta', () => { said = { heard: live }; kept = keep(cells, words, said) }))
  if (!res.saved && res.why === 'refused') return { kept: 'refused', refusal: { reason: res.reason, message: res.message, heard, days: said.days } }
  say()
  return { kept }
}
