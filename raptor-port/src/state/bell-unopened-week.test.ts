// @vitest-environment jsdom
/* A WEEK NOBODY HAS OPENED ([INFO-ONLY-BELL], the evidence sheet's find 35, 31 Dec 26; the plan docs/superpowers/plans/2026-12-29-info-only-bell-plan.md,
   the part of that name). The bell asks who stands behind an input's ALL AVAIL (his D4863, D2329). For a week with no saved copy it read an
   empty day: Tally, a SANS person with another duty that day, was told "for others, not you" of a day that would credit him once published, and nothing where a
   move began or ended his own OIL. Every case here is saved by the app's own doors with the week still closed, and then held against what the
   day credits once it is opened. The first tests are Astra's (chat 684's read), moved in; the
   last four are a fresh Opus's (chat 688's read). */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs } from '../test-support/msq-world'
import { ALL, AVAIL, KESTREL, RANGER, SABER, TALLY, draft, told } from '../test-support/shareddelete-bell-kit'
import { INPUTS, idsOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { rosterOf } from '../engine/roster'
import { CURWEEK } from '../engine/waves'
import { DAYS } from '../engine/data'
import { stashDrop, stashHas } from '../engine/weekstash'
import { daySnap } from '../engine/publish'
import { inputEarners, oilAmount, oilEarnedWork } from '../engine/oilev'
import { addAccount } from './accounts'
import { redo, undo } from './history'
import { stampChanged } from './inputstamp'
import { NOTICES } from './notices'
import { enterSquadron, loadWeek, writeInputs } from './store'
import { commitInput, draftOf, mergeOil, saveBatchX } from '../ui/inputedit'
import { setOilBlanket } from '../ui/oilmode'

withThird()
/* (the week an earlier test opened is nobody's here) */
beforeEach(() => { NOTICES.length = 0; for (const w of ['u142', 'u149']) for (const d of ['20/07/2026', '27/07/2026', '17/08/2026', '21/12/2026', '28/12/2026']) stashDrop(`${w}@${d}`) })
const HOME = '13/07/2026', OTHERS = ', which earns OIL for others, not you'
const the = (title = 'Brief'): any => INPUTS.find((r: any) => r.title === title)
const credited = (di: number, title = 'Brief'): string[] => {
  const { d } = daySnap(di), w = oilEarnedWork(d, d.oilev), item = `i:${the(title).iid}`
  return Object.keys(w).filter(p => w[p]!.some(x => x.item === item)).sort()
}
/** whom the bell holds behind it, asked with the week as it stands now */
const held = (iso: string, title = 'Brief'): string[] => {
  const own = inputEarners(the(title), iso, true).own
  return Object.keys(PEOPLE).filter(p => own(p) === true).sort()
}
/** Saber files Tally another duty that day, answered No; `mark` is what is then done to it */
const gate = (sat: string, over: Record<string, unknown> = {}, mark?: (r: any) => void): void => {
  signInAs('saber')
  expect(commitInput(null, draft({ type: 'Duty', title: 'Gate', start: sat, sTime: '15:00', eTime: '16:00', ...over }), [TALLY], { oil: { [sat]: 0 } })).toBe(true)
  if (mark) expect(writeInputs(() => { mark(the('Gate')) })).toBe(true)
}
/** Tally files the meeting for ALL AVAIL (or ALL), answered this */
const meeting = (sat: string, ph: string, oil: number): void => {
  signInAs('tally')
  expect(commitInput(null, draft({ type: 'Meeting', start: sat, title: 'Brief' }), [ph], { oil: { [sat]: oil } })).toBe(true)
}
/** Saber changes its answer */
const answer = (sat: string, v: number): void => {
  signInAs('saber'); NOTICES.length = 0
  expect(saveBatchX(() => { const r = the(); r.oil = mergeOil(r, { [sat]: v }); stampChanged(r); return true }).ok).toBe(true)
}
const closed = (week: string): void => { expect(CURWEEK, 'the premise: another week is on screen').not.toBe(week); expect(stashHas(week), 'the premise: never saved').toBe(false) }

/* each case: his other duty that day, and whether he then stands behind the meeting */
const CASES: Record<string, { over?: Record<string, unknown>; mark?: (r: any) => void; none?: true; earns: boolean }> = {
  'at other hours': { earns: true },
  'at the same hours': { over: { sTime: '09:00', eTime: '10:00' }, earns: false },
  'none': { none: true, earns: false },
  'marked info only': { mark: r => { r.info = true }, earns: false },
  'cancelled': { mark: r => { r.cx = true }, earns: false },
  'rejected': { mark: r => { r.acc = 'r' }, earns: false },
}
for (const ph of [AVAIL, ALL]) for (const [name, c] of Object.entries(CASES)) for (const how of ['unopened', 'opened', 'saved']) {
  it(`the answer changed to Yes, for ${ph}, his other duty ${name}, the week ${how} (D4863, D2329)`, () => {
    const sat = '2026-08-01', week = '27/07/2026'
    signInAs('saber'); loadWeek(HOME)
    expect(addAccount('tally', TALLY, 'main')).toBeNull()
    if (!c.none) gate(sat, c.over, c.mark)
    meeting(sat, ph, 0)
    signInAs('saber')
    if (how !== 'unopened') loadWeek(week)
    if (how === 'saved') { setOilBlanket(4, true); loadWeek(HOME); expect(stashHas(week)).toBe(true) }
    if (how === 'unopened') closed(week)
    answer(sat, 0.5)
    const line = told(TALLY), behind = held(sat)
    if (how === 'unopened') closed(week)               // the asking saves nothing
    expect(told(SABER)).toEqual([])
    if (CURWEEK !== week) loadWeek(week)
    const got = credited(5)
    expect(got.length, 'the premise: it earns others').toBeGreaterThan(1)
    expect(got.includes(TALLY), 'what the day credits him').toBe(c.earns)
    if (c.earns) { const { d } = daySnap(5); expect(oilAmount(d.oilev, oilEarnedWork(d, d.oilev)[TALLY]!)).toBe(0.5) }
    expect(line).toEqual([`OIL answer changed to Yes${c.earns ? '' : OTHERS} · Saber`])
    expect(behind, 'those the bell holds behind it are those the day credits').toEqual(got)
  })
}

it('moved onto, then off, the only day he works, a kept Yes both ways: he reads where his own OIL begins and ends (D4863, D4767)', () => {
  const sat = '2026-08-22', sun = '2026-08-23', week = '17/08/2026'
  signInAs('saber'); loadWeek(HOME)
  expect(addAccount('tally', TALLY, 'main')).toBeNull()
  gate(sat); meeting(sat, AVAIL, 0.5); signInAs('saber')
  expect(commitInput(the(), { ...draftOf(the()), start: sun }, [AVAIL], { oil: { [sun]: 0.5 } })).toBe(true)
  for (const [start, di, want] of [[sat, 5, 'Now Sat 22 Aug, so it earns OIL again'], [sun, 6, `Now Sun 23 Aug${OTHERS}`]] as const) {
    closed(week); NOTICES.length = 0
    expect(commitInput(the(), { ...draftOf(the()), start }, [AVAIL])).toBe(true)
    const line = told(TALLY); closed(week)
    loadWeek(week)
    const got = credited(di)
    expect(got.length).toBeGreaterThan(1); expect(got.includes(TALLY)).toBe(start === sat)
    expect(line).toEqual([`${want} · Saber`])
    loadWeek(HOME)
  }
})

describe('the demo’s second week, never opened: the people its own programme holds', () => {
  it('those on something at those hours are not behind it, and whoever filed it is told so', () => {
    const iso = '2026-07-25', week = '20/07/2026'
    signInAs('saber'); loadWeek(HOME); closed(week)
    signInAs('ranger')
    expect(commitInput(null, draft({ type: 'Meeting', start: iso, title: 'Brief', sTime: '00:01', eTime: '23:58' }), [AVAIL], { oil: { [iso]: 0 } })).toBe(true)
    answer(iso, 0.5)
    const line = told(RANGER), behind = held(iso)
    closed(week); loadWeek(week)
    const got = credited(5)
    expect(behind).toEqual(got)
    expect(line).toEqual([`OIL answer changed to Yes${got.includes(RANGER) ? '' : OTHERS} · Saber`])
  })
  it('on every day of it, Monday to Sunday, the bell’s crowd is the opened day’s', () => {
    signInAs('saber'); loadWeek(HOME)
    const isos = ['2026-07-20', '2026-07-21', '2026-07-22', '2026-07-23', '2026-07-24', '2026-07-25', '2026-07-26']
    const win = { type: 'Meeting', sTime: '09:00', eTime: '15:00' }
    isos.forEach((start, i) => expect(commitInput(null, draft({ ...win, start, title: `Brief ${i}` }), [AVAIL], i > 4 ? { oil: { [start]: 0.5 } } : undefined)).toBe(true))
    closed('20/07/2026')
    const before = isos.map((iso, i) => held(iso, `Brief ${i}`))
    loadWeek('20/07/2026')
    const after = isos.map((iso, i) => held(iso, `Brief ${i}`))
    expect(before).toEqual(after)
    expect(before.some(x => x.length < before[6]!.length), 'the premise: some day keeps somebody busy').toBe(true)
  })
})

it('149’s input in a week nobody opened: worked out as 149’s, with 142 in view or 149', () => {
  const sat = '2026-08-01', week = '27/07/2026'
  signInAs('kestrel')
  expect(commitInput(null, draft({ type: 'Meeting', start: sat, title: 'Brief' }), [AVAIL], { oil: { [sat]: 0.5 } })).toBe(true)
  closed(week)
  const inView = held(sat)
  signInAs('saber'); expect(enterSquadron('u142')).not.toBe(false)
  const from142 = held(sat)
  signInAs('kestrel'); loadWeek(week)
  const got = credited(5)
  expect(got).toContain(KESTREL)
  expect(inView).toEqual(got); expect(from142).toEqual(got)
})

it('149’s own flying week, never saved, asked with 142 in view: 149’s programme says who is free, never 142’s of the same dates', () => {
  const isos = ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17']
  signInAs('kestrel')
  isos.forEach((start, i) => expect(commitInput(null, draft({ type: 'Meeting', start, title: `Brief ${i}`, sTime: '09:00', eTime: '15:00' }), [AVAIL])).toBe(true))
  const open = isos.map((iso, i) => held(iso, `Brief ${i}`))
  expect(new Set(open.map(x => x.length)).size, 'the premise: its programme keeps somebody busy on some day').toBeGreaterThan(1)
  signInAs('saber'); enterSquadron('u142'); stashDrop('u149@13/07/2026')
  expect(isos.map((iso, i) => held(iso, `Brief ${i}`))).toEqual(open)
})

it('asking twice reads the same, and leaves the week’s own days as they were', () => {
  const sat = '2026-08-01', week = '27/07/2026'
  signInAs('saber'); loadWeek(HOME)
  expect(addAccount('tally', TALLY, 'main')).toBeNull()
  gate(sat); meeting(sat, AVAIL, 0.5)
  const a = held(sat), b = held(sat)
  expect(a).toContain(TALLY); expect(b).toEqual(a)
  loadWeek(week)
  expect(DAYS[5].ground.filter((g: any) => g.src === String(the().iid))).toHaveLength(1)
  expect(idsOf(the())).toEqual([AVAIL])
})

it('a week across New Year, moved out of it and back', () => {
  const sat = '2027-01-02', week = '28/12/2026', sun = '2026-12-27'
  signInAs('saber'); loadWeek(HOME)
  expect(addAccount('tally', TALLY, 'main')).toBeNull()
  gate(sat); meeting(sat, AVAIL, 0.5); signInAs('saber')
  expect(commitInput(the(), { ...draftOf(the()), start: sun }, [AVAIL], { oil: { [sun]: 0.5 } })).toBe(true)
  const lines: string[][] = []
  for (const start of [sat, sun]) { NOTICES.length = 0; expect(commitInput(the(), { ...draftOf(the()), start }, [AVAIL])).toBe(true); lines.push(told(TALLY)); closed(week); closed('21/12/2026') }
  expect(lines[0]).toHaveLength(1); expect(lines[0]![0]).toMatch(/^Now Sat 2 Jan.*, so it earns OIL again · Saber$/)
  expect(lines[1]).toHaveLength(1); expect(lines[1]![0]).toMatch(/^Now Sun 27 Dec.*, which earns OIL for others, not you · Saber$/)
  expect(commitInput(the(), { ...draftOf(the()), start: sat }, [AVAIL])).toBe(true)
  const behind = held(sat); closed(week); loadWeek(week)
  expect(behind).toContain(TALLY); expect(behind).toEqual(credited(5))
})

it('a SANS person of 149, on a day of 149’s nobody opened, with 149 in view or 142', () => {
  const sat = '2026-08-01', week = '27/07/2026'
  const man = rosterOf('u149', sat).find((p: string) => p !== KESTREL && !(PEOPLE as any)[p].special && !(PEOPLE as any)[p].pers)!
  const was = (PEOPLE as any)[man].san
  ;(PEOPLE as any)[man].san = true
  try {
    signInAs('kestrel')
    expect(commitInput(null, draft({ type: 'Meeting', start: sat, title: 'Brief' }), [AVAIL], { oil: { [sat]: 0.5 } })).toBe(true)
    expect(held(sat), 'the premise: with no other duty he is not behind it').not.toContain(man)
    expect(commitInput(null, draft({ type: 'Duty', start: sat, title: 'Gate', sTime: '15:00', eTime: '16:00' }), [man], { oil: { [sat]: 0 } })).toBe(true)
    closed(week)
    const in149 = held(sat)
    signInAs('saber'); enterSquadron('u142')
    const from142 = held(sat)
    signInAs('kestrel'); loadWeek(week)
    const got = credited(5)
    expect(got).toContain(man); expect(got).not.toContain(TALLY)
    expect(in149).toEqual(got); expect(from142).toEqual(got)
  } finally { (PEOPLE as any)[man].san = was }
})

it('from the week on screen to one nobody opened, and back, where he works only the second day', () => {
  const sat = '2026-08-01', here = '2026-07-18'
  signInAs('saber'); loadWeek(HOME)
  expect(addAccount('tally', TALLY, 'main')).toBeNull()
  gate(sat); meeting(sat, AVAIL, 0.5); signInAs('saber')
  expect(commitInput(the(), { ...draftOf(the()), start: here }, [AVAIL], { oil: { [here]: 0.5 } })).toBe(true)
  const lines: string[][] = []
  for (const start of [sat, here]) { NOTICES.length = 0; expect(commitInput(the(), { ...draftOf(the()), start }, [AVAIL])).toBe(true); lines.push(told(TALLY)) }
  expect(lines).toEqual([['Now Sat 1 Aug, so it earns OIL again · Saber'], [`Now Sat 18 Jul${OTHERS} · Saber`]])
  closed('27/07/2026')
})

it('Undo and Redo of the answer: the line goes, and the same line comes back, the week still never saved', () => {
  const sat = '2026-08-01'
  signInAs('saber'); loadWeek(HOME)
  expect(addAccount('tally', TALLY, 'main')).toBeNull()
  gate(sat); meeting(sat, AVAIL, 0); answer(sat, 0.5)
  const one = told(TALLY)
  expect(one).toEqual(['OIL answer changed to Yes · Saber'])
  undo(); expect(told(TALLY).join()).not.toMatch(/OIL/)
  redo(); expect(told(TALLY)).toEqual(one)
  closed('27/07/2026')
})
