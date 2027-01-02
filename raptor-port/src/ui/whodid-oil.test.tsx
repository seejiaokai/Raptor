// @vitest-environment jsdom
/* "WHAT THIS DAY EARNS" NAMES WHOEVER PRESSED THE OIL DECISION BEHIND IT, and a line nobody can be named for says "earlier" ([OIL-DECISION-NAME],
   [ASTRA-LOOK-BACK-FAULTS]; the names plan §12, 5 and 7; D4780, D4782). OIL is earned leave. A published Friday that is a public holiday, its
   decisions pressed in OIL Earn on the Scheduler Board: "No OIL earned" for the day, one person tapped off an event. A name only where the
   decisions alone keep the line there: with another cause beside them "earlier", and where none was pressed no name, for nobody did it. */
import { beforeEach, describe, expect, it } from 'vitest'
import { PID, signOut, useMsqWorld } from '../test-support/msq-world'
import { amend, as, copyPlan, file, friday, FRI, load, plainDay, plan, publish, remove, said, save, settle, two, type, useFriday, version, whoFor, withdraw } from '../test-support/waiting-doors'
import { ELOG, elogLoad, logEdit } from '../engine/editlog'
import { dayCurVer, daySnapOf } from '../engine/publish'
import { rulesReset, rulesSave, VCONF } from '../engine/rules'
import { validate } from '../engine/validate'
import { holidayAdd } from '../leavewar/state/store'
import { loadWeek } from '../state/store'
import { globalRedo, globalUndo } from '../undo/timeline'
import { boardArmClick, boardHTML, boardMbtn } from './board'
import { commitInput, draftOf } from './inputedit'
import { oilBlanketOn, oilModeOn, toggleOilMode } from './oilmode'
import { setOilList } from './pops'

useMsqWorld(); useFriday()
beforeEach(() => { rulesReset() })

const HOL = '2026-07-17', EARNS = 'What this day earns'
/** Friday made a public holiday by Saber, with these people on MASS BRIEF from 06:00 to 09:00 */
const holiday = (...people: string[]) => {
  as('saber', 7); expect(holidayAdd({ kind: 'ph', name: 'Founders', from: HOL, to: HOL } as any).ok).toBe(true); setOilList(null)
  plainDay(); Object.assign(friday().allhands[0], { end: '09:00', who: people }); as('saber', 7)
}
const inOil = async (press: () => void) => { if (!oilModeOn(FRI)) toggleOilMode(FRI); try { press() } finally { if (oilModeOn(FRI)) toggleOilMode(FRI) } await settle() }
/** the day's "No OIL earned" switch */
const none = () => inOil(() => { const i = document.createElement('input'); i.type = 'checkbox'; i.dataset.oilblank = String(FRI); boardMbtn({ target: i } as unknown as MouseEvent) })
/** a person's puck tapped on MASS BRIEF, as the board draws it in OIL Earn */
const tap = (person: string) => inOil(() => {
  const host = document.createElement('div'); host.innerHTML = boardHTML(FRI); document.body.append(host)
  try {
    const puck = [...host.querySelectorAll<HTMLElement>(`[data-oilp="${person}"]`)].find(x => x.dataset.oilitem === 'r:mb'); expect(puck, `${person} can earn on MASS BRIEF`).toBeTruthy()
    boardArmClick({ target: puck!, stopPropagation() {}, preventDefault() {} } as unknown as MouseEvent)
  } finally { host.remove() }
})
const leave = async (person: string) => { expect(commitInput(null, { ...draftOf({ person, type: 'LL', date: 'Jul 17', yr: 2026, allday: true, s: 0, e: 1439, remarks: '' }), start: HOL, end: HOL } as any, [person])).toBe(true); await settle() }
const earns = () => said().filter(l => l.where === EARNS || / · who it stands for$/.test(l.where)).map(l => [l.who, l.when])
const read = () => { const l = earns(); elogLoad(); expect(earns()).toEqual(l); return l }

