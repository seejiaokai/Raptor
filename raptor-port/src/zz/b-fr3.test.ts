// @vitest-environment jsdom
/* READER F, design 9: is an Undo still refused? TWO changes by another person between. A meeting of 142's Hunter and Ranger and
   149's Osprey stands on 142's Friday. Saber (142's master admin) adds an item. Hunter (142's other admin) takes Osprey out of
   the meeting, and THEN deletes it (or re-dates it to Thursday). Saber presses Undo of his item: its picture of the day is from
   before both, its row names Osprey; the row the day keeps off names only Hunter and Ranger. */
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
  it(`${pub ? 'published' : 'not published'}: Saber adds an item, HUNTER takes Osprey out of the meeting and then ${then}, Saber presses Undo and Redo: nothing refused`, () => {
    setUp(pub)
    item(FRI, 'NEW')
    other(out); expect(order()).toBe(`BRIEF mix(${A}+${B}) TAIL NEW`)
    other(THEN[then]!); expect(order()).toBe('BRIEF TAIL NEW')
    const u = undoN(1)
    expect({ u, order: order() }).toEqual({ u: ['ok'], order: 'BRIEF TAIL' })
    expect(redoN(1)).toEqual(['ok'])
  })
  it(`${pub ? 'published' : 'not published'}: the same with a sign-off after the item, Undo twice`, () => {
    setUp(pub)
    item(FRI, 'NEW'); signBox(FRI)
    other(out); other(THEN[then]!)
    const u = undoN(2)
    expect({ u, order: order() }).toEqual({ u: ['ok', 'ok'], order: 'BRIEF TAIL' })
  })
}
