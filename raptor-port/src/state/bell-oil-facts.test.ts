// @vitest-environment jsdom
/* WHAT THE BELL KNOWS OF AN INPUT'S OIL BEFORE IT PICKS A WORD ([INFO-ONLY-BELL], 30 Dec 26; the plan
   docs/superpowers/plans/2026-12-29-info-only-bell-plan.md, "The design", parts 1 to 4): the world before the save, the answers that save
   gave, and who earns (engine/oilev.ts inputEarns). His rulings: D4762, D4763, D4765, D4766, D4767, D4768.
   The words themselves, through the real doors: state/sharedinput-keeps-bell.test.ts. Sat 18 and Sun 19 Jul 26 are the week's non-working days. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs } from '../test-support/msq-world'
import { AVAIL, HEX, OUTLAW, RANGER, filed, iid, the } from '../test-support/shareddelete-bell-kit'
import { INPUTS, idsOf, inpWin } from '../engine/inputs'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { CURWEEK } from '../engine/waves'
import { inputEarns, type OilWorld } from '../engine/oilev'
import { activeEnvelope } from '../command'
import { commitInput, draftOf, mergeOil } from '../ui/inputedit'
import { setOilBlanket, toggleOilPerson } from '../ui/oilmode'
import { NOTICES, oilGivenOf } from './notices'
import { loadWeek, writeInputs } from './store'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const FRI = '2026-07-17', SAT = '2026-07-18', SUN = '2026-07-19', SAT2 = '2026-07-25'
type Ans = Record<string, number>
const DUTY = { type: 'Duty', start: SAT, title: '' }
const save = (over: Record<string, unknown>, oil?: Ans, list = idsOf(the()).map(String)): void => {
  signInAs('saber'); expect(commitInput(the(), { ...draftOf(the()), ...over }, list, oil ? { oil } : undefined)).toBe(true)
}
const duty = (oil?: Ans, people = [HEX, OUTLAW], over: Record<string, unknown> = DUTY): void => { filed('ranger', people, over); if (oil) save({}, oil) }
const tap = (di: number, ...ps: string[]): void => { signInAs('saber'); for (const p of ps) toggleOilPerson(di, p, `i:${iid()}`) }
/** the loaded week and the inputs as they stand now, as the command's own copy of them stands before it (state/sched-commit.ts tellBegin) */
const world = (): OilWorld => ({ unit: 'u142', wk: CURWEEK, days: structuredClone(DAYS), inputs: structuredClone(INPUTS) })
const behind = (iso: string, di: number): string[] => { const w = inpWin(the())!; return HOOKS.oilSentinel(iso, [w[0], w[1]], DAYS[di]).map(String).filter(p => !idsOf(the()).map(String).includes(p)) }
const someone = (iso = SAT, di = 5): string => behind(iso, di).find(p => ![RANGER, OUTLAW, HEX].includes(p))!

describe('who earns, asked of the world before a save (engine/oilev.ts inputEarns)', () => {
  it('one behind ALL AVAIL on alone under a No, then added by name: he earned before, read of the inputs as they stood', () => {
    duty({ [SAT]: 0 }, [OUTLAW, AVAIL]); const him = someone(); tap(5, him)
    const was = world(), b = structuredClone(the()); save({ type: 'Personal' }, undefined, [OUTLAW, AVAIL, him])
    expect(inputEarns(b, SAT, false), 'the inputs as they stand now have him busy with it').toBe(false)
    expect(inputEarns(b, SAT, false, undefined, was)).toBe(true)
  })
  it('its own row, made again only after the bell has spoken, keeps nobody it no longer holds out of its ALL AVAIL', () => {
    duty({ [SAT]: 0.5 }, [HEX, AVAIL]); const old = structuredClone(DAYS)
    expect(old[5].ground.some((g: any) => g.src === iid()), 'the premise: its row, Hex on it').toBe(true)
    save({}, undefined, [AVAIL]); expect(behind(SAT, 5), 'the premise: free once the row is made again').toContain(HEX)
    old[5].oild = { people: Object.fromEntries(behind(SAT, 5).filter(p => p !== HEX).map(p => [`${p}|i:${iid()}`, 'deny'])) }
    expect(inputEarns(the(), SAT, true, undefined, { ...world(), days: old })).toBe(true)
  })
  it('the switches of the world handed in, for its own squadron’s week alone; of any other week its stored copy', () => {
    duty({ [SAT]: 0.5 }); const open = world(); tap(5, HEX); const off = world()
    expect([open, off].map(w => inputEarns(the(), SAT, true, HEX, w))).toEqual([true, false])
    expect(inputEarns(the(), SAT, true, HEX, { ...open, unit: 'u149' }), 'another squadron’s days are no matter of it').toBe(false)
    expect(inputEarns(the(), SAT, true, HEX, { ...open, wk: '20/07/2026' }), 'nor another week’s').toBe(false)
    expect(inputEarns(the(), SAT, true, HEX, { ...open, days: [] }), 'none handed in: as they stand').toBe(false)
    duty({ [SAT2]: 0.5 }, [HEX, OUTLAW], { ...DUTY, start: SAT2 }); const here = CURWEEK, was = world()
    signInAs('saber'); loadWeek('20/07/2026'); setOilBlanket(5, true); loadWeek(here)
    expect(inputEarns(the(), SAT2, true, HEX, was)).toBe(false)
  })
})

describe('the answers a save gave (ui/inputedit.tsx mergeOil, state/notices.ts noteOilGiven)', () => {
  /** the days noted as given by a command that merges these answers into the duty */
  const given = (answers: Ans, first?: (r: any) => void): string[] => {
    let days: string[] = []
    signInAs('saber')
    expect(writeInputs(() => { first?.(the()); the().oil = mergeOil(the(), answers); days = [...oilGivenOf(activeEnvelope())?.get(iid()) ?? []].sort() })).toBe(true)
    return days
  }
  it('a day whose Yes or No is another, or that then has none; a day handed back as it stands is not one, nor an amount', () => {
    duty({ [SAT]: 0.5 }); expect(given({ [SAT]: 0 })).toEqual([SAT])
    duty({ [SAT]: 0.5 }); expect(given({ [SAT]: 0.5, [SUN]: 0 })).toEqual([SUN])
    duty({ [SAT]: 0.5 }); expect(given({ [SAT]: 1 })).toEqual([])
    duty({ [SAT]: 0.5 }); expect(given({ [SAT]: 1 }, r => { delete r.oil }), 'its old one dropped by the same save').toEqual([SAT])
  })
  it('kept by its own command alone, and outside every command by none', () => {
    duty(); expect(given({ [SAT]: 0 })).toEqual([SAT]); expect(given({ [SAT]: 0 })).toEqual([])
    expect(mergeOil(the(), { [SAT]: 0.5 })).toEqual({ [SAT]: 0.5 }); expect(oilGivenOf(null)).toBeUndefined()
  })
})
