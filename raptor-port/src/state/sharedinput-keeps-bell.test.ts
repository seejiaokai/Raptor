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
import { idsOf, inpWin } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { commitInput, draftOf, mergeOil, oilGate } from '../ui/inputedit'
import { saveOilDay } from '../ui/oilday'
import { lineOpens } from '../ui/topstate'
import { globalRedo, globalUndo } from '../undo'
import { oilAskPlan } from '../leavewar/sync'
import { dayCurVer, resetSched, setDayApproved, signOf } from '../engine/publish'
import { setPage } from './view'
import { routeClick } from '../ui/interactions'
import { setOilPlan } from './inputgate-hook'
import { NOTICES, OIL_OPEN, noticeWords, noticesFor, oilTold, type NoticePart } from './notices'
import { isUnread } from './noticeseen'
import { enterSquadron, loadWeek, writeInputs } from './store'
import { setOilBlanket, toggleOilPerson } from '../ui/oilmode'
import { CURWEEK } from '../engine/waves'
import { UNIT } from '../engine/unitview'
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

const ON = 'Marked info only, which earns no OIL · Saber', OFF = 'No longer info only, so it earns OIL again · Saber'
const mark = (on: boolean) => byHand(r => { if (on) r.info = true; else delete r.info })
const AGAIN = 'Un-cancelled, so it earns OIL again · Saber', STILL = 'Un-cancelled, but info only, so it earns no OIL · Saber', BARE = 'Un-cancelled · Saber'
/** Saber taps this person's puck on the duty in OIL Earn, on the Saturday: off under a Yes, on under a No */
const tap = (...people: string[]): void => { signInAs('saber'); for (const p of people) toggleOilPerson(5, p, `i:${iid()}`) }
/** who stands behind the duty's ALL AVAIL on the Saturday, the people named in it aside */
const crowd = (): string[] => { const w = inpWin(the())!, named = idsOf(the()).map(String); return HOOKS.oilSentinel(SAT, [w[0], w[1]], DAYS[5]).map(String).filter(p => !named.includes(p)) }
const people = (): unknown[] => Object.entries((DAYS[5] as any).oild?.people ?? {}).filter(([k]) => k.endsWith(`|i:${iid()}`)).map(([, v]) => v)
/** cancelled, then the cancel taken off: what Hex, Outlaw and Ranger, who filed it, each read of the second */
const uncancel = (then?: (r: ReturnType<typeof the>) => void): string[][] => { byHand(r => { r.cx = true }); byHand(r => { delete r.cx; then?.(r) }); return three() }
const three = (): string[][] => [told(HEX), told(OUTLAW), told(RANGER)]
const all = (w: string): string[][] => [[w], [w], [w]]

