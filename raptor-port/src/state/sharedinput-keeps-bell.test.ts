// @vitest-environment jsdom
/* THE BELL TELLS OF AN OIL ANSWER ([SHARED-INPUT-KEEPS], 29 Dec 26; the plan docs/superpowers/plans/2026-12-29-shared-input-keeps-plan.md
   §4, §7.4; the drawing docs/mock/2026-12-28-shared-input-keeps/, 11). His rulings:
   D4762 — on every input, one person's or several: someone gives or changes its OIL answer, or changes it so that a Yes ends, and
           whoever is in it and whoever filed it are told; the presser never; a document's change tells nobody.
   D4761 — the words as drawn; D4760 — everyone named may answer; D4663, D4668 — a scheduler is told of whom he added, on one line.
   D781, D818 — what is answered in the list that opened by itself tells nobody (the list on screen: ui/oilanswer-told.test.tsx).
   The world and the doors: test-support/shareddelete-bell-kit.ts. Sat 18 and Sun 19 Jul 26 are the week's non-working days. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs } from '../test-support/msq-world'
import { AVAIL, HEX, OUTLAW, RANGER, SABER, TALLY, HUNTER, added, filed, iid, readers, the, told } from '../test-support/shareddelete-bell-kit'
import { idsOf } from '../engine/inputs'
import { commitInput, draftOf } from '../ui/inputedit'
import { saveOilDay } from '../ui/oilday'
import { lineOpens } from '../ui/topstate'
import { globalRedo, globalUndo } from '../undo'
import { oilAskPlan } from '../leavewar/sync'
import { setOilPlan } from './inputgate-hook'
import { NOTICES, noticesFor, oilTold } from './notices'
import { isUnread } from './noticeseen'
import { loadWeek, writeInputs } from './store'
import { setOilBlanket, toggleOilPerson } from '../ui/oilmode'
import { CURWEEK } from '../engine/waves'
import { DAYS } from '../engine/data'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const SAT = '2026-07-18', SUN = '2026-07-19', MON = '2026-07-20', TUE = '2026-07-21', SAT2 = '2026-07-25', SUN2 = '2026-07-26'
type Ans = Record<string, number>
const DUTY = { type: 'Duty', start: SAT, title: '' }, TWO = { type: 'Duty', title: '', allday: true, sTime: '', eTime: '', start: SAT, end: SUN }
/** `who` saves it with this changed, these answers given and these people in it; the bell emptied first */
const save = (who: string, over: Record<string, unknown>, oil?: Ans, list = idsOf(the()).map(String)): void => {
  signInAs(who); NOTICES.length = 0
  expect(commitInput(the(), { ...draftOf(the()), ...over }, list, oil ? { oil } : undefined), JSON.stringify([who, over, oil])).toBe(true)
}
/** filed by Ranger for Hex and Outlaw, with these answers given: the premise */
const duty = (oil?: Ans, over: Record<string, unknown> = DUTY, people = [HEX, OUTLAW]): void => {
  filed('ranger', people, over)
  if (oil) save('ranger', {}, oil)
  NOTICES.length = 0
}
/** what Hex reads of Outlaw's save */
const reads = (over: Record<string, unknown>, oil?: Ans, list?: string[]): string[] => { save('outlaw', over, oil, list); return told(HEX) }
/** a scheduler's change made in one command, as the schedule's own buttons make it */
const byHand = (fn: (r: ReturnType<typeof the>) => void): string[] => { signInAs('saber'); NOTICES.length = 0; expect(writeInputs(() => fn(the()))).toBe(true); return told(HEX) }

