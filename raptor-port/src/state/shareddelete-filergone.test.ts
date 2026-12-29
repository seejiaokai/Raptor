// @vitest-environment jsdom
/* THE FILER OF AN INPUT HE IS NOT IN, DELETED ([ASTRA-LOOK-BACK-FAULTS] R7-1, the blind reads of 28 Dec 26). His rulings:
   D4492 — a filer who takes himself out stays its filer;
   D759 (7) — an input is never left filed by a man who is gone: it passes to the admin who deletes him (the one still in it:
   leavewar/trialread.test.ts, claim 9);
   D762 — its one OIL question is its filer's.
   The delete looked only at the inputs he was IN, so one he had filed and left (or never stood in) kept his name, and its
   OIL question was on nobody's bell.
   The second reads of 28 Dec 26: what passes is the right to change it and its OIL question, so only an input of a kind that gives
   its filer either (D655); and only to a scheduler who presses the delete. One that runs by itself passed it to whoever had put in
   the newest person: to a man a scheduler had taken out of it, or to one who is gone (perms.ts filerAfter).
   The world and the doors: test-support/shareddelete-bell-kit.ts. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, signOut, on, PID } from '../test-support/msq-world'
import { DAY, DRIFTER, HEX, HUNTER, MEETING, OUTLAW, RANGER, SABER, TALLY, added, approved, deleted, filed, iid, people, readers, the } from '../test-support/shareddelete-bell-kit'
import { INPUTS, idsOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { inputItemKey, oilEvidence } from '../engine/oilev'
import { dayHasChanges, dayApproved, setDayApproved, signOf } from '../engine/publish'
import { commitInput, draftOf } from '../ui/inputedit'
import { oilFigureFor, toggleOilPerson } from '../ui/oilmode'
import { alsoSince, leaveInputAt, oilOpenOn, oilPendingFor, postOut, runPoOutcomes } from '../leavewar/sync'
import { getState, setBidStates, setCell } from '../leavewar/state/store'
import { placedLine } from '../ui/placedline'
import { globalUndo } from '../undo'
import { NOTICES } from './notices'
import { accountByName, addAccount, addPersonAndAccount } from './accounts'
import { deletePerson } from './person-delete'
import { mayDeleteInput, mayEditInput } from './perms'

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

describe('leave and a medical entry give their filer no right and no question, so they keep the name of who placed them (D655, D759 (7))', () => {
  const LL = { type: 'LL', allday: true, sTime: '', eTime: '', title: '' }
  it('leave Hunter filed for Hex: after Saber deletes Hunter it is still "Placed by Hunter", and Saber still reads it as added since he last looked', () => {
    const since = Date.now() - 1000
    on(15, 10); filed('hunter', [HEX], LL); signInAs('saber')
    const p = getState().period
    const also = () => alsoSince(since, p.start, p.end, SABER).filter(a => a.personId === HEX).map(a => [a.what, a.by])
    expect(also(), 'the premise').toEqual([['inputs', HUNTER]])
    on(15, 11); expect(deletePerson(HUNTER)).toBeNull()
    expect(also()).toEqual([['inputs', HUNTER]])
    expect(placedLine(the())).toMatch(/^Placed by Hunter for Hex · /)
  })
  it('an ATT C he filed for Hex, and what is left for Outlaw of leave he filed for them both, are still his to have placed', () => {
    filed('hunter', [HEX], { ...LL, type: 'ATT C', docIds: ['d1'] }); const sick = iid()
    filed('hunter', [HUNTER, OUTLAW], LL)
    signInAs('saber'); expect(deletePerson(HUNTER)).toBeNull()
    expect([idsOf(the()).map(String), String(the().by)]).toEqual([[OUTLAW], HUNTER])
    expect(String((INPUTS.find((r: { iid: string }) => r.iid === sick) as { by?: string }).by)).toBe(HUNTER)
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
  it('…and made a Meeting before he is deleted, it is an input he filed for Hex: it passes to Saber (D759 (7))', () => {
    approved(HEX)
    expect(people('saber', [HEX], MEETING)).toBe(true)
    expect(deletePerson(HUNTER)).toBeNull()
    expect([idsOf(the()).map(String), String(the().by), the().lw ?? null]).toEqual([[HEX], SABER, null])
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

/* its filer is gone: the two men named in it may change it, as everyone named may (his D4760, 29 Dec 26; until then no member could), Tally, who
   is not in it, may not, and its OIL question waits on the day's open OIL list, on no bell */