describe('a duty marked "information only", so its Yes earns no OIL, and the mark taken off (D4763)', () => {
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
    expect(byHand(r => { delete r.info; delete r.cx }), 'one phrase, not two (D4765)').toEqual([AGAIN])
    duty({ [SAT]: 0.5 }); mark(true); expect(byHand(r => { r.cx = true })).toEqual(['Cancelled · Saber'])
    expect(byHand(r => { delete r.cx }), 'still marked (D4765)').toEqual([STILL])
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
    signInAs('saber'); loadWeek('20/07/2026'); setOilBlanket(5, false); loadWeek(here)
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

/* HIS RULINGS (29 Dec 26, "A for both") — ask him before changing either */
describe('the info mark is told to those whose own OIL it changes, and to whoever filed it (his D4766)', () => {
  it('one person switched off in OIL Earn is not told, either way; the others and its filer are', () => {
    duty({ [SAT]: 0.5 }); tap(HEX); expect(people(), 'the premise').toEqual(['deny'])
    mark(true); expect(three()).toEqual([[], [ON], [ON]]); mark(false); expect(three()).toEqual([[], [OFF], [OFF]])
  })
  it('one switched on alone under a No is told, with its filer; the others are not', () => {
    duty({ [SAT]: 0 }); tap(HEX); expect(people(), 'the premise').toEqual(['allow'])
    mark(true); expect(three()).toEqual([[ON], [], [ON]]); mark(false); expect(three()).toEqual([[OFF], [], [OFF]])
  })
  /* (D4863: the mark off is told to him, "for others, not you"; before, nothing) */
  it('its filer, named in it and switched off: told while another in it still earns, the mark on, and off for others, not him (D4863)', () => {
    duty({ [SAT]: 0.5 }, DUTY, [HEX, OUTLAW, RANGER]); tap(RANGER)
    mark(true); expect(three()).toEqual([[ON], [ON], [ON]]); mark(false); expect(three()).toEqual([[OFF], [OFF], ['No longer info only, so it earns OIL again for others, not you · Saber']])
    tap(HEX, OUTLAW); mark(true); expect(NOTICES).toEqual([]); mark(false); expect(NOTICES).toEqual([])
  })
  it('whoever pressed it is never told, though it is his own OIL', () => {
    duty({ [SAT]: 0.5 }, DUTY, [HEX, SABER]); tap(HEX); mark(true); expect(readers()).toEqual([RANGER])
  })
  it('only the crowd behind ALL AVAIL earns: its filer alone is told, under a Yes; under a No, only once one of the crowd is switched on', () => {
    duty({ [SAT]: 0.5 }, DUTY, [HEX, AVAIL]); tap(HEX); mark(true); expect([told(HEX), readers()]).toEqual([[], [RANGER]])
    duty({ [SAT]: 0 }, DUTY, [HEX, AVAIL]); mark(true); expect(readers()).toEqual([]); mark(false)
    expect(crowd(), 'the premise: Tally is not free then, so switching him on earns nobody anything').not.toContain(TALLY)
    tap(TALLY); expect(people()).toEqual(['allow']); mark(true); expect(readers()).toEqual([]); mark(false)
    tap(crowd()[0]!); mark(true); expect(readers()).toEqual([RANGER])
  })
  it('everyone behind ALL AVAIL switched off one by one: nobody earns, so nobody is told, of the mark or of a cancel coming off; one of them back on, its filer is', () => {
    duty({ [SAT]: 0.5 }, DUTY, [AVAIL]); const behind = crowd()
    expect(behind.length, 'the premise: a crowd').toBeGreaterThan(5)
    /* (each tapped off, written straight in: sixty taps would say no more) */
    Object.assign(DAYS[5] as any, { oild: { people: Object.fromEntries(behind.map(p => [`${p}|i:${iid()}`, 'deny'])) } })
    mark(true); expect(NOTICES).toEqual([]); mark(false); expect(NOTICES).toEqual([]); uncancel(); expect(told(RANGER)).toEqual([BARE])
    tap(behind[0]!); mark(true); expect(readers()).toEqual([RANGER]); mark(false); uncancel(); expect(told(RANGER)).toEqual([AGAIN])
  })
  it('a day of his own is enough: switched off on Saturday, he still earns on Sunday', () => {
    duty({ [SAT]: 1, [SUN]: 1 }, TWO); tap(HEX); mark(true); expect(three()).toEqual(all(ON))
    duty({ [SAT]: 1, [SUN]: 0 }, TWO); tap(HEX); mark(true); expect(three()).toEqual([[], [ON], [ON]])
  })
  it('the mark off with an answer in the same save: the answer goes to everyone, "again" only to those it earns for again', () => {
    duty({ [SAT]: 0.5 }); tap(HEX); mark(true); byHand(r => { r.endDate = 'Jul 19' }); byHand(r => { delete r.info; r.oil = { [SAT]: 0.5, [SUN]: 0 } })
    const both = 'No longer info only, so it earns OIL again, OIL answered · Saber'
    expect(three()).toEqual([['OIL answered · Saber'], [both], [both]])
  })
})

describe('a cancel comes off: the line says how the OIL stands (his D4765, D4766)', () => {
  it('answered Yes: it earns again, though nobody touched the info mark; an input of one person the same', () => {
    duty({ [SAT]: 0.5 }); expect(uncancel()).toEqual(all(AGAIN))
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); uncancel(); expect([told(HEX), readers()]).toEqual([[AGAIN], [HEX, RANGER].sort()])
    duty({ [SAT]: 1, [SUN]: 0 }, TWO); expect(uncancel(), 'one Yes among its days').toEqual(all(AGAIN))
  })
  it('marked info only before the cancel, or while it was cancelled: it earns none; the mark off while cancelled: it earns again', () => {
    duty({ [SAT]: 0.5 }); mark(true); expect(uncancel()).toEqual(all(STILL))
    duty({ [SAT]: 0.5 }); byHand(r => { r.cx = true }); expect(mark(true)).toEqual([]); byHand(r => { delete r.cx }); expect(three()).toEqual(all(STILL))
    duty({ [SAT]: 0.5 }); mark(true); byHand(r => { r.cx = true }); expect(mark(false)).toEqual([]); byHand(r => { delete r.cx }); expect(three()).toEqual(all(AGAIN))
    duty({ [SAT]: 0.5 }); expect(uncancel(r => { r.info = true }), 'marked by the very save').toEqual(all(STILL))
  })
  it('answered No, marked info only or not, or not answered: the bare line', () => {
    duty({ [SAT]: 0 }); expect(uncancel()).toEqual(all(BARE)); mark(true); expect(uncancel()).toEqual(all(BARE))
    duty(); expect(uncancel()).toEqual(all(BARE))
  })
  it('a working day, a kind that earns none with its old Yes still stored, or off the programme: the bare line', () => {
    duty(undefined, { ...DUTY, start: MON }); expect(uncancel()).toEqual(all(BARE))
    duty({ [SAT]: 0.5 }); byHand(r => { r.type = 'Personal' }); expect(uncancel()).toEqual(all(BARE))
    duty({ [SAT]: 0.5 }); byHand(r => { r.acc = 'r' }); expect(uncancel()).toEqual(all(BARE))
  })
  it('OIL Earn stops it for everyone: the bare line, marked info only or not', () => {
    duty({ [SAT]: 0.5 }); signInAs('saber'); setOilBlanket(5, true)
    expect(uncancel()).toEqual(all(BARE)); mark(true); expect(uncancel()).toEqual(all(BARE))
    signInAs('saber'); setOilBlanket(5, false); expect(uncancel(), 'the switch off again').toEqual(all(STILL))
  })
  it('one person switched off reads the bare line, the others and its filer the longer one; one switched on alone under a No the other way round', () => {
    duty({ [SAT]: 0.5 }); tap(HEX); expect(uncancel()).toEqual([[BARE], [AGAIN], [AGAIN]])
    mark(true); expect(uncancel()).toEqual([[BARE], [STILL], [STILL]])
    duty({ [SAT]: 0 }); tap(HEX); expect(uncancel()).toEqual([[AGAIN], [BARE], [AGAIN]])
    /* (D4863: he reads that it earns others again; before, "Un-cancelled" alone) */
    duty({ [SAT]: 0.5 }, DUTY, [HEX, OUTLAW, RANGER]); tap(RANGER); expect(uncancel(), 'its filer, switched off himself').toEqual([[AGAIN], [AGAIN], ['Un-cancelled, so it earns OIL again for others, not you · Saber']])
  })
  it('whoever takes it off is never told, though named in it; a day of a week not on screen is read the same', () => {
    duty({ [SAT]: 0.5 }, DUTY, [HEX, SABER]); uncancel(); expect([told(HEX), readers()]).toEqual([[AGAIN], [HEX, RANGER].sort()])
    duty({ [SAT2]: 0.5 }, { ...DUTY, start: SAT2 }); expect(uncancel()).toEqual(all(AGAIN)); const here = CURWEEK
    signInAs('saber'); loadWeek('20/07/2026'); setOilBlanket(5, true); loadWeek(here); expect(uncancel()).toEqual(all(BARE))
    signInAs('saber'); loadWeek('20/07/2026'); setOilBlanket(5, false); loadWeek(here); expect(uncancel(), 'the switch off again').toEqual(all(AGAIN))
  })
  it('with an answer given in that save: as before where none stood, both where another day had earned', () => {
    duty(); expect(uncancel(r => { r.oil = { [SAT]: 0.5 } })).toEqual(all('OIL answered: Yes, un-cancelled · Saber'))
    duty({ [SAT]: 0.5 }); expect(uncancel(r => { r.endDate = 'Jul 19'; r.oil = { [SAT]: 0.5, [SUN]: 0 } })).toEqual(all('Now Sat 18 Jul – Sun 19 Jul, un-cancelled, so it earns OIL again, OIL answered · Saber'))
    duty({ [SAT]: 0.5 }); byHand(r => { r.cx = true }); byHand(r => { r.endDate = 'Jul 19' })
    byHand(r => { delete r.cx; r.oil = { [SAT]: 0.5, [SUN]: 0 } }); expect(three()).toEqual(all('Un-cancelled, so it earns OIL again, OIL answered · Saber'))
  })
  it('its Undo takes the line away and its Redo puts it back; a tap opens the input', () => {
    duty({ [SAT]: 0.5 }); uncancel(); expect(NOTICES.map(n => lineOpens(n, 'in' as never))).toEqual(NOTICES.map(() => 'inputs'))
    expect(globalUndo().ok).toBe(true); expect(NOTICES).toEqual([]); expect(globalRedo().ok).toBe(true); expect(three()).toEqual(all(AGAIN))
  })
})

/* HIS RULING (29 Dec 26, "A") — ask him before changing it */
describe('its days changed so that a Yes it had kept earns OIL again (his D4767, by each reader’s own OIL as D4766 has it)', () => {
  const BACK = 'Now Sat 18 Jul, so it earns OIL again · Saber', DATE = 'Now Sat 18 Jul · Saber'
  /** Saber moves it to these days in its window: what Hex, Outlaw and Ranger, who filed it, each read */
  const move = (start: string, end = '', oil?: Ans): string[][] => { save('saber', { start, end }, oil); return three() }
  const away = (): void => { expect(move(MON)).toEqual(all('Now Mon 20 Jul, which earns no OIL · Saber')) }
  it('moved to a working day and back: those in it and whoever filed it read it, never whoever moved it; an input of one person the same', () => {
    duty({ [SAT]: 0.5 }); away(); expect(move(SAT)).toEqual(all(BACK)); expect(readers()).toEqual([HEX, OUTLAW, RANGER].sort())
    expect(NOTICES.map(n => lineOpens(n, 'in' as never)), 'a tap opens the input').toEqual(NOTICES.map(() => 'inputs'))
    duty({ [SAT]: 0.5 }, DUTY, [HEX, SABER]); move(MON); move(SAT); expect([told(HEX), readers()]).toEqual([[BACK], [HEX, RANGER].sort()])
    duty({ [SAT]: 0.5 }, { ...DUTY, type: 'Meeting', title: 'Safety brief' }); away(); expect(move(SAT), 'a meeting the same').toEqual(all(BACK))
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); move(MON); move(SAT); expect([told(HEX), readers()]).toEqual([[BACK], [HEX, RANGER].sort()])
  })
  it('the info mark or a cancel taken off while it stood on the working day: its way back says the OIL (the walk’s find 8)', () => {
    duty({ [SAT]: 0.5 }); mark(true); expect(move(MON)).toEqual(all('Now Mon 20 Jul · Saber')); expect(mark(false)).toEqual([]); expect(move(SAT)).toEqual(all(BACK))
    duty({ [SAT]: 0.5 }); byHand(r => { r.cx = true }); move(MON); byHand(r => { delete r.cx }); expect(three()).toEqual(all(BARE)); expect(move(SAT)).toEqual(all(BACK))
  })
  it('back while marked info only, cancelled or off the programme: the date alone', () => {
    for (const off of [(r: any) => { r.info = true }, (r: any) => { r.cx = true }, (r: any) => { r.acc = 'r' }]) {
      duty({ [SAT]: 0.5 }); byHand(off); save('saber', { start: MON }); expect(move(SAT)).toEqual(all(DATE))
    }
  })
  it('one person switched off reads the date alone, the others and its filer the longer line; one switched on alone under a No the other way round', () => {
    duty({ [SAT]: 0.5 }); tap(HEX); move(MON); expect(move(SAT)).toEqual([[DATE], [BACK], [BACK]])
    duty({ [SAT]: 0 }); tap(HEX); move(MON); expect(people(), 'the premise: his switch stands').toEqual(['allow']); expect(move(SAT)).toEqual([[BACK], [DATE], [BACK]])
    /* (D4863: he reads that it earns others again; before, the date alone) */
    duty({ [SAT]: 0.5 }, DUTY, [HEX, OUTLAW, RANGER]); tap(RANGER); move(MON); expect(move(SAT), 'its filer, switched off himself').toEqual([[BACK], [BACK], ['Now Sat 18 Jul, so it earns OIL again for others, not you · Saber']])
  })
  it('OIL Earn stops it for everyone: the date alone; a No that comes back, the same', () => {
    duty({ [SAT]: 0.5 }); move(MON); signInAs('saber'); setOilBlanket(5, true); expect(move(SAT)).toEqual(all(DATE))
    signInAs('saber'); setOilBlanket(5, false); move(MON); expect(move(SAT), 'the switch off again').toEqual(all(BACK))
    duty({ [SAT]: 0 }); move(MON); expect(move(SAT)).toEqual(all(DATE))
  })
  it('the day added back to a run: told; a day beside one that earned all along: the date alone, but to the one who earns on that day only', () => {
    duty({ [SAT]: 1 }, { ...TWO, end: '' }); move('2026-07-17'); expect(move('2026-07-17', SAT)).toEqual(all('Now Fri 17 Jul – Sat 18 Jul, so it earns OIL again · Saber'))
    const run = 'Now Sat 18 Jul – Sun 19 Jul'
    duty({ [SAT]: 1, [SUN]: 1 }, TWO); move(SAT); expect(move(SAT, SUN)).toEqual(all(run + ' · Saber'))
    duty({ [SAT]: 1, [SUN]: 1 }, TWO); tap(HEX); move(SAT); expect(move(SAT, SUN)).toEqual([[run + ', so it earns OIL again · Saber'], [run + ' · Saber'], [run + ' · Saber']])
  })
  it('from a Saturday answered No to one whose Yes was kept', () => {
    duty({ [SAT]: 0.5 }); save('saber', { start: SAT2 }, { [SAT2]: 0 }); expect(the().oil, 'the premise: both kept').toEqual({ [SAT]: 0.5, [SAT2]: 0 })
    expect(move(SAT)).toEqual(all(BACK))
  })
  it('with an answer given in that save: a new Yes is no "again"; a kept Yes back while another day is answered, both', () => {
    duty(undefined, { ...DUTY, start: MON }); expect(move(SAT, '', { [SAT]: 0.5 })).toEqual(all('Now Sat 18 Jul, OIL answered: Yes · Saber'))
    duty({ [SAT]: 1 }, { ...TWO, end: '' }); move(MON); expect(move(SAT, SUN, { [SUN]: 0 })).toEqual(all('Now Sat 18 Jul – Sun 19 Jul, so it earns OIL again, OIL answered · Saber'))
  })
  it('the hours changed alone never say it; the date, its OIL, then the rest', () => {
    duty({ [SAT]: 0.5 }); expect(reads({ sTime: '08:00' })).toEqual(['Now 08:00–10:00 · Outlaw'])
    duty({ [SAT]: 0.5 }); move(MON); save('saber', { start: SAT, remarks: 'bring charts' }); expect(three()).toEqual(all('Now Sat 18 Jul, so it earns OIL again, remark changed · Saber'))
  })
  it('moved and the mark or the cancel off in one save: said once', () => {
    duty({ [SAT]: 0.5 }); mark(true); save('saber', { start: MON }); byHand(r => { delete r.info; r.date = 'Jul 18' }); expect(told(HEX)[0]!.match(/earns OIL again/g)).toHaveLength(1)
    duty({ [SAT]: 0.5 }); byHand(r => { r.cx = true }); save('saber', { start: MON }); byHand(r => { delete r.cx; r.date = 'Jul 18' }); expect(told(HEX)[0]!.match(/earns OIL again/g)).toHaveLength(1)
  })
  it('whoever filed it, taken off by the very save that brings it back, reads it on his one line', () => {
    duty({ [SAT]: 0.5 }, DUTY, [HEX, OUTLAW, RANGER]); move(MON); save('outlaw', { start: SAT }, undefined, [HEX, OUTLAW])
    expect(told(RANGER)).toEqual(['You were taken off, now Sat 18 Jul, so it earns OIL again · Outlaw'])
  })
  it('its Undo takes the line away and its Redo puts it back', () => {
    duty({ [SAT]: 0.5 }); move(MON); move(SAT); expect(globalUndo().ok).toBe(true); expect(NOTICES).toEqual([]); expect(globalRedo().ok).toBe(true); expect(three()).toEqual(all(BACK))
  })
})

