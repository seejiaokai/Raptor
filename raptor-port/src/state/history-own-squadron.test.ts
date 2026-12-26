// @vitest-environment jsdom
/* A LINE LET INTO A SQUADRON ITS GIVER HOLDS NO RIGHTS IN SAYS WHAT THE APP TOLD THAT VERY SQUADRON (state/perms.ts elogOwnOk, 5; D4512, D4514,
   D4432). The app words a line for each squadron that hears of a change, and leaves some out: 150 hears that Hunter's medical left its days, and
   not its new remark. Held to the app's words alone, a made-up copy of the line worded for 142 was let into 150 all the same (a blind read,
   25 Dec 26). Beside its kin history-own-leave, -own-input and -own-part.test.ts. */
import { describe, expect, it } from 'vitest'
import { moveMan, pastMidnight, PID, signInAs, third, withThird } from '../test-support/msq-world'
import { onCommit, type CommitEnvelope } from '../command'
import { elogClear, elogFlush, logAction } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { takeFinds } from '../testing/history-rule'
import { commitInput, draftOf } from '../ui/inputedit'
import { elogWriteProblem } from './perms'
import { writeInputs } from './store'

withThird()
const RANGER = 'bane', HUNTER = 'prowler', OSPREY = 'osp9', D = (n: number) => `2026-07-${n}`
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear(); takeFinds() }
const kept = (): any[] => { elogFlush(); return store.keys('elog:').map(k => store.get(k, null) as any).filter(r => r?.lbl) }
const own = () => INPUTS.find(x => x.iid === 'own')! as any
const file = (men: string[], x: object) => { signInAs('saber'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', people: men.map(p => ({ p })), ...x } as any) })).toBe(true) }
/** the press, and the made-up line given beside it: who kept it, and whether the save's guard would */
function slip(press: () => void, lbl: string, at: object, unit: string) {
  let env: CommitEnvelope | null = null
  const off = onCommit(e => { if (env || !e.changes.some(c => c.collection === 'inputs')) return; env = e; logAction(null, lbl, { ...at, unit } as any) })
  press(); off(); const rows = kept(); takeFinds()
  const apps = rows.find(r => r.lbl === lbl && r.u !== unit)
  return { apps: !!apps, told: [...new Set(rows.filter(r => r.lbl === lbl).map(r => r.u))].sort(), guard: apps && env ? elogWriteProblem((env as any).actor, 'elog:made.1', { ...apps, ...at, u: unit }, env) : 'no line of the app' }
}

describe('his going from a meeting', () => {
  it('Ranger, 149’s by now, out of 150’s meeting that 142’s Hunter and 149’s Osprey stay in: the app tells 150 and 149; a made-up copy is kept out of 142', () => {
    file([PID.mako, HUNTER, OSPREY, RANGER], { type: 'Meeting', title: 'Sync', date: 'Jul 20' })
    expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true }); signInAs('ranger'); pastMidnight(); wipe()
    const at = { sect: 'abs', sub: RANGER, iid: 'own', itype: 'Meeting', iname: 'Sync', one: 1, date: D(20) }
    const r = slip(() => expect(commitInput(own(), draftOf(own()), [PID.mako, HUNTER, OSPREY])).toBe(true), 'Ranger · Sync 20 Jul · taken out', at, 'u142')
    expect(r.apps).toBe(true)
    expect(r.told).toEqual(['u149', third.u150].sort())
    expect(r.guard).toMatch(/another squadron/)
  })
  it('Ranger, 142’s, out of 142’s meeting that also names 149’s Osprey: 142’s news alone; a made-up copy is kept out of 149', () => {
    file([HUNTER, OSPREY, RANGER], { type: 'Meeting', title: 'Sync', date: 'Jul 17' }); signInAs('ranger'); wipe()
    const at = { sect: 'abs', sub: RANGER, iid: 'own', itype: 'Meeting', iname: 'Sync', one: 1, date: D(17) }
    const r = slip(() => expect(commitInput(own(), draftOf(own()), [HUNTER, OSPREY])).toBe(true), 'Ranger · Sync 17 Jul · taken out', at, 'u149')
    expect(r.told).toEqual(['u142'])
    expect(r.guard).toMatch(/another squadron/)
  })
})
describe('his own medical, taken off all of the next squadron’s days and re-worded in one save (D4432)', () => {
  it('Hunter, 150’s from the 16th: 150 hears its days changed; a made-up copy of the remark’s line is kept out of 150', () => {
    file([HUNTER], { type: 'ATT C', remarks: 'Flu', date: 'Jul 15', endDate: 'Jul 17' })
    expect(moveMan(HUNTER, third.u150)).toMatchObject({ ok: true }); signInAs('hunter'); wipe()
    const at = { sect: 'abs', sub: HUNTER, iid: 'own', itype: 'ATT C', from: 'Flu', to: 'Secret', date: D(16), end: D(17) }
    const r = slip(() => expect(writeInputs(() => { own().endDate = 'Jul 15'; own().remarks = 'Secret' })).toBe(true), 'Hunter · ATT C 15 Jul · remarks', at, third.u150)
    expect(r.apps).toBe(true)
    expect(r.told).toEqual(['u142'])
    expect(r.guard).toMatch(/another squadron/)
  })
  it('…the app by itself: 150 is told of the days alone', () => {
    file([HUNTER], { type: 'ATT C', remarks: 'Flu', date: 'Jul 15', endDate: 'Jul 17' })
    expect(moveMan(HUNTER, third.u150)).toMatchObject({ ok: true }); signInAs('hunter'); wipe()
    expect(writeInputs(() => { own().endDate = 'Jul 15'; own().remarks = 'Secret' })).toBe(true)
    const in150 = kept().filter(r => r.u === third.u150)
    expect(in150.map(r => r.lbl.split(' · ').pop())).toEqual(['dates']); expect(JSON.stringify(in150)).not.toMatch(/Secret/)
  })
})
describe('what the note of words must still let in, and still keep out', () => {
  it('two inputs of his own re-worded in one save: a line of the one under the other’s id is refused', () => {
    file([HUNTER], { type: 'Meeting', title: 'Sync', remarks: 'Trip', date: 'Jul 16', endDate: 'Jul 17' })
    expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'two', people: [{ p: HUNTER }], type: 'ATT C', remarks: 'Flu', date: 'Jul 16', endDate: 'Jul 17' } as any) })).toBe(true)
    expect(moveMan(HUNTER, third.u150)).toMatchObject({ ok: true }); signInAs('hunter'); wipe()
    let env: CommitEnvelope | null = null
    const off = onCommit(e => { if (!env && e.changes.some(c => c.collection === 'inputs')) env = e })
    expect(writeInputs(() => { own().remarks = 'New'; (INPUTS.find(x => x.iid === 'two') as any).remarks = 'Secret' })).toBe(true); off()
    const rows = kept().filter(r => r.u === third.u150)
    expect(rows.map(r => r.iid).sort(), 'both told in 150, by the app').toEqual(['own', 'two'])
    const med = rows.find(r => r.iid === 'two')!
    const ask = (more: object) => elogWriteProblem((env as any).actor, 'elog:made.1', { ...med, ...more }, env)
    expect(ask({})).toBeNull()
    for (const more of [{ iid: 'own' }, { iid: undefined }, { one: 1 }, { sub: RANGER }, { to: 'Else' }, { all: 1 }, { date: D(15) }, { pid: RANGER }]) expect([JSON.stringify(more), String(ask(more))]).toEqual([JSON.stringify(more), expect.stringMatching(/another squadron/)])
    expect(ask({ u: 'u149' }), 'he holds Plan of 149').toBeNull()
    takeFinds()
  })
})
