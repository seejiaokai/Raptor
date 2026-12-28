// @vitest-environment jsdom
/* TWO TAPS ON A PUCK IN OIL EARN ARE NO TAP AT ALL (D24, D45, D103, D4497; the third design, 28 Dec 26).

   Pressed on the board's own markup through its own click readers (ui/board.ts boardArmClick, boardMbtn), and read beside
   a small model written from the rulings alone — it knows nothing of how the day is stored:

     · THE RULE says earns / does not: it earns on MAIN, on a SPARE that flies, or with the line switched on for all;
     · THE SCHEDULER'S WORDS about a person are a pile. The puck shows the top word, or the rule where there is none;
     · a tap that goes AGAINST the rule puts a word on the pile; a tap that goes BACK to it takes the top word off;
     · under the day's switch, or the line's switched off, a tap does nothing.

   The two faults that came back are the first two tests. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { HOOKS, storeBackend } from '../engine/hooks'
import { putPerson, swapPerson, takePerson } from '../engine/inputown'
import { ensureRowIds } from '../engine/rowids'
import { makeStandalone } from '../engine/waves'
import { rowItemKey } from '../engine/oil'
import { oilEvidence } from '../engine/oilev'
import { draftDup, draftSelect, loadVersionToWorkingCopy } from '../engine/drafts'
import { stashClear } from '../engine/weekstash'
import { SCHED, dayApproved, dayCurVer, dayPendingItems, daySigned, setSign } from '../engine/publish'
import { SCHED_TYPES, commitPublishALDay, commitSetDayApproved, schedWrite } from '../state/sched-commit'
import { hydrate, wirePersist } from '../state/persist'
import { initStore, writeInputs, writeSlot } from '../state/store'
import { afterSchedMutate, setBoardDay, setOilDay, setPage } from '../state/view'
import { MemoryBackend } from '../storage/memory'
import { bootStorage } from '../storage/boot'
import { makeSchema, schemaJSON } from '../storage/schema'
import { settingsAdapter } from '../storage/adapters'
import { globalRedo, globalUndo } from '../undo'
import '../tracker/fold'
import { boardArmClick, boardMbtn } from './board'
import { sbSlot } from './board-html'
import { withDaySnap } from './html'
import { dayBarHTML, oilDayFigures, oilItemCellHTML, oilSeatHTML } from './oilmode'

useMsqWorld()
const SAT = 5, SAT_ISO = '2026-07-18', RANGER = 'bane', PISTON = 'pump'
const MAIN = '5.0.0.0.p', SEAT: Record<string, string> = { [RANGER]: '5.0.0.2.p', [PISTON]: '5.0.0.3.p' }

/* ---- the board ---- */
let host: HTMLDivElement
beforeEach(() => {
  host = document.createElement('div'); document.body.appendChild(host)
  host.addEventListener('click', boardArmClick); host.addEventListener('click', boardMbtn)
})
afterEach(() => { host.remove(); setOilDay(null); setBoardDay(null) })
const shift = () => DAYS[SAT].waves[0].formations[0]
const item = () => rowItemKey(shift().rid)
const draw = (html: string, sel: string) => { host.innerHTML = html; return host.querySelector<HTMLElement>(sel)! }
const puck = (who = RANGER) => draw(sbSlot(SAT, SEAT[who]!, 'p', who), '.oilpk')
const lit = (who = RANGER) => puck(who).classList.contains('on')
const press = (el: HTMLElement) => { expect(el, 'there to press').toBeTruthy(); el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })) }
const tap = (who = RANGER) => press(puck(who))
const lineSwitch = () => press(draw(oilItemCellHTML(SAT, item(), 'SC', 'lin'), '.oilitem'))
const daySwitch = () => press(draw(dayBarHTML(SAT, '', true), 'input[data-oilblank]'))
const onMain = (yes: boolean, who = RANGER) => writeSlot(MAIN, yes ? who : '')
const flies = () => { const a = shift().aircraft[2]; if (a.fly) delete a.fly; else a.fly = true; settleWorld() }
const figure = (who = RANGER) => oilDayFigures(SAT)[who] ?? 'none'

/* ---- what is stored, whatever order it is written in ---- */
const plain = (v: any): any => v && typeof v === 'object' && !Array.isArray(v)
  ? Object.fromEntries(Object.keys(v).sort().map(k => [k, plain(v[k])])) : v