/* HIS RULING (30 Dec 26, "A", question 19) — ask him before changing it */
describe('put back on the programme, filed under Unavailable, or its days or kind changed: the line says how the OIL stands (his D4768, by each reader’s own OIL as D4766 has it)', () => {
  const PUT = 'Back on the programme, so it earns OIL again · Saber', PUT_INFO = 'Back on the programme, but info only, so it earns no OIL · Saber', PUT_BARE = 'Back on the programme · Saber'
  const FILED = 'Filed under Unavailable, and it earns OIL again · Saber', FILED_BARE = 'Filed under Unavailable · Saber'
  const OTHER = { type: 'Other', start: SAT, title: 'Base visit' }
  const acc = (to: string, more?: (r: any) => void): string[][] => { byHand(r => { r.acc = to; more?.(r) }); return three() }
  const move = (start: string, end = ''): string[][] => { save('saber', { start, end }); return three() }
  const kind = (type: string): string[][] => { save('saber', { type }); return three() }
  it('rejected and put back: it earns again, to those in it and whoever filed it, never whoever did it; the reject itself stays short', () => {
    duty({ [SAT]: 0.5 }); expect(acc('r')).toEqual(all('Taken off the programme · Saber')); expect(acc('g')).toEqual(all(PUT)); expect(readers()).toEqual([HEX, OUTLAW, RANGER].sort())
    expect(NOTICES.map(n => lineOpens(n, 'in' as never)), 'a tap opens the input').toEqual(NOTICES.map(() => 'inputs'))
    duty({ [SAT]: 0.5 }, DUTY, [HEX, SABER]); acc('r'); acc('g'); expect([told(HEX), readers()]).toEqual([[PUT], [HEX, RANGER].sort()])
  })
  it('moved to a working day, rejected there, moved back and put back: his last word on it is right (the re-walk’s find 10)', () => {
    duty({ [SAT]: 0.5 }); expect(move(MON)).toEqual(all('Now Mon 20 Jul, which earns no OIL · Saber')); acc('r')
    expect(move(SAT)).toEqual(all('Now Sat 18 Jul · Saber')); expect(acc('g')).toEqual(all(PUT))
  })
  it('still marked info only: it says so; the mark then off: it earns again', () => {
    duty({ [SAT]: 0.5 }); mark(true); acc('r'); expect(acc('g')).toEqual(all(PUT_INFO)); expect(mark(false)).toEqual([OFF])
  })
  it('it earns none for any other reason: the short line — a No, not answered, a working day, a kind that earns none, still cancelled, OIL Earn’s switch', () => {
    for (const ans of [{ [SAT]: 0 }, undefined]) { duty(ans); acc('r'); expect(acc('g')).toEqual(all(PUT_BARE)); mark(true); acc('r'); expect(acc('g')).toEqual(all(PUT_BARE)) }
    duty({ [SAT]: 0.5 }); move(MON); acc('r'); expect(acc('g')).toEqual(all(PUT_BARE))
    duty({ [SAT]: 0.5 }); byHand(r => { r.type = 'Personal' }); acc('r'); expect(acc('g')).toEqual(all(PUT_BARE))
    duty({ [SAT]: 0.5 }); byHand(r => { r.cx = true }); acc('r'); expect(acc('g')).toEqual(all(PUT_BARE))
    duty({ [SAT]: 0.5 }); signInAs('saber'); setOilBlanket(5, true); acc('r'); expect(acc('g')).toEqual(all(PUT_BARE)); signInAs('saber'); setOilBlanket(5, false)
  })
  it('one person switched off reads the short line, the others and its filer the longer one; one switched on alone under a No the other way round', () => {
    duty({ [SAT]: 0.5 }); tap(HEX); acc('r'); expect(acc('g')).toEqual([[PUT_BARE], [PUT], [PUT]])
    duty({ [SAT]: 0 }); tap(HEX); acc('r'); expect(acc('g')).toEqual([[PUT], [PUT_BARE], [PUT]])
    mark(true); acc('r'); expect(acc('g')).toEqual([[PUT_INFO], [PUT_BARE], [PUT_INFO]])
  })
  it('with an answer given in that save: as before where none stood; both where a day of it had earned', () => {
    duty(); acc('r'); expect(acc('g', r => { r.oil = { [SAT]: 0.5 } })).toEqual(all('OIL answered: Yes, back on the programme · Saber'))
    duty({ [SAT]: 0.5 }); acc('r'); byHand(r => { r.endDate = 'Jul 19' }); expect(acc('g', r => { r.oil = { [SAT]: 0.5, [SUN]: 0 } })).toEqual(all('Back on the programme, so it earns OIL again, OIL answered · Saber'))
  })
  it('un-cancelled and put back in one save: said once', () => {
    duty({ [SAT]: 0.5 }); byHand(r => { r.cx = true; r.acc = 'r' }); byHand(r => { delete r.cx; r.acc = 'g' }); expect(told(HEX)[0]!.match(/earns OIL again/g)).toHaveLength(1)
  })
  it('rejected, then filed under Unavailable: it earns there too (D804); straight from the programme, or taken out of it: the short line', () => {
    duty({ [SAT]: 0.5 }, OTHER); acc('r'); expect(acc('u')).toEqual(all(FILED))
    expect(acc('g')).toEqual(all('Taken out of Unavailable · Saber')); expect(acc('u'), 'it earned all along').toEqual(all(FILED_BARE)); expect(acc('r')).toEqual(all('Taken out of Unavailable · Saber'))
    mark(true); expect(acc('u')).toEqual(all('Filed under Unavailable, but info only, so it earns no OIL · Saber'))
    duty({ [SAT]: 0 }, OTHER); acc('r'); expect(acc('u')).toEqual(all(FILED_BARE))
    duty({ [SAT]: 0.5 }, OTHER); mark(true); expect(acc('u'), 'straight from the programme, marked: it earned none already').toEqual(all(FILED_BARE))
  })
  it('one switched on alone under a No: a working day, or a kind that earns none, ends his OIL and says so, to him and its filer', () => {
    const off = 'Now Mon 20 Jul · Saber', none = 'Now Mon 20 Jul, which earns no OIL · Saber'
    duty({ [SAT]: 0 }); tap(HEX); expect(move(MON)).toEqual([[none], [off], [none]])
    duty({ [SAT]: 0 }); tap(HEX); expect(kind('Personal')).toEqual([['Duty changed to Personal, which earns no OIL · Saber'], ['Duty changed to Personal · Saber'], ['Duty changed to Personal, which earns no OIL · Saber']])
    duty({ [SAT]: 0 }); expect(move(MON), 'nobody on').toEqual(all(off))
    duty({ [SAT]: 0 }); tap(HEX); mark(true); expect(move(MON), 'marked: it earned none already').toEqual(all(off))
  })
  it('one who earns on one day of a run alone, that day gone: he reads it, the others and its filer the date (the re-walk’s find 13)', () => {
    duty({ [SAT]: 1, [SUN]: 1 }, TWO); tap(HEX); expect(move(SAT)).toEqual([['Now Sat 18 Jul, which earns no OIL · Saber'], ['Now Sat 18 Jul · Saber'], ['Now Sat 18 Jul · Saber']])
    /* (D4863: the others earn on, so his ending says so; before, "which earns no OIL") */
    duty({ [SAT]: 1, [SUN]: 1 }, TWO, [HEX, OUTLAW, RANGER]); tap(RANGER); expect(move(SAT), 'whoever filed it, named in it, his own ended').toEqual([['Now Sat 18 Jul · Saber'], ['Now Sat 18 Jul · Saber'], ['Now Sat 18 Jul, which earns OIL for others, not you · Saber']])
    expect(move(SUN), 'and his own come back, though the others earned all along').toEqual([['Now Sun 19 Jul · Saber'], ['Now Sun 19 Jul · Saber'], ['Now Sun 19 Jul, so it earns OIL again · Saber']])
  })
  it('a new date whose answer is still waited for says nothing of OIL', () => {
    duty({ [SAT]: 0 }); tap(HEX); byHand(r => { r.date = 'Jul 25' }); expect(three()).toEqual(all('Now Sat 25 Jul · Saber'))
  })
  it('one switched off under a Yes, moved off its day: D4762’s line, to everyone it names, as before', () => {
    duty({ [SAT]: 0.5 }); tap(HEX); expect(move(MON)).toEqual(all('Now Mon 20 Jul, which earns no OIL · Saber'))
  })
  it('its hours changed alone, or its people, never say it', () => {
    duty({ [SAT]: 0 }); tap(HEX); save('saber', { sTime: '08:00' }); expect(three().flat().some(x => /OIL/.test(x))).toBe(false)
    save('saber', {}, undefined, [OUTLAW]); expect(three().flat().some(x => /OIL/.test(x))).toBe(false)
  })
  it('its Undo takes the line away and its Redo puts it back; the save check lets it through', () => {
    duty({ [SAT]: 0.5 }); acc('r'); acc('g'); expect(globalUndo().ok).toBe(true); expect(three().flat()).not.toContain(PUT); expect(globalRedo().ok).toBe(true); expect(three()).toEqual(all(PUT))
  })
})

