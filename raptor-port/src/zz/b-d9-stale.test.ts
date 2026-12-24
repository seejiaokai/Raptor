// @vitest-environment jsdom
/* DESIGN 9, THE OLDER PICTURE THAT HOLDS A ROW AS ITS INPUT NO LONGER WRITES IT. A meeting of 142's Hunter and Ranger and 149's
   Osprey stands on 142's Friday. Saber (142's master admin) adds an item to that Friday. Then ANOTHER person changes the
   input — Hunter (142's other admin) takes Osprey out, or hands the meeting over, or deletes it — and Saber presses Undo of
   his item. His step's picture of the day is from before: its row still names Osprey. No press may be refused for that. */
import { afterEach, expect, it } from 'vitest'
import { withThird, PID, ACCT } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { commitAs } from '../command/commit'
import { schedStore, schedApplyEnd } from '../state/sched-commit'
import { A, B, FRI, day, inp, start, meeting, lay, publish, item, signBox, rows, undoN, redoN, report } from './kit9'

withThird()
afterEach(() => { stashClear() })
const OSPREY = 'osp9'
let RAW: any[] = []
function other(fn: () => void): void {
  const r: any = commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: (txn: any) => { txn.enlist(schedStore); fn(); schedApplyEnd() } } as any,
    { actor: { id: ACCT.hunter, role: 'admin', personId: PID.hunter, session: null } as any, origin: 'remote' })
  expect(r.ok, `the other admin's change went through: ${JSON.stringify(r)}`).not.toBe(false)
}
const order = () => (day(FRI).ground as any[]).map((g: any) => (g.src || g.prog) + (g.src ? '(' + [g.who, ...(g.more || [])].join('+') + ')' : '')).join(' ')
const setUp = (pub: boolean) => {
  start(); meeting('mix', { people: [{ p: A }, { p: B }, { p: OSPREY }] }); lay(FRI, ['BRIEF', 'mix', 'TAIL']); if (pub) publish(FRI)
  expect(order(), 'the premise: the row names all three').toBe(`BRIEF mix(${A}+${B}+${OSPREY}) TAIL`)
  RAW = []; (globalThis as any).__D9LOG = (r: any) => RAW.push(r)
}
const WHAT: Record<string, [() => void, string, string]> = {
  'takes Osprey out of the meeting (it stays 142’s)': [() => { inp('mix').people = [{ p: A }, { p: B }] }, `BRIEF mix(${A}+${B}) TAIL NEW`, `BRIEF mix(${A}+${B}) TAIL`],
  'takes both of 142’s men out (the meeting is 149’s now)': [() => { inp('mix').people = [{ p: OSPREY }] }, 'BRIEF TAIL NEW', 'BRIEF TAIL'],
  'deletes the meeting': [() => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === 'mix'), 1) }, 'BRIEF TAIL NEW', 'BRIEF TAIL'],
}
for (const pub of [true, false]) for (const what of Object.keys(WHAT)) {
  it(`${pub ? 'published' : 'not published'}: Saber adds an item and signs a box, HUNTER ${what}, Saber presses Undo twice and Redo twice: nothing refused`, () => {
    setUp(pub)
    item(FRI, 'NEW'); signBox(FRI)
    other(WHAT[what]![0])
    expect(order()).toBe(WHAT[what]![1])
    const u = undoN(2)
    report('stale', pub, what, u, order(), RAW.map(r => String(r.reason || r.code || JSON.stringify(r)).slice(0, 200)))
    expect(u).toEqual(['ok', 'ok'])
    expect(order()).toBe(WHAT[what]![2])
    expect(redoN(2)).toEqual(['ok', 'ok'])
    expect(order()).toBe(WHAT[what]![1])
  })
}

/* ---- the same question with nobody else pressing: the row's own cross and Accept, on a meeting that names 149's Osprey ---- */
import { acceptInput, unacceptInput } from '../engine/slots'
import { SCHED_TYPES, schedWrite } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
for (const pub of [true, false]) {
  it(`${pub ? 'published' : 'not published'}: Saber takes the meeting that names Osprey off Friday by its row's cross, Undo, Redo, Undo: nothing refused`, () => {
    setUp(pub)
    const r: any = schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(FRI, inp('mix')); afterSchedMutate() })
    report('cross', pub, r && r.ok, order())
    expect(order()).toBe('BRIEF TAIL')
    const u = [undoN(1)[0], order(), redoN(1)[0], order(), undoN(1)[0], order()]
    report('cross-undo', pub, u, RAW.map(x => String(x.reason || x.code || JSON.stringify(x)).slice(0, 200)))
    expect(u).toEqual(['ok', `BRIEF mix(${A}+${B}+${OSPREY}) TAIL`, 'ok', 'BRIEF TAIL', 'ok', `BRIEF mix(${A}+${B}+${OSPREY}) TAIL`])
  })
  it(`${pub ? 'published' : 'not published'}: the meeting taken off by its cross, a sign-off, then accepted again: nothing refused`, () => {
    setUp(pub)
    schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(FRI, inp('mix')); afterSchedMutate() })
    signBox(FRI)
    const r: any = schedWrite(SCHED_TYPES.mutate, () => { acceptInput(FRI, inp('mix'), 'g'); afterSchedMutate() })
    report('accept', pub, r, order())
    expect(rows(FRI).filter(x => /mix=/.test(x)).length, 'the meeting stands again').toBe(1)
    expect(undoN(3)).toEqual(['ok', 'ok', 'ok'])
    expect(order()).toBe(`BRIEF mix(${A}+${B}+${OSPREY}) TAIL`)
  })
}
