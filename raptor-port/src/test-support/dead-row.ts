/* A DEAD ROW (D363, `kept`): the row of an input that is deleted, off or on another day, as a day saved before 1 Jan 27 can still hold it. A load made
   one until then; now it leaves every filed input as it stands (D98 and D363 as he changed them, 1 Jan 27) and nothing in the app makes one, so the tests of what reads such a row
   lay it here. Used by tests alone. */
import { DAYS } from '../engine/data'
import { rebaseDayPending } from '../engine/drafts'
import { dayApproved, daySnapOf } from '../engine/publish'
import { SCHED_TYPES, schedWrite } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
import { noRecordAsked } from '../testing/record-rule'

/** the row the version `ver` of the day holds for the input, put back at its place, dead, its marks made as that load made them */
export function layDeadRow(di: number, ver: unknown, iid: string): void {
  const from = (daySnapOf(di, ver as any)!.d.ground as any[]), i = from.findIndex(g => g && String(g.src || '') === iid)
  noRecordAsked('a day as an older save holds it: no control makes one')
  schedWrite(SCHED_TYPES.mutate, () => { (DAYS[di] as any).ground.splice(i, 0, { ...structuredClone(from[i]), kept: true }); if (dayApproved(di)) rebaseDayPending(di); afterSchedMutate() })
}