describe('what the stopped code reads of 30 Dec 26 found (the sheet, finds 17 to 22)', () => {
  const FRI = '2026-07-17', tap = (di: number, ...ps: string[]) => { signInAs('saber'); for (const p of ps) toggleOilPerson(di, p, `i:${iid()}`) }
  const three = () => [told(HEX), told(OUTLAW), told(RANGER)]
  it('the count at the line’s end never hides the OIL: put back, its days and its kind changed and a day answered in one save', () => {
    duty({ [SAT]: 1 }, { ...TWO, end: '' }); byHand(r => { r.acc = 'r' })
    save('saber', { type: 'Meeting', title: 'Brief', end: SUN }, { [SAT]: 1, [SUN]: 0 })
    for (const lines of three()) expect(lines[0]).toMatch(/^Now Sat 18 Jul – Sun 19 Jul, back on the programme, so it earns OIL again, OIL answered, and \d more changes? · Saber$/)
  })
  it('the only one it earned for, taken off by the save that moves it: whoever filed it reads that it earns none', () => {
    duty({ [SAT]: 0 }); tap(5, HEX); save('saber', { start: FRI }, undefined, [OUTLAW])
    expect(three()).toEqual([['You were taken off · Saber'], ['Now Fri 17 Jul, Hex taken off · Saber'], ['Now Fri 17 Jul, which earns no OIL, Hex taken off · Saber']])
  })
  it('…the same with ALL AVAIL taken off, one of the crowd behind it switched on alone', () => {
    duty({ [SAT]: 0 }, DUTY, [AVAIL, OUTLAW]); tap(5, HEX); save('saber', { start: FRI }, undefined, [OUTLAW])
    expect(told(RANGER)).toEqual(['Now Fri 17 Jul, which earns no OIL, ALL AVAIL taken off · Saber'])
  })
  it('whoever filed it, taken off or put in by the save that changes its days, while it earns for the others all along: nothing of how it stands; an answer that save gave is told to him (D4762)', () => {
    duty({ [SAT]: 1, [SUN]: 1 }, TWO, [HEX, OUTLAW, RANGER]); save('outlaw', { end: '' }, undefined, [HEX, OUTLAW])
    expect([told(HEX), told(RANGER)]).toEqual([['Now Sat 18 Jul, Ranger taken off · Outlaw'], ['You were taken off · Outlaw']])
    duty({ [SAT]: 0.5 }, DUTY, [HEX, OUTLAW, RANGER]); save('outlaw', { start: SAT2 }, { [SAT2]: 0.5 }, [HEX, OUTLAW])
    expect(told(RANGER)).toEqual(['You were taken off, OIL answered: Yes · Outlaw'])
    duty({ [SAT]: 1, [SUN]: 1 }, TWO); save('saber', { end: '' }, undefined, [HEX, OUTLAW, RANGER])
    expect(told(RANGER)).toEqual(['You were added · Saber'])
  })
  it('moved to the next Saturday, answered the same again: the answer is told to all (D4762); a plain No says by itself that it ended for the one switched on alone (D4768, reading 5), and a Yes given in that save is no Yes kept, so never "again" (D4767)', () => {
    duty({ [SAT]: 0 }); tap(5, HEX); save('saber', { start: SAT2 }, { [SAT2]: 0 })
    expect(three()).toEqual(['Now Sat 25 Jul, OIL answered: No · Saber', 'Now Sat 25 Jul, OIL answered: No · Saber', 'Now Sat 25 Jul, OIL answered: No · Saber'].map(w => [w]))
    duty({ [SAT]: 0.5 }); tap(5, HEX); save('saber', { start: SAT2 }, { [SAT2]: 0.5 })
    expect(three()).toEqual(['Now Sat 25 Jul, OIL answered: Yes · Saber', 'Now Sat 25 Jul, OIL answered: Yes · Saber', 'Now Sat 25 Jul, OIL answered: Yes · Saber'].map(w => [w]))
  })
  it('a rejected Other made an overseas duty stands under Unavailable, and the line says so', () => {
    duty({ [SAT]: 1 }, { type: 'Other', title: 'Range visit', allday: true, sTime: '', eTime: '', start: SAT }); byHand(r => { r.acc = 'r' })
    save('saber', { type: 'OD' }); expect(told(HEX)[0]).toMatch(/^Filed under Unavailable, and it earns OIL again/)
  })
  /* Saber, the master admin, may have 149's schedule picked while his Inputs page is still 142's */
  for (const pick of ['u142', 'u149']) {
    const picked = (over: Record<string, unknown>) => {
      signInAs('saber'); if (pick !== 'u142') enterSquadron(pick, false, true)
      expect(UNIT, 'the premise').toBe(pick); NOTICES.length = 0
      expect(commitInput(the(), { ...draftOf(the()), ...over }, idsOf(the()).map(String))).toBe(true)
    }
    it(`by the switches of the input’s own squadron, with ${pick}’s schedule picked`, () => {
      duty({ [SAT]: 0.5 }); tap(5, HEX); picked({ start: FRI }); picked({ start: SAT })
      expect(three()).toEqual([['Now Sat 18 Jul · Saber'], ['Now Sat 18 Jul, so it earns OIL again · Saber'], ['Now Sat 18 Jul, so it earns OIL again · Saber']])
      duty({ [SAT]: 0 }); tap(5, HEX); picked({ start: FRI })
      expect(three()).toEqual([['Now Fri 17 Jul, which earns no OIL · Saber'], ['Now Fri 17 Jul · Saber'], ['Now Fri 17 Jul, which earns no OIL · Saber']])
    })
    it(`the crowd behind ALL AVAIL is the input’s own squadron’s, with ${pick}’s schedule picked`, () => {
      duty({ [SAT]: 0 }, DUTY, [AVAIL]); tap(5, HEX, RANGER); picked({ start: FRI }); expect(told(RANGER)).toEqual(['Now Fri 17 Jul, which earns no OIL · Saber'])
      picked({ start: SAT }); expect(told(RANGER)).toEqual(['Now Sat 18 Jul, so it earns OIL again · Saber'])
      /* (D4863: he reads that it earns others again; before, the date alone) */
      tap(5, RANGER); picked({ start: FRI }); picked({ start: SAT }); expect(told(RANGER), 'behind it, and it earns him none').toEqual(['Now Sat 18 Jul, so it earns OIL again for others, not you · Saber'])
    })
    it(`another squadron’s own "No OIL earned" is no matter of this input’s, with ${pick}’s schedule picked`, () => {
      signInAs('kestrel'); expect(UNIT, 'the premise').toBe('u149'); setOilBlanket(5, true)
      duty({ [SAT]: 0.5 }); picked({ start: FRI }); picked({ start: SAT })
      expect(three()).toEqual([HEX, OUTLAW, RANGER].map(() => ['Now Sat 18 Jul, so it earns OIL again · Saber']))
    })
  }
})

/* THE ONE RULE (the plan docs/superpowers/plans/2026-12-29-info-only-bell-plan.md, "The design"): the true before, the answers truly given,
   and one body that picks the words. The first six are what two blind reads of 30 Dec 26 found (the sheet's cause; D4766, D4767, D4768) */