describe('an OIL answer given or changed is told, on an input of one person or of several (D4762, D4761)', () => {
  it('the first answer: Yes, No, or days answered differently; its filer and those in it read it, the presser never', () => {
    duty(); save('outlaw', {}, { [SAT]: 0.5 })
    expect([told(HEX), told(RANGER), readers()]).toEqual([['OIL answered: Yes · Outlaw'], ['OIL answered: Yes · Outlaw'], [HEX, RANGER].sort()])
    duty(); expect(reads({}, { [SAT]: 0 })).toEqual(['OIL answered: No · Outlaw'])
    duty(undefined, TWO); expect(reads({}, { [SAT]: 1, [SUN]: 0 })).toEqual(['OIL answered · Outlaw'])
  })
  it('an answer changed', () => {
    duty({ [SAT]: 0.5 }); expect(reads({}, { [SAT]: 0 })).toEqual(['OIL answer changed to No · Outlaw'])
    expect(reads({}, { [SAT]: 0.5 })).toEqual(['OIL answer changed to Yes · Outlaw'])
    duty({ [SAT]: 1, [SUN]: 0 }, TWO); expect(reads({}, { [SUN]: 1 })).toEqual(['OIL answer changed to Yes · Outlaw'])
    expect(reads({}, { [SAT]: 0 })).toEqual(['OIL answer changed · Outlaw'])
  })
  it('a line he has not read stays in his bell, unread and word for word, as each later save adds its own, joined to nothing (plan §7.4)', () => {
    duty(); save('outlaw', {}, { [SAT]: 0.5 })
    const first = NOTICES.filter(n => n.to === HEX).map(n => JSON.stringify(n)), id = NOTICES.find(n => n.to === HEX)!.id
    /** that line in the list his bell draws: is it unread by him? */
    const unread = (): boolean[] => noticesFor(HEX).filter(n => n.id === id).map(n => isUnread(n, HEX))
    expect(unread()).toEqual([true])
    signInAs('ranger'); expect(commitInput(the(), { ...draftOf(the()), remarks: 'Bring ID' }, [HEX, OUTLAW], { oil: { [SAT]: 0 } })).toBe(true)
    expect(unread(), 'after the change').toEqual([true])
    signInAs('ranger'); expect(commitInput(the(), draftOf(the()), [OUTLAW])).toBe(true)
    expect(unread(), 'after he is taken off').toEqual([true])
    expect([first.length, JSON.stringify(NOTICES.filter(n => n.to === HEX)[0])]).toEqual([1, first[0]])
    expect(told(HEX)).toEqual(['OIL answered: Yes · Outlaw', 'OIL answer changed to No, remark changed · Ranger', 'You were taken off · Ranger'])
  })
  it('an input of one person: he answers and its filer reads it; the filer answers and he reads it; his own tells nobody', () => {
    duty(undefined, DUTY, [HEX]); save('hex', {}, { [SAT]: 0.5 })
    expect([told(RANGER), readers()]).toEqual([['OIL answered: Yes · Hex'], [RANGER]])
    save('ranger', {}, { [SAT]: 0 }); expect([told(HEX), readers()]).toEqual([['OIL answer changed to No · Ranger'], [HEX]])
    filed('hex', [HEX], DUTY); save('hex', {}, { [SAT]: 0 }); expect(NOTICES).toEqual([])
  })
  it('a scheduler answers: they are told as of anyone’s (D2802’s "tells nobody" ends here)', () => {
    duty(); save('saber', {}, { [SAT]: 0.5 })
    expect([told(HEX), told(OUTLAW), told(RANGER)]).toEqual([['OIL answered: Yes · Saber'], ['OIL answered: Yes · Saber'], ['OIL answered: Yes · Saber']])
  })
  it('one day of two answered, then the other', () => {
    duty({ [SAT]: 1 }, TWO); expect(reads({}, { [SUN]: 1 })).toEqual(['OIL answered: Yes · Outlaw'])
  })
  it('the same answer again, and an amount alone, tell nobody', () => {
    duty({ [SAT]: 0.5 }); expect(reads({}, { [SAT]: 0.5 })).toEqual([])
    expect(reads({ allday: true }, { [SAT]: 1 }), 'the hours are told, the amount is not').toEqual(['Now all day · Outlaw'])
  })
  it('nobody behind ALL AVAIL is told, nor of a document (D4762)', () => {
    duty(undefined, DUTY, [HEX, AVAIL]); save('ranger', {}, { [SAT]: 0.5 }); expect(readers()).toEqual([HEX])
    duty(); expect(byHand(r => { r.docIds = ['d1'] })).toEqual([]); expect(NOTICES).toEqual([])
  })
})

