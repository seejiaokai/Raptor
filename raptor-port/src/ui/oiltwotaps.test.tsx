// @vitest-environment jsdom
/* THE REDESIGN'S WHOLE TABLE, WALKED (chat 623's fresh Fable, 28 Dec 26). Every road of taps and rule moves up to seven
   steps, from a man on SPARE alone (the rule says no) and from one on MAIN and SPARE (the rule says yes). "M" moves the
   rule: MAIN given or taken away. "T" is a tap on his puck. At every state reached:
     1. a tap changes what his puck shows;
     2. two taps leave the decision, and the day's compared key, as they were — and the stored day byte for byte, bar a
        memory that was already void (its decision says what the rule says);
     3. after the two taps the OIL is the same whichever way his rows go next;
     4. nothing is remembered without a decision beside it, and somebody nobody decided about has nothing stored. */
import { expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { ensureRowIds } from '../engine/rowids'
import { makeStandalone } from '../engine/waves'
import { rowItemKey } from '../engine/oil'
import { oilDecisionsKey } from '../engine/oilev'
import { SCHED, dayApproved, dayPendingItems, daySigned, setDayApproved, setSign } from '../engine/publish'
import { setOilDay, setPage } from '../state/view'
import { oilDayFigures, oilPersonOn, toggleOilPerson } from './oilmode'

useMsqWorld()
const SAT = 5, MAN = 'bane'
const shift = () => DAYS[SAT].waves[0].formations[0]
const item = () => rowItemKey(shift().rid)
const key = () => `${MAN}|${item()}`
const figure = () => oilDayFigures(SAT)[MAN] ?? 'none'
const shown = () => oilPersonOn(SAT, MAN, item())
const tap = () => { toggleOilPerson(SAT, MAN, item()) }
const onMain = () => shift().aircraft[0].p === MAN
const move = () => { shift().aircraft[0].p = onMain() ? '' : MAN; settleWorld() }
const stored = () => JSON.stringify(DAYS[SAT].oild ?? null)
const put = (s: string, main: boolean) => {
  const v = JSON.parse(s)
  if (v) DAYS[SAT].oild = v; else delete DAYS[SAT].oild
  shift().aircraft[0].p = main ? MAN : ''
  settleWorld()
}
/* the memory is void where its decision says what the rule says */
const voidMem = () => {
  const d: any = DAYS[SAT].oild, dec = d && d.people && d.people[key()]
  if (!d || !d.kept || d.kept[key()] !== 1 || !dec) return false
  const rule = onMain()          // MAIN and SPARE: the rule says yes; SPARE alone: no
  return (dec === 'allow') === rule
}
const bare = (s: string) => { const v = JSON.parse(s); if (v) delete v.kept; return JSON.stringify(v) }
function world(main: boolean) {
  signInAs('hunter')
  setPage('editsched')
  INPUTS.length = 0
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, signBind: {}, orig: {}, cur: {},
    drafts: {}, curDraft: {}, correcting: {} })
  const wave = makeStandalone('sc')!
  Object.assign(wave.formations[0], { to: '09:00', ld: '13:00' })
  wave.formations[0].aircraft[2].p = MAN
  if (main) wave.formations[0].aircraft[0].p = MAN
  Object.assign(DAYS[SAT], { waves: [wave], dutywaves: [], ground: [], sims: {}, allhands: [], oild: undefined })
  ensureRowIds(DAYS)
  settleWorld()
  setOilDay(SAT)
}
const roads = (n: number): string[] => {
  let out = ['']
  for (let i = 0; i < n; i++) out = out.concat(out.filter(r => r.length === i).flatMap(r => [r + 'T', r + 'M']))
  return out
}
const walk = (road: string) => { for (const c of road) if (c === 'T') tap(); else move() }
const signAll = () => { for (const [role, who] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]) setSign(SAT, role, who) }