describe('several things changed in one save: each reader’s own OIL before and after, and the answers that save gave', () => {
  const FRI = '2026-07-17', DAY1 = { ...TWO, end: '' }
  const tapOn = (di: number, ...ps: string[]) => { signInAs('saber'); for (const p of ps) toggleOilPerson(di, p, `i:${iid()}`) }
  const three = () => [told(HEX), told(OUTLAW), told(RANGER)]
  const same = (w: string) => [[w], [w], [w]]
  const free = (): string[] => { const w = inpWin(the())!, mine = new Set(idsOf(the()).map(String)); return HOOKS.oilSentinel(SAT, [w[0], w[1]], DAYS[5]).map(String).filter(p => !mine.has(p)) }
  /** one of those behind its ALL AVAIL who is nobody else here */
  const someone = (): string => free().find(p => ![RANGER, OUTLAW, SABER, HEX].includes(p))!
  /** every one behind its ALL AVAIL but these tapped off on the Saturday, written straight in: sixty taps would say no more */
  const allOff = (...but: string[]) => { Object.assign(DAYS[5] as any, { oild: { people: Object.fromEntries(free().filter(p => !but.includes(p)).map(p => [`${p}|i:${iid()}`, 'deny'])) } }) }

  it('his only earning day lost beside an answer that is not a plain No: he reads both, the others the answer (D4768)', () => {
    duty({ [SAT]: 1, [SUN]: 1 }, TWO); tapOn(6, HEX)
    const over = { start: SUN, end: SAT2 }, q = oilGate({ ...draftOf(the()), ...over }, the(), [HEX, OUTLAW])
    expect(q, 'the premise: asked of both days').toMatchObject({ kind: 'ask', plan: [{ iso: SUN }, { iso: SAT2 }] })
    save('saber', over, { [SUN]: 1, [SAT2]: 0 }); const run = 'Now Sun 19 Jul – Sat 25 Jul'
    expect(three()).toEqual([[run + ', which earn no OIL, OIL answered · Saber'], [run + ', OIL answered · Saber'], [run + ', OIL answered · Saber']])
  })
  it('…one switched on alone under a No, moved to a Sunday answered Yes where OIL Earn stops everyone: the answer first, then "but" (D4768, reading 5)', () => {
    duty({ [SAT]: 0 }); tapOn(5, HEX); signInAs('saber'); setOilBlanket(6, true); save('saber', { start: SUN }, { [SUN]: 0.5 })
    /* (D4863: a Yes told to anyone it earns nothing says so, Outlaw too, whom it never earned any; before, he read "Now Sun 19 Jul, OIL answer changed to Yes") */
    const both = 'OIL answer changed to Yes, but now Sun 19 Jul, which earns no OIL · Saber'
    expect(three()).toEqual([[both], [both], [both]])
  })
  it('one behind ALL AVAIL switched on alone under a No, the duty made a Personal: whoever filed it reads that it earns none', () => {
    duty({ [SAT]: 0 }, DUTY, [OUTLAW, AVAIL]); tapOn(5, someone()); save('saber', { type: 'Personal' })
    expect([told(OUTLAW), told(RANGER)]).toEqual([['Duty changed to Personal · Saber'], ['Duty changed to Personal, which earns no OIL · Saber']])
  })
  it('…the same where that save adds him by name', () => {
    duty({ [SAT]: 0 }, DUTY, [OUTLAW, AVAIL]); const who = someone(); tapOn(5, who); save('saber', { type: 'Personal' }, undefined, [OUTLAW, AVAIL, who])
    expect(told(who)).toEqual(['You were added · Saber'])
    expect(told(OUTLAW)[0]).not.toMatch(/OIL/); expect(told(RANGER)[0]).toMatch(/^Duty changed to Personal, which earns no OIL, .+ added · Saber$/)
  })
  it('…on a week not on screen; and on the week on screen while 149’s schedule is picked', () => {
    duty({ [SAT2]: 0 }, { ...DUTY, start: SAT2 }, [OUTLAW, AVAIL]); const here = CURWEEK
    signInAs('saber'); loadWeek('20/07/2026'); const w = inpWin(the())!
    const who = HOOKS.oilSentinel(SAT2, [w[0], w[1]], DAYS[5]).map(String).find(p => ![RANGER, OUTLAW, SABER, HEX].includes(p))!
    toggleOilPerson(5, who, `i:${iid()}`); loadWeek(here); save('saber', { type: 'Personal' }, undefined, [OUTLAW, AVAIL, who])
    expect(told(RANGER)[0], 'not on screen').toMatch(/^Duty changed to Personal, which earns no OIL, .+ added · Saber$/)
    duty({ [SAT]: 0 }, DUTY, [OUTLAW, AVAIL]); const him = someone(); tapOn(5, him)
    signInAs('saber'); enterSquadron('u149', false, true); expect(UNIT, 'the premise').toBe('u149'); NOTICES.length = 0
    expect(commitInput(the(), { ...draftOf(the()), type: 'Personal' }, [OUTLAW, AVAIL, him])).toBe(true)
    expect(told(RANGER)[0], '149’s picked').toMatch(/^Duty changed to Personal, which earns no OIL, .+ added · Saber$/)
  })
  it('back from the Friday with longer hours, which drop the old Yes, and a Yes given afresh: the answer, never "again" (D4767)', () => {
    for (const over of [{ allday: true, sTime: '', eTime: '' }, { eTime: '17:00' }]) {
      duty({ [SAT]: 0.5 }); save('saber', { start: FRI }); expect(three()).toEqual(same('Now Fri 17 Jul, which earns no OIL · Saber'))
      const q = oilGate({ ...draftOf(the()), start: SAT, ...over }, the(), [HEX, OUTLAW])
      expect(q, 'the premise: asked again, nothing standing').toMatchObject({ kind: 'ask', prev: {}, plan: [{ iso: SAT, amt: 1 }] })
      save('saber', { start: SAT, ...over }, { [SAT]: 1 }); const at = over.eTime === '17:00' ? ' 09:00–17:00' : ' all day'
      expect(three()).toEqual(same(`Now Sat 18 Jul${at}, OIL answered: Yes · Saber`))
    }
  })
  it('a rejected duty made a meeting with longer hours and answered Yes afresh, a cancel or the info mark taken off the same way: the answer, never "again" as well; where it stands is not counted (D815, D4765, D4768)', () => {
    duty({ [SAT]: 0.5 }); byHand(r => { r.acc = 'r' }); save('saber', { type: 'Meeting', allday: true, sTime: '', eTime: '' }, { [SAT]: 1 })
    expect(the().acc, 'the premise: back on the programme').not.toBe('r')
    expect(three()).toEqual(same('Now all day, OIL answered: Yes, back on the programme, and 1 more change · Saber'))
    const longer = (r: any) => { r.allday = true; delete r.oil; r.oil = mergeOil(r, { [SAT]: 1 }) }
    duty({ [SAT]: 0.5 }); byHand(r => { r.cx = true }); byHand(r => { delete r.cx; longer(r) })
    expect(three()).toEqual(same('Now all day, OIL answered: Yes, un-cancelled · Saber'))
    duty({ [SAT]: 0.5 }); byHand(r => { r.info = true }); byHand(r => { delete r.info; longer(r) })
    expect(three()).toEqual(same('Now all day, OIL answered: Yes · Saber'))
  })
  it('Saturday’s kept Yes handed back beside the Sunday’s answer, as the window’s question does with every day, or the Sunday alone, as "Answer…" does: both are said', () => {
    for (const oil of [{ [SAT]: 1, [SUN]: 0 }, { [SUN]: 0 }] as Ans[]) {
      duty({ [SAT]: 1 }, DAY1); save('saber', { start: MON }); save('saber', { start: SAT, end: SUN }, oil)
      expect(three()).toEqual(same('Now Sat 18 Jul – Sun 19 Jul, so it earns OIL again, OIL answered · Saber'))
    }
  })
  it('a duty rejected on the Friday, retyped onto Saturday and Sunday with only the Sunday answered: the Saturday kept says it earns again; that it is back on the programme is not counted (D4768)', () => {
    duty({ [SAT]: 1 }, DAY1); save('saber', { start: FRI }); byHand(r => { r.acc = 'r' }); save('saber', { type: 'Meeting', start: SAT, end: SUN }, { [SUN]: 0 })
    expect(three()).toEqual(same('Now Sat 18 Jul – Sun 19 Jul, so it earns OIL again, OIL answered, back on the programme, and 1 more change · Saber'))
  })
  it('one taken off by name who is then free behind its ALL AVAIL still earns: whoever filed it reads nothing of the OIL', () => {
    duty({ [SAT]: 0.5 }, DUTY, [HEX, AVAIL]); allOff(); save('saber', { type: 'Meeting', sTime: '08:00' }, undefined, [AVAIL])
    expect(told(RANGER)).toEqual(['Now 08:00–10:00, Hex taken off, and 1 more change · Saber'])
    expect(free(), 'the premise: he stands behind it now').toContain(HEX)
  })
  it('the only one who earns added or taken off, by name or from behind ALL AVAIL, by the save that changes the date or the kind', () => {
    const AWAY = 'Now Fri 17 Jul, which earns no OIL', NONE = 'Duty changed to Personal, which earns no OIL', HOME = 'Now Sat 18 Jul, so it earns OIL again'
    /** Ranger, who filed it, reads of this save, which leaves these people */
    const his = (over: Record<string, unknown>, list: string[]): string[] => { save('saber', over, undefined, list); return told(RANGER) }
    duty({ [SAT]: 0 }); tapOn(5, HEX); expect(his({ type: 'Personal' }, [OUTLAW])).toEqual([`${NONE}, Hex taken off · Saber`])
    duty({ [SAT]: 0 }, DUTY, [AVAIL, OUTLAW]); tapOn(5, someone()); expect(his({ type: 'Personal' }, [OUTLAW])).toEqual([`${NONE}, ALL AVAIL taken off · Saber`])
    duty({ [SAT]: 0 }, DUTY, [AVAIL, OUTLAW]); tapOn(5, HEX); expect(his({ start: FRI }, [AVAIL, OUTLAW, HEX]), 'behind it, then by name').toEqual([`${AWAY}, Hex added · Saber`])
    duty({ [SAT]: 0.5 }, DUTY, [OUTLAW]); tapOn(5, OUTLAW); save('saber', { start: FRI }); expect(his({ start: SAT }, [OUTLAW, HEX])).toEqual([`${HOME}, Hex added · Saber`])
    duty({ [SAT]: 0.5 }, DUTY, [OUTLAW]); tapOn(5, OUTLAW); save('saber', { start: FRI }); expect(his({ start: SAT }, [OUTLAW, AVAIL])).toEqual([`${HOME}, ALL AVAIL added · Saber`])
  })
  it('its hours alone moved to where the only one who earns, from behind ALL AVAIL, is busy: nothing of the OIL, as built (his to answer, the plan’s third question)', () => {
    filed('ranger', [HEX], { type: 'Meeting', start: SAT, sTime: '14:00', eTime: '15:00' }); duty({ [SAT]: 0 }, DUTY, [OUTLAW, AVAIL]); tapOn(5, HEX)
    expect(free(), 'the premise: he stands behind it').toContain(HEX); save('saber', { sTime: '14:00', eTime: '15:00' }); expect(free(), 'and now does not').not.toContain(HEX)
    expect(told(RANGER)).toEqual(['Now 14:00–15:00 · Saber'])
  })
  it('everybody in it replaced by the save that moves it, away or back: away, whoever filed it reads that it earns none (D4762, D4768); back, nothing of how it stands, nor where a command keeps the old answer; who was taken off is not counted (D4663)', () => {
    duty({ [SAT]: 0 }, DUTY, [HEX]); tapOn(5, HEX); save('saber', { start: FRI }, undefined, [OUTLAW]); expect(told(RANGER)).toEqual(['Now Fri 17 Jul, which earns no OIL, Outlaw added, Hex taken off · Saber'])
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); save('saber', { start: FRI }); save('saber', { start: SAT }, undefined, [OUTLAW]); expect(told(RANGER)).toEqual(['Now Sat 18 Jul, Outlaw added, and 1 more change · Saber'])
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); save('saber', { start: FRI }); byHand(r => { r.date = 'Jul 18'; r.people = [{ p: OUTLAW }] })
    expect([the().oil, told(RANGER)]).toEqual([{ [SAT]: 0.5 }, ['Now Sat 18 Jul, OIL answered: Yes, Outlaw added, Hex taken off · Saber']])
  })
  it('the same Yes given again on the same Saturday with new hours is no news; a time changed on the schedule’s row is no new answer', () => {
    duty({ [SAT]: 0.5 }); save('saber', { eTime: '17:00' }, { [SAT]: 1 }); expect(three()).toEqual(same('Now 09:00–17:00 · Saber'))
    duty({ [SAT]: 0.5 }); save('saber', { start: FRI }); signInAs('saber')
    expect(commitInput(the(), { ...draftOf(the()), eTime: '17:00' }, [HEX, OUTLAW], { sched: true })).toBe(true)
    expect(the().oil, 'the premise: the Yes stands at its new amount').toEqual({ [SAT]: 1 })
    save('saber', { start: SAT }); expect(three()).toEqual(same('Now Sat 18 Jul, so it earns OIL again · Saber'))
  })
  it('a scheduler taken off with someone he had added, by the save that brings back a kept Yes and answers another day: all four parts, no count (D4668)', () => {
    filed('saber', [SABER, HEX, OUTLAW, TALLY], DAY1); save('saber', {}, { [SAT]: 1 }); save('outlaw', { start: MON })
    save('outlaw', { start: SAT, end: SUN }, { [SUN]: 0 }, [HEX, OUTLAW])
    expect(told(SABER)).toEqual(['You were taken off, now Sat 18 Jul – Sun 19 Jul, so it earns OIL again, OIL answered, Tally taken off · Outlaw'])
  })
})