describe('a change that ends a Yes is told on the change itself (D4762, D4761)', () => {
  it('made a kind that earns none', () => {
    duty({ [SAT]: 0.5 }); expect(reads({ type: 'Personal' })).toEqual(['Duty changed to Personal, which earns no OIL · Outlaw'])
    duty({ [SAT]: 0 }); expect(reads({ type: 'Personal' }), 'a No ends nothing').toEqual(['Duty changed to Personal · Outlaw'])
    duty(); expect(reads({ type: 'Personal' }), 'never answered').toEqual(['Duty changed to Personal · Outlaw'])
  })
  it('moved to a working day, or a run of them', () => {
    duty({ [SAT]: 0.5 }); expect(reads({ start: MON })).toEqual(['Now Mon 20 Jul, which earns no OIL · Outlaw'])
    duty({ [SAT]: 1, [SUN]: 0 }, TWO); expect(reads({ start: MON, end: TUE })).toEqual(['Now Mon 20 Jul – Tue 21 Jul, which earn no OIL · Outlaw'])
    duty({ [SAT]: 0 }); expect(reads({ start: MON })).toEqual(['Now Mon 20 Jul · Outlaw'])
  })
  it('Sat Yes and Sun No shortened to either day; two Yes days shortened to one', () => {
    duty({ [SAT]: 1, [SUN]: 0 }, TWO); expect(reads({ start: SUN, end: '' })).toEqual(['Now Sun 19 Jul, which earns no OIL · Outlaw'])
    duty({ [SAT]: 1, [SUN]: 0 }, TWO); expect(reads({ start: SAT, end: '' })).toEqual(['Now Sat 18 Jul · Outlaw'])
    duty({ [SAT]: 1, [SUN]: 1 }, TWO); expect(reads({ start: SAT, end: '' })).toEqual(['Now Sat 18 Jul · Outlaw'])
  })
  it('the hours changed, so the question is asked again: nothing said of the OIL', () => {
    duty({ [SAT]: 0.5 }); expect(reads({ allday: true })).toEqual(['Now all day · Outlaw'])
    expect(the().oil, 'the premise: unanswered again').toBeUndefined()
  })
  it('moved to another Saturday with no answer given: that day waits, nothing said', () => {
    duty({ [SAT]: 0.5 }); expect(reads({ start: SAT2 })).toEqual(['Now Sat 25 Jul · Outlaw'])
  })
  it('cancelled, taken off the programme: their own lines say it', () => {
    duty({ [SAT]: 0.5 }); expect(byHand(r => { r.cx = true; r.cxr = 'WX' })).toEqual(['Cancelled — WX · Saber'])
    duty({ [SAT]: 0.5 }); expect(byHand(r => { r.acc = 'r' })).toEqual(['Taken off the programme · Saber'])
  })
})

