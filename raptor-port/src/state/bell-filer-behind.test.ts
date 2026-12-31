// @vitest-environment jsdom
/* WHOEVER FILED AN INPUT AND IS IN IT, by name or behind its own ALL AVAIL or ALL: the bell weighs his own OIL the same way (his D4769: he
   reads that his own OIL ends, and "so it earns OIL again" where it begins, though others earn on; the ending's words since D4863: "which
   earns OIL for others, not you", before "which earns no OIL"). Found 31 Dec 26 by the
   breaker's walk (the sheet's find 32) and by a fresh reader (find 33): behind ALL AVAIL he read only the new date, the older words had
   told him. Everything here is saved by the app's own doors; who earns is held against the day's own credit. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs } from '../test-support/msq-world'
import { ALL, AVAIL, HEX, OUTLAW, RANGER, filed, iid, the, told } from '../test-support/shareddelete-bell-kit'
import { idsOf } from '../engine/inputs'
import { commitInput, draftOf } from '../ui/inputedit'
import { NOTICES } from './notices'
import { toggleOilPerson } from '../ui/oilmode'
import { daySnap } from '../engine/publish'
import { oilEarnedWork } from '../engine/oilev'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const THU = '2026-07-16', FRI = '2026-07-17', SAT = '2026-07-18', SUN = '2026-07-19'
const DUTY = { type: 'Duty', start: SAT, title: '' }
const save = (who: string, over: Record<string, unknown>, oil?: Record<string, number>, list = idsOf(the()).map(String)): void => {
  signInAs(who); NOTICES.length = 0
  expect(commitInput(the(), { ...draftOf(the()), ...over }, list, oil ? { oil } : undefined)).toBe(true)
}
const tapOn = (di: number, ...ps: string[]): void => { signInAs('saber'); for (const p of ps) toggleOilPerson(di, p, `i:${iid()}`) }
/** who the day credits from it, by the day's own evidence: never by what the bell reads */
const credited = (di: number): string[] => { const { d } = daySnap(di), w = oilEarnedWork(d, d.oilev); return Object.keys(w).filter(p => w[p]!.some(x => x.item === `i:${iid()}`)) }
const saturday = 'Now Sat 18 Jul · Saber', ends = 'Now Sat 18 Jul, which earns no OIL · Saber'
/* (his D4863: while others earn on, whoever filed it reads this for his own ending; before, `ends`) */
const others = 'Now Sat 18 Jul, which earns OIL for others, not you · Saber'

describe('whoever filed it, behind his own ALL AVAIL: his own OIL ends or begins while others earn on (D4769)', () => {
  for (const [name, people] of [['ALL AVAIL', [AVAIL]], ['ALL AVAIL and one named', [OUTLAW, AVAIL]], ['ALL', [ALL]]] as const) {
    it(`${name}: a No kept with Hex on alone; the Yes that earned him on the Sunday ends`, () => {
      filed('ranger', [...people], DUTY); save('ranger', {}, { [SAT]: 0 }); tapOn(5, HEX)
      save('saber', { start: SUN }, { [SUN]: 0.5 }); expect(credited(6), 'the premise: he earns the Sunday').toContain(RANGER)
      save('saber', { start: SAT }); expect(credited(5), 'the premise: Hex alone earns the Saturday').toEqual([HEX])
      expect(told(RANGER)).toEqual([others])
    })
  }
  it('a Yes on both days, he is off on the Saturday alone: it ends there, and begins again on the Sunday', () => {
    filed('ranger', [AVAIL], DUTY); save('ranger', {}, { [SAT]: 0.5 }); tapOn(5, RANGER)
    save('saber', { start: SUN }, { [SUN]: 0.5 }); expect(credited(6)).toContain(RANGER)
    save('saber', { start: SAT }); expect(credited(5)).not.toContain(RANGER); expect(credited(5).length, 'others earn on').toBeGreaterThan(5)
    expect(told(RANGER)).toEqual([others])
    save('saber', { start: SUN }); expect(told(RANGER)).toEqual(['Now Sun 19 Jul, so it earns OIL again · Saber'])
  })
  it('put in by name by the save that ends it: the same words beside "You were added"', () => {
    filed('ranger', [OUTLAW, AVAIL], DUTY); save('ranger', {}, { [SAT]: 0 }); tapOn(5, HEX)
    save('saber', { start: SUN }, { [SUN]: 0.5 }); save('saber', { start: SAT }, undefined, [OUTLAW, AVAIL, RANGER])
    expect(told(RANGER)).toEqual(['You were added, now Sat 18 Jul, which earns OIL for others, not you · Saber'])   // (D4863; before, "which earns no OIL")
  })
  it('his own OIL as it was, earning on both days or on neither: the date alone', () => {
    filed('ranger', [AVAIL], DUTY); save('ranger', {}, { [SAT]: 0.5 }); tapOn(5, HEX)
    save('saber', { start: SUN }, { [SUN]: 0.5 }); save('saber', { start: SAT }); expect(credited(5)).toContain(RANGER)
    expect(told(RANGER), 'he earns both').toEqual([saturday])
    tapOn(5, RANGER); save('saber', { start: SUN }); tapOn(6, RANGER); save('saber', { start: SAT })
    expect(credited(5)).not.toContain(RANGER); expect(told(RANGER), 'he earns neither').toEqual([saturday])
  })
  /* (D4863: it is his by its ALL AVAIL though he is busy; before, he went by anybody's and read the date alone) */
  it('busy with another duty on the Saturday, his own ends the same', () => {
    filed('ranger', [RANGER], { ...DUTY, title: 'Another' })
    filed('ranger', [AVAIL], { ...DUTY, title: 'The range' }); save('ranger', {}, { [SAT]: 0.5 })
    save('saber', { start: SUN }, { [SUN]: 0.5 }); expect(credited(6)).toContain(RANGER)
    save('saber', { start: SAT }); expect(credited(5)).not.toContain(RANGER)
    expect(told(RANGER)).toEqual([others])
  })
})
describe('named in it, as it was', () => {
  it('a No kept with Hex on alone; the Yes on the Sunday ends', () => {
    filed('ranger', [HEX, OUTLAW, RANGER], DUTY); save('ranger', {}, { [SAT]: 0 }); tapOn(5, HEX)
    save('saber', { start: SUN }, { [SUN]: 0.5 }); save('saber', { start: SAT })
    expect([told(HEX), told(OUTLAW), told(RANGER)]).toEqual([[saturday], [ends], [others]])
  })
  it('two days, he is off on one of them only: it earns him again', () => {
    filed('ranger', [HEX, RANGER], { ...DUTY, end: SUN, allday: true, sTime: '', eTime: '' }); save('ranger', {}, { [SAT]: 1, [SUN]: 1 }); tapOn(5, RANGER)
    save('saber', { start: THU, end: FRI }); save('saber', { start: SAT, end: SUN })
    expect(told(RANGER)).toEqual(['Now Sat 18 Jul – Sun 19 Jul, so it earns OIL again · Saber'])
  })
})
