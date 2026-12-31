// @vitest-environment jsdom
/* "FOR OTHERS, NOT YOU" ([INFO-ONLY-BELL]; his D4863, 31 Dec 26; the plan docs/superpowers/plans/2026-12-29-info-only-bell-plan.md, the part of
   that name). Whoever filed an input that earns OIL for others and none for him, where he is named in it or it is for ALL AVAIL or ALL, reads
   that on the line that would else tell him he earns, or tell him nothing: whether he is busy, away, never free, switched off in OIL Earn, or in
   it under a No with others switched on. Anyone told of a Yes that earns him none reads the same ending, or "which earns no OIL" where it earns
   nobody any. Everything here is saved by the app's own doors, and who earns is held against the day's own credit, never read from the bell.
   The words are his, letter for letter. Sat 18 and Sun 19 Jul 26 are the week's non-working days. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs } from '../test-support/msq-world'
import { ALL, AVAIL, HEX, KESTREL, OUTLAW, RANGER, SABER, TALLY, draft, filed, iid, readers, the, told } from '../test-support/shareddelete-bell-kit'
import { INPUTS, idsOf, inputUnitOf } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { commitInput, draftOf, mergeOil } from '../ui/inputedit'
import { NOTICES, noticePass, noticeWords, type NoticePart } from './notices'
import { setOilBlanket, toggleOilPerson } from '../ui/oilmode'
import { daySnap } from '../engine/publish'
import { oilEarnedWork } from '../engine/oilev'
import { globalRedo, globalUndo } from '../undo'
import { enterSquadron, writeInputs } from './store'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const FRI = '2026-07-17', SAT = '2026-07-18', SUN = '2026-07-19', MON = '2026-07-20', SAT2 = '2026-07-25', SUN2 = '2026-07-26'
type Ans = Record<string, number>
const YES: Ans = { [SAT]: 0.5 }, NO: Ans = { [SAT]: 0 }
const DUTY = { type: 'Duty', start: SAT, title: 'Range duty', sTime: '09:00', eTime: '10:00' }
const LONG = { ...DUTY, allday: true, sTime: '', eTime: '', end: SUN }
const OTHERS = 'for others, not you'
/** `who` saves it with this changed, these answers given and these people in it; the bell emptied first */
const save = (who: string, over: Record<string, unknown>, oil?: Ans, list = idsOf(the()).map(String)): void => {
  signInAs(who); NOTICES.length = 0
  expect(commitInput(the(), { ...draftOf(the()), ...over }, list, oil ? { oil } : undefined), JSON.stringify([who, over, oil])).toBe(true)
}
/** a scheduler's change made in one command, as the schedule's own buttons make it */
const byHand = (fn: (r: ReturnType<typeof the>) => void): void => { signInAs('saber'); NOTICES.length = 0; expect(writeInputs(() => fn(the()))).toBe(true) }
/** filed by Ranger for these people, with these answers given */
const range = (oil?: Ans, people: readonly string[] = [AVAIL], over: Record<string, unknown> = DUTY): void => { filed('ranger', people, over); if (oil) save('ranger', {}, oil); NOTICES.length = 0 }
/** Saber gives Ranger something else to do that day, at the duty's own hours, answered No: the gate, or an overseas duty all day */
const gate = (day = SAT, over: Record<string, unknown> = {}): void => {
  signInAs('saber'); expect(commitInput(null, draft({ ...DUTY, title: 'Gate duty', start: day, ...over }), [RANGER], { oil: { [day]: 0 } })).toBe(true)
}
const away = (): void => { signInAs('saber'); expect(commitInput(null, draft({ type: 'OD', start: SAT, title: 'Overseas', allday: true, sTime: '', eTime: '' }), [RANGER])).toBe(true) }
const tap = (di: number, ...ps: string[]): void => { signInAs('saber'); for (const p of ps) toggleOilPerson(di, p, `i:${iid()}`) }
/** who the day credits from it: Saturday is 5, Sunday 6 */
const credited = (di: number): string[] => { const { d } = daySnap(di), w = oilEarnedWork(d, d.oilev); return Object.keys(w).filter(p => w[p]!.some(x => x.item === `i:${iid()}`)) }
const forOthers = (di = 5): void => { const c = credited(di); expect(c.length, 'the premise: it earns others').toBeGreaterThan(0); expect(c, 'and him nothing').not.toContain(RANGER) }
/** the one line this person has, and nothing beside it */
const reads = (p: string, w: string, by = 'Saber'): void => { expect(told(p)).toEqual([`${w} · ${by}`]) }
/** while the day's "No OIL earned" is on */
const stopped = (di: number, fn: () => void): void => { signInAs('saber'); setOilBlanket(di, true); fn(); signInAs('saber'); setOilBlanket(di, false) }
/** the saved parts of this person's one line */
const parts = (p: string): NoticePart[] => NOTICES.find(n => n.to === p)!.what

