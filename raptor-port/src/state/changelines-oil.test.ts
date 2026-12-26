// @vitest-environment jsdom
/* THE HISTORY'S OIL LINE READS ONLY THE DAYS THE INPUT COVERS (23 Dec 26; the multi-squadron faults' second fix design, point
   17). An answer for a day an input has left is kept, and earns nothing (D731 (7)). The line counted it all the same: a duty
   answered No on one Saturday, moved to the next and answered Yes, was told as "earns part OIL" where it earns the whole. So the
   words are worked out from the answers on the days covered, before and after, and the line is written only where those words
   differ or an answer on a covered day changed. 1, 2 and 8 Aug 2026 are weekend days. */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { storeBackend } from '../engine/hooks'
import { ELOG, elogClear } from '../engine/editlog'
import { INPUTS, inpId } from '../engine/inputs'
import { initStore, resetSession, writeInputs } from './store'
import { signIn, sessionFor } from './accounts'

const fake = new Map<string, string>()
beforeAll(() => {
  storeBackend.impl = { getItem: k => (fake.has(k) ? fake.get(k)! : null), setItem: (k, v) => { if (v === 'null') fake.delete(k); else fake.set(k, v) }, keys: () => [...fake.keys()] }
  initStore()
  resetSession(sessionFor(signIn('ad', 'a') as any))
})
afterAll(() => { storeBackend.impl = null })
beforeEach(() => { INPUTS.length = 0 })

const D1 = '2026-08-01', D2 = '2026-08-02', D8 = '2026-08-08'
const duty = (oil: Record<string, number>, days: Record<string, string> = { date: 'Aug 1' }) => {
  const r: any = { person: 'bane', yr: 2026, allday: true, type: 'Duty', title: 'Trip', remarks: '', ...days, oil }
  writeInputs(() => { inpId(r); INPUTS.unshift(r) })
  elogClear()
  return INPUTS[0] as any
}
const oilLines = () => ELOG.rows.filter((x: any) => / · OIL$/.test(String(x.lbl))).map((x: any) => `${x.from} → ${x.to}`)

describe("an input's OIL line", () => {
  it('moved to another Saturday and answered Yes there: the old No is not counted', () => {
    const r = duty({ [D1]: 0 })
    writeInputs(() => { r.date = 'Aug 8'; r.oil = { [D1]: 0, [D8]: 1 } })
    expect(oilLines()).toEqual(['earns no OIL → earns OIL'])
  })
  it('its answer changed later, with the old one still kept: the old one is counted on neither side', () => {
    const r = duty({ [D1]: 0, [D8]: 1 }, { date: 'Aug 8' })
    writeInputs(() => { r.oil = { [D1]: 0, [D8]: 0 } })
    expect(oilLines()).toEqual(['earns OIL → earns no OIL'])
  })
  it('a first answer beside one kept for a day it has left: it was not asked before', () => {
    const r = duty({ [D1]: 1 }, { date: 'Aug 8' })
    writeInputs(() => { r.oil = { [D1]: 1, [D8]: 0 } })
    expect(oilLines()).toEqual(['not asked → earns no OIL'])
  })
  it('only an answer for a day it does not cover changed, or was dropped: no line', () => {
    const r = duty({ [D1]: 1, [D8]: 1 }, { date: 'Aug 8' })
    writeInputs(() => { r.oil = { [D1]: 0.5, [D8]: 1 } })
    writeInputs(() => { r.oil = { [D8]: 1 } })
    expect(oilLines()).toEqual([])
  })
  it('moved off the day it was answered for: what it earns changed, though no answer did', () => {
    const r = duty({ [D1]: 1 })
    writeInputs(() => { r.date = 'Aug 5' })
    expect(oilLines()).toEqual(['earns OIL → not asked'])
  })
  it('two covered days swap their answers: the words are the same, and it is still told', () => {
    const r = duty({ [D1]: 1, [D2]: 0 }, { date: 'Aug 1', endDate: 'Aug 2' })
    writeInputs(() => { r.oil = { [D1]: 0, [D2]: 1 } })
    expect(oilLines()).toEqual(['earns part OIL → earns part OIL'])
  })
  it('its last day counts, and a change to anything else writes no OIL line', () => {
    const r = duty({ [D1]: 1, [D2]: 1 }, { date: 'Aug 1', endDate: 'Aug 2' })
    writeInputs(() => { r.title = 'Course' })
    expect(oilLines()).toEqual([])
    writeInputs(() => { r.oil = { [D1]: 1, [D2]: 0 } })
    expect(oilLines()).toEqual(['earns OIL → earns part OIL'])
  })
})
