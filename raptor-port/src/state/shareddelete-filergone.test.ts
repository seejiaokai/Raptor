// @vitest-environment jsdom
/* THE FILER OF AN INPUT HE IS NOT IN, DELETED ([ASTRA-LOOK-BACK-FAULTS] R7-1, the blind reads of 28 Dec 26). His rulings:
   D4492 — a filer who takes himself out stays its filer;
   D759 (7) — an input is never left filed by a man who is gone: it passes to the admin who deletes him (the one still in it:
   leavewar/trialread.test.ts, claim 9);
   D762 — its one OIL question is its filer's.
   The delete looked only at the inputs he was IN, so one he had filed and left (or never stood in) kept his name, and its
   OIL question was on nobody's bell.
   The world and the doors: test-support/shareddelete-bell-kit.ts. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, signOut, on, PID } from '../test-support/msq-world'
import { DAY, HEX, HUNTER, OUTLAW, RANGER, SABER, added, filed, iid, people, readers, the } from '../test-support/shareddelete-bell-kit'
import { INPUTS, idsOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { inputItemKey, oilEvidence } from '../engine/oilev'
import { dayHasChanges, dayApproved, setDayApproved, signOf } from '../engine/publish'
import { commitInput, draftOf } from '../ui/inputedit'
import { oilFigureFor, toggleOilPerson } from '../ui/oilmode'
import { leaveInputAt, oilPendingFor, postOut, runPoOutcomes } from '../leavewar/sync'
import { setBidStates, setCell } from '../leavewar/state/store'
import { NOTICES } from './notices'
import { accountByName, addPersonAndAccount } from './accounts'
import { deletePerson } from './person-delete'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const SAT = '2026-07-25'
const gone = (pid: string): boolean => !!(PEOPLE as Record<string, { deleted?: boolean }>)[pid]!.deleted
/* the schedulers whose bell asks this input's OIL question */
const asked = (): string[] => ([['saber', SABER], ['hunter', HUNTER]] as const)
  .filter(([who, pid]) => { signInAs(who); return oilPendingFor(pid).some((x: { iid: string }) => x.iid === iid()) }).map(([, pid]) => pid)
/* Ranger files it for himself and Hex, Saber adds Outlaw, Ranger takes himself out: he stays its filer (D4492) */
const filedAndLeft = (over: Record<string, unknown> = {}): void => {
  filed('ranger', [RANGER, HEX], over); added('saber', [OUTLAW])
  expect(people('ranger', [HEX, OUTLAW]), 'the premise: Ranger takes himself out').toBe(true)
  expect(String(the().by), 'the premise: still his').toBe(RANGER)
  NOTICES.length = 0
}

describe('an input he filed and is not in passes on when he is deleted (D759 (7), D4492)', () => {
  it('to the admin who deletes him, whose bell then asks its OIL question; who is in it is unchanged and the men in it are told nothing', () => {
    filedAndLeft({ type: 'Duty', start: SAT, title: '' })
    signInAs('hunter'); expect(deletePerson(RANGER)).toBeNull()
    expect([idsOf(the()).map(String), String(the().by)]).toEqual([[HEX, OUTLAW], HUNTER])
    expect(readers().filter(p => p === HEX || p === OUTLAW), 'nothing they read has changed').toEqual([])
    expect(asked()).toEqual([HUNTER])
  })
  it('one he never stood in too, and one for ALL AVAIL alone', () => {
    filed('ranger', [HEX]); const one = iid()
    filed('ranger', ['allavail'])
    signInAs('hunter'); expect(deletePerson(RANGER)).toBeNull()
    expect(String(the().by)).toBe(HUNTER)
    expect(String((INPUTS.find((r: { iid: string }) => r.iid === one) as { by?: string }).by)).toBe(HUNTER)
  })
  it('one that ended before his last day keeps his name; one that spans it passes on whole', () => {
    filed('ranger', [HEX], { start: '2026-07-13', end: '2026-07-14' }); const ended = iid()
    filed('ranger', [OUTLAW], { start: '2026-07-14', end: '2026-07-16' }); const spans = iid()
    filed('ranger', [HEX], { start: '2026-07-15' })                         // the day of the delete itself
    signInAs('hunter'); expect(deletePerson(RANGER)).toBeNull()
    const by = (id: string) => String((INPUTS.find((r: { iid: string }) => r.iid === id) as { by?: string }).by)
    expect([by(ended), by(spans), by(iid())]).toEqual([RANGER, HUNTER, HUNTER])
    expect(INPUTS.filter((r: { iid: string }) => r.iid === spans), 'never cut in two: he was not in it').toHaveLength(1)
  })
})

describe('a leave the Leave War approved keeps the name of who approved it: that is what its "by" says there', () => {
  it('Hunter approves Hex’s bid, then Saber deletes Hunter: it still reads as Hunter’s approval', () => {
    signInAs('hunter')
    expect(setCell(HEX, DAY, 'LL')).toBe(true)
    setBidStates([{ personId: HEX, date: DAY }], 'approved')
    const leave = () => leaveInputAt(HEX, DAY) as unknown as { by?: string; lw?: string }
    expect([String(leave().by), !!leave().lw], 'the premise').toEqual([HUNTER, true])
    signInAs('saber'); expect(deletePerson(HUNTER)).toBeNull()
    expect(String(leave().by)).toBe(HUNTER)
  })
})

