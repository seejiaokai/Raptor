/* THE CHANGE THAT WAITS ON ITS OIL ANSWER ([OIL-ASK-NOTIFY] — the plan
   docs/superpowers/plans/2026-10-12-oil-ask-notify-plan.md §3.1, §5a).

   Owner, D780: "When a swap is made, maybe u shouldn't allow the person to cancel the oil question until answered?"
   D781: a swap's or an add's OIL question cannot be left open. D783 ("Yes to all" — the pictures of record
   docs/mock/2026-10-12-oil-notify/): the swap or the add "is NOT MADE until the question is answered — nothing moves;
   not answered, both pucks flash and a bar stays until tapped ('Not swapped — OIL not answered', Answer OIL, OK)"; a
   person ADDED with no answer yet is treated the same; nobody else is told; a MOVE waits the same way.

   So the question comes FIRST and the write only on an answer. A door that would have to ask (the row of an input,
   ui/reqdoor.ts; the Unavailable row's person, ui/inputedit.tsx reassignInput; the Inputs calendar's date drag,
   ui/caldrag.ts) has already tried its own save and thrown it away (inputedit.tsx dryRun — so the question is never
   put for a change that would be refused), writes nothing, and hands the change here. ui/OilWaitSheet.tsx draws the
   question; this file is what its buttons do:
     · answered      → the door's own call again, with the answer: the change and the answer in ONE command, one Undo —
                       where its gate would still put this same question (ui/oilkey.ts); otherwise nothing is written, and
                       the sheet's kind says so (CHANGED, below);
     · not answered  → nothing is written; the places flash (ui/lift.ts — the app's own landing flash) and the bar
                       stays (ui/OilWaitSheet.tsx OilBar) until "Answer OIL" (the door asked afresh) or "OK" (it only closes).
   The waiting change and the bar live in state/view.ts, with the resets that take them away. */
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { posKey, ridWriteKey } from '../engine/rowids'
import { notify } from '../state/store'
import { OILWAIT, OILBAR, setOilWait, setOilBar, type OilWait, type OilWaitKind } from '../state/view'
import { landOn } from './lift'
import { clearToast } from './toast'
import { stillAsks } from './oilkey'

/** the three kinds' words: the sheet's two buttons, and the bar */
export const WAIT_WORDS: Record<OilWaitKind, { no: string; yes: string; not: string }> = {
  swap: { no: 'Don’t swap', yes: 'Swap', not: 'Not swapped — OIL not answered' },
  add: { no: 'Don’t add', yes: 'Add', not: 'Not added — OIL not answered' },
  move: { no: 'Don’t move', yes: 'Move', not: 'Not moved — OIL not answered' },
  /* an input put BACK on the programme (the scheduler's Accept on its card or line — owner D793, 13 Oct 26) */
  back: { no: 'Don’t put back', yes: 'Put back', not: 'Not put back — OIL not answered' },
  /* an input of kind Other FILED under Unavailable (the scheduler's "→ Unavail" — owner D804, 13 Oct 26: every kind
     that can earn is asked, wherever it is filed) */
  file: { no: 'Don’t file', yes: 'File', not: 'Not filed — OIL not answered' },
  /* the CANCEL taken off an input that has no OIL answer (the board's CX on its row — owner D816, 13 Oct 26: "as
     'Accept' does — nothing is un-cancelled until it is answered"; the three wordings are his to change) */
  uncx: { no: 'Don’t un-cancel', yes: 'Un-cancel', not: 'Not un-cancelled — OIL not answered' },
  /* …and the information-only mark taken off, which is treated the same (D816 reading 1) */
  uninfo: { no: 'Don’t change', yes: 'Change', not: 'Not changed — OIL not answered' },
}
/* the row, the seat or the men on them are no longer what the question was asked about */
const CHANGED: Record<OilWaitKind, string> = {
  swap: 'That row has changed — not swapped',
  add: 'That row has changed — not added',
  move: 'That has changed — not moved',
  back: 'That input has changed — not put back',
  file: 'That input has changed — not filed',
  uncx: 'That input has changed — not un-cancelled',
  uninfo: 'That input has changed — left as it is',
}

/** A door holds its change: nothing is written, the question is put. */
/* (a note still on screen from the step before is taken down: on a phone on its side it lay over the question's two
   buttons — the walk of the Inputs batch, 13 Oct 26; the question is what he is to read now) */
export function holdForOil(w: OilWait): void { setOilBar(null); setOilWait(w); clearToast(); notify() }
/** The gesture's own ending for the change now waiting (the landing flash, the "already busy" note, the arm put
 *  down) — set by the caller that was answered 'asked'; `pre` is read just before the write, `post` runs after it. */