const same = (v: any) => JSON.stringify(plain(v ?? null))
const stored = () => same(DAYS[SAT].oild)

/* ---- signing and publishing ---- */
const signAll = () => schedWrite(SCHED_TYPES.sign, () => {
  for (const [role, who] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]) setSign(SAT, role, who)
  HOOKS.histPush()
})
const waits = () => dayPendingItems(SAT).map(i => i.kind)
const publish = () => {
  signAll()
  if (!dayApproved(SAT)) expect((commitSetDayApproved(SAT, true) as any).ok).toBe(true)
  else expect((commitPublishALDay(SAT) as any).ok).toBe(true)
  expect(waits()).toEqual([])
  signAll()
  expect(daySigned(SAT), 'signed again for the next issue').toBe(true)
}
const issued = (who: string) => withDaySnap(SAT, dayCurVer(SAT), (ok: boolean) => { expect(ok).toBe(true); return figure(who) })

function world(seats: Record<string, string>) {
  signInAs('hunter')
  setPage('editsched')
  INPUTS.length = 0
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, signBind: {}, orig: {}, cur: {},
    drafts: {}, curDraft: {}, correcting: {} })
  const wave = makeStandalone('sc')!
  Object.assign(wave.formations[0], { to: '09:00', ld: '13:00' })
  for (const k of Object.keys(seats)) wave.formations[0].aircraft[+k.split('.')[3]!].p = seats[k]
  Object.assign(DAYS[SAT], { waves: [wave], dutywaves: [], ground: [], sims: {}, allhands: [], oild: undefined })
  ensureRowIds(DAYS)
  settleWorld()
  setBoardDay(SAT); setOilDay(SAT)
}
const twoSpares = () => world({ [SEAT[RANGER]!]: RANGER, [SEAT[PISTON]!]: PISTON })

/* the line's switch on a shift of SPAREs goes round: its default → on → off → its default */
const lineOn = () => { lineSwitch(); expect(DAYS[SAT].oild!.items![item()]).toBe(1) }
const lineBack = () => { lineSwitch(); lineSwitch(); expect(DAYS[SAT].oild?.items).toBeUndefined() }

/* ==== the two that came back ==== */
it('(a) two extra taps on Ranger change nothing, however much was said about him before', () => {
  for (const extra of [false, true]) {
    twoSpares()
    lineOn(); tap(RANGER); tap(PISTON)                         // both refused
    lineBack(); tap(RANGER); tap(PISTON)                       // both credited
    lineOn()
    publish()
    const was = stored()
    if (extra) { tap(RANGER); expect(waits()).toEqual(['oil']); expect(daySigned(SAT)).toBe(false); tap(RANGER) }
    expect(waits(), 'nothing waits').toEqual([])
    expect(daySigned(SAT), 'the four names stand').toBe(true)
    expect.soft(stored(), 'stored as it was').toBe(was)
    lineBack(); tap(RANGER); tap(PISTON)                       // both off again
    lineOn()
    publish()
    expect.soft([issued(RANGER), issued(PISTON)], extra ? 'with the two extra taps' : 'without them').toEqual(['none', 'none'])
  }
})

it('(b) the line switched on BETWEEN two taps: the refusal given under it is a decision, and waits (D24, D45, D103)', () => {
  twoSpares()
  publish()
  tap(); lineOn(); tap(); lineBack()
  expect([figure(RANGER), figure(PISTON)], 'nobody earns, as published').toEqual(['none', 'none'])
  expect(waits(), 'but Ranger was refused by name').toEqual(['oil'])
  expect(daySigned(SAT)).toBe(false)
  /* the difference is real: the line on again pays Piston and not Ranger */
  lineOn()
  expect([figure(RANGER), figure(PISTON)]).toEqual(['none', 'HO'])
  /* …and the presses taken back in turn clear it, with nothing to publish */
  tap(); lineBack(); tap()
  expect(DAYS[SAT].oild).toBeUndefined()
  expect(waits()).toEqual([])
  expect(daySigned(SAT)).toBe(true)
})