for (const main of [false, true]) it(`every road of seven steps, starting ${main ? 'on MAIN and SPARE' : 'on SPARE alone'}`, () => {
  const seen = new Set<string>()
  for (const road of roads(7)) {
    world(main)
    walk(road)
    const at = `${stored()} ${onMain()}`
    if (seen.has(at)) continue
    seen.add(at)
    const was = stored(), wasMain = onMain(), wasShown = shown(), wasFig = figure(), wasKey = oilDecisionsKey(DAYS[SAT].oild), wasVoid = voidMem()
    const d: any = DAYS[SAT].oild
    /* 4 */
    if (d && d.kept) for (const k of Object.keys(d.kept)) expect(d.people && d.people[k], `${road}: remembered beside a decision`).toBeTruthy()
    /* what the rows do next, with no tap: the OIL each way */
    move(); const figMoved = figure(); move()
    /* 1 */
    tap()
    expect(shown(), `${road}: one tap changes the puck`).toBe(!wasShown)
    /* 2 */
    tap()
    expect(shown(), `${road}: two taps`).toBe(wasShown)
    expect(figure(), `${road}: two taps, the figure`).toBe(wasFig)
    expect(oilDecisionsKey(DAYS[SAT].oild), `${road}: two taps, the compared key`).toBe(wasKey)
    if (wasVoid) expect(bare(stored()), `${road}: two taps, stored (a void memory aside)`).toBe(bare(was))
    else expect(stored(), `${road}: two taps, stored`).toBe(was)
    /* 3 */
    move()
    expect(figure(), `${road}: two taps, then his rows change`).toBe(figMoved)
    /* three taps are one, four are none */
    put(was, wasMain); tap(); const one = stored(); tap(); tap()
    expect(stored(), `${road}: three taps are one`).toBe(one)
    tap()
    if (!wasVoid) expect(stored(), `${road}: four taps are none`).toBe(was)
  }
  /* nobody decided about him: nothing stored after two taps */
  world(main); tap(); tap()
  expect(DAYS[SAT].oild).toBeUndefined()
  /* the states met: nothing, a credit, a refusal, each with and without its memory, under both rules */
  expect(seen.size).toBeGreaterThanOrEqual(8)
}, 240000)

for (const main of [false, true]) it(`…and on a published day, every road of five steps, starting ${main ? 'on MAIN and SPARE' : 'on SPARE alone'}: two taps leave 0 pending and the four names`, () => {
  const seen = new Set<string>()
  for (const road of roads(5)) {
    world(main)
    walk(road)
    const at = `${stored()} ${onMain()}`
    if (seen.has(at)) continue
    seen.add(at)
    signAll()
    setDayApproved(SAT, true)
    expect(dayApproved(SAT), road).toBe(true)
    expect(dayPendingItems(SAT), road).toEqual([])
    signAll()
    expect(daySigned(SAT), road).toBe(true)
    tap()
    expect(dayPendingItems(SAT).map(i => i.kind), `${road}: one tap waits`).toEqual(['oil'])
    expect(daySigned(SAT), `${road}: one tap takes the names`).toBe(false)
    tap()
    expect(dayPendingItems(SAT).map(i => i.kind), `${road}: two taps, nothing waits`).toEqual([])
    expect(daySigned(SAT), `${road}: two taps, the names stand`).toBe(true)
    tap(); tap(); tap(); tap()
    expect(dayPendingItems(SAT).map(i => i.kind), `${road}: six taps`).toEqual([])
    expect(daySigned(SAT), `${road}: six taps, the names`).toBe(true)
  }
}, 240000)

it('the memory beside a credit rides a week reload, an Undo and a Redo, and the tap after them still puts the refusal back', async () => {
  const { loadWeek } = await import('../state/store')
  const { globalUndo, globalRedo } = await import('../undo')
  world(true)
  tap()                                   // refused on MAIN and SPARE
  move()                                  // SPARE alone: the rule says no too
  const refused = stored()
  tap()                                   // credited by hand, over the refusal
  expect(JSON.parse(stored()).kept, 'it remembers the refusal it was tapped over').toEqual({ [key()]: 1 })
  loadWeek('20/07/2026'); loadWeek('13/07/2026'); setOilDay(SAT)
  expect(figure()).toBe('HO')
  tap()
  expect(stored(), 'after the reload: the refusal, as it stood').toBe(refused)
  expect(globalUndo().ok).toBe(true)
  expect(figure()).toBe('HO')
  expect(globalRedo().ok).toBe(true)
  expect(stored()).toBe(refused)
  move()
  expect(figure(), 'back on MAIN: still refused').toBe('none')
})

it('a memory beside a decision that a hand-over has voided brings nothing back', async () => {
  const { oilEvidence } = await import('../engine/oilev')
  world(false)
  INPUTS.push({ iid: 'q9', person: MAN, type: 'Duty', from: 'Sat 18 Jul', to: 'Sat 18 Jul', acc: 'g', oil: 1, hand: 2, leftAt: { [MAN]: 1 } } as any)
  const it9 = 'i:q9', k = `${MAN}|${it9}`
  DAYS[SAT].oild = { people: { [k]: 'allow' }, kept: { [k]: 1 }, pa: { [k]: 0 } }
  settleWorld()
  const ev = oilEvidence(SAT)
  expect([ev.d.people, ev.d.kept, ev.d.pa]).toEqual([undefined, undefined, undefined])
  toggleOilPerson(SAT, MAN, it9)          // his own Yes answers: one tap refuses, over nothing
  expect(DAYS[SAT].oild).toEqual({ people: { [k]: 'deny' }, pa: { [k]: 2 } })
  toggleOilPerson(SAT, MAN, it9)
  expect(DAYS[SAT].oild, 'two taps: nothing stored, the old credit not brought back').toBeUndefined()
})