export function oilWaitThen(pre: () => any, post: (pre: any, landed: string | null) => void): void {
  if (OILWAIT) { OILWAIT.pre = pre; OILWAIT.post = post }
}

/** ONE MORE PLACE TO FLASH IF IT IS LEFT UNANSWERED — the seat a caller's gesture started from, where the door that
 *  holds the change does not know it (the Unavailable row's door is handed a person, never the seat he was dragged
 *  from: ui/drag.ts). `key` is the seat as it stands now; it is kept by its row's id, like every other place. "Both
 *  pucks flash" (D783 (2)) at every door — the walk's C2, 13 Oct 26. */
export function oilWaitAlso(key: string): void {
  if (!OILWAIT || !key) return
  const pl = ridWriteKey(String(key), DAYS)
  if (pl && !OILWAIT.places.includes(pl)) OILWAIT.places.push(pl)
}

/* the places flash where they stand — the same veil a landed drop wears; nothing was rebuilt, so the live nodes are lit
   directly (drag.ts's "dropped back where he started" precedent) */
function flash(places: readonly string[]): void {
  if (typeof document === 'undefined') return
  for (const pl of places) {
    const sel = pl.startsWith('sel:') ? pl.slice(4) : (() => { const k = posKey(pl, DAYS); return k ? `[data-slot="${k}"]` : '' })()
    if (!sel) continue
    document.querySelectorAll<HTMLElement>(sel).forEach(el => landOn((el.closest('.seat') as HTMLElement | null) || el))
  }
}

/** ANSWERED — the change and the answer, in one command. True when it was made. THE SAME QUESTION, OR NOTHING (his D762, D783;
 *  ui/oilkey.ts): the gate is asked again here, at the write, for whatever calls it; `same` is what the sheet saw while the
 *  question stood (ui/OilConfirm.tsx) — a question gone and come back is not the one he picked in. */
export function answerOilWait(oil: Record<string, number>, same = true): boolean {
  const w = OILWAIT
  if (!w) return false
  setOilWait(null)
  const pre = w.pre ? w.pre() : undefined
  const a = same && stillAsks(w.asked, w.gateNow) ? w.redo(oil) : 'none'
  if (a === 'done') { if (w.post) w.post(pre, w.landed ?? null) }
  else if (a !== 'refused') HOOKS.toast(CHANGED[w.kind], 'warn')
  notify()
  return a === 'done'
}
/** NOT ANSWERED — "Don’t swap", ✕, Escape, a press outside: nothing is written; the places flash and the bar stays. */
export function leaveOilWait(): void {
  const w = OILWAIT
  if (!w) return
  setOilWait(null)
  setOilBar({ text: WAIT_WORDS[w.kind].not, wait: w })
  flash(w.places)
  notify()
}
/** the bar's OK — it only closes */
export function oilBarOk(): void { if (OILBAR) { setOilBar(null); notify() } }
/** the bar's "Answer OIL" — the door is asked AFRESH: the question comes back; a row that has since changed says so;
 *  and where someone has answered the input meanwhile there is nothing left to ask, so the change is simply made. */
export function oilBarAgain(): void {
  const b = OILBAR
  if (!b) return
  setOilBar(null)
  const w = b.wait
  const pre = w.pre ? w.pre() : undefined
  const a = w.ask()
  if (a === 'asked') {
    if (OILWAIT && w.pre && w.post) { OILWAIT.pre = w.pre; OILWAIT.post = w.post }
    /* …and the places: a door that is handed no seat (the Unavailable row's) builds the wait again without the puck
       the drag had added (oilWaitAlso), and a second "Don't swap" flashed one puck, not both (Fable's read of the
       finished code, F3; the Opus read, F6 — 13 Oct 26). A place that is gone resolves to nothing in `flash`. */
    /* (not for a mark taken off an input: its one place is the row's own button, addressed by POSITION, and its door
       has just found it afresh — the old one may now be another row's: the read of 14 Oct 26, F4) */
    if (OILWAIT && w.kind !== 'uncx' && w.kind !== 'uninfo') { const have = new Set(OILWAIT.places); for (const pl of w.places) if (!have.has(pl)) { have.add(pl); OILWAIT.places.push(pl) } }
  }
  else if (a === 'done') { if (w.post) w.post(pre, w.landed ?? null) }
  else if (a !== 'refused') HOOKS.toast(CHANGED[w.kind], 'warn')
  notify()
}