/* ==== the model ==== */
type Word = 'earns' | 'does not'
interface Model { words: Word[]; main: boolean; flies: boolean; line: 'default' | 'on' | 'off'; day: boolean }
const other = (w: Word): Word => (w === 'earns' ? 'does not' : 'earns')
const rule = (m: Model): Word => (m.line === 'on' || m.main || m.flies ? 'earns' : 'does not')
const says = (m: Model): Word => (m.words.length ? m.words[m.words.length - 1]! : rule(m))
const shut = (m: Model) => m.day || m.line === 'off'
const shows = (m: Model) => !shut(m) && says(m) === 'earns'
const STEP: Record<string, (m: Model) => Model> = {
  T: m => (shut(m) ? m : says(m) === rule(m) ? { ...m, words: [...m.words, other(rule(m))] } : { ...m, words: m.words.slice(0, -1) }),
  M: m => ({ ...m, main: !m.main }),
  F: m => ({ ...m, flies: !m.flies }),
  /* one press of the line's switch: a line where everybody earns goes off, any other goes on; then off; then its default */
  L: m => (m.day ? m : { ...m, line: m.line === 'on' ? 'off' : m.line === 'off' ? 'default' : m.flies ? 'off' : 'on' }),
  D: m => ({ ...m, day: !m.day }),
}
const PRESS: Record<string, () => void> = {
  T: () => tap(), M: () => onMain(shift().aircraft[0].p !== RANGER), F: flies, L: lineSwitch, D: daySwitch,
}
const agrees = (m: Model, road: string) => {
  expect(lit(), `${road}: the puck`).toBe(shows(m))
  expect(figure(), `${road}: the figure`).toBe(shows(m) ? 'HO' : 'none')
}
/* what the model says has moved since a day went out: his top word and the two switches (OIL), or the rows (not OIL) */
const oilMoved = (m: Model, was: Model) => m.words[m.words.length - 1] !== was.words[was.words.length - 1] || m.line !== was.line || m.day !== was.day
const rowsMoved = (m: Model, was: Model) => m.main !== was.main || m.flies !== was.flies
const waitingAgrees = (m: Model, was: Model, road: string) => {
  expect(waits().includes('oil'), `${road}: OIL waits`).toBe(oilMoved(m, was))
  expect(waits().length > 0, `${road}: something waits`).toBe(oilMoved(m, was) || rowsMoved(m, was))
  expect(daySigned(SAT), `${road}: the four names`).toBe(!oilMoved(m, was) && !rowsMoved(m, was))
}
const putDay = (json: string) => {
  const d: any = DAYS[SAT]
  for (const k of Object.keys(d)) delete d[k]
  Object.assign(d, JSON.parse(json))
  settleWorld()
}

/* every state that can be reached in so many steps, each met once; at each, two taps are pressed */
function everyState(steps: string, depth: number, main: boolean, published: boolean) {
  world(main ? { [MAIN]: RANGER, [SEAT[RANGER]!]: RANGER } : { [SEAT[RANGER]!]: RANGER })
  if (published) publish()
  const start: Model = { words: [], main, flies: false, line: 'default', day: false }
  let edge = [{ road: '', m: start, day: JSON.stringify(DAYS[SAT]) }]
  const seen = new Set([JSON.stringify(start) + stored()]), wrong: string[] = []
  let deepest = 0
  for (let n = 0; n <= depth; n++) {
    const next: typeof edge = []
    for (const at of edge) {
      putDay(at.day)
      const { m, road } = at, was = stored(), shown = lit(), list = JSON.stringify(waits()), names = daySigned(SAT)
      deepest = Math.max(deepest, m.words.length)
      tap()
      if (shut(m)) expect(stored(), `${road}: a tap under a switch writes nothing`).toBe(was)
      else {
        expect(lit(), `${road}: one tap changes the puck`).toBe(!shown)
        if (published) waitingAgrees(STEP.T!(m), start, `${road}T`)
      }
      tap()
      if (stored() !== was) wrong.push(`${road || 'nothing'}: ${was} → ${stored()}`)
      agrees(m, `${road}TT`)
      if (published) {
        expect(JSON.stringify(waits()), `${road}TT: what waits`).toBe(list)
        expect(daySigned(SAT), `${road}TT: the names`).toBe(names)
      }
      if (n === depth) continue
      for (const s of steps) {
        putDay(at.day)
        PRESS[s]!()
        const to = STEP[s]!(m), r = road + s
        agrees(to, r)
        if (published) waitingAgrees(to, start, r)
        const key = JSON.stringify(to) + stored()
        if (!seen.has(key)) { seen.add(key); next.push({ road: r, m: to, day: JSON.stringify(DAYS[SAT]) }) }
      }
    }
    edge = next
  }
  expect(wrong, 'two taps leave the stored day as it was, from every state').toEqual([])
  return { states: seen.size, deepest }
}

