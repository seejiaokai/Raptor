/* THE DOORS' WAIT FOR A SAVE STILL GOING (the guard rail's plan §4.2 step 3; his D2627 A9, D2742; step K4, chat 204).

   A press of a door that changes the squadron in view or the view — the pick (state/pick.ts), the view switch and a bell
   line (K5, K6) — made while a change is still on its way to the store waits for the saver's own answer before it goes
   on: never a timer of the door's own (D87), so the wait ends exactly when the saver says it has landed or that it was
   refused ("Not saved", which the guard then refuses with the Retry note). No give-up is built: with the stores the app
   ships a save answers in the same turn (D2742 — the give-up is filed with the database step, [MSQ-SAVE-GIVEUP-DB]).

   ONE WAITING PRESS AT A TIME, DROPPED BY HIS NEXT PRESS (the plan's reading, named for him): a press that waits is
   dropped by any later press of a door (a second waitForSave, or a door's dropDoorWait at its start) and by any
   pointer-down or key-down on the page while the wait stands — otherwise a pick could land seconds later, under his next
   press. Dropped means nothing happens when the save answers: no entry, no note.

   Imports nothing from ui/: the doors live in state/, and the saver's state is storage/savewait.ts's. */
import { saveSettling, saveRefused, onSaveStatus, flushSaves } from '../storage/savewait'
import { closeOpen, passOf, askDiscardAt, type GuardOpts } from './guard'

/* STEP 3a — "DISCARD WHAT YOU TYPED?" (G1-2: his D3349, D3364, D3413; the KR plan §16.2): after the press is known to be a
   change, "Not saved" asked and any save waited for (steps 1–3), before the Tracker's question (3b, 4 — this question
   first, then the Tracker's: Q-I — ruled for Logout by his D3413 138 A; at the other doors told on his page and not
   contradicted, as D3413's row records it, not his own words). A form the press would lose holding enough → the card at
   the control pressed (ui/discard.ts, through the seam). null — nothing to ask, the door goes on at once; else a promise
   of the opts the press goes on with: Discard → the same opts carrying the forms it was answered for (so step 5, which
   runs 1–3 again, asks 3a only for a form it does not name — R2-1); Keep editing → null, the door stops, nothing closed,
   nothing said. A road that carries a mark (`opts.asks`) asks nothing yet. */
export function discardFirst(opts: GuardOpts): Promise<GuardOpts | null> | null {
  const d = askDiscardAt(opts)
  if (!d) return null
  return d.go.then(go => (go ? { ...opts, discard: [...(opts.discard ?? []), ...d.named] } : null))
}

export type DoorWait = 'go' | 'dropped'

/** a save is on its way (written and not yet sent, or in flight) and has not been refused — the door waits */
export const saveGoing = (): boolean => saveSettling() && !saveRefused()

let waiting: { drop: () => void } | null = null

/** drops the press that is waiting, if any — every door calls it as it is pressed */
export function dropDoorWait(): void { waiting?.drop() }

/** waits for the saver's own answer: 'go' once nothing is on its way any more (landed) or the save was refused — the door
 *  then starts again from its first check; 'dropped' when he pressed anything else meanwhile */
export function waitForSave(): Promise<DoorWait> {
  dropDoorWait()
  return new Promise<DoorWait>(resolve => {
    let done = false
    let off = (): void => {}
    const doc = typeof document !== 'undefined' ? document : null
    const onDown = (): void => { finish('dropped') }
    function finish(r: DoorWait): void {
      if (done) return
      done = true
      off()
      doc?.removeEventListener('pointerdown', onDown, true)
      doc?.removeEventListener('keydown', onDown, true)
      if (waiting === me) waiting = null
      resolve(r)
    }
    const me = { drop: () => finish('dropped') }
    waiting = me
    off = onSaveStatus(() => { if (!saveGoing()) finish('go') })
    doc?.addEventListener('pointerdown', onDown, true)
    doc?.addEventListener('keydown', onDown, true)
    /* the change he made is sent now rather than after the saver's own short gather-up wait — the same send, sooner */
    void flushSaves()
    if (!saveGoing()) finish('go')
  })
}

/* THE DOOR'S LAST TWO STEPS: WHAT IS OPEN CLOSED, THEN THE ENTRY — AFTER ANY SAVE THE CLOSING STARTED (step KR-2 — his
   D2825, D2838; the plan docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §5 steps 6–8). A door that goes
   through closes what is open (state/guard.ts closeOpen — the focused box left first, so a box that saves as it is left
   saves into the squadron still in view). That closing can start a save of its own: a box left, a window whose close keeps
   its words, Logic's value waiting its beat. Such a save is waited for with the doors' one wait above (his D2627 A9 — never
   a second wait, never a timer): landed, the door makes its entry; "Not saved", the door's own check refuses it with the
   Retry note, the squadron unchanged, what was closed staying closed (D2838 — the words are kept in the save Retry re-sends,
   D2594); a press meanwhile drops it, as every waiting press is dropped — nothing entered, nothing said.
   - `skip` — the rows the door leaves out (the window it was pressed in);
   - `stop` — the door's own first two checks made again (the press no longer a change; the guard's refusal, which says the
     Retry note): true stops the door;
   - `enter` — the entry, as the door makes it.
   Where the Leave War's sheets could not all be closed (closeOpen's false — a fault, never a wait) the door does not enter.
   With nothing saving the entry is made at once, in the same synchronous run as the closing. No door calls it until KR-3. */
/*  - `opts` — the press's own: `skip`, the rows the door leaves out, and what it carries into the closing (G1-2: the forms
      he answered Discard for, or the mark of a road with no card yet — state/guard.ts passOf, the choke point). */
export function closeThenEnter(opts: GuardOpts, stop: () => boolean, enter: () => void): void | Promise<void> {
  if (!closeOpen(opts.skip ?? [], passOf(opts))) return
  const go = (): void => { if (!stop()) enter() }
  if (!saveGoing()) { go(); return }
  return waitForSave().then(r => { if (r === 'go') go() })
}
