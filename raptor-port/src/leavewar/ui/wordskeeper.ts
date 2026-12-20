/* D4240, D4276, D3613. The drag window saves one person's edits with a real press or on close.
   Discard and the retry after a posting must count exactly the entries that can take them.
   Only these two commands may call keep. The button supplies its own test for a real change
   (dragwords-keeper.test.tsx checks each one). */
import { CmdRefused } from '../../command'
import { remarksTyped, tillShown } from '../../engine/inputs'
import { setLeaveRemarks } from '../../ui/inputedit'
import type { WarInput } from '../absences'
import { recordsAt, setRemarksOn, warPress, wordsMayGoOn, type WarPressType } from '../state/store'
import { leaveInputsAt, rowDocIds } from '../sync'
import { hearing, type Refusal } from './blockedwords'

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

/** One entry per approved leave, even when the drag crosses several days of it. */
export function wordsHomes(cells: readonly Cell[]): { bids: number; leaves: WarInput[] } {
  let bids = 0
  const leaves: WarInput[] = []
  const seen = new Set<string>()
  for (const c of cells) {
    for (const r of recordsAt(c.personId, c.date)) if (r.kind === 'request' && wordsMayGoOn(c.personId, c.date, r)) bids++
    for (const row of leaveInputsAt(c.personId, c.date)) {
      /* a leave filed on the Inputs page keeps its words there — its own window says they are changed on that page
         (D1177's reading; the night's walk, W4): only a leave approved on the war takes the drag window's words */
      if (!row.lw || seen.has(String(row.iid))) continue
      seen.add(String(row.iid))
      leaves.push(row)
    }
  }
  return { bids, leaves }
}
/** would the window's close keep his words? — what "Discard what you typed?" counts by */
export function wordsHaveHome(cells: readonly Cell[]): boolean {
  const h = wordsHomes(cells)
  return h.bids > 0 || h.leaves.length > 0
}
/** every day his words could be refused for: the days picked and every day of a leave they go on (a leave may run into a
 *  week the picked days do not touch) — for naming the damaged week (D4273) */
export function wordsDays(cells: readonly Cell[], daysOf: (row: WarInput) => readonly string[]): string[] {
  return [...new Set([...cells.map(c => c.date), ...wordsHomes(cells).leaves.flatMap(daysOf)])]
}

/* THE KEEPER (D1339, D1341, D3249, D953): on one man's drag every bid he may write and every war-approved leave on those
   days takes his typed remark, added files and choice of till. An empty box leaves the remarks alone. It runs only
   inside the two commands below. */
function keep(cells: readonly Cell[], w: TypedWords): WordsKept {
  if (!typed(w)) return 'none'
  const homes = wordsHomes(cells)
  if (!homes.bids && !homes.leaves.length) return 'nowhere'
  let changed = setRemarksOn([...cells], {
    ...(w.t ? { remarks: w.t } : {}),
    ...(w.docs.length ? { docIds: [...w.docs] } : {}),
    ...(w.till !== undefined ? { till: w.till } : {}),
  }) > 0
  const pid = cells[0]!.personId
  for (const row of homes.leaves) {
    const was = remarksTyped(row.remarks, row)
    const files = rowDocIds(row)
    const ids = [...new Set([...files, ...w.docs])]
    // A write stamps the editor and time, so skip a leave that already has everything.
    if ((!w.t || w.t === was) && ids.length === files.length && (w.till === undefined || tillShown(row) === w.till)) continue
    // Inputs can say why and return false. Throw so the whole command rolls back in both stores.
    if (!setLeaveRemarks(row, w.t || was, pid, ids, w.till)) throw new CmdRefused('lw: his words were refused where they go')
    changed = true
  }
  return changed ? 'saved' : 'unchanged'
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
}): Pressed<T> {
  let kept: WordsKept = 'none'
  const { out: res, heard, say } = hearing(() => warPress(p.type, () => {
    if (p.order === 'words first') kept = keep(p.cells, p.words)
    const out = p.act()
    const did = p.did(out)
    if (did && p.order === 'act first') kept = keep(p.cells, p.words)
    return { out, did }
  }, r => !r.did))
  if (!res.saved && res.why === 'refused') return { went: false, why: 'refused', refusal: { reason: res.reason, message: res.message, heard } }
  say()
  return res.saved ? { went: true, out: res.out.out, words: kept } : { went: false, why: 'nothing', out: res.out.out }
}

/** HIS WORDS SAVED BY THEMSELVES, one command: the window's close, Move, and after a posting (a posting has its own
 *  history — D350). The command goes to the last save step even where the keeper found nothing to write, so a refusal
 *  there is still heard, as before. */
export function saveWordsAlone(cells: readonly Cell[], words: TypedWords): WordsAlone {
  if (!typed(words)) return { kept: 'none' }
  let kept: WordsKept = 'none'
  const { out: res, heard, say } = hearing(() => warPress('lw.reqmeta', () => { kept = keep(cells, words) }))
  if (!res.saved && res.why === 'refused') return { kept: 'refused', refusal: { reason: res.reason, message: res.message, heard } }
  say()
  return { kept }
}