describe('a duty marked "information only", so its Yes earns no OIL, and the mark taken off (D4763)', () => {
  const ON = 'Marked info only, which earns no OIL · Saber', OFF = 'No longer info only, so it earns OIL again · Saber'
  const mark = (on: boolean) => byHand(r => { if (on) r.info = true; else delete r.info })
  it('those named in it and whoever filed it are told, both ways; never whoever did it', () => {
    duty({ [SAT]: 0.5 })
    expect(mark(true)).toEqual([ON]); expect(NOTICES.map(n => lineOpens(n, 'in' as never)), 'a tap opens the input').toEqual(NOTICES.map(() => 'inputs')); expect([told(OUTLAW), told(RANGER), readers()]).toEqual([[ON], [ON], [HEX, OUTLAW, RANGER].sort()])
    expect(mark(false)).toEqual([OFF]); expect([told(OUTLAW), told(RANGER), readers()]).toEqual([[OFF], [OFF], [HEX, OUTLAW, RANGER].sort()])
    duty({ [SAT]: 0.5 }, DUTY, [HEX, SABER]); expect(mark(true)).toEqual([ON])
    expect(readers(), 'Saber, named in it, marked it').toEqual([HEX, RANGER].sort())
  })
  it('an input of one person the same', () => {
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); expect(mark(true)).toEqual([ON]); expect(readers()).toEqual([HEX, RANGER].sort())
    expect(mark(false)).toEqual([OFF]); expect(readers()).toEqual([HEX, RANGER].sort())
  })
  it('one Yes among its days is enough; every day No, not answered, or a working day: nothing, either way', () => {
    duty({ [SAT]: 1, [SUN]: 0 }, TWO); expect([mark(true), mark(false)]).toEqual([[ON], [OFF]])
    duty({ [SAT]: 0 }); expect([mark(true), mark(false)]).toEqual([[], []])
    duty(); expect([mark(true), mark(false)]).toEqual([[], []])
    duty(undefined, { ...DUTY, start: MON }); expect([mark(true), mark(false)]).toEqual([[], []])
  })
  it('a kind that earns none, its old Yes still stored: nothing', () => {
    duty({ [SAT]: 0.5 }); byHand(r => { r.type = 'Personal' }); expect([mark(true), mark(false)]).toEqual([[], []])
  })
  it('cancelled or taken off the programme already, or by the same change: the mark is not what ended it, nor brings it back', () => {
    for (const off of [(r: any) => { r.cx = true }, (r: any) => { r.acc = 'r' }]) {
      duty({ [SAT]: 0.5 }); byHand(off); expect([mark(true), mark(false)]).toEqual([[], []])
    }
    duty({ [SAT]: 0.5 }); expect(byHand(r => { r.info = true; r.cx = true })).toEqual(['Cancelled · Saber'])
    expect(byHand(r => { delete r.info; delete r.cx })).toEqual(['Un-cancelled · Saber'])
    duty({ [SAT]: 0.5 }); mark(true); expect(byHand(r => { r.cx = true })).toEqual(['Cancelled · Saber'])
    expect(byHand(r => { delete r.cx }), 'still marked').toEqual(['Un-cancelled · Saber'])
  })
  it('the mark off with an answer given for a day it gained: a Yes that stood before the mark is told as earning again, with the answer; none stood, or none stands now, the answer alone', () => {
    /** marked, made two days long, then the mark off on its answer (ui/reqdoor.ts unmark, D816) */
    const off = (was: Ans | undefined, now: Ans): string[] => {
      duty(was); mark(true); byHand(r => { r.endDate = 'Jul 19' })
      return byHand(r => { delete r.info; r.oil = now })
    }
    expect(off({ [SAT]: 0.5 }, { [SAT]: 0.5, [SUN]: 0 })).toEqual(['No longer info only, so it earns OIL again, OIL answered · Saber'])
    expect(off({ [SAT]: 0.5 }, { [SAT]: 0.5, [SUN]: 0.5 })).toEqual(['No longer info only, so it earns OIL again, OIL answered: Yes · Saber'])
    expect(off({ [SAT]: 0.5 }, { [SAT]: 0, [SUN]: 0 })).toEqual(['OIL answered: No · Saber'])
    expect(off(undefined, { [SAT]: 0.5, [SUN]: 0.5 })).toEqual(['OIL answered: Yes · Saber'])
    expect(off({ [SAT]: 0 }, { [SAT]: 0, [SUN]: 0.5 })).toEqual(['OIL answered · Saber'])
  })
  it('where OIL Earn already stops it for everyone it tells nobody, either way: the day’s "No OIL earned", or every one of them tapped off', () => {
    duty({ [SAT]: 0.5 }); signInAs('saber'); setOilBlanket(5, true); expect([mark(true), mark(false), readers()]).toEqual([[], [], []])
    signInAs('saber'); setOilBlanket(5, false); expect([mark(true), mark(false)], 'the switch off again').toEqual([[ON], [OFF]])
    duty({ [SAT]: 0.5 }); signInAs('saber'); for (const p of [HEX, OUTLAW]) toggleOilPerson(5, p, `i:${iid()}`)
    expect(Object.values((DAYS[5] as any).oild?.people ?? {}), 'the premise: both off').toEqual(['deny', 'deny'])
    expect([mark(true), mark(false), readers()]).toEqual([[], [], []])
  })
  it('…its other day still earning, it is told; and a day of a week not on screen is read the same', () => {
    duty({ [SAT]: 1, [SUN]: 1 }, TWO); signInAs('saber'); setOilBlanket(5, true); expect([mark(true), mark(false)]).toEqual([[ON], [OFF]])
    signInAs('saber'); setOilBlanket(6, true); expect([mark(true), mark(false)]).toEqual([[], []])
    signInAs('saber'); setOilBlanket(5, false); setOilBlanket(6, false)
    duty({ [SAT2]: 0.5 }, { ...DUTY, start: SAT2 }); const here = CURWEEK
    expect([mark(true), mark(false)], 'a week never opened: nothing stops it').toEqual([[ON], [OFF]])
    signInAs('saber'); loadWeek('20/07/2026'); setOilBlanket(5, true); loadWeek(here)
    expect([mark(true), mark(false)]).toEqual([[], []])
  })
  it('the mark off on an answer: a Yes OIL Earn had stopped all along is no "again"', () => {
    duty({ [SAT]: 0.5 }); signInAs('saber'); setOilBlanket(5, true); mark(true); byHand(r => { r.endDate = 'Jul 19' })
    expect(byHand(r => { delete r.info; r.oil = { [SAT]: 0.5, [SUN]: 0.5 } })).toEqual(['OIL answered: Yes · Saber'])
    signInAs('saber'); setOilBlanket(5, false)
  })
  it('with another change in one save: after its new day, before the rest', () => {
    duty({ [SAT]: 0.5 }); expect(byHand(r => { r.info = true; r.remarks = 'bring charts' })).toEqual(['Marked info only, which earns no OIL, remark changed · Saber'])
  })
})