const theirsAlone = (): void => {
  expect(asked(), 'on no scheduler’s bell').toEqual([])
  expect(oilOpenOn(SAT, SAT).map(o => o.iid), 'met on the day').toContain(iid())
  signInAs('saber'); expect(addAccount('tally', TALLY, 'main')).toBeNull()       // (Hex and Outlaw have the demo's own)
  for (const [name, may] of [['hex', true], ['outlaw', true], ['tally', false]] as const) {
    signInAs(name); expect([mayEditInput(the()), mayDeleteInput(the())], name).toEqual([may, may])
  }
}

describe('a posting’s Delete that runs by itself on its date, nobody signed in: nobody presses it, so it passes to nobody (D759 (7), D4492)', () => {
  const runs = (pid: string = RANGER): void => {
    signInAs('saber'); expect(postOut(pid, '2026-07-20', 'delete')).toBe(true)
    signOut(); on(20); runPoOutcomes()
    expect(gone(pid), 'the premise: it ran').toBe(true)
  }
  it('it keeps his name, whoever else was put in; the men named in it and a scheduler change it (D4760), and its OIL question is met on the day (D762 (3), D711 (4), D2294)', () => {
    filedAndLeft({ type: 'Duty', start: SAT, title: '' }); runs()
    expect([idsOf(the()).map(String), String(the().by)]).toEqual([[HEX, OUTLAW], RANGER])
    theirsAlone()
  })
  it('never back to a man a scheduler took out: Hunter took Ranger out, then goes himself, and Ranger may still not change it (D4239)', () => {
    filed('ranger', [RANGER, HEX, OUTLAW])
    expect(people('hunter', [HEX, OUTLAW])).toBe(true)
    expect(String(the().by), 'the premise').toBe(HUNTER)
    runs(HUNTER)
    signInAs('ranger'); expect([mayEditInput(the()), mayDeleteInput(the())]).toEqual([false, false])
    expect(String(the().by)).toBe(HUNTER)
  })
  it('never to one who is gone: Hunter, who put in the newest person, was deleted first', () => {
    filed('ranger', [HEX]); added('saber', [OUTLAW]); on(16); added('hunter', [DRIFTER])
    signInAs('saber'); expect(deletePerson(HUNTER)).toBeNull()
    runs()
    expect(String(the().by)).toBe(RANGER)
  })
  it('a Post out saved with its date already come runs in the admin’s own press: it passes to him', () => {
    filedAndLeft()
    signInAs('hunter'); expect(postOut(RANGER, '2026-07-15', 'delete')).toBe(true)
    expect(gone(RANGER), 'the premise: it ran at once').toBe(true)
    expect(String(the().by)).toBe(HUNTER)
  })
  it('with nobody in it put in by another there is no one to pass it to: it keeps his name, as one he stood in does', () => {
    filed('ranger', [RANGER, HEX]); const stood = iid()
    filed('ranger', [HEX, OUTLAW])
    runs()
    expect(String(the().by)).toBe(RANGER)
    expect(String((INPUTS.find((r: { iid: string }) => r.iid === stood) as { by?: string }).by)).toBe(RANGER)
  })
})

describe('an Undo that brings back an input whose filer was deleted since (D299, D350, D762 (3))', () => {
  it('goes through: the input is as it was, with his name, for the men named in it and a scheduler to change (D4760)', () => {
    filed('ranger', [HEX, OUTLAW], { type: 'Duty', start: SAT, title: '' })
    expect(deleted('saber')).toBe(true)
    expect(deletePerson(RANGER)).toBeNull()
    expect(globalUndo().ok).toBe(true)
    expect([idsOf(the()).map(String), String(the().by)]).toEqual([[HEX, OUTLAW], RANGER])
    theirsAlone()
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