/* HOW IT COMES that he filed it, it earns others on the Saturday, and him nothing; `first`: before it was ever answered */
const WHY: Record<string, { people?: readonly string[]; oil: Ans; first?: () => void; then?: () => void }> = {
  'busy with another duty then': { oil: YES, then: () => gate() },
  'away that day': { oil: YES, then: away },
  'never free': { oil: YES, first: () => { gate(); gate(SUN) } },
  'switched off, behind ALL AVAIL': { oil: YES, then: () => tap(5, RANGER) },
  'switched off, behind ALL': { people: [ALL], oil: YES, then: () => tap(5, RANGER) },
  'switched off, named in it': { people: [RANGER, HEX, OUTLAW], oil: YES, then: () => tap(5, RANGER) },
  'named in it, with one other': { people: [RANGER, HEX], oil: YES, then: () => tap(5, RANGER) },
  'behind it under a No, another switched on': { oil: NO, then: () => tap(5, HEX) },
  'named in it under a No, another switched on': { people: [RANGER, HEX], oil: NO, then: () => tap(5, HEX) },
}
/** the Saturday duty, as one of these leaves him */
const as = (why: string): void => { const w = WHY[why]!; w.first?.(); range(w.oil, w.people); w.then?.(); forOthers(); NOTICES.length = 0 }

for (const why of Object.keys(WHY)) describe(`whoever filed it, ${why}: it earns others again, not him (D4863)`, () => {
  it('1: the cancel comes off', () => { as(why); byHand(r => { r.cx = true }); reads(RANGER, 'Cancelled'); byHand(r => { delete r.cx }); reads(RANGER, `Un-cancelled, so it earns OIL again ${OTHERS}`) })
  it('2: the info only mark comes off', () => { as(why); byHand(r => { r.info = true }); reads(RANGER, 'Marked info only, which earns no OIL'); byHand(r => { delete r.info }); reads(RANGER, `No longer info only, so it earns OIL again ${OTHERS}`) })
  it('3: it is put back on the programme', () => { as(why); byHand(r => { r.acc = 'r' }); byHand(r => { r.acc = 'g' }); reads(RANGER, `Back on the programme, so it earns OIL again ${OTHERS}`) })
  it('4: it moves from a weekday back to the Saturday', () => { as(why); save('saber', { start: MON }); reads(RANGER, 'Now Mon 20 Jul, which earns no OIL'); save('saber', { start: SAT }); reads(RANGER, `Now Sat 18 Jul, so it earns OIL again ${OTHERS}`) })
  if (why !== 'never free') it('5: it moves back from the Sunday, where he earned', () => {
    as(why); save('saber', { start: SUN }, { [SUN]: 0.5 }); expect(credited(6), 'the premise: he earns the Sunday').toContain(RANGER)
    save('saber', { start: SAT }); forOthers(); reads(RANGER, `Now Sat 18 Jul, which earns OIL ${OTHERS}`)
  })
})
/* (under a No with another switched on, a Yes earns him too) */
for (const why of Object.keys(WHY).filter(x => !x.includes('under a No'))) describe(`…told that the answer is now Yes, ${why} (D4863)`, () => {
  it('6: it moves to the Saturday and is answered Yes in that save, from the Sunday, where he earned or not, or from a weekday', () => {
    as(why); save('saber', {}, NO); save('saber', { start: SUN }, { [SUN]: 0.5 }); expect(credited(6).includes(RANGER)).toBe(why !== 'never free')
    save('saber', { start: SAT }, YES); forOthers(); reads(RANGER, `OIL answered: Yes, but now Sat 18 Jul, which earns OIL ${OTHERS}`)
    save('saber', {}, NO); save('saber', { start: MON }); save('saber', { start: SAT }, YES); reads(RANGER, `OIL answered: Yes, but now Sat 18 Jul, which earns OIL ${OTHERS}`)
  })
  it('7: No is changed to Yes', () => { as(why); save('saber', {}, NO); reads(RANGER, 'OIL answer changed to No'); save('saber', {}, YES); forOthers(); reads(RANGER, `OIL answer changed to Yes, which earns OIL ${OTHERS}`) })
})

