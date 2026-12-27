// @vitest-environment jsdom
/* AN UNDO NEVER GIVES AN ARCHIVED MAN HIS VIEW OR PLAN BACK (his D2311: archived or posted overseas, they end "as on a move" — the full
   check of 27 Dec 26, its security read; pressed on the running app: after Restore he held Plan of 149 again, live). His right was
   already taken when he was archived, so the archive wrote nothing the Undo could see. */
import { it, expect, describe } from 'vitest'
import { withThird, ACCT, PID } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { undo, redo, right, give, start, role, ok, updateAccount } from '../test-support/undo-access-kit'
import { archivePerson, postOut, restoreArchivedPerson } from '../leavewar/sync'
import { undoState } from '../undo'
import { accountById } from '../state/accounts'
import { PEOPLE } from '../engine/people'
import { notify } from '../state/store'
withThird()
const P = PEOPLE as any
const undoAll = () => { for (let i = 0; i < 8 && undoState().canUndo; i++) undo() }
const archive = (pid: string) => { expect(archivePerson(pid).bad).toBeNull(); notify(); expect(P[pid].archived).toBe(true) }

describe('D2311: a right taken, the man archived, then Undo', () => {
  for (const [name, acct, pid] of [['Hunter, Plan of 149', ACCT.hunter, PID.hunter], ['Ranger, View of 149', ACCT.ranger, PID.ranger]] as const) {
    it(`${name}: Undo pressed till it is grey, he holds nothing; restored, still nothing`, () => {
      start('saber'); give(acct, 'u149', 'none')
      expect(right(acct, 'u149')).toBeNull()
      archive(pid); undoAll()
      const whileArchived = right(acct, 'u149')
      expect(restoreArchivedPerson(pid, '2026-07-16')).toBe(true); notify()
      expect([whileArchived, right(acct, 'u149')]).toEqual([null, null])
    })
  }
  it('posted out overseas instead of archived', () => {
    start('saber'); give(ACCT.hunter, 'u149', 'none')
    expect(postOut(PID.hunter, '2026-07-15', 'overseas')).toBe(true); notify()
    expect(P[PID.hunter].archived, 'the premise: gone at once').toBe(true)
    undoAll()
    expect(right(ACCT.hunter, 'u149')).toBeNull()
  })
  it('a plain admin, on another squadron he plans', () => {
    start('hunter'); rawEnter('u149'); give(ACCT.osprey, 'u142', 'view'); start('hunter'); rawEnter('u149')
    give(ACCT.osprey, 'u142', 'none'); archive(PID.osprey); undoAll()
    expect(right(ACCT.osprey, 'u142')).toBeNull()
  })
  it('a Redo gives none back either', () => {
    start('saber'); give(ACCT.hunter, 'u149', 'none'); start('saber'); give(ACCT.hunter, 'u149', 'plan')
    expect(undo()).toBe('goes')
    archive(PID.hunter)
    if (undoState().canRedo) redo()
    expect(right(ACCT.hunter, 'u149')).toBeNull()
  })
  it('suspended by hand first, his sign-in stays off and his role a member\'s', () => {
    start('saber'); role(ACCT.hunter, 'main'); ok(updateAccount(ACCT.hunter, { on: false })); archive(PID.hunter); undoAll()
    expect([accountById(ACCT.hunter)!.on, accountById(ACCT.hunter)!.role]).toEqual([false, 'main'])
  })
  it('(control) not archived, the same Undo gives it back', () => {
    start('saber'); give(ACCT.hunter, 'u149', 'none'); expect(undo()).toBe('goes')
    expect(right(ACCT.hunter, 'u149')).toBe('admin')
  })
})
