// @vitest-environment jsdom
/* ONE REQUEST, ONE ROW, WHOEVER IS LOOKING ([INFO-ONLY-BELL], the evidence sheet's find 40, 31 Dec 26; the plan docs/superpowers/plans/2026-12-29-info-only-bell-plan.md,
   "The row finder"). A request over several days has its one row where a scheduler put it. The finder (engine/weekstash.ts rowElsewhere) missed
   that row when another squadron was picked, or when the week on screen was of another year, and a second one was worked out on the request's first
   day: Tally, a SANS person whose duty stands on the Monday, was told that he earns OIL on the Saturday, and earned none. The first cases are
   Astra's (chat 688's read), moved in: each is saved by the app's own doors, then held against what the day credits once it is opened.
   (Turned 1 Jan 27 by D4882, D175: a filed input has its line on its first day before anybody opens that week, so Accept on a later day is refused,
   and the duty here comes to its Monday by its dates; the finder of saved rows, asked here, is `savedRowElsewhere` now.) */
import { beforeEach, describe, expect, it } from 'vitest'
import { at, moveMan, withThird, signInAs, signOut } from '../test-support/msq-world'
import { ALL, AVAIL, KESTREL, RANGER, TALLY, draft, told } from '../test-support/shareddelete-bell-kit'
import { INPUTS, idsOf } from '../engine/inputs'
import { rosterOf } from '../engine/roster'
import { CURWEEK } from '../engine/waves'
import { UNIT } from '../engine/unitview'
import { dayIso } from '../engine/verid'
import { DAYS } from '../engine/data'
import { acceptInput, unacceptInput } from '../engine/slots'
import { daySnap } from '../engine/publish'
import { unsavedWeek } from '../engine/weekctx'
import { inputEarners, oilEarnedWork } from '../engine/oilev'
import { savedRowElsewhere as rowElsewhere, stashDays, stashDrop, stashHas, stashPut } from '../engine/weekstash'
import { addAccount } from './accounts'
import { stampChanged } from './inputstamp'
import { NOTICES } from './notices'
import { enterSquadron, loadWeek } from './store'
import { afterSchedMutate } from './view'
import { accCtl } from '../ui/html'
import { commitInput, draftOf, markMoved, mergeOil, saveBatchX } from '../ui/inputedit'
import { setOilBlanket } from '../ui/oilmode'

withThird()
const HOME = '13/07/2026', AUG = '27/07/2026', LATER = '03/08/2026', DEC = '28/12/2026', JAN = '04/01/2027', JAN2 = '11/01/2027'
const SAT = '2026-08-01', SUN = '2026-08-02', MON = '2026-08-03'
beforeEach(() => {
  for (const u of ['u142', 'u149']) for (const w of [AUG, LATER, '21/12/2026', DEC, JAN, JAN2]) stashDrop(`${u}@${w}`)
  signInAs('saber'); loadWeek(HOME); NOTICES.length = 0
})
const the = (title: string): any => INPUTS.find((r: any) => r.title === title)
/** the day of every row it has: two on one day read [5, 5] */
const rows = (days: any[], r: any): number[] => days.flatMap((d: any, i: number) => ((d?.ground || []) as any[]).filter(g => g.src === r.iid).map(() => i))
/** Tally's duty over these days, answered No, its row on the programme of the week's `di`th day: filed for that day alone, put there by a scheduler, then
 *  given the other days, which leaves its line where it stands (D4882) */
const duty = (start: string, end: string, week: string, di: number, who = TALLY): any => {
  const on = dayIso(week, di), o = { type: 'Duty', title: 'Gate', sTime: '14:00', eTime: '15:00' }
  expect(commitInput(null, draft({ ...o, start: on, end: on }), [who])).toBe(true)
  loadWeek(week)
  const r = the('Gate')
  expect(unacceptInput(di, r)).toBe(true); afterSchedMutate(); expect(acceptInput(di, r, 'g'), 'the premise: put on the programme there').toBe(true)
  markMoved(r); afterSchedMutate()
  expect(commitInput(r, { ...draftOf(r), start, end }, [who], { oil: { [start]: 0 } })).toBe(true); afterSchedMutate()
  expect(rows(DAYS, r)).toEqual([di])
  return r
}
const view = (unit: string): void => { enterSquadron(unit, false, true); expect(UNIT).toBe(unit) }

/* where the asker stands, and what the target week is */
const MODES = ['the Monday saved', 'the Monday on screen', 'the target week saved', 'another squadron picked', 'another squadron on that very Monday’s week', '2027 on screen',
  'a kept Yes moved back, another squadron picked', 'a kept Yes moved back, 2027 on screen'] as const