/* THE TWO ROADS THAT WERE LEFT (30 Dec 26, two blind reads and the breaker's walk; the same plan, "Why two roads were left"): an ending
   dropped because no place was found for its words, and an answer truly given dropped because it says the same as the old one */
describe('no news of the OIL is dropped: every ending has its place, every answer given is told, and the count hides none of it', () => {
  const FRI = '2026-07-17', ONE = { ...TWO, end: '' }, tapOn = (di: number, ...ps: string[]) => { signInAs('saber'); for (const p of ps) toggleOilPerson(di, p, `i:${iid()}`) }
  const three = () => [told(HEX), told(OUTLAW), told(RANGER)], same = (w: string) => [[w], [w], [w]]
  /** this done while the day's "No OIL earned" is on */
  const stopped = (di: number, fn: () => void): void => { signInAs('saber'); setOilBlanket(di, true); fn(); signInAs('saber'); setOilBlanket(di, false) }

  it('the only one who earns, taken off by the save that makes it another kind that can earn: whoever filed it reads that it earns none (D4768)', () => {
    duty({ [SAT]: 0 }); tapOn(5, HEX); save('saber', { type: 'Meeting' }, undefined, [OUTLAW])
    expect(three()).toEqual([['You were taken off · Saber'], ['Hex taken off, Duty changed to Meeting · Saber'], ['Duty changed to Meeting, which earns no OIL, Hex taken off · Saber']])
    duty({ [SAT]: 0 }, DUTY, [OUTLAW, AVAIL]); tapOn(5, HEX); save('saber', { type: 'CSE' }, undefined, [OUTLAW])
    expect(told(RANGER), 'a course cannot keep ALL AVAIL').toEqual(['Duty changed to CSE, which earns no OIL, filed under Unavailable, ALL AVAIL taken off · Saber'])
    duty({ [SAT]: 0 }); tapOn(5, HEX); save('saber', { type: 'Meeting', sTime: '08:00', title: 'Brief' }, undefined, [OUTLAW])
    expect(told(RANGER), 'with its hours and its title').toEqual(['Now 08:00–10:00, Duty changed to Meeting, which earns no OIL, Hex taken off, and 1 more change · Saber'])
  })
  it('a course can earn and is asked about; a Personal earns none', () => {
    duty({ [SAT]: 0.5 }); save('saber', { type: 'CSE' }); expect(three()).toEqual(same('Filed under Unavailable, Duty changed to CSE · Saber')); expect(the().oil, 'the premise: its Yes stands').toEqual({ [SAT]: 0.5 })
    save('saber', { start: FRI }); expect(three()).toEqual(same('Now Fri 17 Jul, which earns no OIL · Saber')); save('saber', { start: SAT }); expect(three()).toEqual(same('Now Sat 18 Jul, so it earns OIL again · Saber'))
    save('saber', { type: 'Personal' }); expect(three()).toEqual(same('CSE changed to Personal, which earns no OIL, taken out of Unavailable · Saber'))
  })
  it('a kept Yes that earns again beside a first Yes for another day: both are said (D4767)', () => {
    const run = 'Now Sat 18 Jul – Sat 25 Jul'
    stopped(5, () => {
      duty({ [SAT]: 1, [SUN]: 1 }, TWO); save('saber', { end: '' }); expect(three(), 'the premise').toEqual(same('Now Sat 18 Jul, which earns no OIL · Saber'))
      save('saber', { end: SAT2 }, { [SAT2]: 1 }); expect(three()).toEqual(same(`${run}, so it earns OIL again, OIL answered: Yes · Saber`))
    })
    duty({ [SAT]: 1 }, ONE); save('saber', { start: SUN }, { [SUN]: 1 }); tapOn(6, HEX)
    save('saber', { start: SAT, end: SAT2 }, { [SAT]: 1, [SUN]: 1, [SAT2]: 1 })
    expect(three(), 'only his own had stopped').toEqual([[`${run}, so it earns OIL again, OIL answered: Yes · Saber`], [`${run}, OIL answered: Yes · Saber`], [`${run}, OIL answered: Yes · Saber`]])
  })
  it('…the same with the switch of OIL_OPEN the other way: a kept answer that earns again is enough either way', () => {
    OIL_OPEN.keptYesOnly = false
    try {
      stopped(5, () => {
        duty({ [SAT]: 1, [SUN]: 1 }, TWO); save('saber', { end: '' }); save('saber', { start: SUN, end: SAT2 }, { [SAT2]: 1 })
        expect(three()).toEqual(same('Now Sun 19 Jul – Sat 25 Jul, so it earns OIL again, OIL answered: Yes · Saber'))
      })
    } finally { OIL_OPEN.keptYesOnly = true }
  })
  it('a Yes that earned nobody ends by the very move that brings back one switched on alone under a kept No: "again" to him and whoever filed it, the ending to the others (D4769)', () => {
    const none = 'Now Sat 18 Jul, which earns no OIL · Saber', again = 'Now Sat 18 Jul, so it earns OIL again · Saber'
    /** what Hex, Outlaw, Tally and Ranger, who filed it, read of the move back */
    const back = (): string[][] => {
      duty({ [SAT]: 0 }, DUTY, [HEX, OUTLAW, TALLY]); tapOn(5, HEX); expect(people(), 'the premise: he alone is on').toEqual(['allow'])
      stopped(6, () => {
        save('saber', { start: SUN }, { [SUN]: 0.5 }); expect(told(HEX), 'the premise: a Yes that earns him nothing').toEqual(['OIL answer changed to Yes, but now Sun 19 Jul, which earns no OIL · Saber'])
        expect(oilGate({ ...draftOf(the()), start: SAT }, the(), [HEX, OUTLAW, TALLY]).kind, 'the premise: nothing is asked').toBe('none'); save('saber', { start: SAT })
      })
      expect(the().oil, 'the premise: the No stands').toEqual({ [SAT]: 0, [SUN]: 0.5 }); return [told(HEX), told(OUTLAW), told(TALLY), told(RANGER)]
    }
    expect(back()).toEqual([[again], [none], [none], [again]])
  })
  it('the same No, or the same Yes, given for a day it did not ask about: told, to those in it and whoever filed it (D4762)', () => {
    for (const [v, w] of [[0, 'No'], [0.5, 'Yes']] as const) {
      duty({ [SAT]: v }); save('saber', { start: SUN }, { [SUN]: v }); expect(three()).toEqual(same(`Now Sun 19 Jul, OIL answered: ${w} · Saber`))
      expect(readers(), 'never whoever answered').toEqual([HEX, OUTLAW, RANGER].sort())
    }
  })
  it('all of them last told that it earns none, "No OIL earned" being on; moved to the next Saturday and answered Yes: their last word is right', () => {
    stopped(5, () => {
      duty({ [SAT]: 1, [SUN]: 1 }, TWO); save('saber', { end: '' }); expect(three(), 'the premise').toEqual(same('Now Sat 18 Jul, which earns no OIL · Saber'))
      save('saber', { start: SAT2, allday: false, sTime: '08:00', eTime: '12:00' }, { [SAT2]: 0.5 }); expect(three()).toEqual(same('Now Sat 25 Jul 08:00–12:00, OIL answered: Yes · Saber'))
    })
  })
  it('a plain answer that his own OIL goes against: the answer first, then "but" (D4768, reading 5)', () => {
    stopped(6, () => { duty({ [SAT]: 0.5 }); save('saber', { start: SUN }, { [SUN]: 0.5 }) })
    expect(three(), 'a Yes, and it earns none').toEqual(same('OIL answered: Yes, but now Sun 19 Jul, which earns no OIL · Saber'))
    const run = 'Sat 18 Jul – Sun 19 Jul', back = `OIL answered: No, but now ${run}, so it earns OIL again · Saber`
    duty({ [SAT]: 0 }, ONE); tapOn(5, HEX); save('saber', { start: FRI }); save('saber', { start: SAT, end: SUN }, { [SUN]: 0 })
    expect(three(), 'a No, and the one switched on alone earns').toEqual([[back], [`Now ${run}, OIL answered: No · Saber`], [back]])
  })
  it('…the same as a cancel, a reject or the info mark comes off, and on a new kind', () => {
    /** on alone under a No; this put on it; made a day longer; this taken off with a No for the new day: what Hex, Outlaw and Ranger read */
    const off = (on: (r: any) => void, un: (r: any) => void): string[][] => {
      duty({ [SAT]: 0 }, ONE); tapOn(5, HEX); byHand(on); byHand(r => { r.endDate = 'Jul 19' }); byHand(r => { un(r); r.oil = mergeOil(r, { [SUN]: 0 }) }); return three()
    }
    for (const [on, un, w, bare] of [
      [r => { r.cx = true }, r => { delete r.cx }, 'un-cancelled, so it earns OIL again', ', un-cancelled'],
      [r => { r.acc = 'r' }, r => { r.acc = 'g' }, 'back on the programme, so it earns OIL again', ', back on the programme'],
      [r => { r.info = true }, r => { delete r.info }, 'no longer info only, so it earns OIL again', ''],
    ] as [(r: any) => void, (r: any) => void, string, string][])
      expect(off(on, un)).toEqual([[`OIL answered: No, but ${w} · Saber`], [`OIL answered: No${bare} · Saber`], [`OIL answered: No, but ${w} · Saber`]])
    duty({ [SAT]: 0.5 }); tapOn(5, OUTLAW); save('saber', {}, { [SAT]: 0 }); tapOn(5, HEX); expect(people().sort(), 'the premise: Hex alone earns, and Outlaw would not under a Yes').toEqual(['allow', 'deny'])
    save('saber', { type: 'Meeting' }, { [SAT]: 0.5 }, [OUTLAW])
    expect(told(RANGER)).toEqual(['OIL answer changed to Yes, but Duty changed to Meeting, which earns no OIL, Hex taken off · Saber'])
  })
  it('a line saved before reads as it did: "but" is worked out from the order of its two parts, and theirs was the other one', () => {
    const read = (...what: NoticePart[]): string => noticeWords({ id: 'n', to: HEX, by: null, at: 0, iid: 'x', name: 'Duty', day: SAT, what }).what
    expect(read({ k: 'when', a: SUN, b: SUN, noil: true }, { k: 'oil', v: 'y' })).toBe('Now Sun 19 Jul, which earns no OIL, OIL answer changed to Yes')
    expect(read({ k: 'when', a: SAT, b: SUN, oil: 'again' }, { k: 'oil', v: 'n', first: true })).toBe('Now Sat 18 Jul – Sun 19 Jul, so it earns OIL again, OIL answered: No')
    expect(read({ k: 'when', a: SUN, b: SUN }, { k: 'add', who: [TALLY] }, { k: 'rem', who: [HEX] }), 'a line that tells nothing of the OIL keeps its two things and its count (D2521)').toBe('Now Sun 19 Jul, Tally added, and 1 more change')
  })
  it('whether it stands is not counted on a line that tells of the OIL, cancelled and taken off the programme too, though no save writes the OIL beside those two today', () => {
    const read = (...what: NoticePart[]): string => noticeWords({ id: 'n', to: HEX, by: null, at: 0, iid: 'x', name: 'Duty', day: SAT, what }).what
    const when: NoticePart = { k: 'when', a: SUN, b: SUN }, oil: NoticePart = { k: 'oil', v: 'n' }
    expect(read(when, oil, { k: 'cx', why: 'WX' }, { k: 'rmk' })).toBe('Now Sun 19 Jul, OIL answer changed to No, cancelled — WX, and 1 more change')
    expect(read(when, oil, { k: 'off' }, { k: 'rmk' })).toBe('Now Sun 19 Jul, OIL answer changed to No, taken off the programme, and 1 more change')
  })
  it('a scheduler in the duty, or who only filed it, reads who was taken off beside a new date and an answer: someone he had added, or ALL AVAIL (D4663)', () => {
    for (const him of [[SABER], []]) for (const [off, w] of [[TALLY, 'Tally'], [AVAIL, 'ALL AVAIL']] as const) for (const [v, says] of [[0, 'OIL answer changed to No'], [0.5, 'OIL answered: Yes']] as const) {
      filed('saber', [...him, HEX, OUTLAW, off], DUTY); save('saber', {}, { [SAT]: 0.5 }); save('outlaw', { start: SAT2 }, { [SAT2]: v }, [...him, HEX, OUTLAW])
      expect(told(SABER), `${him.length ? 'in it' : 'filed it'}, ${w}`).toEqual([`Now Sat 25 Jul, ${says}, ${w} taken off · Outlaw`])
    }
    filed('ranger', [HEX, OUTLAW], DUTY); added('saber', [SABER, TALLY]); save('saber', {}, { [SAT]: 0.5 }); save('outlaw', { start: SAT2, remarks: 'bring charts' }, { [SAT2]: 0 }, [HEX, OUTLAW, SABER])
    expect(told(SABER), 'in it, filed by another; what is left is counted').toEqual(['Now Sat 25 Jul, OIL answer changed to No, Tally taken off, and 1 more change · Outlaw'])
  })
  it('an Other filed under Unavailable, or taken out of it, by the save that moves it and answers it: the line says so (D815)', () => {
    const OTHER = { type: 'Other', start: SAT, title: 'Base visit' }, moved = (to: string) => (r: any): void => { r.acc = to; r.date = 'Jul 19'; r.oil = mergeOil(r, { [SUN]: 0 }) }
    duty({ [SAT]: 0.5 }, OTHER); byHand(moved('u')); expect(three()).toEqual(same('Now Sun 19 Jul, OIL answer changed to No, filed under Unavailable · Saber'))
    duty({ [SAT]: 0.5 }, OTHER); byHand(r => { r.acc = 'u' }); byHand(moved('g')); expect(three()).toEqual(same('Now Sun 19 Jul, OIL answer changed to No, taken out of Unavailable · Saber'))
  })
  it('everybody in it replaced by the save that ends its OIL: whoever filed it reads that it earns none (D4762)', () => {
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); save('saber', { start: FRI }, undefined, [OUTLAW])
    expect(three()).toEqual([['You were taken off · Saber'], ['You were added · Saber'], ['Now Fri 17 Jul, which earns no OIL, Outlaw added, Hex taken off · Saber']])
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); save('saber', { type: 'Personal' }, undefined, [OUTLAW])
    expect(told(RANGER)).toEqual(['Duty changed to Personal, which earns no OIL, Outlaw added, Hex taken off · Saber'])
  })
  it('a published version loaded back leaves a rejected duty rejected, and the bell silent; his Accept puts it back, and its line says how the OIL stands (D4885: a load puts no input on a day)', () => {
    duty({ [SAT]: 1 }, ONE); signInAs('saber'); resetSched(); setPage('editsched')
    const press = (attrs: Record<string, string>): void => {
      const b = document.createElement('button'); Object.assign(b.dataset, attrs); document.body.appendChild(b)
      try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { b.remove() }
    }
    Object.assign(signOf(5), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); setDayApproved(5, true); const rver = String(dayCurVer(5))
    press({ acc: 'x', accd: '5', acck: iid() }); expect(the().acc, 'the premise: rejected').toBe('r'); NOTICES.length = 0
    for (let i = 0; i < 2; i++) press({ restore: '5', rver })
    expect([the().acc, three()]).toEqual(['r', [[], [], []]])
    press({ acc: 'g', accd: '5', acck: iid() })
    expect([the().acc, readers()]).toEqual(['g', [HEX, OUTLAW, RANGER].sort()]); expect(three()).toEqual(same('Back on the programme, so it earns OIL again · Saber'))
  })
})