describe('the delete is never refused for an input of a squadron its admin holds no right in', () => {
  it('142’s Hunter, with Plan of 149, files one for 149’s men; a plain 142 admin deletes him: he is deleted, that input stays as it is, and his 142 one passes on', () => {
    signInAs('saber')
    expect(addPersonAndAccount('teal', { cs: 'Teal', ini: 'TL', seat: 'FCP', cat: 'C' }, 'admin')).toBeNull()
    const teal = String(accountByName('teal')!.pid)
    filed('hunter', [PID.osprey, PID.kestrel]); const at149 = iid()
    filed('hunter', [HEX, OUTLAW])
    signInAs('teal')
    expect(deletePerson(HUNTER)).toBeNull()
    expect(gone(HUNTER)).toBe(true)
    expect(String(the().by)).toBe(teal)
    expect(String((INPUTS.find((r: { iid: string }) => r.iid === at149) as { by?: string }).by), '149’s own').toBe(HUNTER)
  })
})

describe('a posting’s Delete that runs by itself on its date, nobody signed in (D759 (7): byAfterLeaving)', () => {
  const runs = (): void => {
    signInAs('saber'); expect(postOut(RANGER, '2026-07-20', 'delete')).toBe(true)
    signOut(); on(20); runPoOutcomes()
    expect(gone(RANGER), 'the premise: it ran').toBe(true)
  }
  it('to the scheduler who put in the newest person not his own', () => {
    filedAndLeft(); runs()
    expect([idsOf(the()).map(String), String(the().by)]).toEqual([[HEX, OUTLAW], SABER])
  })
  it('with nobody in it put in by another there is no one to pass it to: it keeps his name, as one he stood in does', () => {
    filed('ranger', [RANGER, HEX]); const stood = iid()
    filed('ranger', [HEX, OUTLAW])
    runs()
    expect(String(the().by)).toBe(RANGER)
    expect(String((INPUTS.find((r: { iid: string }) => r.iid === stood) as { by?: string }).by)).toBe(RANGER)
  })
})

/* the scheduler's OIL switches are kept by man and by holding (engine/oilev.ts pruneHandedOverDecisions): who FILED the input is
   no part of either, so a new filer moves nobody's OIL and makes no published day read pending (D45) */
describe('a published Saturday whose input carries a hand-set OIL switch', () => {
  const D18 = '2026-07-18', DI = 5
  const oil = () => [HEX, OUTLAW].map(p => oilFigureFor(DI, p, inputItemKey(iid())))
  const publish = (): void => {
    signInAs('saber')
    const g = signOf(DI); g.cur = 'ignite'; g.sked = SABER; g.plan = SABER; g.appr = 'pump'
    setDayApproved(DI, true)
    expect([dayApproved(DI), dayHasChanges(DI)], 'the premise: out, nothing pending').toEqual([true, false])
  }
  it('its filer deleted: Hex keeps his No, Outlaw his OIL, and nothing on the day is pending', () => {
    filedAndLeft({ type: 'Duty', start: D18, title: '', sTime: '08:00', eTime: '17:00' })
    signInAs('ranger')
    expect(commitInput(the(), draftOf(the()), [HEX, OUTLAW], { oil: { [D18]: 1 } }), 'the premise: he answers Yes').toBe(true)
    signInAs('saber')
    expect(toggleOilPerson(DI, HEX, inputItemKey(iid())), 'the premise: Saber takes Hex’s OIL off').toBe(false)
    expect(oil()).toEqual([null, 'FO'])
    publish()
    const was = JSON.stringify(oilEvidence(DI))
    signInAs('hunter'); expect(deletePerson(RANGER)).toBeNull()
    expect(String(the().by), 'the premise: it passed on').toBe(HUNTER)
    expect([oil(), dayHasChanges(DI)]).toEqual([[null, 'FO'], false])
    expect(JSON.stringify(oilEvidence(DI))).toBe(was)
  })
  it('its only person, who filed it, replaced by a scheduler: the day’s OIL reads the same whoever is its filer', () => {
    filed('ranger', [RANGER], { type: 'Duty', start: D18, title: '', sTime: '08:00', eTime: '17:00' })
    expect(commitInput(the(), draftOf(the()), [RANGER], { oil: { [D18]: 1 } })).toBe(true)
    signInAs('saber')
    expect(toggleOilPerson(DI, RANGER, inputItemKey(iid()))).toBe(false)
    expect(commitInput(the(), draftOf(the()), [OUTLAW]), 'Saber replaces him').toBe(true)
    expect(String(the().by)).toBe(SABER)
    const now = JSON.stringify(oilEvidence(DI))
    const r = the(); r.by = RANGER                                          // the same input, had the filing not passed on
    expect(JSON.stringify(oilEvidence(DI))).toBe(now)
    r.by = SABER
  })
})