describe('his other lines with the same ending (D4863)', () => {
  it('a first answer of Yes', () => { range(); gate(); save('saber', {}, YES); forOthers(); reads(RANGER, `OIL answered: Yes, which earns OIL ${OTHERS}`) })
  it('filed under Unavailable from a reject, by name', () => {
    range(YES, [RANGER, HEX], { ...DUTY, type: 'Other', title: 'Base visit' }); tap(5, RANGER); byHand(r => { r.acc = 'r' }); byHand(r => { r.acc = 'u' })
    reads(RANGER, `Filed under Unavailable, and it earns OIL again ${OTHERS}`); reads(HEX, 'Filed under Unavailable, and it earns OIL again')
  })
  it('the Yes told by the save that takes the cancel off, puts it back, files it, or changes its kind or its hours: the ending on the answer, nothing more of the OIL after it', () => {
    const yes = (r: any): void => { r.oil = mergeOil(r, YES) }, first = `OIL answered: Yes, which earns OIL ${OTHERS}`, changed = `OIL answer changed to Yes, which earns OIL ${OTHERS}`
    range(); gate(); byHand(r => { r.cx = true }); byHand(r => { delete r.cx; yes(r) }); reads(RANGER, `${first}, un-cancelled`)
    range(); byHand(r => { r.acc = 'r' }); byHand(r => { r.acc = 'g'; yes(r) }); reads(RANGER, `${first}, back on the programme`)
    range(NO); save('saber', { type: 'Meeting' }, YES); reads(RANGER, `${changed}, Duty changed to Meeting`)
    range(NO); save('saber', { sTime: '09:30' }, YES); reads(RANGER, `Now 09:30–10:00, ${changed}`)
    range(YES, [RANGER, HEX], { ...DUTY, type: 'Other', title: 'Base visit' }); tap(5, RANGER); save('saber', {}, NO); byHand(r => { r.acc = 'r' }); byHand(r => { r.acc = 'u'; yes(r) }); reads(RANGER, `${first}, filed under Unavailable`)
  })
  it('the info mark off, which brings back a kept Yes for others, with a Yes for the day it gained: the ending once, on the mark; no Yes kept, on the answer', () => {
    range({ [SAT]: 1 }, [RANGER, HEX], { ...LONG, end: '' }); tap(5, RANGER); byHand(r => { r.info = true }); byHand(r => { r.endDate = 'Jul 19' })
    stopped(6, () => { byHand(r => { delete r.info; r.oil = mergeOil(r, { [SUN]: 1 }) }); forOthers() })
    reads(RANGER, `No longer info only, so it earns OIL again ${OTHERS}, OIL answered: Yes`); reads(HEX, 'No longer info only, so it earns OIL again, OIL answered: Yes')
    expect(parts(RANGER)).toEqual([{ k: 'info', on: false, oth: true }, { k: 'oil', v: 'y', first: true }])
    range(); gate(); byHand(r => { r.info = true }); byHand(r => { delete r.info; r.oil = mergeOil(r, YES) }); reads(RANGER, `OIL answered: Yes, which earns OIL ${OTHERS}`)
  })
  it('a run of days: "which earn"', () => {
    range({ [SAT]: 1, [SUN]: 1 }, [RANGER, HEX], LONG); tap(5, RANGER); tap(6, RANGER); save('saber', { start: SAT2, end: SUN2 }, { [SAT2]: 1, [SUN2]: 1 }); save('saber', { start: SAT, end: SUN })
    reads(RANGER, `Now Sat 18 Jul – Sun 19 Jul, which earn OIL ${OTHERS}`)
    save('saber', {}, { [SAT]: 0, [SUN]: 0 }); save('saber', { start: MON, end: '' }); save('saber', { start: SAT, end: SUN }, { [SAT]: 1, [SUN]: 1 })
    reads(RANGER, `OIL answered: Yes, but now Sat 18 Jul – Sun 19 Jul, which earn OIL ${OTHERS}`)
    save('saber', { start: MON, end: '' }); save('saber', { start: SAT, end: SUN }); reads(RANGER, `Now Sat 18 Jul – Sun 19 Jul, so it earns OIL again ${OTHERS}`)
  })
  it('a new kind that ends his own, no Yes told: its new hours clash with his other duty (reading 3)', () => {
    range(YES, [AVAIL], { ...DUTY, sTime: '14:00', eTime: '15:00' }); gate(); expect(credited(5), 'the premise: he earns').toContain(RANGER)
    save('saber', { type: 'Meeting', sTime: '09:00', eTime: '10:00' }); forOthers(); reads(RANGER, `Now 09:00–10:00, Duty changed to Meeting, which earns OIL ${OTHERS}`)
  })
  it('the two pairings: beside an answer that is neither a plain Yes nor a plain No; and a plain No, then "but"', () => {
    range({ [SAT]: 1, [SUN]: 1 }, [RANGER, HEX], LONG); tap(6, RANGER); save('saber', { start: SUN, end: SAT2 }, { [SUN]: 1, [SAT2]: 0 })
    reads(RANGER, `Now Sun 19 Jul – Sat 25 Jul, which earn OIL ${OTHERS}, OIL answered`)
    range({ [SAT]: 0 }, [RANGER, HEX], { ...LONG, end: '' }); tap(5, HEX); save('saber', { start: FRI }); save('saber', { start: SAT, end: SUN }, { [SUN]: 0 })
    reads(RANGER, `OIL answered: No, but now Sat 18 Jul – Sun 19 Jul, so it earns OIL again ${OTHERS}`)
  })
  it('the count hides neither the ending nor who was taken off beside it', () => {
    range(YES, [AVAIL, HEX, OUTLAW]); gate(); save('saber', { start: SUN }, { [SUN]: 0.5 }); save('saber', { start: SAT, remarks: 'bring charts' }, undefined, [AVAIL, HEX, TALLY])
    reads(RANGER, `Now Sat 18 Jul, which earns OIL ${OTHERS}, Tally added, Outlaw taken off, and 1 more change`)
  })
  it('put into it by that very save, or taken off it while ALL AVAIL stays: beside "You were added" or "You were taken off" (reading 4)', () => {
    range(NO, [HEX, OUTLAW]); tap(5, HEX); save('saber', { start: FRI }); save('saber', { start: SAT }, undefined, [HEX, OUTLAW, RANGER]); expect(credited(5)).toEqual([HEX])
    reads(RANGER, `You were added, now Sat 18 Jul, so it earns OIL again ${OTHERS}`)
    range(YES, [RANGER, AVAIL]); gate(); save('saber', { start: SUN }, { [SUN]: 0.5 }); expect(credited(6)).toContain(RANGER)
    signInAs('hunter'); NOTICES.length = 0; expect(writeInputs(() => { const r = the(); r.date = 'Jul 18'; r.people = r.people.filter((x: any) => x.p !== RANGER) })).toBe(true); forOthers()
    reads(RANGER, `You were taken off, now Sat 18 Jul, which earns OIL ${OTHERS}`, 'Hunter')
  })
  it('one of another squadron who filed it for ALL AVAIL (reading 3)', () => {
    signInAs('saber'); enterSquadron('u149', false, true); const had = new Set(HOOKS.oilSentinel(SAT, [540, 600], undefined, 'u149')); expect([had.size > 0, had.has(SABER)], 'the premise: 149’s own').toEqual([true, false])
    const old = new Set(INPUTS); expect(commitInput(null, draft(DUTY), [AVAIL])).toBe(true); const r: any = INPUTS.find(x => !old.has(x))
    expect([inputUnitOf(r), r.by], 'the premise: it is 149’s, and he filed it').toEqual(['u149', SABER])
    signInAs('kestrel'); NOTICES.length = 0; expect(commitInput(r, draftOf(r), [AVAIL], { oil: YES })).toBe(true)
    reads(SABER, `OIL answered: Yes, which earns OIL ${OTHERS}`, 'Kestrel'); expect(told(KESTREL)).toEqual([])
  })
})