/* HIS SMALL FIX (D4769, 30 Dec 26; the same plan, "The small fix"): who reads that a Yes ended, an ending where everybody is replaced, and
   where an input went for whoever filed it and is put into it */
describe('a Yes that ends, by each reader’s own OIL; and where an input went (D4769)', () => {
  const FRI = '2026-07-17', OTHER = { type: 'Other', start: SAT, title: 'Base visit' }
  const tapOn = (di: number, ...ps: string[]) => { signInAs('saber'); for (const p of ps) toggleOilPerson(di, p, `i:${iid()}`) }
  const three = () => [told(HEX), told(OUTLAW), told(RANGER)]
  /** the row's own "→ Unavail", with this changed in the same command */
  const away = (more: (r: any) => void = () => {}) => (r: any): void => { r.acc = 'u'; more(r) }

  it('his page’s first case: the Sunday taken away, the one switched on for the Saturday earns on and reads the date alone, as does whoever filed it', () => {
    duty({ [SAT]: 0, [SUN]: 1 }, TWO); tapOn(5, HEX); save('saber', { end: '' })
    expect(three()).toEqual([['Now Sat 18 Jul · Saber'], ['Now Sat 18 Jul, which earns no OIL · Saber'], ['Now Sat 18 Jul · Saber']])
  })
  it('its third: the only one in it switched off, then replaced by the save that moves it, or makes it a kind that earns none: whoever filed it reads that the Yes ended', () => {
    for (const [over, says] of [[{ start: FRI }, 'Now Fri 17 Jul, which earns no OIL'], [{ type: 'Personal' }, 'Duty changed to Personal, which earns no OIL']] as const) {
      duty({ [SAT]: 0.5 }, DUTY, [HEX]); tapOn(5, HEX); save('saber', over, undefined, [OUTLAW])
      expect(three()).toEqual([['You were taken off · Saber'], ['You were added · Saber'], [`${says}, Outlaw added, Hex taken off · Saber`]])
    }
  })
  it('…the same where he is the one taken off, or the one put in', () => {
    filed('saber', [SABER], DUTY); save('saber', {}, { [SAT]: 0.5 }); tapOn(5, SABER); save('hunter', { start: FRI }, undefined, [OUTLAW])
    expect(told(SABER), 'an admin who takes him off becomes its filer').toEqual(['You were taken off · Hunter'])
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); tapOn(5, HEX); save('saber', { start: FRI }, undefined, [RANGER])
    expect(told(RANGER)).toEqual(['You were added, now Fri 17 Jul, which earns no OIL · Saber'])
  })
  /* (D4863, over D4769's reading 5: his line ends "for others, not you"; before, he read the plain one, "Now Sat 18 Jul", "Un-cancelled", "Back on
     the programme", "You were added", and nothing where the mark came off) */
  it('whoever filed it, in it himself and switched off, never reads that it earns him again: the others do, he that it earns others (D4863; walk 12, find 30)', () => {
    const ALL3 = [HEX, OUTLAW, RANGER], plain = (again: string) => [[again], [again], [`${again} for others, not you`]].map(x => x.map(y => `${y} · Saber`))
    duty({ [SAT]: 0.5 }, DUTY, ALL3); tapOn(5, RANGER); save('saber', { start: FRI }); save('saber', { start: SAT })
    expect(three()).toEqual(plain('Now Sat 18 Jul, so it earns OIL again'))
    for (const [on, off, again] of [
      [(r: any) => { r.cx = true }, (r: any) => { delete r.cx }, 'Un-cancelled, so it earns OIL again'],
      [(r: any) => { r.acc = 'r' }, (r: any) => { r.acc = 'g' }, 'Back on the programme, so it earns OIL again'],
      [(r: any) => { r.info = true }, (r: any) => { delete r.info }, 'No longer info only, so it earns OIL again'],
    ] as const) {
      duty({ [SAT]: 0.5 }, DUTY, ALL3); tapOn(5, RANGER); byHand(on); byHand(off); expect(three()).toEqual(plain(again))
    }
    filed('hex', [HEX], DUTY); save('saber', {}, { [SAT]: 0.5 }); tapOn(5, HEX); save('saber', { start: FRI }); save('saber', { start: SAT }, undefined, [HEX, OUTLAW])
    expect(told(HEX), 'the walker’s own presses').toEqual(['Now Sat 18 Jul, so it earns OIL again for others, not you, Outlaw added · Saber'])
    duty({ [SAT]: 0 }); tapOn(5, HEX); save('saber', { start: FRI }); save('saber', { start: SAT }, undefined, [HEX, OUTLAW, RANGER])
    expect(told(RANGER), 'put in by that save, under a No').toEqual(['You were added, now Sat 18 Jul, so it earns OIL again for others, not you · Saber'])
  })
  /* (D4863: it is his by its ALL AVAIL, busy or not; before, switched off he read the date alone, and busy "so it earns OIL again") */
  it('…the same where it is for ALL AVAIL, switched off there, or busy elsewhere (D4863)', () => {
    const back = (): string[] => { save('saber', { start: FRI }); save('saber', { start: SAT }); return told(RANGER) }
    duty({ [SAT]: 0.5 }, DUTY, [HEX, AVAIL]); expect(crowd(), 'the premise: he is behind it').toContain(RANGER)
    expect(back(), 'he earns too').toEqual(['Now Sat 18 Jul, so it earns OIL again · Saber'])
    const others = ['Now Sat 18 Jul, so it earns OIL again for others, not you · Saber']
    tapOn(5, RANGER); expect(back()).toEqual(others); expect(told(HEX)).toEqual(['Now Sat 18 Jul, so it earns OIL again · Saber'])
    filed('ranger', [RANGER], { ...DUTY, title: 'Another' }); const busy = iid(); expect(busy).toBeTruthy()
    duty({ [SAT]: 0.5 }, DUTY, [HEX, AVAIL]); expect(crowd(), 'the premise: busy with it, he is behind nothing').not.toContain(RANGER)
    expect(back()).toEqual(others)
  })
  it('…replaced with the day still asked about: it waits for its answer, and no Yes is said to have ended', () => {
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); tapOn(5, HEX); save('saber', { sTime: '08:00' }, undefined, [OUTLAW]); expect(the().oil?.[SAT], 'the premise').toBeUndefined()
    expect(told(RANGER)).toEqual(['Now 08:00–10:00, Outlaw added, and 1 more change · Saber'])
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); tapOn(5, HEX); save('saber', { type: 'Meeting' }, undefined, [OUTLAW])
    expect(told(RANGER)[0]).not.toMatch(/OIL/)
  })
  it('…replaced, moved to another day and answered No: a first answer, never a changed one', () => {
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); save('saber', { start: SUN }, { [SUN]: 0 }, [OUTLAW])
    expect(told(RANGER)).toEqual(['Now Sun 19 Jul, OIL answered: No, Outlaw added, Hex taken off · Saber'])
  })
  it('whoever filed it, put into it by the save that files it under Unavailable, reads where it went; anyone else added does not (D815)', () => {
    const put = (...ps: string[]) => (r: any): void => { r.people = [...r.people, ...ps.map(p => ({ p }))] }
    duty({ [SAT]: 0.5 }, OTHER); byHand(away(put(RANGER, TALLY)))
    expect([told(RANGER), told(TALLY)]).toEqual([['You were added, filed under Unavailable · Saber'], ['You were added · Saber']])
    expect(told(HEX), 'as one in it all along').toEqual(['Filed under Unavailable, Ranger, Tally added · Saber'])
    duty({ [SAT]: 0.5 }, OTHER); byHand(r => { r.acc = 'r' }); byHand(away(put(RANGER)))
    expect(told(RANGER), 'from a reject, its Yes kept').toEqual(['You were added, filed under Unavailable, and it earns OIL again · Saber'])
    duty({ [SAT]: 0.5 }, OTHER); byHand(r => { r.acc = 'r' }); byHand(away(r => { put(RANGER)(r); r.date = 'Jul 19'; r.oil = mergeOil(r, { [SUN]: 0.5 }) }))
    expect(told(RANGER), 'moved and answered too').toEqual(['You were added, OIL answered: Yes, filed under Unavailable · Saber'])
  })
  it('…by its own window, a course too; an Other made an overseas duty says it to nobody (D815)', () => {
    duty(undefined, { ...OTHER, start: MON }); save('saber', { type: 'CSE' }, undefined, [HEX, OUTLAW, RANGER])
    expect(told(RANGER)).toEqual(['You were added, filed under Unavailable · Saber'])
    duty(undefined, { ...OTHER, start: MON }); save('saber', { type: 'OD' }, undefined, [HEX, OUTLAW, RANGER])
    expect([told(RANGER), ...told(HEX)].join()).not.toMatch(/Unavailable/i)
  })
  it('…taken off by the save that files it: "You were taken off" alone', () => {
    duty({ [SAT]: 0.5 }, OTHER, [HEX, OUTLAW, RANGER]); signInAs('hex'); NOTICES.length = 0
    expect(writeInputs(() => away(r => { r.people = r.people.filter((x: any) => x.p !== RANGER) })(the()))).toBe(true)
    expect([String(the().by), told(RANGER)], 'he is still its filer').toEqual([RANGER, ['You were taken off · Hex']])
  })
  it('a line of three parts, who was taken off (D4668) and where it went: both are named, none counted; any other added line keeps its count', () => {
    const read = (...what: NoticePart[]): string => noticeWords({ id: 'n', to: HEX, by: null, at: 0, iid: 'x', name: 'Base visit', day: SAT, what }).what
    expect(read({ k: 'in' }, { k: 'rem', who: [TALLY] }, { k: 'unav' })).toBe('You were added, Tally taken off, filed under Unavailable')
    expect(read({ k: 'in' }, { k: 'when', t: '10:00–11:00' }, { k: 'rmk' })).toBe('You were added, now 10:00–11:00, and 1 more change')
  })
})