describe('an answer given with a change of its days (D4762)', () => {
  it('a working day never answered, moved to Saturday', () => {
    duty(undefined, { ...DUTY, start: MON }); expect(reads({ start: SAT }, { [SAT]: 0.5 })).toEqual(['Now Sat 18 Jul, OIL answered: Yes · Outlaw'])
  })
  it('made longer: the same answer for the new day says nothing, another one does', () => {
    const ONE = { ...TWO, end: '' }
    duty({ [SAT]: 1 }, ONE); expect(reads({ end: SUN }, { [SUN]: 1 })).toEqual(['Now Sat 18 Jul – Sun 19 Jul · Outlaw'])
    duty({ [SAT]: 1 }, ONE); expect(reads({ end: SUN }, { [SUN]: 0 })).toEqual(['Now Sat 18 Jul – Sun 19 Jul, OIL answered · Outlaw'])
  })
  it('moved a week: the same answers say nothing, others do', () => {
    duty({ [SAT]: 0.5 }); expect(reads({ start: SAT2 }, { [SAT2]: 0.5 })).toEqual(['Now Sat 25 Jul · Outlaw'])
    duty({ [SAT]: 0.5 }); expect(reads({ start: SAT2 }, { [SAT2]: 0 })).toEqual(['Now Sat 25 Jul, OIL answer changed to No · Outlaw'])
    const week = { start: SAT2, end: SUN2 }
    duty({ [SAT]: 1, [SUN]: 0 }, TWO); expect(reads(week, { [SAT2]: 1, [SUN2]: 0 })).toEqual(['Now Sat 25 Jul – Sun 26 Jul · Outlaw'])
    duty({ [SAT]: 1, [SUN]: 0 }, TWO); expect(reads(week, { [SAT2]: 0, [SUN2]: 1 })).toEqual(['Now Sat 25 Jul – Sun 26 Jul, OIL answer changed · Outlaw'])
  })
  it('moved off Saturday and back: a stored answer that stands again is not one given; another one is', () => {
    for (const was of [0.5, 0]) {
      duty({ [SAT]: was }); save('outlaw', { start: MON })
      expect(reads({ start: SAT }), `stored ${was}`).toEqual(['Now Sat 18 Jul · Outlaw'])
      expect(the().oil, 'the premise: it stands').toEqual({ [SAT]: was })
      save('outlaw', { start: MON })
      expect(reads({ start: SAT }, { [SAT]: was ? 0 : 0.5 })).toEqual([`Now Sat 18 Jul, OIL answered: ${was ? 'No' : 'Yes'} · Outlaw`])
    }
  })
  it('un-cancelled with its first answer, and with one that stood', () => {
    duty(); byHand(r => { r.cx = true })
    expect(byHand(r => { delete r.cx; r.oil = { [SAT]: 0.5 } })).toEqual(['OIL answered: Yes, un-cancelled · Saber'])
    byHand(r => { r.cx = true }); expect(byHand(r => { delete r.cx })).toEqual(['Un-cancelled · Saber'])
  })
  it('one person’s input handed to another: the new one’s answer is a first answer, and no Yes is said to end', () => {
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); save('ranger', {}, { [SAT]: 0.5 }, [OUTLAW])
    expect([told(HEX), told(OUTLAW), readers()]).toEqual([['You were taken off · Ranger'], ['You were added · Ranger'], [HEX, OUTLAW].sort()])
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); save('saber', {}, { [SAT]: 0 }, [OUTLAW])
    expect(told(RANGER)).toEqual(['OIL answered: No, Outlaw added, and 1 more change · Saber'])
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); save('saber', { start: MON }, undefined, [OUTLAW])
    expect(told(RANGER)).toEqual(['Now Mon 20 Jul, Outlaw added, and 1 more change · Saber'])
  })
})