describe('whoever pressed the OIL decision', () => {
  it('"No OIL earned" by Hunter: Hunter; switched off again: nothing waits', async () => {
    holiday(PID.ranger); await publish(); as('hunter', 8); await none(); expect(oilBlanketOn(FRI)).toBe(true)
    expect(read()).toEqual([['Hunter', '15/7 08:00']]); as('saber', 9); await none(); expect(said()).toEqual([])
  })
  it('one person tapped off by Saber, another by Hunter: Hunter; Hunter’s tapped on again: Saber', async () => {
    holiday(PID.ranger, 'pike'); await publish(); as('saber', 8); await tap(PID.ranger); expect(read()).toEqual([['Saber', '15/7 08:00']])
    as('hunter', 9); await tap('pike'); expect(read()).toEqual([['Hunter', '15/7 09:00']]); as('hunter', 10); await tap('pike'); expect(read()).toEqual([['Saber', '15/7 08:00']])
  })
  it('through an Undo and a Redo, the week left and come back to', async () => {
    holiday(PID.ranger, 'pike'); await publish(); as('saber', 8); await tap(PID.ranger); as('hunter', 9); await tap('pike')
    expect(globalUndo().ok).toBe(true); await settle(); expect(read()).toEqual([['Saber', '15/7 08:00']]); expect(globalRedo().ok).toBe(true); await settle()
    loadWeek('20/07/2026'); await settle(); loadWeek('13/07/2026'); await settle(); expect(read()).toEqual([['Hunter', '15/7 09:00']])
  })
  it('each plan has its own: pressed on Plan B by Hunter, nothing on Plan A, and back on B still Hunter, on a copy of it too', async () => {
    holiday(PID.ranger); const { a, b } = await two(); await publish(); as('hunter', 8); await none(); as('saber', 9); await plan(a); expect(said()).toEqual([])
    await plan(b); expect(read()).toEqual([['Hunter', '15/7 08:00']]); await copyPlan(); expect(read()).toEqual([['Hunter', '15/7 08:00']])
  })
  it('a plan that had it as the day went out: whoever brought it in', async () => {
    holiday(PID.ranger); const { a, b } = await two(); await none(); await plan(a); await publish(); as('hunter', 8); await plan(b)
    expect(read()).toEqual([['Hunter', '15/7 08:00']])
  })
  it('a version loaded that went out without it: who loaded it; an amendment out with it, and taken back: who pressed it', async () => {
    holiday(PID.ranger); await publish(); const v0 = version(); as('hunter', 8); await none(); expect(await amend()).toBe(true); expect(said()).toEqual([])
    as('saber', 9); await load(v0); expect(read()).toEqual([['Saber', '15/7 09:00']])
    as('saber', 10); await none(); expect(said()).toEqual([]); expect(await withdraw()).toBe(true); expect(read().map(x => x[0])).toEqual(['Saber'])
  })
})

describe('a decision beside another cause', () => {
  it('a Logic change is a line of its own, with no name yet ([OIL-SETTING-HISTORY]); the decision’s stays its presser’s', async () => {
    holiday(PID.ranger, 'pike'); await publish(); as('hunter', 8); await tap('pike'); as('saber', 9); Object.assign(VCONF, { oilFullMin: 60 }); rulesSave(); validate(); await settle()
    const oil = said().filter(l => /earns|Logic values/.test(l.where)); expect(oil.map(l => [/Logic/.test(l.where), l.who])).toEqual([[false, 'Hunter'], [true, '']])
  })
  it('somebody’s leave takes them out of the ALL AVAIL crowd, and a person is tapped off: "earlier"; the leave alone is its own line’s', async () => {
    holiday(PID.ranger, 'allavail'); await publish(); as('hunter', 8); await tap(PID.ranger); expect(read()).toEqual([['Hunter', '15/7 08:00']])
    await tap(PID.ranger); expect(said()).toEqual([])
    as('saber', 9); await type(`ap:${FRI}.1.str`, '05:05'); 
    const crowd = (daySnapOf(FRI, dayCurVer(FRI)) as any).d.oilev.sent['r:mb'] as string[], one = crowd.find(p => p !== PID.ranger && p !== PID.saber && !friday().waves.some((w: any) => JSON.stringify(w).includes(`"${p}"`)))!
    expect(one, 'the premise: somebody stands behind ALL AVAIL').toBeTruthy(); await leave(one)
    /* (that is the leave's own doing, and folds into its line) */
    expect(read()).toEqual([]); expect(said().filter(l => / LL$/.test(l.where)).map(l => l.who)).toEqual(['Saber'])
    as('hunter', 10); await tap(PID.ranger); expect(read()).toEqual([['earlier', '']])
  })
  it('a meeting that earns re-timed by Saber, whose own line would say so: the decision is still Hunter’s', async () => {
    holiday(PID.ranger); await file(['pike']); const r = (await import('../engine/inputs')).INPUTS[0] as any
    expect(commitInput(r, draftOf(r), ['pike'], { oil: { [HOL]: 1 } } as any)).toBe(true); await settle(); await publish()
    as('hunter', 8); await tap(PID.ranger); as('saber', 9); await save({ eTime: '15:00' })
    expect(whoFor(/Review/i)).toEqual(['Saber']); expect(earns()).toEqual([['Hunter', '15/7 08:00']])
  })
})

describe('"earlier", never a blank', () => {
  it('a change whose line has gone from the history', async () => {
    plainDay(); as('saber', 7); await file([PID.ranger]); await file(['pike'], 'Lunch'); await publish()
    await save({ sTime: '09:05' }); await remove('Lunch'); await type(`ap:${FRI}.0.str`, '05:05'); signOut(); as('hunter', 8)
    for (let i = 0; i < 2000; i++) logEdit('dn:1.0', 'Note ' + i, 'Note ' + (i + 1))
    await settle(); expect(ELOG.rows.some(r => r.who === 'Saber')).toBe(false)
    expect(said().length).toBe(3); for (const l of said()) expect([l.who, l.when], l.where).toEqual(['earlier', ''])
  })
})
