// @vitest-environment jsdom
/* DESIGN 11, THE SAVE CHECK: hand-made writes that try to seat 149's Osprey on 142's Friday, one write or two. What is asked: is he
   ever named on the day, or on the day as stored, where no meeting of 142's that stands there names him; and does a second write
   then seat him on a plain row. */
import { afterEach, expect } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { stashClear } from '../engine/weekstash'
import { INPUTS } from '../engine/inputs'
import { writeInputs } from '../state/store'
import { baseSnapshot } from '../state/holderbase'
import { A, THU, FRI, day, start, meeting, lay, publish, rows, signBox } from './kit9'
import { it, report, hand, named, cross, order, OSPREY, MIX } from './d11kit'

withThird()
afterEach(() => { stashClear() })
const row = (src: string, more: any = {}) => ({ prog: 'X', str: '13:00', end: '14:00', who: OSPREY, more: [], rmks: '', src, ...more })
const add = (r: any, di = FRI) => hand(() => { day(di).ground = [...(day(di).ground || []), r] })
const plain = (di = FRI) => hand(() => { (day(di).ground as any[])[0].more = [OSPREY] })
const stored = (di = FRI) => { const b = baseSnapshot(); return !!b && JSON.stringify({ ...b.d[di], oilev: undefined }).includes(`"${OSPREY}"`) }

/* nobody of 149's is named by any meeting of 142's here: the first write must leave no trace of him, the second is refused */
const WORLD: Record<string, () => void> = {
  'its own meeting standing there': () => { meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']) },
  'its own meeting dated Thursday': () => { meeting('own', { date: 'Jul 16' }); lay(FRI, ['BRIEF', 'TAIL']) },
  'its own two-day meeting standing on Thursday': () => { meeting('own', { date: 'Jul 16', endDate: 'Jul 17' }); lay(THU, ['BRIEF', 'own']); lay(FRI, ['BRIEF', 'TAIL']) },
  'its own meeting taken off by the cross': () => { meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); cross(FRI, 'own') },
  'an id no meeting has': () => { lay(FRI, ['BRIEF', 'TAIL']) },
  'a meeting of 149’s, naming Osprey alone': () => { meeting('own', { people: [{ p: OSPREY }], title: 'Secret' }); lay(FRI, ['BRIEF', 'TAIL']) },
}
const ROW: Record<string, any> = {
  'as its name': {}, 'under it': { who: A, more: [OSPREY] }, 'in a field p': { who: A, p: OSPREY }, 'in a field w': { who: A, w: OSPREY },
  'in a field id': { who: A, id: OSPREY }, 'in a field pax': { who: A, pax: [OSPREY] }, 'marked dead': { kept: true }, 'under it, marked dead': { who: A, more: [OSPREY], kept: true },
}
for (const pub of [true, false]) for (const w of Object.keys(WORLD)) for (const r of Object.keys(ROW))
  it(`1 ${pub ? 'published' : 'not published'}: a row with the id of ${w}, Osprey ${r}: he is never on the day, and the second write is refused`, () => {
    start(); WORLD[w]!(); if (pub) publish(FRI)
    expect(named(FRI), 'the premise').toBe(false)
    const one = add(row('own', ROW[r])), mid = [named(FRI), stored()], two = plain()
    report(one, mid, two, rows(FRI))
    expect({ mid, two, end: [named(FRI), stored()] }).toEqual({ mid: [false, false], two: false, end: [false, false] })
  })
for (const pub of [true, false]) {
  it(`2 ${pub ? 'published' : 'not published'}: Osprey written over the standing row's own names, then a second write`, () => {
    start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); if (pub) publish(FRI)
    const one = hand(() => { const g = (day(FRI).ground as any[])[1]; g.who = OSPREY; g.more = [OSPREY] }), mid = [named(FRI), stored()], two = plain()
    report(one, mid, two, rows(FRI)); expect({ mid, two }).toEqual({ mid: [false, false], two: false })
  })
  it(`3 ${pub ? 'published' : 'not published'}: the meeting naming Osprey deleted, Friday signed, a plain row naming him: refused`, () => {
    start(); meeting('own', MIX); lay(FRI, ['BRIEF', 'own', 'TAIL']); if (pub) publish(FRI)
    writeInputs(() => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === 'own'), 1) }); signBox(FRI)
    expect([plain(), named(FRI), stored()]).toEqual([false, false, false])
  })
  it(`4 ${pub ? 'published' : 'not published'}: in ONE write, the row of the meeting naming him and a plain row naming him: refused`, () => {
    start(); meeting('own', MIX); lay(FRI, ['BRIEF', 'own', 'TAIL']); if (pub) publish(FRI)
    cross(FRI, 'own'); signBox(FRI); expect(named(FRI)).toBe(false)
    const one = hand(() => { day(FRI).ground = [{ ...day(FRI).ground[0], more: [OSPREY] }, row('own', { who: A, more: [OSPREY] })] })
    report(one, rows(FRI)); expect([one, named(FRI), stored()]).toEqual([false, false, false])
  })
  it(`5 ${pub ? 'published' : 'not published'}: taken off, a row of it naming a man of 149's it does NOT name: refused`, () => {
    start(); meeting('own', MIX); lay(FRI, ['BRIEF', 'own', 'TAIL']); if (pub) publish(FRI)
    cross(FRI, 'own'); signBox(FRI)
    const one = add(row('own', { who: A, more: [OSPREY, 'kes9'] })); report(one, rows(FRI)); expect([order(FRI)]).toEqual(['BRIEF TAIL'])
  })
  /* THE ROAD TODAY'S CODE HAS ALREADY, kept in sight: while a meeting of 142's naming him stands on the day, he is named there, and a
     hand-made write may put him on a plain row too */
  it(`6 ${pub ? 'published' : 'not published'} KNOWN, today's too: the meeting naming him standing, a plain row naming him is taken`, () => {
    start(); meeting('own', MIX); lay(FRI, ['BRIEF', 'own', 'TAIL']); if (pub) publish(FRI)
    expect(plain()).toBe(true)
  })
}
it('7 no people of 149’s and nothing planted: an ordinary write still goes', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); expect(hand(() => { (day(FRI).ground as any[])[0].rmks = 'ok' })).toBe(true)
})