describe('its place in the line (D4761, D2521, D2600)', () => {
  it('the date first, the OIL second, the rest after: it is one of the two the bell names', () => {
    duty({ [SAT]: 0.5 })
    expect(reads({ start: SAT2, remarks: 'bring charts' }, { [SAT2]: 0 }, [HEX, OUTLAW, TALLY])).toEqual(['Now Sat 25 Jul, OIL answer changed to No, and 2 more changes · Outlaw'])
    duty({ [SAT]: 0.5 })
    expect(reads({ start: MON, type: 'Personal', remarks: 'x' })).toEqual(['Now Mon 20 Jul, Duty changed to Personal, which earns no OIL, and 1 more change · Outlaw'])
    duty({ [SAT]: 0.5 })
    expect(reads({ remarks: 'x' }, { [SAT]: 0 }, [HEX, OUTLAW, TALLY])).toEqual(['OIL answer changed to No, Tally added, and 1 more change · Outlaw'])
  })
  it('whoever filed it, taken off by that very save of a member, is told of the OIL on the one line; a scheduler who takes him off becomes its filer', () => {
    const three = [RANGER, HEX, OUTLAW], rest = [HEX, OUTLAW]
    duty({ [SAT]: 0.5 }, DUTY, three); save('outlaw', {}, { [SAT]: 0 }, rest)
    expect([told(RANGER), told(HEX)]).toEqual([['You were taken off, OIL answer changed to No · Outlaw'], ['OIL answer changed to No, Ranger taken off · Outlaw']])
    duty({ [SAT]: 0.5 }, DUTY, three); save('outlaw', { start: MON, remarks: 'x' }, undefined, rest)
    expect(told(RANGER)).toEqual(['You were taken off, now Mon 20 Jul, which earns no OIL · Outlaw'])
    duty({ [SAT]: 0.5 }, DUTY, three); save('saber', {}, { [SAT]: 0 }, rest)
    expect(told(RANGER)).toEqual(['You were taken off · Saber'])
  })
  it('…with someone he added, all three parts are said (D4668)', () => {
    filed('saber', [SABER, HEX, OUTLAW, TALLY], DUTY); save('saber', {}, { [SAT]: 0.5 })
    save('outlaw', {}, { [SAT]: 0 }, [HEX, OUTLAW])
    expect(told(SABER)).toEqual(['You were taken off, OIL answer changed to No, Tally taken off · Outlaw'])
  })
  it('whoever filed it, put into it by the save that changes the answer or ends a Yes; anyone else added reads nothing of the OIL', () => {
    duty({ [SAT]: 0.5 }); save('outlaw', {}, { [SAT]: 0 }, [HEX, OUTLAW, RANGER, TALLY])
    expect([told(RANGER), told(TALLY)]).toEqual([['You were added, OIL answer changed to No · Outlaw'], ['You were added · Outlaw']])
    duty({ [SAT]: 0.5 }); save('outlaw', { type: 'Personal' }, undefined, [HEX, OUTLAW, RANGER])
    expect(told(RANGER)).toEqual(['You were added, Duty changed to Personal, which earns no OIL · Outlaw'])
  })
})