describe('free on the Saturday, busy on the Sunday, moved there and back: his last word is that it earns him (D4863)', () => {
  it('back from where he is busy, by a Yes it had kept', () => {
    gate(SUN); range(YES); expect(credited(5)).toContain(RANGER); save('saber', { start: SUN }, { [SUN]: 0.5 }); forOthers(6)
    reads(RANGER, `OIL answered: Yes, but now Sun 19 Jul, which earns OIL ${OTHERS}`)
    save('saber', { start: SAT }); expect(credited(5)).toContain(RANGER); reads(RANGER, 'Now Sat 18 Jul, so it earns OIL again')
  })
  it('switched off on the Sunday, the same', () => {
    range(YES); save('saber', { start: SUN }, { [SUN]: 0.5 }); tap(6, RANGER); save('saber', { start: SAT }); reads(RANGER, 'Now Sat 18 Jul, so it earns OIL again')
    save('saber', { start: SUN }); reads(RANGER, `Now Sun 19 Jul, which earns OIL ${OTHERS}`)
  })
})

describe('someone told of a Yes that earns him none, who did not file it (D4863)', () => {
  const off = (): void => { range(YES, [HEX, OUTLAW]); tap(5, HEX) }
  it('switched off, others earning: the same ending, moved or not; no Yes told: "which earns no OIL" on a move, the short line on a way back (D4769, D4766)', () => {
    off(); save('saber', {}, NO); save('saber', {}, YES); reads(HEX, `OIL answer changed to Yes, which earns OIL ${OTHERS}`); reads(OUTLAW, 'OIL answer changed to Yes')
    save('saber', {}, NO); save('saber', { start: SUN }, { [SUN]: 0.5 }); save('saber', { start: SAT }, YES); reads(HEX, `OIL answered: Yes, but now Sat 18 Jul, which earns OIL ${OTHERS}`)
    save('saber', { start: SUN }); save('saber', { start: SAT }); reads(HEX, 'Now Sat 18 Jul, which earns no OIL'); reads(OUTLAW, 'Now Sat 18 Jul')
    save('saber', { start: MON }); save('saber', { start: SAT }); reads(HEX, 'Now Sat 18 Jul')
    byHand(r => { r.cx = true }); byHand(r => { delete r.cx }); reads(HEX, 'Un-cancelled')
  })
  it('two who read different lines of one save: the ending is on his own copy of the answer, no other reader’s', () => {
    off(); save('saber', {}, NO); save('saber', {}, YES)
    expect([parts(HEX), parts(OUTLAW), parts(RANGER)]).toEqual([[{ k: 'oil', v: 'y', oth: true }], [{ k: 'oil', v: 'y' }], [{ k: 'oil', v: 'y' }]])
  })
  it('nobody earns from it: "which earns no OIL", to him and to whoever filed it for others by name, moved or not, though it never earned either any', () => {
    range(undefined, [HEX, OUTLAW]); stopped(5, () => {
      save('saber', {}, YES); for (const p of [HEX, OUTLAW, RANGER]) reads(p, 'OIL answered: Yes, which earns no OIL')
      expect(parts(HEX)).toEqual([{ k: 'oil', v: 'y', first: true, noil: true }])
      save('saber', {}, NO); save('saber', { start: MON }); save('saber', { start: SAT }, YES); for (const p of [HEX, OUTLAW, RANGER]) reads(p, 'OIL answered: Yes, but now Sat 18 Jul, which earns no OIL')
      save('saber', {}, NO); save('saber', { type: 'Meeting' }, YES); for (const p of [HEX, OUTLAW, RANGER]) reads(p, 'OIL answer changed to Yes, which earns no OIL, Duty changed to Meeting')
    })
  })
})

