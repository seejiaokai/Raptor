// @vitest-environment jsdom
/* FOUND WHILE PROVING DESIGN 9, NOT CURED BY IT (the same on today's code): an older picture of a published day's marks put
   back after another person's change. Saber (142's master admin) signs one box of the published Friday. Hunter (142's other
   admin) then deletes the meeting: its row leaves the day and the day wears one "deleted" mark. Saber takes back his
   sign-off: the step's picture of the marks, from before the delete, is put back whole. The row is still off the day; does
   the day still say so? */
import { afterEach, expect, it } from 'vitest'
import { withThird, PID, ACCT } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { dayHasChanges } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { commitAs } from '../command/commit'
import { schedStore, schedApplyEnd } from '../state/sched-commit'
import { FRI, start, meeting, lay, publish, signBox, rows, marks, list, undoN, report } from './kit9'

withThird()
afterEach(() => { stashClear() })
function other(fn: () => void): void {
  const r: any = commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: (txn: any) => { txn.enlist(schedStore); fn(); schedApplyEnd() } } as any,
    { actor: { id: ACCT.hunter, role: 'admin', personId: PID.hunter, session: null } as any, origin: 'remote' })
  expect(r.ok).not.toBe(false)
}
it('Saber signs a box, HUNTER deletes the meeting, Saber takes back his sign-off: the day still reads as changed, its "deleted" mark and its line in "To go out" there', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); publish(FRI)
  signBox(FRI)
  other(() => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === 'own'), 1) })
  const before = { rows: rows(FRI).length, marks: marks(FRI), list: list(FRI), changed: dayHasChanges(FRI) }
  expect(undoN(1)).toEqual(['ok'])
  const after = { rows: rows(FRI).length, marks: marks(FRI), list: list(FRI), changed: dayHasChanges(FRI) }
  report('found-marks', { before, after })
  expect(before.rows, 'the premise: the row is off').toBe(2)
  expect(after.rows).toBe(2)
  expect(after.marks.pending, 'the "deleted" mark is still there').toEqual(before.marks.pending)
  expect(after.list).toEqual(before.list)
  expect(after.changed).toBe(true)
})
