// @vitest-environment jsdom
/* A REFUSED UNDO OR REDO TELLS NOTHING OF A LEAVE WAR HE MAY NOT SEE (his D2252, D2381; the war's sentence is D2243's; state/undo-wire.ts leaveConflict).
   Hunter is 142's admin and holds nothing in 149. Ranger is 149's from Thu 16 Jul, and what stands on his Fri 17 Jul is 149's own news: Hunter is refused
   as ever, in the very words he reads when nothing has happened there. What stands on a day he may see is said first, by name. Saber, the master admin,
   may pick 149, so he is told who. */
import { describe, expect, it } from 'vitest'
import { deriveActor } from '../command'
import { commitAs } from '../command/commit'
import { INPUTS } from '../engine/inputs'
import { clearRecordById, decideRequestById, openDates, recordsAt, setCell } from '../leavewar/state/store'
import { warUnit } from '../leavewar/sync'
import { mem, PID, SIGN, signInAs, useMsqWorld } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { globalRedo, globalUndo } from '../undo'
import { SESSION, setMe, setSession } from './auth'
import { me } from './perms'
import { writeInputs } from './store'
import { unitsLoad } from './units'
import { HOME_PFX } from './units-model'

useMsqWorld()
const R = PID.ranger, WED = '2026-07-15', FRI = '2026-07-17'
const WAR = "Ranger is 149's from Thu 16 Jul, so this can't go back into 142's Leave War."
/* (his filing of that leave is the step before) */
const ELSE = 'Something else changed this after your action — it can’t be undone now. Press Undo again for: '
const said = (r: any) => (r.ok ? 'goes' : String(r.reason))
const bids = (d = FRI) => recordsAt(R, d).filter((r: any) => r.kind === 'request') as any[]
const inputs = (apply: () => void) => expect(writeInputs(apply)).toBe(true)
const add = (iid: string, type: string, date: string, more: object = {}, people = [R]) => inputs(() => { INPUTS.unshift({ iid, people: people.map(p => ({ p })), by: me(), at: Date.now(), type, date, yr: 2026, allday: true, remarks: iid, ...more } as any) })
const drop = (iid: string) => inputs(() => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === iid), 1) })
const moves = () => {
  ;[['u142', '2026-07-01'], ['u149', '2026-07-16']].forEach(([unit, from], i) => { mem['sqn142_' + HOME_PFX + 'hr' + i] = JSON.stringify({ id: 'hr' + i, pid: R, unit, from }) })
  unitsLoad()
}
/** another admin at the same PC, on his own squadron's war; then whoever was there at his own screen again */
function as(user: string, person: string, unit: 'u142' | 'u149', act: () => void) {
  const was = SESSION, here = me()
  setSession({ user, role: 'admin' } as any); setMe(person); if (unit !== 'u142') rawEnter(unit); expect(warUnit()).toBe(unit)
  try { openDates('2026-07-13', '2026-07-31'); act() } finally { setSession(was); setMe(here); if (unit !== 'u142') rawEnter('u142') }
  expect([warUnit(), me()]).toEqual(['u142', here])
}
const kestrel = (act: () => void) => as(SIGN.kestrel[0], PID.kestrel, 'u149', act), saber = (act: () => void) => as(SIGN.saber[0], PID.saber, 'u142', act)
const place = (d = FRI) => expect(setCell(R, d, 'LL')).toBe(true)
const BIDS: [string, () => void][] = [
  ['Kestrel places a bid', () => place()],
  ['Kestrel places a bid and refuses it', () => { place(); decideRequestById(R, FRI, bids()[0].id, 'refused'); expect(bids()[0].state).toBe('refused') }],
  ['Kestrel places a bid and approves it', () => { place(); decideRequestById(R, FRI, bids()[0].id, 'approved'); expect(bids()).toEqual([]) }],
  ['Kestrel files a medical', () => add('Flu', 'ATT C', 'Jul 17')],
]
const signIn = (who: 'hunter' | 'saber' = 'hunter') => { signInAs(who); openDates('2026-07-13', '2026-07-31'); expect(warUnit()).toBe('u142') }

describe('Hunter’s bid for Ranger in 142’s war, for a day Ranger is 149’s by now: the war’s own sentence', () => {
  const undo = () => { signIn(); place(); clearRecordById(R, FRI, bids()[0].id); expect(bids()).toEqual([]) }
  const redo = () => { signIn(); place(); expect(said(globalUndo())).toBe('goes') }
  it('nothing done in 149 (the control)', () => { undo(); moves(); expect(said(globalUndo())).toBe(WAR) })
  it.each(BIDS)('Undo of its deletion; %s', (_n, act) => { undo(); moves(); kestrel(act); expect(said(globalUndo())).toBe(WAR) })
  it.each(BIDS)('Redo of it; %s', (_n, act) => { redo(); moves(); kestrel(act); expect(said(globalRedo())).toBe(WAR) })
})