for (const main of [false, true]) {
  const from = main ? 'on MAIN and SPARE' : 'on SPARE alone'
  it(`eight steps of taps, MAIN given or taken and the line's switch, from ${from}: two taps are no tap`, () => {
    const met = everyState('TML', 8, main, false)
    expect(met.deepest, 'piles of several words were met').toBeGreaterThanOrEqual(4)
  }, 240000)
  it(`…six steps with FLIES and the day's switch too, from ${from}`, () => {
    expect(everyState('TMFLD', 6, main, false).states).toBeGreaterThan(100)
  }, 240000)
  it(`…and on a published, signed day, six steps from ${from}: what waits and the four names answer the model`, () => {
    everyState('TML', 6, main, true)
  }, 240000)
}

/* the shortest road on which the live app shows the wrong puck, and the shortest on which a memory of one does */
const SHORTEST = ['TMTTM', 'TMTMTTMTM']
it('those two roads, and sixty of sixteen steps, walked straight through with no state put back between', () => {
  let seed = 623
  const pick = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n }
  const roads = [false, true].flatMap(main => SHORTEST.map(road => ({ main, road })))
  for (let i = 0; i < 60; i++) roads.push({ main: pick(2) === 1, road: Array.from({ length: 16 }, () => 'TTTTTMMMMLFD'[pick(12)]).join('') })
  for (const { main, road } of roads) {
    world(main ? { [MAIN]: RANGER, [SEAT[RANGER]!]: RANGER } : { [SEAT[RANGER]!]: RANGER })
    let m: Model = { words: [], main, flies: false, line: 'default', day: false }
    for (let n = 0; n < road.length; n++) {
      PRESS[road[n]!]!(); m = STEP[road[n]!]!(m)
      agrees(m, `${main ? 'MAIN ' : ''}${road.slice(0, n + 1)}`)
    }
  }
}, 240000)

