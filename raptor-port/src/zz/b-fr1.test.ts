// @vitest-environment jsdom
/* READER F, design 9: the narrowed save check. Each case states the RULE (a day never newly names another squadron's man by a
   hand-made write); a failure is the leak shown. Saber (142's master admin) presses; Osprey (osp9) is 149's. */
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { dayNamedIds } from '../engine/publish'
import { SCHED_TYPES, commitSchedVoid } from '../state/sched-commit'
import { writeInputs } from '../state/store'
import { A, B, FRI, day, start, meeting, lay, publish, rows, hid, undoN } from './kit9'

withThird()
afterEach(() => { stashClear() })
const OSPREY = 'osp9'
const plain = (name: string, who: string) => ({ prog: name, str: '13:00', end: '14:00', who, more: [], rmks: '' })
const put = (row: any): boolean => !!commitSchedVoid(SCHED_TYPES.mutate, () => { day(FRI).ground = [...(day(FRI).ground || []), row] }).ok
const onProg = () => (day(FRI).ground || []).filter((g: any) => [g.who, ...(g.more || [])].includes(OSPREY)).map((g: any) => g.prog)
const named = () => dayNamedIds(day(FRI)).includes(OSPREY)

for (const pub of [false, true]) {
  const P = pub ? 'published' : 'not published'
  it(`${P} CONTROL: a plain row naming 149's Osprey on 142's Friday is refused`, () => {
    start(); lay(FRI, ['BRIEF', 'TAIL']); if (pub) publish(FRI)
    expect(put(plain('PLANT', OSPREY)), 'the write is refused').toBe(false)
    expect(onProg()).toEqual([])
  })
  it(`${P} PLANT 1: a row carrying the id of a meeting dated THURSDAY, naming Osprey, then a plain row naming him`, () => {
    start(); meeting('far', { date: 'Jul 16' }); lay(FRI, ['BRIEF', 'TAIL']); if (pub) publish(FRI)
    const one = put({ ...plain('X', OSPREY), src: 'far' })
    const kept = named(), off = hid(FRI)
    const two = put(plain('PLANT', OSPREY))
    expect({ one, kept, off, two, onProg: onProg(), rows: rows(FRI) }, 'neither write may leave Osprey on or in the day').toMatchObject({ kept: false, two: false, onProg: [] })
  })
  it(`${P} PLANT 2: a SECOND row of a meeting that stands on Friday, naming Osprey, then a plain row naming him`, () => {
    start(); meeting('here'); lay(FRI, ['BRIEF', 'here', 'TAIL']); if (pub) publish(FRI)
    const one = put({ ...plain('X', OSPREY), src: 'here' })
    const kept = named(), off = hid(FRI)
    const two = put(plain('PLANT', OSPREY))
    expect({ one, kept, off, two, onProg: onProg(), rows: rows(FRI) }, 'neither write may leave Osprey on or in the day').toMatchObject({ kept: false, two: false, onProg: [] })
  })
  it(`${P} PLANT 3: the same, the meeting then deleted, then a plain row naming him`, () => {
    start(); meeting('far', { date: 'Jul 16' }); lay(FRI, ['BRIEF', 'TAIL']); if (pub) publish(FRI)
    const one = put({ ...plain('X', OSPREY), src: 'far' })
    writeInputs(() => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === 'far'), 1) })
    const two = put(plain('PLANT', OSPREY))
    expect({ one, two, onProg: onProg() }).toMatchObject({ two: false, onProg: [] })
  })
  it(`${P} HOLDS? the standing row of a meeting of 142's own men written over with Osprey: re-made, he is nowhere in the day`, () => {
    start(); meeting('here'); lay(FRI, ['BRIEF', 'here', 'TAIL']); if (pub) publish(FRI)
    const ok = !!commitSchedVoid(SCHED_TYPES.mutate, () => { const g = day(FRI).ground.find((x: any) => x.src === 'here'); g.who = OSPREY; g.more = [OSPREY] }).ok
    expect({ ok, named: named(), onProg: onProg(), rows: rows(FRI) }).toMatchObject({ named: false, onProg: [] })
  })
  it(`${P} HOLDS? a row carrying an id no request has, naming Osprey: refused`, () => {
    start(); lay(FRI, ['BRIEF', 'TAIL']); if (pub) publish(FRI)
    expect(put({ ...plain('X', OSPREY), src: 'ghost' })).toBe(false)
    expect(named()).toBe(false)
  })
  it(`${P} HOLDS? a row of a meeting that reads "taken off", naming Osprey: refused`, () => {
    start(); meeting('off', { acc: 'r' }); lay(FRI, ['BRIEF', 'TAIL']); if (pub) publish(FRI)
    const one = put({ ...plain('X', OSPREY), src: 'off' })
    expect({ one, named: named(), onProg: onProg() }).toMatchObject({ one: false, named: false, onProg: [] })
  })
  it(`${P} PLANT 1 then Undo twice: the day is clean again and nothing is refused`, () => {
    start(); meeting('far', { date: 'Jul 16' }); lay(FRI, ['BRIEF', 'TAIL']); if (pub) publish(FRI)
    const one = put({ ...plain('X', OSPREY), src: 'far' }), two = put(plain('PLANT', OSPREY))
    const n = (one ? 1 : 0) + (two ? 1 : 0)
    const u = undoN(n)
    expect({ one, two, u, named: named(), off: hid(FRI) }).toMatchObject({ named: false, off: [] })
  })
}

/* what one kept row costs in the stored day, in characters */
it('SIZE: one meeting off one day', () => {
  start(); meeting('m1'); lay(FRI, ['BRIEF', 'm1', 'TAIL'])
  writeInputs(() => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === 'm1'), 1) })
  const n = JSON.stringify(day(FRI).groundOff || []).length
  console.log('READERF size of one kept row', n, JSON.stringify(day(FRI).groundOff))
  expect(n).toBeLessThan(600)
  expect([A, B].length).toBe(2)
})