describe('beside each part of the rule, the case next to it (D4863)', () => {
  it('whose it is changes hands in that save: named, then for ALL AVAIL, and the other way round; his own OIL ends or comes back the same', () => {
    /* (taken off by another member in it, so he is its filer still; a scheduler who takes him off becomes its filer, D4492) */
    range(YES, [RANGER, HEX, OUTLAW]); gate(); tap(5, RANGER); save('saber', { start: SUN }, { [SUN]: 0.5 }); expect(credited(6)).toContain(RANGER)
    save('outlaw', { start: SAT }, undefined, [AVAIL, HEX, OUTLAW]); forOthers(); reads(RANGER, `You were taken off, now Sat 18 Jul, which earns OIL ${OTHERS}`, 'Outlaw')
    range(NO, [AVAIL, HEX]); tap(5, HEX); save('saber', { start: MON }); save('saber', { start: SAT }, undefined, [RANGER, HEX]); forOthers(); reads(RANGER, `You were added, now Sat 18 Jul, so it earns OIL again ${OTHERS}`)
  })
  it('his by an ALL AVAIL put on it by that save; no more his by one taken off it: by anybody’s OIL', () => {
    range(YES, [HEX, OUTLAW]); gate(); save('saber', { start: MON }); save('saber', { start: SAT }, undefined, [HEX, AVAIL]); forOthers()
    reads(RANGER, `Now Sat 18 Jul, so it earns OIL again ${OTHERS}, ALL AVAIL added, Outlaw taken off`)
    save('saber', { start: MON }); save('saber', { start: SAT }, undefined, [HEX, OUTLAW]); reads(RANGER, 'Now Sat 18 Jul, so it earns OIL again, Outlaw added, ALL AVAIL taken off')
  })
  it('new days and a new kind in one save: the ending once, on the date', () => {
    range(YES); gate(); save('saber', { start: SUN }, { [SUN]: 0.5 }); save('saber', { start: SAT, type: 'Meeting' }); forOthers()
    reads(RANGER, `Now Sat 18 Jul, which earns OIL ${OTHERS}, Duty changed to Meeting`)
  })
  it('two of them come off in one save, or one with new days: said once, on the first', () => {
    range(YES); gate(); byHand(r => { r.cx = true; r.info = true }); byHand(r => { delete r.cx; delete r.info }); reads(RANGER, `Un-cancelled, so it earns OIL again ${OTHERS}`)
    save('saber', { start: MON }); byHand(r => { r.cx = true }); byHand(r => { delete r.cx; r.date = 'Jul 18' }); forOthers(); expect(told(RANGER)[0]!.split(OTHERS)).toHaveLength(2)
    byHand(r => { r.info = true }); byHand(r => { delete r.info; r.cx = true }); reads(RANGER, 'Cancelled')
  })
  it('others stop earning too, by the same save: "which earns no OIL", never "for others"', () => {
    range(YES); gate(); save('saber', { start: MON }); reads(RANGER, 'Now Mon 20 Jul, which earns no OIL')
    save('saber', { start: SAT }); save('saber', { type: 'Personal' }); reads(RANGER, 'Duty changed to Personal, which earns no OIL')
  })
  it('the info mark off beside a Yes told: to one who did not file it, the ending on the answer; to one it earns, "again"', () => {
    range({ [SAT]: 1 }, [RANGER, HEX, OUTLAW], { ...LONG, end: '' }); tap(5, RANGER, HEX); byHand(r => { r.info = true }); byHand(r => { r.endDate = 'Jul 19' })
    stopped(6, () => { byHand(r => { delete r.info; r.oil = mergeOil(r, { [SUN]: 1 }) }); expect(credited(5)).toEqual([OUTLAW]) })
    reads(RANGER, `No longer info only, so it earns OIL again ${OTHERS}, OIL answered: Yes`); reads(HEX, `OIL answered: Yes, which earns OIL ${OTHERS}`); reads(OUTLAW, 'No longer info only, so it earns OIL again, OIL answered: Yes')
    expect(NOTICES.map(n => n.what.filter(x => x.k === 'oil').length), 'one answer each').toEqual([1, 1, 1])
  })
  it('the count, with the ending on a new kind: who was taken off beside it is named', () => {
    range(YES, [AVAIL, HEX, OUTLAW], { ...DUTY, sTime: '14:00', eTime: '15:00' }); gate(); save('saber', { type: 'Meeting', sTime: '09:00', eTime: '10:00' }, undefined, [AVAIL, HEX]); forOthers()
    const [line] = told(RANGER); expect(line).toContain(`Duty changed to Meeting, which earns OIL ${OTHERS}`); expect(line).toContain('Outlaw taken off')
  })
  it('whoever pressed Save, put in, taken off or left in it: nothing to him, and the others’ lines as ever', () => {
    range(YES, [RANGER, HEX, OUTLAW]); tap(5, HEX); save('ranger', {}, NO); save('ranger', {}, YES)
    expect(readers()).toEqual([HEX, OUTLAW].sort()); reads(HEX, `OIL answer changed to Yes, which earns OIL ${OTHERS}`, 'Ranger'); reads(OUTLAW, 'OIL answer changed to Yes', 'Ranger')
    save('ranger', { start: MON }, undefined, [HEX, OUTLAW]); expect(told(RANGER)).toEqual([]); save('ranger', { start: SAT }, undefined, [HEX, OUTLAW, RANGER]); expect(told(RANGER)).toEqual([]); reads(OUTLAW, 'Now Sat 18 Jul, so it earns OIL again, Ranger added', 'Ranger')
  })
  it('answered Yes where nobody is told of it: nothing', () => {
    range(); gate(); const b = structuredClone(the()), a = { ...structuredClone(b), oil: { ...YES } }
    const pass = (quiet?: Set<string>): number => { NOTICES.length = 0; return noticePass(new Map([[iid(), b]]), [a], { actor: SABER, quiet }) }
    expect([pass(), pass(new Set([iid()]))]).toEqual([1, 0])
  })
})

