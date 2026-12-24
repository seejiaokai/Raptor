// @vitest-environment jsdom
/* DESIGN 11, THE SAVE CHECK ASKED DIRECTLY (as state/corelines-sched-day.test.ts asks it): one day's record, hand-made. Where the row is
   made again by the pass, its request's people are not the day's naming; everywhere else the day is judged whole. */
import { afterEach, expect } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { clearPreservedBlob, setPreservedBlob, stashClear, stashPut } from '../engine/weekstash'
import { inputProtected } from '../engine/quarantine'
import { CURWEEK } from '../engine/waves'
import { inView } from '../engine/unitview'
import { ownershipViolation } from '../state/perms'
import { deriveActor } from '../command/actor'
import { A, THU, FRI, day, inp, start, meeting, lay, signBox } from './kit9'
import { it, report, cross, hand, named, order, MIX, OSPREY } from './d11kit'
import { baseSnapshot } from '../state/holderbase'
import { commit } from '../command/commit'
import { schedStore, SCHED_TYPES } from '../state/sched-commit'

withThird()
const NEXT = 'u142@20/07/2026'
afterEach(() => { clearPreservedBlob('20/07/2026'); clearPreservedBlob(NEXT); stashClear() })
const forged = (after: any, id = `${inView(CURWEEK)}#${FRI}`, before: any = structuredClone(day(FRI)), more: any[] = []) =>
  ownershipViolation({ seq: -1, at: '', actor: deriveActor(), origin: 'user', scope: { module: 'sched' }, type: 'sched.slot', emit: true,
    changes: [{ op: 'put', collection: 'days', id, before, after }, ...more] } as any)
const withRow = (r: any) => { const d: any = structuredClone(day(FRI)); d.ground.push({ prog: 'X', str: '13:00', end: '14:00', who: A, more: [], rmks: '', ...r }); return d }
const NO = /another squadron's that day/
const world = () => { start(); meeting('mix', MIX); meeting('thu', { date: 'Jul 16' }); lay(FRI, ['BRIEF', 'mix', 'TAIL']); lay(THU, ['BRIEF', 'thu']); cross(FRI, 'mix'); signBox(FRI); expect(JSON.stringify(day(FRI))).not.toContain(OSPREY) }

