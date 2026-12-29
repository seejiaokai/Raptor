/* THE QUESTION A DRAGGED OR REASSIGNED MEDICAL WAITS ON (the absence-record re-test, AB4, 26 Sep 26 — Fable F4 and
   Astra A, found independently by both plan reviews).

   The owner's rule (27 Aug 26): a different-type medical overlap is put to the filer — who holds the shared days, NO
   default — and an upchit's effects are put to him on its summary sheet, BEFORE anything is written. The edit window
   and the Inputs table always asked. The Inputs calendar's chip drag and the schedule's reassign (the Unavailable
   row's person) did not: they wrote straight through commitInputEdit, whose trim plan resolved the clash with its
   safety default, silently.

   Those two doors now hand the move here (pops.MEDMOVE) instead of writing it, and this puts up the SAME two sheets,
   with the same Save bodies the Inputs table's edit uses (inputedit.tsx commitEditMedChoices / commitEditUpchit), so
   the three doors cannot answer one question two ways. Mounted at App level, like the edit window, so it opens over
   whatever surface the gesture was on — the calendar, the week or the board. Cancel writes nothing. */
import { INPUTS } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { notify } from '../state/store'
import { MEDMOVE, setMedMove } from './pops'
import { medMoveDrawn } from './windrawn'
import { MedClashConfirm } from './MedClashConfirm'
import { UpchitConfirm } from './UpchitConfirm'
import { commitEditMedChoices, commitEditUpchit, fmtDay, ordISO, removeInput } from './inputedit'
import { dateOrd } from '../engine/inputs'
import { openWinOf } from './shareddelete-model'
import { useVersion } from './useStore'

export function MedMoveConfirm() {
  useVersion()
  const m = MEDMOVE
  if (!medMoveDrawn() || !m) return null   // !!MEDMOVE — the one predicate the guard reads too (ui/windrawn.ts)
  const done = () => { setMedMove(null); notify() }
  /* re-resolved at Save by its iid — an undo under the open sheet may have reminted the rows */
  const row = () => INPUTS.find((x: any) => x.iid === m.iid)
  /* in one batch with the write's own words: a leave the move or the delete now covers is cut by the Leave War's rules
     inside the command, and their warning stays beside "Input deleted" / "Moved to …" (the fresh read of 18 Oct 26) */
  const finish = (write: (r: any) => boolean) => HOOKS.toastBatch(() => finishNow(write))
  const finishNow = (write: (r: any) => boolean) => {
    const r = row()
    if (!r) { HOOKS.toast('That input is no longer there — nothing was changed', 'warn'); return done() }
    /* a refusal inside the commit has already said why; only the gesture's own success words are said here. A DRAG
       says where it LANDED, read off the row once written (W2's re-walk, 26 Sep 26): keeping the other medical's days
       moves this one's start, and "Moved to <the drop day>" named a day it no longer covers */
    if (write(r)) {
      const now = m.via === 'drag' ? row() : null
      const o = now ? dateOrd(now.date, now.yr) : null
      const said = now && o != null ? 'Moved to ' + fmtDay(ordISO(o)) : m.said
      if (said) HOOKS.toast(said, 'ok')
    }
    done()
  }
  /* THE QUESTION BEFORE AN UPCHIT IS DELETED from the Inputs calendar's opened day (owner D1022): the upchit sheet saying
     what the delete gives back; its button deletes, Cancel leaves both as they were. By the upchit's own window where it stands
     open, as the day's other deletes (InputsCal.tsx doDelete), or it told him somebody else had removed it */
  if (m.ask.kind === 'updel') {
    const del = () => { const w = openWinOf(row()); if (w) { done(); w.del() } else finish(r => removeInput(r)) }
    return <UpchitConfirm who={m.ask.who} dateLabel={m.ask.dateLabel} effects={m.ask.effects} cuts={m.ask.cuts} deleting
      onCancel={done} onSave={del} />
  }
  if (m.ask.kind === 'up') {
    return <UpchitConfirm who={m.ask.who} dateLabel={m.ask.dateLabel} effects={m.ask.effects} cuts={m.ask.cuts}
      onCancel={done} onSave={removals => finish(r => commitEditUpchit(r, m.draft, removals))} />
  }
  return <MedClashConfirm who={m.ask.who} newType={m.ask.newType} span={m.ask.span}
    clashes={m.ask.clashes} aOrd={m.ask.a} bOrd={m.ask.b}
    onCancel={done} onSave={(choices, keepTail) => finish(r => commitEditMedChoices(r, m.draft, m.ask, choices, keepTail))} />
}