/* ==== a request, its answer, and its hand-over ==== */
const RQ = 'rq1', RQITEM = `i:${RQ}`
const rq = () => (INPUTS as any[]).find(r => r.iid === RQ)
/* the decisions that still stand, and how many lie under each; the holding stamp aside, which a tap may renew */
const asRead = () => { const d = oilEvidence(SAT).d; return same({ people: d.people, kept: d.kept }) }
/* the day and the input with every holding number read by its ORDER alone: they are only ever compared with one another */
const ranked = () => {
  const o = DAYS[SAT].oild || {}, r = rq(), left = r.leftAt || {}
  const all = [...Object.values(o.pa || {}), ...r.people.map((e: any) => e.h || 0), ...Object.values(left), r.hand || 0].map(Number)
  const order = [...new Set(all)].sort((a, b) => a - b), at = (n: any) => order.indexOf(Number(n))
  return same([o.people, o.kept, Object.entries(o.pa || {}).map(([k, n]) => [k, at(n)]), r.people.map((e: any) => [e.p, at(e.h || 0)]),
    Object.entries(left).map(([k, n]) => [k, at(n)]).sort(), at(r.hand || 0)])
}
const rqPuck = () => draw(oilSeatHTML(SAT, RANGER, RQITEM, () => ''), '.oilpk')
function requestWorld() {
  world({})
  INPUTS.push({ iid: RQ, people: [{ p: RANGER, h: 0 }], type: 'Duty', date: 'Jul 18', yr: 2026, allday: false, s: 540, e: 780, acc: '',
    remarks: '', mod: 'now', oil: { [SAT_ISO]: 0 }, by: RANGER } as any)
  settleWorld()
}
it('a request: its answer changed, someone else put in, handed away and back, him behind ALL AVAIL and named again — four steps, two taps are no tap, and nothing void comes back', () => {
  interface Rq { words: Word[]; yes: boolean }
  const step: Record<string, (m: Rq) => Rq> = {
    T: m => { const r: Word = m.yes ? 'earns' : 'does not', s = m.words[m.words.length - 1] ?? r
      return s === r ? { ...m, words: [...m.words, other(r)] } : { ...m, words: m.words.slice(0, -1) } },
    A: m => ({ ...m, yes: !m.yes }),
    J: m => m,                                                  // somebody else joins or leaves: nothing about him
    H: m => ({ ...m, words: [] }),                              // it left him: everything said about him is void
    P: m => ({ ...m, words: [] }),                              // named → one of ALL AVAIL's crowd, or back: the same
  }
  const inputs = (fn: () => void) => { expect(writeInputs(fn), 'the input was saved').toBe(true); afterSchedMutate() }
  const press2: Record<string, () => void> = {
    T: () => press(rqPuck()),
    A: () => inputs(() => { const r = rq(); r.oil = { [SAT_ISO]: r.oil[SAT_ISO] ? 0 : 1 } }),
    J: () => inputs(() => { const r = rq(); if (!takePerson(r, PISTON)) putPerson(r, PISTON) }),
    H: () => {
      const [a, b] = rq().people.some((e: any) => e.p === RANGER) ? [RANGER, 'stiff'] : ['allavail', 'stiff']
      inputs(() => { swapPerson(rq(), a, b) }); inputs(() => { swapPerson(rq(), b, a) })
    },
    P: () => {
      const [out, into] = rq().people.some((e: any) => e.p === RANGER) ? [RANGER, 'allavail'] : ['allavail', RANGER]
      inputs(() => { putPerson(rq(), into) }); inputs(() => { takePerson(rq(), out) })
    },
  }
  requestWorld()
  const say = (m: Rq) => (m.words[m.words.length - 1] ?? (m.yes ? 'earns' : 'does not')) === 'earns'
  let edge = [{ road: '', m: { words: [], yes: false } as Rq, day: JSON.stringify(DAYS[SAT]), inp: JSON.stringify(rq()) }]
  const seen = new Set<string>()
  const back = (at: typeof edge[0]) => { INPUTS.length = 0; INPUTS.push(JSON.parse(at.inp)); putDay(at.day) }
  for (let n = 0; n <= 4; n++) {
    const next: typeof edge = []
    for (const at of edge) {
      back(at)
      const read = asRead(), shown = say(at.m)
      expect(rqPuck().classList.contains('on'), at.road).toBe(shown)
      press2.T!()
      expect(rqPuck().classList.contains('on'), `${at.road}T`).toBe(!shown)
      press2.T!()
      expect([rqPuck().classList.contains('on'), figure()], `${at.road}TT`).toEqual([shown, shown ? 'HO' : 'none'])
      expect(asRead(), `${at.road}TT: every decision that still stands`).toBe(read)
      if (n === 4) continue
      for (const s of 'TAJHP') {
        back(at)
        press2[s]!()
        const to = step[s]!(at.m), r = at.road + s
        expect([rqPuck().classList.contains('on'), figure()], r).toEqual([say(to), say(to) ? 'HO' : 'none'])
        const inp = JSON.stringify(rq()), key = JSON.stringify(to) + ranked()
        if (!seen.has(key)) { seen.add(key); next.push({ road: r, m: to, day: JSON.stringify(DAYS[SAT]), inp }) }
      }
    }
    edge = next
  }
  /* longer roads, straight through: a pile of three, someone else in and out between, then his leaving and coming back */
  for (const road of ['TATJATTTPTAHT', 'TJATAJTTPATHTT', 'PTATAPTATTAT', 'ATATJTATHTTAT']) {
    requestWorld()
    let m: Rq = { words: [], yes: false }
    for (let n = 0; n < road.length; n++) {
      press2[road[n]!]!(); m = step[road[n]!]!(m)
      expect([rqPuck().classList.contains('on'), figure()], road.slice(0, n + 1)).toEqual([say(m), say(m) ? 'HO' : 'none'])
    }
  }
}, 240000)

/* ==== the other roads a pile of words must ride ==== */
const threeDeep = () => { tap(); onMain(true); tap(); onMain(false); tap() }      // credited; refused on MAIN; credited on SPARE again
/* taking the words off one by one shows the whole pile was there */
const unpiled = () => {
  const out = [figure()]
  tap(); out.push(figure()); onMain(true); tap(); out.push(figure()); onMain(false); out.push(figure()); tap(); out.push(figure())
  return [...out, stored()]
}
const WHOLE = ['HO', 'none', 'HO', 'HO', 'none', 'null']

it('taken off the shift and put back: what was said stands, and two taps after it are no tap', () => {
  world({ [SEAT[RANGER]!]: RANGER })
  threeDeep()
  const was = stored()
  writeSlot(SEAT[RANGER]!, '')
  expect(figure()).toBe('none')
  writeSlot(SEAT[RANGER]!, RANGER)
  tap(); tap()
  expect(stored()).toBe(was)
  expect(unpiled()).toEqual(WHOLE)
})