it('1 the row of the meeting that names him, as its name or under it: taken', () => {
  world(); expect(forged(withRow({ src: 'mix', who: OSPREY }))).toBeNull(); expect(forged(withRow({ src: 'mix', more: [OSPREY] }))).toBeNull()
})
it('2 a plain row, or any other field of the meeting’s own row: refused', () => {
  world(); for (const r of [{ who: OSPREY }, { more: [OSPREY] }, { src: 'mix', p: OSPREY }, { src: 'mix', w: OSPREY }, { src: 'mix', id: OSPREY }, { src: 'mix', pax: [OSPREY] }, { src: 'mix', x: { who: OSPREY } }]) expect(forged(withRow(r)), JSON.stringify(r)).toMatch(NO)
  /* (the row of a meeting dated Thursday is taken off Friday by the pass, whatever is on it: d11-plants) */
  expect(forged(withRow({ src: 'thu', p: OSPREY }))).toBeNull()
})
it('3 taken off by the cross, its row naming a man of 149’s it does not name (Kestrel): refused', () => {
  world(); expect(inp('mix').acc).toBe('r'); expect(forged(withRow({ src: 'mix', more: [OSPREY, 'kes9'] }))).toMatch(NO)
})
it('4 the day itself as a list with him elsewhere (a wave, a duty desk, a sim): refused', () => {
  world(); const d: any = structuredClone(day(FRI)); d.dutywaves = [{ rows: [{ role: 'SDO', id: OSPREY }] }]; expect(forged(d)).toMatch(NO)
  const e: any = structuredClone(day(FRI)); e.waves = [{ formations: [{ aircraft: [{ p: OSPREY, w: A }] }] }]; expect(forged(e)).toMatch(NO)
})
it('5 a dead row (marked kept, its meeting dated Thursday, or gone) naming him: refused', () => {
  world(); expect(forged(withRow({ src: 'thu', more: [OSPREY], kept: true }))).toMatch(NO); expect(forged(withRow({ src: 'ghost', more: [OSPREY], kept: true }))).toMatch(NO)
})
it('6 a week not on screen, where no pass makes the row again: refused, the meeting’s own row too', () => {
  world(); const r = [forged(withRow({ src: 'thu', more: [OSPREY] }), `${NEXT}#${FRI}`, null), forged(withRow({ src: 'mix', more: [OSPREY] }), `${NEXT}#${FRI}`, null)]; report(r); for (const x of r) expect(x).toMatch(NO)
})
it('7 with a version issued in the same command: refused', () => {
  world(); expect(forged(withRow({ src: 'mix', more: [OSPREY] }), undefined, undefined, [{ op: 'put', collection: 'sched.issuance', id: `${inView(CURWEEK)}:2026-07-17#1~0`, before: undefined, after: {} }])).toMatch(NO)
})
it('8 the row of a read-only request, which the pass leaves as it is: refused', () => {
  start(); meeting('mix', { ...MIX, endDate: 'Jul 20' }); lay(FRI, ['BRIEF', 'TAIL']); stashPut(NEXT, 'not a week'); setPreservedBlob(NEXT, 'not a week')
  expect(inputProtected(inp('mix')), 'the premise: read-only').toBe(true)
  const before: any = structuredClone(day(FRI)); before.ground = before.ground.filter((g: any) => !g.src); expect(JSON.stringify(before)).not.toContain(OSPREY)
  const after: any = structuredClone(before); after.ground.push({ prog: 'X', str: '13:00', end: '14:00', who: A, more: [OSPREY], rmks: '', src: 'mix' })
  expect(forged(after, undefined, before)).toMatch(NO)
})
/* SHAPES NO SCREEN WRITES: where the working-out cannot read the row it fails, and so would the pass after it, leaving him there */
const ODD: Record<string, any> = { 'a bare word under it': { more: OSPREY }, 'an object under it': { more: { p: OSPREY } }, 'an object as its name': { who: { p: OSPREY } }, 'a list in a list': { more: [[OSPREY]] }, 'a list as its name': { who: [OSPREY] } }
for (const src of ['here', 'off', 'thu', 'ghost']) for (const o of Object.keys(ODD)) for (const spare of [false, true])
  it(`9 a row with the id ${src}, ${o}${spare ? ', and a row on Thursday nothing can read' : ''}: he is never on Friday, shown or stored, and a plain row naming him is refused after`, () => {
    start(); meeting('here'); meeting('off'); meeting('thu', { date: 'Jul 16' }); lay(FRI, ['BRIEF', 'here', 'off', 'TAIL']); lay(THU, ['BRIEF', 'thu']); cross(FRI, 'off')
    const one = hand(() => { if (spare) (day(THU).ground as any[]).find(g => g.src === 'thu').more = 'nobody'; day(FRI).ground = [...day(FRI).ground, { prog: 'X', str: '13:00', end: '14:00', who: A, more: [], rmks: '', src, ...ODD[o] }] })
    const has = () => { const b = baseSnapshot(); return [JSON.stringify({ ...day(FRI), oilev: 0 }), JSON.stringify({ ...(b ? b.d[FRI] : {}), oilev: 0 })].map(s => s.includes(`"${OSPREY}"`)) }
    const mid = has(), two = hand(() => { (day(FRI).ground as any[])[0].more = [OSPREY] }); report(one, mid, two, order(FRI)); expect({ mid, two }).toEqual({ mid: [false, false], two: false })
  })
/* A HAND-MADE COMMAND THAT NEVER ASKS FOR THE PASS: the row stands as written until the next press on any screen, or the next read */
it('10 a command that skips the app’s own ending, a row of 142’s own meeting naming Osprey: what is left after the next ordinary press', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL'])
  let r: any; try { r = commit({ type: SCHED_TYPES.mutate, scope: { module: 'sched', weekId: inView(CURWEEK) }, apply: (txn: any) => { txn.enlist(schedStore); day(FRI).ground = [...day(FRI).ground, { prog: 'X', str: '13:00', end: '14:00', who: OSPREY, more: [], rmks: '', src: 'own' }] } } as any) } catch (e: any) { r = String(e.message) }
  const mid = named(FRI), two = hand(() => { (day(FRI).ground as any[])[0].more = [OSPREY] }), end = named(FRI); let last = null as any
  hand(() => { (day(FRI).ground as any[])[0].rmks = 'x' }); last = named(FRI); report(r && r.ok, mid, two, end, last, order(FRI)); expect({ two, last }).toEqual({ two: false, last: false })
})