describe('the schedulers’ own lines, when anyone named takes someone off (D4760, D4663)', () => {
  it('Hex, named in it by Ranger, takes off Outlaw whom Saber added, and ALL AVAIL: Saber reads both, Hunter ALL AVAIL', () => {
    filed('ranger', [HEX, TALLY]); added('saber', [OUTLAW, AVAIL])
    save('hex', {}, undefined, [HEX, TALLY])
    expect([told(SABER), told(HUNTER)]).toEqual([['Outlaw, ALL AVAIL taken off · Hex'], ['ALL AVAIL taken off · Hex']])
  })
})

describe('the saved line (D4762)', () => {
  it('its Undo takes the line away and its Redo puts it back; the save check lets each form of it through', () => {
    for (const step of [() => save('outlaw', {}, { [SAT]: 0 }), () => save('outlaw', { type: 'Personal' }), () => save('outlaw', { start: MON })]) {
      duty({ [SAT]: 0.5 }); step(); const was = told(HEX); expect(was).toHaveLength(1)
      expect(globalUndo().ok).toBe(true); expect(NOTICES).toEqual([])
      expect(globalRedo().ok).toBe(true); expect(told(HEX)).toEqual(was)
    }
  })
  it('a tap on it opens the input', () => {
    duty(); save('outlaw', {}, { [SAT]: 0.5 })
    const n = NOTICES.find(x => x.to === HEX)!
    expect(n.what).toEqual([{ k: 'oil', v: 'y', first: true }])
    expect(lineOpens(n, 'in' as never)).toBe('inputs')
  })
  it('the list’s own save: told, but where the list opened by itself (D781, D818)', () => {
    for (const quiet of [false, true]) {
      duty(); signInAs('saber'); NOTICES.length = 0
      expect(saveOilDay(SAT, SAT, { [iid()]: 'y' }, 'u142', quiet)).toBe(1)
      expect(told(HEX), `quiet ${quiet}`).toEqual(quiet ? [] : ['OIL answered: Yes · Saber'])
    }
  })
  it('no day is asked about of an input whose days, hours, people and answers stand as they were (it runs for every input on every change)', () => {
    duty({ [SAT]: 0.5 }); const r = structuredClone(the())
    let asks = 0
    setOilPlan(row => { asks++; return oilAskPlan(row) })
    try {
      expect([oilTold(r, { ...r, remarks: 'other words', title: 'New' }), asks]).toEqual([{ part: null, noil: false }, 0])
      expect(oilTold(r, { ...r, oil: { [SAT]: 0 } }).part).toEqual({ k: 'oil', v: 'n' }); expect(asks).toBeGreaterThan(0)
    } finally { setOilPlan(oilAskPlan) }
  })
})