describe('an answer given with a change of its days (D4762)', () => {
  it('a working day never answered, moved to Saturday', () => {
    duty(undefined, { ...DUTY, start: MON }); expect(reads({ start: SAT }, { [SAT]: 0.5 })).toEqual(['Now Sat 18 Jul, OIL answered: Yes · Outlaw'])
  })
  it('made longer: the answer for the new day is told, the same one too (D4762)', () => {
    const ONE = { ...TWO, end: '' }
    duty({ [SAT]: 1 }, ONE); expect(reads({ end: SUN }, { [SUN]: 1 })).toEqual(['Now Sat 18 Jul – Sun 19 Jul, OIL answered: Yes · Outlaw'])
    duty({ [SAT]: 1 }, ONE); expect(reads({ end: SUN }, { [SUN]: 0 })).toEqual(['Now Sat 18 Jul – Sun 19 Jul, OIL answered · Outlaw'])
  })
  it('moved a week: its answers are told, the same ones too (D4762)', () => {
    duty({ [SAT]: 0.5 }); expect(reads({ start: SAT2 }, { [SAT2]: 0.5 })).toEqual(['Now Sat 25 Jul, OIL answered: Yes · Outlaw'])
    duty({ [SAT]: 0.5 }); expect(reads({ start: SAT2 }, { [SAT2]: 0 })).toEqual(['Now Sat 25 Jul, OIL answer changed to No · Outlaw'])
    const week = { start: SAT2, end: SUN2 }
    duty({ [SAT]: 1, [SUN]: 0 }, TWO); expect(reads(week, { [SAT2]: 1, [SUN2]: 0 })).toEqual(['Now Sat 25 Jul – Sun 26 Jul, OIL answered · Outlaw'])
    duty({ [SAT]: 1, [SUN]: 0 }, TWO); expect(reads(week, { [SAT2]: 0, [SUN2]: 1 })).toEqual(['Now Sat 25 Jul – Sun 26 Jul, OIL answer changed · Outlaw'])
  })
  it('moved off Saturday and back: a stored answer that stands again is not one given (a Yes earns again: D4767); another one is', () => {
    for (const was of [0.5, 0]) {
      duty({ [SAT]: was }); save('outlaw', { start: MON })
      expect(reads({ start: SAT }), `stored ${was}`).toEqual([`Now Sat 18 Jul${was ? ', so it earns OIL again' : ''} · Outlaw`])
      expect(the().oil, 'the premise: it stands').toEqual({ [SAT]: was })
      save('outlaw', { start: MON })
      expect(reads({ start: SAT }, { [SAT]: was ? 0 : 0.5 })).toEqual([`Now Sat 18 Jul, OIL answered: ${was ? 'No' : 'Yes'} · Outlaw`])
    }
  })
  it('un-cancelled with its first answer, and with one that stood', () => {
    duty(); byHand(r => { r.cx = true })
    expect(byHand(r => { delete r.cx; r.oil = { [SAT]: 0.5 } })).toEqual(['OIL answered: Yes, un-cancelled · Saber'])
    byHand(r => { r.cx = true }); expect(byHand(r => { delete r.cx }), 'D4765').toEqual([AGAIN])
  })
  it('one person’s input handed to another: the new one’s answer is a first answer; moved off its day, whoever filed it reads that it earns none (D4762); who was taken off is not counted (D4663)', () => {
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); save('ranger', {}, { [SAT]: 0.5 }, [OUTLAW])
    expect([told(HEX), told(OUTLAW), readers()]).toEqual([['You were taken off · Ranger'], ['You were added · Ranger'], [HEX, OUTLAW].sort()])
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); save('saber', {}, { [SAT]: 0 }, [OUTLAW])
    expect(told(RANGER)).toEqual(['OIL answered: No, Outlaw added, Hex taken off · Saber'])
    duty({ [SAT]: 0.5 }, DUTY, [HEX]); save('saber', { start: MON }, undefined, [OUTLAW])
    expect(told(RANGER)).toEqual(['Now Mon 20 Jul, which earns no OIL, Outlaw added, Hex taken off · Saber'])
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
