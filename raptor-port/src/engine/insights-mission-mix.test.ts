/* MIX4 — applicable behavioural watches; see Insights build register. */
/* D512–D532: computation tests, not a substitute for the real setting/answer/editor routes.
   Deliberately pin seat counting, aircraft eligibility and unchanged hours before adding the split. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from './data'
import { HOOKS } from './hooks'
import { computeInsights } from './insights'
import { makeStandalone } from './waves'
import { resetSched } from './publish'

const original = JSON.stringify(DAYS)
const hooks = { ...HOOKS }
const f = (msn: string, aircraft: any[]) => ({ rid: `test-${msn}`, cs: msn, msn, to: '12:00', ld: '13:00', aircraft })
const a = (p = '', w = '', rmks = '') => ({ p, w, rmks, opts: {}, area: '' })
beforeEach(() => {
  resetSched()
  DAYS.splice(0, DAYS.length, ...JSON.parse(original))
  for (const d of DAYS) d.waves = []
  ;(HOOKS as any).missionRoleEnabled = () => true
  HOOKS.missionRoleReader = () => () => null
})
afterEach(() => { DAYS.splice(0, DAYS.length, ...JSON.parse(original)); Object.assign(HOOKS, hooks); resetSched() })

describe('D512 D516 D517 D523 D531 — one same traversal for total and formation role', () => {
  it('a person in both seats counts twice; a crew-empty aircraft still counts as a sortie', () => {
    DAYS[0].waves = [{ label: '1', formations: [f('ACM', [a('ignite', 'ignite'), a()]), f('RED AIR', [a('ignite')])] }] as any
    const got: any = computeInsights()
    expect(got.sorties).toBe(3)
    expect(got.forms).toBe(2)
    expect(got.flyers.find((p: any) => p.id === 'ignite')).toMatchObject({ n: 3, roleMix: { blue: 2, red: 1, unresolved: 0 } })
  })
  it('a conditional role affects the whole formation; cancelled aircraft cue context but never count', () => {
    const cancelled = { ...a('stiff', '', 'DS FOR VL'), cx: true }
    DAYS[0].waves = [{ label: '1', formations: [f('ACM', [a('ignite'), a('bane'), cancelled]), { ...f('RED', [a('stiff')]), cx: true }] }] as any
    const got: any = computeInsights()
    expect(got.sorties).toBe(2)
    for (const id of ['ignite', 'bane']) expect(got.flyers.find((p: any) => p.id === id)).toMatchObject({ n: 1, roleMix: { blue: 0, red: 0, unresolved: 1 } })
    expect(got.flyers.some((p: any) => p.id === 'stiff')).toBe(false)
  })
  it('SC/AVALON/BB remain outside flying load and tracking changes no work-hours total', () => {
    DAYS[0].waves = ['sc', 'avalon', 'bb'].map(k => makeStandalone(k))
    const on: any = computeInsights()
    ;(HOOKS as any).missionRoleEnabled = () => false
    const off: any = computeInsights()
    expect(on.sorties).toBe(0)
    expect(on.flyers).toEqual([])
    expect(on.hours).toEqual(off.hours)
  })
})

/* [STANDBY-FLIES] the fresh read's F3: a standby sortie (no mission, no side) is its own plain part of the split, so the
   bar is never drawn short of the man's count — and it holds back nothing ('unresolved' stays 0) */
describe('a standby row that flew in the blue / red split', () => {
  it(`counts as "standby", not "unresolved", and the parts add up to the man's sorties`, () => {
    const w: any = makeStandalone('sc')
    w.formations[0].rl = '06:30'; w.formations[0].aircraft[0].p = 'split'
    ;(DAYS[5] as any).waves.push(w)
    const I: any = computeInsights()
    const f = I.flyers.find((x: any) => x.id === 'split')
    expect(f.roleMix.standby).toBe(1)
    expect(f.roleMix.unresolved).toBe(0)
    expect(f.roleMix.blue + f.roleMix.red + f.roleMix.standby + f.roleMix.unresolved).toBe(f.n)
  })
})

/* ── Held-by-tests cases (chat A279, 5 Dec 26, D3306 / D3307): each holds one claim of a rulings-page line whole; docs/held-by-tests.md names them ── */
/* Opus F11: this case compares the figures Insights computes, not the drawn window (this file's harness draws none) —
   its title says so */
it('D521 — tracking On against Off changes nothing in the figures Insights computes but the split: the same figures, the same flyers in the same order', () => {
  /* the demo week (real flyers, conflicts, standby desks), with a mixed wave added: a RED and a cued ACM */
  DAYS.splice(0, DAYS.length, ...JSON.parse(original))
  ;(DAYS[0] as any).waves.push({ label: 'X', formations: [{ ...f('RED', [a('ignite', 'bane')]), rid: 'held-red' }, { ...f('ACM', [a('stiff', '', 'DS FOR VL')]), rid: 'held-acm' }] })
  const on: any = computeInsights()
  ;(HOOKS as any).missionRoleEnabled = () => false
  const off: any = computeInsights()
  /* guards: the two runs really are On and Off, on a week with flyers */
  expect([on.tracking, off.tracking, on.flyers.length > 12]).toEqual([true, false, true])
  const plain = (I: any) => ({ sorties: I.sorties, forms: I.forms, idle: I.idle, byType: I.byType, dayStats: I.dayStats, hours: I.hours, issues: I.issues, hard: I.hard, flyers: I.flyers.map((p: any) => [p.id, p.n]) })
  expect(plain(on), 'every figure but the split is the same with tracking On and Off (sorties, formations, not flying, conflicts, by day, hours, each flyer and their order)').toEqual(plain(off))
})
/* D516 "a duty is not a blue sortie merely because its wording lacks Red/DS" — one case a duty: a man who flies one plain
   ACM on Monday (blue) and stands by on Tuesday, nothing typed on the line (it does not fly); with tracking On his blue
   count stays 1 and his red 0 */
const standsBy = (kind: string) => {
  DAYS[0].waves = [{ label: '1', formations: [f('ACM', [a('ignite')])] }] as any
  const w: any = makeStandalone(kind); w.formations[0].aircraft[0].p = 'ignite'
  ;(DAYS[1] as any).waves = [w]
  const got: any = computeInsights().flyers.find((p: any) => p.id === 'ignite')
  expect(got?.n, 'set-up: his one sortie is the ACM; the standby line does not fly').toBe(1)
  return got.roleMix
}
it('D516 — with tracking on, an SC standby duty that does not fly adds nothing to his blue count, nor his red', () => {
  const mix = standsBy('sc')
  expect(mix.blue, 'SC standing by: his blue count is his ACM alone').toBe(1)
  expect(mix.red, 'SC standing by: his red count is none').toBe(0)
})
it('D516 — with tracking on, an AVALON standby duty that does not fly adds nothing to his blue count, nor his red', () => {
  const mix = standsBy('avalon')
  expect(mix.blue, 'AVALON standing by: his blue count is his ACM alone').toBe(1)
  expect(mix.red, 'AVALON standing by: his red count is none').toBe(0)
})
it('D516 — with tracking on, a BB standby duty that does not fly adds nothing to his blue count, nor his red', () => {
  const mix = standsBy('bb')
  expect(mix.blue, 'BB standing by: his blue count is his ACM alone').toBe(1)
  expect(mix.red, 'BB standing by: his red count is none').toBe(0)
})