for (const ph of [AVAIL, ALL]) for (const mode of MODES) {
  it(`his duty stands on the Monday, the meeting for ${ph} on the Saturday: ${mode}`, () => {
    const moved = mode.startsWith('a kept Yes'), other = mode.includes('another squadron'), target = mode === 'the target week saved'
    expect(addAccount('tally', TALLY, 'main')).toBeNull()
    const r = duty(SAT, MON, LATER, 0)
    if (mode !== 'the Monday on screen') loadWeek(HOME)
    if (target) { loadWeek(AUG); setOilBlanket(4, true); loadWeek(HOME) }
    signOut(); signInAs('tally')
    expect(commitInput(null, draft({ start: SAT, title: 'Brief' }), [ph, RANGER], { oil: { [SAT]: moved ? 0.5 : 0 } })).toBe(true)
    signOut(); signInAs('ranger')
    if (moved) expect(commitInput(the('Brief'), { ...draftOf(the('Brief')), start: '2026-08-08' }, idsOf(the('Brief')), { oil: { '2026-08-08': 0.5 } })).toBe(true)
    if (mode.includes('2027')) loadWeek(JAN)
    if (mode.includes('that very')) loadWeek(LATER)
    if (other || target) view('u149')
    expect(stashHas(`u142@${AUG}`), 'the premise: nobody opened it, one case aside').toBe(target)
    NOTICES.length = 0
    const m = the('Brief')
    if (moved) expect(commitInput(m, { ...draftOf(m), start: SAT }, idsOf(m))).toBe(true)
    else expect(saveBatchX(() => { m.oil = mergeOil(m, { [SAT]: 0.5 }); stampChanged(m); return true }).ok).toBe(true)
    const line = told(TALLY), own = inputEarners(m, SAT, true).own
    const worked = (target ? stashDays(`u142@${AUG}`)! : unsavedWeek(`u142@${AUG}`)).days
    expect(line).toEqual([moved ? 'Now Sat 1 Aug · Ranger' : 'OIL answer changed to Yes, which earns OIL for others, not you · Ranger'])
    expect(rows(worked, r), 'no second row').toEqual([])
    expect(own(TALLY)).toBe(null); expect(own(RANGER)).toBe(true)
    /* …and that is what the day credits once it is opened */
    if (UNIT !== 'u142') view('u142')
    loadWeek(AUG)
    expect(rows(DAYS, r)).toEqual([])
    const { d } = daySnap(5), work = oilEarnedWork(d, d.oilev)
    const credited = Object.keys(work).filter(p => work[p]!.some(x => x.item === `i:${m.iid}`))
    expect(credited).toContain(RANGER); expect(credited).not.toContain(TALLY)
  })
}

describe('the finder, whichever year is on screen when it is asked, first or second', () => {
  for (const [name, start, end, week, iso] of [['2026', SAT, MON, LATER, MON], ['2027', '2027-01-09', '2027-01-11', JAN2, '2027-01-11']] as const)
    for (const order of [[HOME, JAN], [JAN, HOME]]) it(`a row of ${name}, asked from ${order.join(', then ')}`, () => {
      const r = duty(start, end, week, 0)
      for (const from of [...order, order[0]!]) { loadWeek(from); expect(rowElsewhere(r.iid, r), from).toMatchObject({ week, di: 0, iso }) }
    })
  it('the card names the day and Accept refuses a second row, across New Year', () => {
    const r = duty('2026-12-27', '2027-01-04', DEC, 3)
    loadWeek('21/12/2026'); expect(rowElsewhere(r.iid, r), 'asked once with 2026 on screen').toMatchObject({ iso: '2026-12-31' })
    loadWeek(JAN)
    expect(accCtl(0, r)).toContain('On Thu 31 Dec'); expect(accCtl(0, r)).not.toContain('data-acc="g"')
    expect(acceptInput(0, r, 'g')).toBe(false)
    expect(rows(DAYS, r)).toEqual([])
  })
})

