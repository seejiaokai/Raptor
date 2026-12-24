// @vitest-environment jsdom
/* READER F, design 9: is an Undo still refused? Saber's own press BETWEEN two changes by another person. A meeting of 142's Hunter
   and Ranger and 149's Osprey stands on 142's Friday. Saber (142's master admin) adds an item. Hunter (142's other admin) takes
   Osprey out of the meeting. Saber signs one box (the day is saved with the row naming two). Hunter deletes the meeting, or
   re-dates it to Thursday. Saber presses Undo twice: the second hands in the day as it was before Hunter's first change, its row
   naming Osprey, whom nothing in the day as saved names. */
import { afterEach, expect, it } from 'vitest'
import { withThird, PID, ACCT } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { commitAs } from '../command/commit'
import { schedStore, schedApplyEnd } from '../state/sched-commit'
import { A, B, FRI, day, inp, start, meeting, lay, publish, item, signBox, undoN, redoN } from './kit9'

withThird()
afterEach(() => { stashClear() })
const OSPREY = 'osp9'
function other(fn: () => void): void {
  const r: any = commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: (txn: any) => { txn.enlist(schedStore); fn(); schedApplyEnd() } } as any,
    { actor: { id: ACCT.hunter, role: 'admin', personId: PID.hunter, session: null } as any, origin: 'remote' })
  expect(r.ok, `the other admin's change went through: ${JSON.stringify(r)}`).not.toBe(false)
}
const order = () => (day(FRI).ground as any[]).map((g: any) => (g.src || g.prog) + (g.src ? '(' + [g.who, ...(g.more || [])].join('+') + ')' : '')).join(' ')
const setUp = (pub: boolean) => {
  start(); meeting('mix', { people: [{ p: A }, { p: B }, { p: OSPREY }] }); lay(FRI, ['BRIEF', 'mix', 'TAIL']); if (pub) publish(FRI)
  expect(order(), 'the premise: the row names all three').toBe(`BRIEF mix(${A}+${B}+${OSPREY}) TAIL`)
}
const out = () => { inp('mix').people = [{ p: A }, { p: B }] }
const THEN: Record<string, () => void> = {
  'deletes it': () => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === 'mix'), 1) },
  're-dates it to Thursday': () => { inp('mix').date = 'Jul 16' },
}
for (const pub of [true, false]) for (const then of Object.keys(THEN)) {
  it(`${pub ? 'published' : 'not published'}: item, HUNTER takes Osprey out, Saber signs a box, HUNTER ${then}, Saber presses Undo twice and Redo twice: nothing refused`, () => {
    setUp(pub)
    item(FRI, 'NEW')
    other(out); expect(order()).toBe(`BRIEF mix(${A}+${B}) TAIL NEW`)
    signBox(FRI)
    other(THEN[then]!); expect(order()).toBe('BRIEF TAIL NEW')
    const u = undoN(2)
    expect({ u, order: order() }).toEqual({ u: ['ok', 'ok'], order: 'BRIEF TAIL' })
    expect(redoN(2)).toEqual(['ok', 'ok'])
  })
  it(`${pub ? 'published' : 'not published'}: the same with a second sign-off after HUNTER ${then}, Undo three times`, () => {
    setUp(pub)
    item(FRI, 'NEW'); other(out); signBox(FRI); other(THEN[then]!)
    item(FRI, 'LAST')
    const u = undoN(3)
    expect({ u, order: order() }).toEqual({ u: ['ok', 'ok', 'ok'], order: 'BRIEF TAIL' })
  })
}