describe('what stays as it was (D4863)', () => {
  it('he earns on one of its two days', () => {
    range({ [SAT]: 1, [SUN]: 1 }, [RANGER, HEX], LONG); tap(5, RANGER); byHand(r => { r.cx = true }); byHand(r => { delete r.cx }); reads(RANGER, 'Un-cancelled, so it earns OIL again')
    save('saber', {}, { [SAT]: 0, [SUN]: 0 }); save('saber', {}, { [SAT]: 1, [SUN]: 1 }); reads(RANGER, 'OIL answer changed to Yes')
  })
  it('filed by name for others alone: "again" with no ending, and a Yes as it is', () => {
    range(YES, [HEX, OUTLAW]); byHand(r => { r.cx = true }); byHand(r => { delete r.cx }); reads(RANGER, 'Un-cancelled, so it earns OIL again')
    save('saber', { start: MON }); save('saber', { start: SAT }); reads(RANGER, 'Now Sat 18 Jul, so it earns OIL again')
    save('saber', {}, NO); save('saber', {}, YES); reads(RANGER, 'OIL answer changed to Yes')
  })
  it('new hours alone that clash with his other duty: the hours', () => {
    range(YES, [AVAIL], { ...DUTY, sTime: '14:00', eTime: '15:00' }); gate(); expect(credited(5)).toContain(RANGER); save('saber', { sTime: '09:00', eTime: '10:00' }); forOthers(); reads(RANGER, 'Now 09:00–10:00')
  })
  it('a plain No that ends his own; an answer that is neither', () => {
    range(YES, [RANGER, HEX, OUTLAW]); save('saber', { start: SAT2 }, { [SAT2]: 0 }); reads(RANGER, 'Now Sat 25 Jul, OIL answer changed to No')
    range({ [SAT]: 1 }, [RANGER, HEX], { ...LONG, end: '' }); tap(5, RANGER); save('saber', { end: SUN }, { [SUN]: 0 }); reads(RANGER, 'Now Sat 18 Jul – Sun 19 Jul, OIL answered')
  })
  it('still marked info only', () => {
    range(YES); gate(); byHand(r => { r.info = true }); byHand(r => { r.cx = true }); byHand(r => { delete r.cx }); reads(RANGER, 'Un-cancelled, but info only, so it earns no OIL')
  })
  it('it earned him nothing before, and others all along: the date alone (D4769)', () => {
    gate(); gate(SUN); range(YES); save('saber', { start: SUN }, { [SUN]: 0.5 }); save('saber', { start: SAT }); forOthers(); reads(RANGER, 'Now Sat 18 Jul')
  })
  it('a day that waits for its answer: no ending', () => {
    range(YES); gate(SUN); save('saber', { start: SUN }); reads(RANGER, 'Now Sun 19 Jul')
  })
  it('taken off by that save, nobody standing for the rest: by anybody’s OIL', () => {
    range(YES, [HEX, OUTLAW, RANGER]); tap(5, RANGER); save('saber', { start: MON }); save('outlaw', { start: SAT }, undefined, [HEX, OUTLAW])
    reads(RANGER, 'You were taken off, now Sat 18 Jul, so it earns OIL again', 'Outlaw')
  })
  it('whoever did it is told nothing', () => {
    range(YES, [AVAIL, HEX]); gate(); save('saber', { start: SUN }, { [SUN]: 0.5 }); save('ranger', { start: SAT }); forOthers(); expect(readers()).toEqual([HEX])
  })
  it('its Undo takes the line away and its Redo puts the same one back', () => {
    for (const step of [() => byHand(r => { delete r.cx }), () => save('saber', { start: SUN }, { [SUN]: 0.5 }), () => save('saber', { start: SAT })]) {
      if (!the() || !the().cx && the().date !== 'Jul 19') { range(YES); gate(); byHand(r => { r.cx = true }) }
      step(); const was = JSON.stringify(NOTICES.filter(n => n.to === RANGER)); expect(told(RANGER)).toHaveLength(1)
      expect(globalUndo().ok).toBe(true); expect(NOTICES.filter(n => JSON.stringify([n]) === was)).toEqual([]); expect(globalRedo().ok).toBe(true); expect(JSON.stringify(NOTICES.filter(n => n.to === RANGER).slice(-1))).toBe(was)
    }
  })
  it('a line saved before reads as it did', () => {
    const read = (...what: NoticePart[]): string => noticeWords({ id: 'n', to: RANGER, by: null, at: 0, iid: 'x', name: 'Range duty', day: SAT, what }).what
    expect(read({ k: 'uncx', oil: 'again' })).toBe('Un-cancelled, so it earns OIL again'); expect(read({ k: 'info', on: false })).toBe('No longer info only, so it earns OIL again')
    expect(read({ k: 'when', a: SAT, b: SAT, noil: true })).toBe('Now Sat 18 Jul, which earns no OIL'); expect(read({ k: 'oil', v: 'y' })).toBe('OIL answer changed to Yes')
    expect(read({ k: 'when', a: SUN, b: SUN, noil: true }, { k: 'oil', v: 'y' })).toBe('Now Sun 19 Jul, which earns no OIL, OIL answer changed to Yes')
  })
  it('the line of whoever pressed Save is not worked out at all: nobody behind its ALL AVAIL is asked after', () => {
    range(YES); const b = structuredClone(the()), a = { ...structuredClone(b), date: 'Jul 17' }, was = HOOKS.oilSentinel; let asks = 0
    HOOKS.oilSentinel = (...x) => { asks++; return was(...x) }
    const pass = (actor: string): number => { asks = 0; NOTICES.length = 0; return noticePass(new Map([[iid(), b]]), [a], { actor }) }
    try { expect([pass(SABER), asks > 0], 'the premise: Ranger’s line asks').toEqual([1, true]); expect([pass(RANGER), asks]).toEqual([0, 0]) } finally { HOOKS.oilSentinel = was }
  })
})