describe('the finder asks the squadron whose week is worked out', () => {
  for (const from of ['another squadron picked', '2027 on screen']) it(`a request with no row anywhere still lands on its first day, ${from}`, () => {
    expect(commitInput(null, draft({ type: 'Duty', title: 'Gate', start: SAT, end: MON, sTime: '14:00', eTime: '15:00' }), [TALLY], { oil: { [SAT]: 0 } })).toBe(true)
    if (from.startsWith('2027')) loadWeek(JAN); else view('u149')
    expect(rows(unsavedWeek(`u142@${AUG}`).days, the('Gate'))).toEqual([5])
  })
  it('149’s own request, its row on 149’s Monday: found with 142 picked, and never as 142’s', () => {
    signInAs('kestrel')
    const man = rosterOf('u149', SAT).find((p: string) => p !== KESTREL)!
    const r = duty(SAT, MON, LATER, 0, man)
    loadWeek(HOME)
    expect(rowElsewhere(r.iid, r)).toMatchObject({ iso: MON })
    signInAs('saber'); enterSquadron('u142')
    expect(rowElsewhere(r.iid, r, 'u149')).toMatchObject({ iso: MON })
    expect(rowElsewhere(r.iid, r), 'not on a week of 142’s').toBe(null)
    expect(rows(unsavedWeek(`u149@${AUG}`).days, r)).toEqual([])
  })
  it('someone who changes squadron part-way through it: each squadron’s week is worked out from its own, whichever is picked', () => {
    at(SAT); expect(moveMan(TALLY, 'u149')).toMatchObject({ ok: true })          // 149’s from Sun 2 Aug
    expect(commitInput(null, draft({ type: 'Duty', title: 'Gate', start: SAT, end: MON, sTime: '14:00', eTime: '15:00' }), [TALLY], { oil: { [SAT]: 0, [SUN]: 0 } })).toBe(true)
    const r = the('Gate')
    view('u149'); loadWeek(LATER)
    expect(acceptInput(0, r, 'g'), 'the premise: 149 puts it on its Monday').toBe(true)
    markMoved(r); afterSchedMutate()
    const seen: number[][] = [rows(unsavedWeek(`u142@${AUG}`).days, r)]          // 149’s Monday still on screen
    loadWeek(HOME)
    for (const u of ['u149', 'u142']) { if (UNIT !== u) view(u); seen.push(rows(unsavedWeek(`u142@${AUG}`).days, r)) }
    loadWeek(AUG); seen.push(rows(DAYS, r))
    expect(seen, 'as opening 142’s week shows it').toEqual([[5], [5], [5], [5]])
  })
  for (const from of ['142 in view', '149 in view', '2027 on screen']) it(`its saved Monday cannot be read: no row is worked out on an unknown, ${from}`, () => {
    const r = duty(SAT, MON, LATER, 0)
    loadWeek(HOME); stashPut(`u142@${LATER}`, '{bad')
    if (from.startsWith('2027')) loadWeek(JAN)
    if (from.startsWith('149')) view('u149')
    expect(rowElsewhere(r.iid, r, 'u142')).toBe('unreadable')
    expect(rows(unsavedWeek(`u142@${AUG}`).days, r)).toEqual([])
  })
  it('another squadron’s week that cannot be read says nothing of this one’s request', () => {
    expect(commitInput(null, draft({ type: 'Duty', title: 'Gate', start: SAT, end: MON, sTime: '14:00', eTime: '15:00' }), [TALLY], { oil: { [SAT]: 0, [SUN]: 0 } })).toBe(true)
    stashPut(`u149@${LATER}`, '{bad')
    const r = the('Gate')
    expect(rowElsewhere(r.iid, r)).toBe(null)
    expect(rowElsewhere(r.iid, r, 'u149')).toBe('unreadable')
    expect(CURWEEK).toBe(HOME)
    expect(rows(unsavedWeek(`u142@${AUG}`).days, r)).toEqual([5])
  })
  it('the week on screen is never “elsewhere” for its own squadron, though a saved copy of it is kept (Astra 2’s)', () => {
    const r = duty(SAT, MON, LATER, 0)
    loadWeek(HOME); loadWeek(LATER)
    expect(rows(DAYS, r)).toEqual([0]); expect(stashHas(LATER), 'the premise: its saved copy is kept').toBe(true)
    expect(rowElsewhere(r.iid, r)).toBe(null)
  })
  it('its own squadron’s unreadable week, on no day of the request, holds nothing up (Astra 2’s)', () => {
    expect(commitInput(null, draft({ type: 'Duty', title: 'Gate', start: SAT, end: MON, sTime: '14:00', eTime: '15:00' }), [TALLY], { oil: { [SAT]: 0, [SUN]: 0 } })).toBe(true)
    const r = the('Gate')
    stashPut('u142@21/12/2026', '{bad')
    expect(rowElsewhere(r.iid, r)).toBe(null)
    expect(rows(unsavedWeek(`u142@${AUG}`).days, r)).toEqual([5])
  })
  it('the demo’s own second week, whose days are written without a year, saved and unreadable: still an unknown with 2027 on screen', () => {
    const week = '20/07/2026'
    expect(commitInput(null, draft({ type: 'Duty', title: 'Gate', start: '2026-07-24', end: '2026-07-27', sTime: '14:00', eTime: '15:00' }), [TALLY])).toBe(true)
    const r = the('Gate')
    stashPut(week, '{bad')
    try { for (const from of [HOME, JAN]) { loadWeek(from); expect(rowElsewhere(r.iid, r), from).toBe('unreadable') } }
    finally { stashDrop(week) }
  })
})