describe('Hunter’s Undo of leave of Ranger’s he deleted on the Inputs page: only that something else changed it', () => {
  for (const [n, more] of [['17 Jul alone', { date: 'Jul 17' }], ['15 to 17 Jul', { date: 'Jul 15', endDate: 'Jul 17' }]] as const) {
    const start = () => { signIn(); add('Trip', 'OL', more.date, more); drop('Trip'); moves() }
    it(`${n}; nothing done in 149 (the control)`, () => { start(); expect(said(globalUndo())).toContain(ELSE) })
    it.each(BIDS)(`${n}; %s`, (_n, act) => { start(); kestrel(act); expect(said(globalUndo())).toContain(ELSE) })
  }
})

describe('leave of 15 to 17 Jul, and something of 142’s stands on the Wednesday too, a day he may see: that is said, by name', () => {
  const start = () => { signIn(); add('Trip', 'OL', 'Jul 15', { endDate: 'Jul 17' }); drop('Trip') }
  it.each<[string, () => void]>([['nothing done in 149 (the control)', () => {}], ...BIDS])('Saber bids for him on the Wednesday; %s', (_n, act) => {
    start(); saber(() => place(WED)); moves(); kestrel(act); expect(bids(WED), 'it stands').toHaveLength(1)
    expect(said(globalUndo())).toMatch(/^Saber added leave for Wed 15 Jul after your action/)
  })
  it.each<[string, () => void]>([['nothing done in 149 (the control)', () => {}], ...BIDS])('Hunter’s own there, filed from his phone: his own is said, each time; %s', (_n, act) => {
    const phone = (apply: () => void) => expect(commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply } as any, { actor: deriveActor(), origin: 'remote' })).toMatchObject({ ok: true })
    start(); phone(() => add('Mine', 'OL', 'Jul 15')); moves(); kestrel(act)
    for (let i = 0; i < 2; i++) expect(said(globalUndo())).toBe('You changed this somewhere else after this action — it can’t be undone now.')
  })
})
/* (the developer's own sign-in: no other check knows him) */
describe('an admin with no account behind him: refused all the same, and nobody is named', () => {
  it.each(BIDS)('%s', (_n, act) => {
    signIn(); add('Trip', 'OL', 'Jul 17'); drop('Trip'); moves(); kestrel(act); setSession({ user: 'nobody', role: 'admin' } as any); setMe(PID.hunter)
    const was = JSON.stringify(INPUTS); expect(said(globalUndo())).toContain(ELSE); expect(JSON.stringify(INPUTS)).toBe(was)
  })
})

/* (an Undo that only takes away is never refused for the day being another squadron's: D2243, its question 3) */
describe('a bid of 142’s that the step leaves alone does not come back: his Undo that only takes his own bid away goes', () => {
  it.each(['hunter', 'saber'] as const)('%s', who => {
    signIn(who); saber(() => expect(setCell(R, FRI, '*LL', { remarks: 'Old' })).toBe(true)); expect(setCell(R, FRI, 'LL*', { remarks: 'His' })).toBe(true)
    moves(); kestrel(() => expect(setCell(R, FRI, '*LL', { remarks: 'New' })).toBe(true)); expect(bids().map(b => b.remarks).sort()).toEqual(['His', 'Old'])
    expect(said(globalUndo())).toBe('goes'); expect(bids().map(b => b.remarks)).toEqual(['Old'])
  })
})

describe('who may be told', () => {
  it.each(BIDS.slice(0, 3))('Saber, who may pick 149; %s: Kestrel is named', (_n, act) => {
    signIn('saber'); place(); clearRecordById(R, FRI, bids()[0].id); moves(); kestrel(act)
    expect(said(globalUndo())).toMatch(/^Kestrel (added leave|refused a bid) for Fri 17 Jul after your action/); expect(bids()).toEqual([])
  })
  it('Ranger himself: it is his own leave', () => {
    signIn('saber'); signInAs('ranger'); add('Trip', 'OL', 'Jul 17'); drop('Trip'); moves(); kestrel(BIDS[0]![1])
    expect(said(globalUndo())).toMatch(/^Kestrel added leave for Fri 17 Jul after your action/)
  })
})