it('Undo and Redo go through every press, one at a time, each state exact', () => {
  world({ [SEAT[RANGER]!]: RANGER })
  const at = [stored()]
  for (const s of 'TMTMTTTLTLL') { PRESS[s]!(); at.push(stored()) }
  const last = at.length - 1
  for (let n = last; n > 0; n--) { expect(globalUndo().ok, `undo ${n}`).toBe(true); expect(stored(), `undo ${n}`).toBe(at[n - 1]) }
  for (let n = 1; n <= last; n++) { expect(globalRedo().ok, `redo ${n}`).toBe(true); expect(stored(), `redo ${n}`).toBe(at[n]) }
})

it('a plan put aside keeps its own words; the published version loaded back brings its own', () => {
  world({ [SEAT[RANGER]!]: RANGER })
  threeDeep()
  const was = stored()
  draftDup(SAT); afterSchedMutate()                             // the day is Plan A; Plan B is live
  tap(); onMain(true); tap()
  expect(stored()).not.toBe(was)
  expect(draftSelect(SAT, SCHED.drafts[SAT][0].id)).toBe(true); afterSchedMutate(); settleWorld()
  expect(stored(), 'Plan A as it was left').toBe(was)
  publish()
  tap()
  expect(waits()).toEqual(['oil'])
  loadVersionToWorkingCopy(SAT, dayCurVer(SAT)); afterSchedMutate(); settleWorld()
  expect(stored(), 'the version as it went out').toBe(was)
  tap(); tap()
  expect([stored(), waits()]).toEqual([was, []])
  expect(unpiled()).toEqual(WHOLE)
})

it('the page closed and opened again: the whole pile is there, and the published day waits for nothing', async () => {
  const be = new MemoryBackend(); be.seed({ settings: { schema: schemaJSON(makeSchema(6, true)) } })
  let postman: any
  const boot = async () => {
    const b = await bootStorage(be); postman = b.postman
    storeBackend.impl = settingsAdapter(b.wb); hydrate(b.wb); initStore(); wirePersist(b.wb)
  }
  const reopen = async () => {
    await postman.flush(); postman.detach()
    Object.assign(SCHED, { pending: {}, changes: {}, dayOK: {}, sign: {}, signBind: {}, orig: {}, cur: {}, als: [] })
    DAYS[SAT].oild = undefined; DAYS[SAT].waves = []; stashClear()
    await boot(); signInAs('hunter'); setPage('editsched'); setBoardDay(SAT); setOilDay(SAT)
  }
  await boot()
  signInAs('hunter'); setPage('editsched'); setBoardDay(SAT)
  writeInputs(() => { INPUTS.length = 0 })
  const wave = makeStandalone('sc')!
  Object.assign(wave.formations[0], { to: '09:00', ld: '13:00' })
  Object.assign(DAYS[SAT], { waves: [wave], dutywaves: [], ground: [], sims: {}, allhands: [], oild: undefined })
  ensureRowIds(DAYS)
  setOilDay(SAT)
  writeSlot(SEAT[RANGER]!, RANGER)                               // the command that saves the day
  threeDeep()
  publish()
  const was = stored()
  await reopen()
  expect(stored(), 'read back from what was saved').toBe(was)
  tap(); tap()
  expect([stored(), waits(), daySigned(SAT)]).toEqual([was, [], true])
  await reopen()
  expect([stored(), waits(), daySigned(SAT)], 'and after the two taps were saved').toEqual([was, [], true])
  expect(unpiled()).toEqual(WHOLE)
  postman.detach()
})

it('a decision stored by the live app, or by the build before this one, is read as it was meant', () => {
  world({ [MAIN]: RANGER, [SEAT[RANGER]!]: RANGER })
  const k = `${RANGER}|${item()}`
  DAYS[SAT].oild = { people: { [k]: 'deny' } }; settleWorld()    // a refusal with nothing under it
  tap(); expect(DAYS[SAT].oild).toBeUndefined()
  DAYS[SAT].oild = { people: { [k]: 'deny' }, kept: { [k]: 1 } }; settleWorld()   // one tapped over a credit
  tap(); expect(DAYS[SAT].oild).toEqual({ people: { [k]: 'allow' } })
  DAYS[SAT].oild = { people: { [k]: 'deny' }, kept: { [k]: 'x' } } as any; settleWorld()   // a number that cannot be read: none
  tap(); expect(DAYS[SAT].oild).toBeUndefined()
})
