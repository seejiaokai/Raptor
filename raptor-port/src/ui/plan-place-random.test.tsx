// @vitest-environment jsdom
/* WHERE A ROW STANDS ONCE ANOTHER PLAN OF THE DAY IS PICKED, PRESSED AT RANDOM (engine/drafts.ts levelPlans, amongLines; D4785, D4781,
   D4783, D98, D4165). Each round is a Friday with two to four plans and a string of presses by the app's own controls, drawn from a seed: a
   meeting filed, re-timed, rejected, accepted, deleted, moved to Thursday or to another week and back, its red box and its people; a line
   typed by hand, re-timed, deleted; a row dragged; Auto sort; a template put on; a plan copied, deleted, picked; the four names signed; the
   day put out, an amendment put out and taken back, an older version loaded; another week opened and this one again; Undo, Redo. After
   every press each parked plan is looked at, and at every pick the day is compared with the look and with the day left:
     A  a plan left and come back to BY ANY ROAD over the others, nothing between: the same rows in the same order, with their marks, the
        same count and lines, and the same of the four names; and every plan passed twice on the road reads the same both times
     B  two inputs of one start stand as on the live day, and as on every other plan, unless a hand turned those two (HAND, below)
     C  the scheduler's own rows of a plan: the same rows, in the same order, word for word
     D  an input that stands to every other input, and to every row of its start both days have, as on the live day has not passed a
        row of the plan's own; and a list dragged by hand keeps every place it has
     E  plans alike in their own rows: the pick moves nothing and counts nothing; an input never stands the other way to a row both days
        have, unless a hand turned those rows themselves; and on a day that is out, a line the day left has not stands to an input as it
        went out, unless the plan had it otherwise when it was left or the live day has moved the input past another row since
     H  an order a hand gave is its plan's own, after Auto sort too (D4785): two rows a drag turned round on the live day, and that nothing
        but the drag has touched since the day was put in, stand on every other plan as they stood there when it was parked
     F  the look at a plan is the day the pick gives; two looks are one day; a look writes nothing into the plan's record
   A seed that fails names itself; `only` below runs one. Never part of the app. */
import { writeFileSync } from 'node:fs'
import { afterAll, describe, expect, it } from 'vitest'
import { PID, useMsqWorld } from '../test-support/msq-world'
import { accept, amend, as, copyPlan, file, FRI, friday, live, load, meeting, moveTo, plainDay, plan, plans, publish, redBox, remove, said, save, seat, settle, type, useFriday, version, withdraw } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { dayDrafts, dayFromPlan, draftDelete } from '../engine/drafts'
import { elogLoad } from '../engine/editlog'
import { groundOrder } from '../engine/order'
import { dayApproved, dayShownPendCount, daySnapOf, SCHED, signShown } from '../engine/publish'
import { parseHM } from '../engine/time'
import { SCHED_TYPES, schedWriteValue } from '../state/sched-commit'
import { loadWeek } from '../state/store'
import { globalRedo, globalUndo } from '../undo/timeline'
import { pickDayTpl } from './board'
import { writeSign } from './oilsign'

useMsqWorld(); useFriday()

/* (twelve rounds of forty presses here; more by a range of seeds, PLAN_PLACE_SEEDS=41-80) */
const STEPS = 40, only: number[] = []
const [FIRST, LAST] = String(process.env.PLAN_PLACE_SEEDS || '1-12').split('-').map(Number) as [number, number]

/* a seed's own numbers (mulberry32) */
const rand = (seed: number) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }

type Row = Record<string, any>
const key = (g: Row) => (g.src ? 's' + g.src : 'r' + g.rid)
const start = (g: Row) => { const t = parseHM(g.str); return t == null ? '' : String(t) }
const drawn = (d: Row): Row[] => groundOrder(d.ground || [], d.gman).map((x: any) => x.row)
const places = (rows: Row[]) => new Map(rows.map((g, i) => [key(g), i]))
const own = (d: Row): Row[] => (d.ground || []).filter((g: Row) => !g.src)
const inputs = (d: Row): Row[] => (d.ground || []).filter((g: Row) => g.src && !g.kept)
const above = (at: Map<string, number>, x: Row, y: Row) => at.get(key(x))! < at.get(key(y))!
const shown = (d: Row) => drawn(d).map(g => [g.prog, g.rid, g.str, g.end, g.who, g.more || [], g.rmks || '', g.src || '', g.flag ? 'red' : '', g.cx ? 'cx ' + g.cxr : '', g.info ? 'info' : ''].join('·'))
const out = () => dayApproved(FRI)
/** the day as a person reads it: its rows in their order with the people on them, what waits, the four names. (Whose a waiting line is,
    and when, is left out, and so the lines' order, newest first: what a plan differs by is theirs who put the plan in, so the pick back
    names its own picker: D99.) */
const reads = () => ({ rows: shown(friday()), count: out() ? dayShownPendCount(FRI) : 0, lines: out() ? said().map(l => `${l.where} · ${l.what}${l.cut ? ' (cut)' : ''}`).sort() : [], signed: signShown(FRI) })
/** is the day's list free of rows an older version brought back whose input is gone (they go at the first pick: D4783) */
const settled = () => (friday().ground as Row[]).every(g => !g.src || (!g.kept && dayDrafts(FRI).length > 0 && inputs(looked0()).some(x => x.src === g.src)))
/* the pairs of rows a hand has turned round in this round, on any plan: an order that is one plan's own, so no other is asked to share it */
const HAND = new Set<string>()
const pairOf = (x: string, y: string) => [x, y].sort().join(' ')
const byHand = (x: Row, y: Row) => HAND.has(pairOf(key(x), key(y)))
const anyHand = (d: Row) => drawn(d).some((x, i, all) => all.slice(i + 1).some(y => start(x) === start(y) && byHand(x, y)))
/* H: the pairs a drag turned on the live day since it was put in, with nothing else done to either row since */
let TURNED = new Set<string>()
const looked0 = () => dayFromPlan(FRI, others()[0]!.d).day as Row

/** B to F of one plan against the live day, by a look. The day the pick would give */
function looked(t: Row, why: string): Row {
  const L = friday(), record = JSON.stringify(t)
  const N = dayFromPlan(FRI, t.d).day, again = dayFromPlan(FRI, t.d).day
  expect(JSON.stringify(t), `${why}: a look wrote into the record of ${t.name}`).toBe(record)
  expect(JSON.stringify(again), `${why}: two looks at ${t.name} differ`).toBe(JSON.stringify(N))
  /* the inputs are the live day's, as they stand there (D4781) */
  const words = (d: Row) => inputs(d).map(g => JSON.stringify(g)).sort()
  expect(words(N), `${why}: the inputs of ${t.name}`).toEqual(words(L))
  expect(N.ground.filter((g: Row) => g.src).length, `${why}: a dead row on ${t.name}`).toBe(inputs(N).length)
  /* C */
  expect(own(N), `${why}: the own rows of ${t.name}`).toEqual(own(t.d))
  if (t.d.gman) {
    const both = (d: Row, x: Row) => drawn(d).map(key).filter(k => drawn(x).some(g => key(g) === k))
    expect(both(N, t.d), `${why}: the dragged list of ${t.name}`).toEqual(both(t.d, N))
  }
  if (!t.d.gman) {
    const n = places(drawn(N)), p = places(drawn(t.d)), rows = new Map(drawn(N).map(g => [key(g), g])), then = new Map(drawn(t.d).map(g => [key(g), g]))
    for (const pair of TURNED) {
      const [x, y] = pair.split(' ') as [string, string], [g, h, g0, h0] = [rows.get(x), rows.get(y), then.get(x), then.get(y)]
      if (!g || !h || !g0 || !h0 || start(g) !== start(h) || start(g0) !== start(g) || start(h0) !== start(h)) continue
      expect(n.get(x)! < n.get(y)!, `${why}: ${g.prog} and ${h.prog}, turned by a hand on the live day alone, on ${t.name}`).toBe(p.get(x)! < p.get(y)!); tally.hand++
    }
  }
  if (N.gman || L.gman) return N
  const aN = places(drawn(N)), aL = places(drawn(L)), ins = inputs(N)
  /* B */
  for (const x of ins) for (const y of ins) if (x !== y && start(x) === start(y) && !byHand(x, y)) expect(above(aN, x, y), `${why}: ${x.prog} and ${y.prog} on ${t.name}`).toBe(above(aL, x, y))
  /* the plan as it was parked, less the inputs gone, each input as it now stands */
  const now = new Map(inputs(L).map(g => [String(g.src), g])), seen = new Set<string>()
  const P = { ground: (t.d.ground as Row[]).filter(g => !g.src || (now.has(String(g.src)) && !seen.has(String(g.src)) && !!seen.add(String(g.src)))).map(g => (g.src ? now.get(String(g.src))! : g)) }
  const aP = places(drawn(P)), had = inputs(P), liveOwn = new Map(own(L).filter(g => g.rid).map(g => [g.rid, g]))
  const bothHave = own(N).filter(o => o.rid && liveOwn.has(o.rid) && start(liveOwn.get(o.rid)!) === start(o))
  /* (a hand's order of one of them and a third row can leave no place that is right to both, and the place it got stays once the third is gone) */
  const near = (x: Row, o: Row) => [...HAND].some(p => p.split(' ').some(k => k === key(x) || k === key(o)))
  /* E: a row both days have, which stands to every other such row of its start as on the live day, has every input on its live side */
  const turned = (o: Row) => bothHave.some(p => p !== o && start(p) === start(o) && above(aP, o, p) !== above(aL, o, p))
  for (const o of bothHave) if (!turned(o)) for (const x of ins) if (start(x) === start(o) && !byHand(x, o) && !near(x, o)) expect(above(aN, x, o), `${why}: ${x.prog} and ${o.prog}, which both days have, on ${t.name}`).toBe(above(aL, x, o))
  /* D */
  for (const x of had) {
    const moved = had.some(y => y !== x && start(y) === start(x) && above(aP, x, y) !== above(aL, x, y)) || bothHave.some(o => start(o) === start(x) && above(aP, x, o) !== above(aL, x, o))
    /* one given another start since the plan was parked lands there by what the plans know of that start (engine/drafts.ts amongLines) */
    const landed = start((t.d.ground as Row[]).find(g => String(g.src) === String(x.src))!) !== start(x)
    if (!moved && !landed) for (const o of own(N)) if (start(o) === start(x)) expect(above(aN, x, o), `${why}: ${x.prog} passed ${o.prog} on ${t.name}`).toBe(above(aP, x, o))
  }
  /* E: plans alike in their own rows show one list */
  if (JSON.stringify(own(N)) === JSON.stringify(own(L)) && !anyHand(N)) expect(shown(N), `${why}: ${t.name} has the live day's own rows`).toEqual(shown({ ...L, ground: L.ground.filter((g: Row) => !g.src || now.has(String(g.src)) && inputs(N).some(x => x.src === g.src)) }))
  return N
}
const others = () => dayDrafts(FRI).filter((t: Row) => String(t.id) !== live())
/** B and E between two plans, neither the live day: whichever is picked first, the other is left as it is */
function apart(x: Row, y: Row, why: string) {
  if (x.gman || y.gman) return
  const a = places(drawn(x)), b = places(drawn(y)), ins = inputs(x)
  for (const g of ins) for (const h of ins) if (g !== h && start(g) === start(h) && !byHand(g, h)) expect(above(a, g, h), `${why}: ${g.prog} and ${h.prog}`).toBe(above(b, g, h))
  tally.pairs++
  const other = new Map(own(y).map(g => [g.rid, g])), both = own(x).filter(o => o.rid && other.has(o.rid) && start(other.get(o.rid)!) === start(o))
  const turned = (o: Row) => both.some(p => p !== o && start(p) === start(o) && above(a, o, p) !== above(b, o, p))
  for (const o of both) if (!turned(o)) for (const g of ins) if (start(g) === start(o) && !byHand(g, o) && above(a, g, o) !== above(b, g, o)) { tally.apart++; APART.push(`${why}: ${g.prog} and ${o.prog}`) }
}
/* what was pressed, and where two plans stand differently to each other on an input and a line: that is possible only where three plans
   contradict one another (engine/drafts.ts amongLines, what gives way), so it is counted, not refused. PLAN_PLACE_TALLY=<file> writes it down */
const tally = { picks: 0, roads: 0, steps: 0, outPicks: 0, quiet: 0, pairs: 0, apart: 0, loads: 0, withdrawn: 0, undo: 0, redo: 0, hand: 0 }, APART: string[] = []
const lookAll = (why: string) => {
  const all = others().map((t: Row) => [t, looked(t, why)] as const)
  for (const [i, [t, x]] of all.entries()) for (const [u, y] of all.slice(i + 1)) apart(x, y, `${why}: ${t.name} and ${u.name}`)
}
/* each plan's day as it was when it was last left (forgotten at an Undo, a Redo, another week) */
const LEFT = new Map<string, Row>()
/** E, on a day that is out: what the count would call an order changed, that no hand and nothing on the day left explains */
function orderExplained(N: Row, L: Row, id: string, why: string) {
  const O = daySnapOf(FRI, version())?.d as Row | undefined, left = LEFT.get(id)
  if (!O || N.gman || L.gman || O.gman || (left && left.gman)) return
  const at = (d: Row | undefined) => { const rows = d ? drawn(d) : [], m = places(rows); return { m, g: new Map(rows.map(g => [key(g), g])) } }
  const n = at(N), l = at(L), o = at(O), was = at(left)
  type At = typeof n
  /* both stand in a day at one start: 1 the first over the second, -1 under it; else 0 */
  const way = (d: At, x: string, y: string) => { const a = d.g.get(x), b = d.g.get(y); return a && b && start(a) === start(b) ? (d.m.get(x)! < d.m.get(y)! ? 1 : -1) : 0 }
  for (const x of inputs(N).map(key)) for (const q of own(N).map(key)) {
    const now = way(n, x, q)
    if (HAND.size && (HAND.has(pairOf(x, q)) || [...HAND].some(p => p.split(' ').some(k => k === x || k === q)))) continue
    if (!now || l.g.has(q) || !way(o, x, q) || way(o, x, q) === now) continue
    const ref = way(was, x, q) ? was : was.g.has(x) ? null : o
    if (!ref || way(ref, x, q) === now) continue                                   // it stood so as the plan was left
    const moved = [...n.g.keys()].some(z => way(ref, x, z) && way(l, x, z) && way(ref, x, z) !== way(l, x, z)) || [...n.g.keys()].some(z => z[0] === 's' && way(ref, x, z) && way(n, x, z) && way(ref, x, z) !== way(n, x, z))
    expect(moved, `${why}: ${n.g.get(x)!.prog} and ${n.g.get(q)!.prog} stand the other way to how they went out, and nobody moved them`).toBe(true)
  }
}

/** a plan picked: F, B and E against the day left */
async function pick(id: string, why: string) {
  const t = dayDrafts(FRI).find((x: Row) => String(x.id) === id)!, L = structuredClone(friday()) as Row, was = reads()
  const N = looked(t, why), home = live(), quiet = dayApproved(FRI) && own(N).map(key).join() === own(L).map(key).join()
  if (out()) { orderExplained(N, L, id, why); tally.outPicks++; if (quiet) tally.quiet++ }
  tally.picks++
  LEFT.set(home, structuredClone(friday()) as Row)
  await plan(id); TURNED = new Set()
  expect(live(), `${why}: the pick`).toBe(id)
  expect(shown(friday()), `${why}: the look at ${t.name} is not what the pick gave`).toEqual(shown(N))
  /* (a row an older version brought back, its input gone, goes at the first pick: D4783) */
  const dead = (L.ground as Row[]).some(g => g.src && !inputs(N).some(x => x.src === g.src))
  if (!dead && !N.gman && !L.gman && !anyHand(N) && JSON.stringify(own(N)) === JSON.stringify(own(L))) expect({ rows: reads().rows, count: reads().count }, `${why}: ${t.name} differs in no own row, and the pick changed the day`).toEqual({ rows: was.rows, count: was.count })
}

const TITLES = ['Review', 'Lunch', 'Safety', 'Brief'], TIMES = [['08:00', '08:30'], ['09:00', '09:30'], ['09:00', '10:00'], ['09:00', '10:30'], ['09:00', '11:00'], ['10:00', '10:30']] as const   // (most of one start: rows of one start are what can stand wrong)

async function round(seed: number, log: string[]) {
  const r = rand(seed), of = <T,>(l: readonly T[]): T => l[Math.floor(r() * l.length)]!
  const most = of([2, 3, 3, 4, 4])
  let n = 0, lines = 0
  LEFT.clear(); HAND.clear(); TURNED = new Set(); DAYTPL_CFG.splice(0)
  const who = () => { const w = r() < 0.5 ? 'saber' : 'hunter'; as(w, 7 + Math.floor(n / 60), n % 60); return w }
  const at = (p: string) => friday().ground.findIndex((g: Row) => g.prog === p && (!!g.src || /^OWN/.test(p)))
  const mine = () => (friday().ground as Row[]).filter(g => !g.src && /^OWN/.test(String(g.prog)))
  const onDay = (t: string) => !!meeting(t) && (friday().ground as Row[]).some(g => g.src && !g.kept && String(g.src) === String(meeting(t).iid))
  const itsDay = (t: string) => !!meeting(t) && String(meeting(t).date) === 'Jul 17'
  plainDay(); as('saber', 6)
  /* a start: one or two meetings and a line, then the first copy */
  const tpl = addDayTpl(FRI, 'Usual')!.id
  await file(['pike']); if (r() < 0.5) await file(['badger'], 'Lunch')
  const versions = () => [SCHED.orig[FRI]?.id, ...(SCHED.als as Row[]).filter(a => a.di === FRI).map(a => a.id)].filter(Boolean).map(String)
  const away = async () => { loadWeek('20/07/2026'); await settle(); loadWeek('13/07/2026'); await settle(); elogLoad(); as('saber', 7 + Math.floor(n / 60), n % 60) }
  /* the rows of a gone input go at the first pick */
  const calm = async (why: string) => { const home = live(); if (!settled()) { await pick(of(plans().filter(x => x !== home)), why); await pick(home, why) } }
  const typed = async ([s, e]: readonly [string, string]) => {
    press({ gradd: String(FRI) }); await settle(); const i = friday().ground.length - 1
    await type(`gr:${FRI}.${i}.prog`, 'OWN' + ++lines); if (r() < 0.9) { await type(`gr:${FRI}.${i}.str`, s); await type(`gr:${FRI}.${i}.end`, e) }
  }
  const ACTS: [name: string, weight: number, can: () => boolean, go: () => Promise<unknown>][] = [
    ['file', 3, () => TITLES.some(t => !meeting(t)), async () => { const t = of(TITLES.filter(x => !meeting(x))); await file([of(['pike', 'badger'])], t); if (r() < 0.6) { const [sTime, eTime] = of(TIMES); await save({ sTime, eTime }, t) } }],
    ['re-time', 3, () => TITLES.some(onDay), async () => { const [sTime, eTime] = of(TIMES); await save({ sTime, eTime }, of(TITLES.filter(onDay))) }],
    ['all day', 1, () => TITLES.some(onDay), async () => { const t = of(TITLES.filter(onDay)); await save(meeting(t).allday ? { allday: false, sTime: '09:00', eTime: '10:00' } : { allday: true }, t) }],
    ['reject', 2, () => TITLES.some(onDay), () => accept('x', of(TITLES.filter(onDay)))],
    ['accept', 3, () => TITLES.some(t => itsDay(t) && !onDay(t)), () => accept('g', of(TITLES.filter(t => itsDay(t) && !onDay(t))))],
    ['reject and accept', 6, () => TITLES.some(onDay), async () => { const t = of(TITLES.filter(onDay)); await accept('x', t); await accept('g', t) }],
    ['delete', 1, () => TITLES.some(t => meeting(t)), () => remove(of(TITLES.filter(t => meeting(t))))],
    ['to Thursday', 1, () => TITLES.some(onDay), () => moveTo(3, of(TITLES.filter(onDay)))],
    ['back to Friday', 3, () => TITLES.some(t => meeting(t) && !itsDay(t)), () => moveTo(FRI, of(TITLES.filter(t => meeting(t) && !itsDay(t))))],
    ['a line typed', 4, () => mine().length < 5, () => typed(of(TIMES))],
    ['a line re-timed', 2, () => mine().length > 0, async () => { const g = of(mine()), [s, e] = of(TIMES); await type(`gr:${FRI}.${at(g.prog)}.str`, s); await type(`gr:${FRI}.${at(g.prog)}.end`, e) }],
    ['a line deleted', 2, () => mine().length > 0, async () => { press({ grdel: `${FRI}.${at(of(mine()).prog)}` }); await settle() }],
    ['drag', 3, () => friday().ground.length > 1, async () => {
      /* most drags are of two rows of one start: what a sort leaves standing */
      const d = drawn(friday()), same = d.flatMap((g, i) => (d[i + 1] && start(g) === start(d[i + 1]!) ? [i] : [])), k = same.length && r() < 0.8 ? of(same) : Math.floor(r() * (d.length - 1))
      const all = friday().ground as Row[], was = d.map(key)
      arrow(`mv:g.${FRI}.${all.indexOf(d[k]!)}`, `mv:g.${FRI}.${all.indexOf(d[k + 1]!)}`); await settle()
      const now = places(drawn(friday()))
      for (const [i, x] of was.entries()) for (const y of was.slice(i + 1)) if (now.has(x) && now.has(y) && now.get(x)! > now.get(y)!) {
        const p = pairOf(x, y); HAND.add(p); TURNED.add(p)
      }
    }],
    ['Auto sort', 3, () => true, async () => { press({ sortsec: `g.${FRI}` }); await settle() }],
    ['copy', 6, () => plans().length < most, async () => { const home = live(); await copyPlan(); for (const x of [home, live()]) LEFT.set(x, structuredClone(friday()) as Row) }],
    ['pick', 7, () => plans().length > 1, () => pick(of(plans().filter(x => x !== live())), `seed ${seed}, press ${n}`)],
    ['there and back', 7, () => plans().length > 1, async () => {
      const why = `seed ${seed}, press ${n}`; await calm(why); const home = live(), was = reads()
      await pick(of(plans().filter(x => x !== home)), why); who(); await pick(home, why)
      expect(reads(), `${why}: there and back`).toEqual(was)
    }],
    ['a road', 12, () => plans().length > 2, async () => {
      const why = `seed ${seed}, press ${n}`; await calm(why)
      const home = live(), was = reads(), seen = new Map([[home, was]]), road: string[] = [home]
      for (let k = 2 + Math.floor(r() * 5); k > 0 || live() !== home; k--) {
        await pick(k > 0 ? of(plans().filter(x => x !== live())) : home, why); who(); road.push(live())
        const now = reads(), had = seen.get(live())
        if (had) expect(now, `${why}: the road ${road.join(' ')}`).toEqual(had); else seen.set(live(), now)
      }
      tally.roads++; tally.steps += road.length - 1
    }],
    /* every plan comes back with an Undo of the input's change, and goes again with its Redo */
    ['a change, its Undo, its Redo', 5, () => TITLES.some(onDay), async () => {
      const why = `seed ${seed}, press ${n}`, all = () => JSON.stringify([reads(), others().map((t: Row) => shown(dayFromPlan(FRI, t.d).day))])
      const t = of(TITLES.filter(onDay)), [sTime, eTime] = of(TIMES), was = all()
      const [what, go] = of([['rejected', () => accept('x', t)], ['deleted', () => remove(t)], ['to Thursday', () => moveTo(3, t)], ['re-timed', () => save({ sTime, eTime }, t)]] as const)
      await go(); const then = all()
      if (then === was) return
      expect(globalUndo().ok, `${why}: Undo of ${t} ${what}`).toBe(true); await settle(); expect(all(), `${why}: Undo of ${t} ${what}`).toBe(was)
      expect(globalRedo().ok, `${why}: Redo of ${t} ${what}`).toBe(true); await settle(); expect(all(), `${why}: Redo of ${t} ${what}`).toBe(then)
      tally.undo++; tally.redo++; log.push(`(${t} ${what})`)
    }],
    ['to next week', 1, () => TITLES.some(onDay), () => save({ start: '2026-07-21', end: '2026-07-21' }, of(TITLES.filter(onDay)))],
    ['red box', 1, () => TITLES.some(onDay), () => redBox(of(TITLES.filter(onDay)))],
    ['information only', 1, () => TITLES.some(onDay), async () => { press({ grinfo: `${FRI}.${at(of(TITLES.filter(onDay)).toUpperCase())}` }); await settle() }],
    ['a person put on it', 1, () => TITLES.some(onDay), () => seat(`g:${FRI}.${at(of(TITLES.filter(onDay)).toUpperCase())}`, of(['pike', 'badger', 'bullet']))],
    ['a template', 1, () => !out(), async () => { expect(pickDayTpl(FRI, tpl)).toBe('applied'); await settle() }],
    ['a version loaded', 3, () => out(), async () => { await load(of(versions())); tally.loads++ }],
    ['taken back', 3, () => out() && versions().length > 1, async () => { if (await withdraw()) tally.withdrawn++ }],
    ['another week and back', 1, () => true, async () => { LEFT.clear(); await away() }],
    ['a plan deleted', 1, () => plans().length > 2, async () => { const id = of(plans().filter(x => x !== live())); expect(schedWriteValue(SCHED_TYPES.draftDelete, () => draftDelete(FRI, id))).toBe(true); LEFT.delete(id); await settle() }],
    ['sign', 2, () => true, async () => { for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, role, PID.saber); await settle() }],
    ['out', 4, () => !out(), () => publish()],
    ['amendment', 3, () => out(), () => amend()],
    ['Undo', 3, () => true, async () => { LEFT.clear(); if (globalUndo().ok) tally.undo++; await settle() }],
    ['Redo', 2, () => true, async () => { LEFT.clear(); if (globalRedo().ok) tally.redo++; await settle() }],
  ]
  await copyPlan(); lookAll(`seed ${seed}, the first copy`)
  /* in most rounds two plans have a line the first has not, before anything else is pressed: a road by the first is then one by a plan that cannot say */
  if (most > 2 && r() < 0.7) { await typed(['09:00', '10:00']); await copyPlan(); lookAll(`seed ${seed}, the second copy`) }
  for (n = 1; n <= STEPS; n++) {
    const can = ACTS.filter(a => a[2]()), sum = can.reduce((s, a) => s + a[1], 0)
    let x = r() * sum; const act = can.find(a => (x -= a[1]) < 0) ?? can[0]!
    const by = who(); log.push(`${n} ${by}: ${act[0]}`)
    await act[3]()
    if (!['drag', 'Auto sort', 'a line typed', 'sign', 'out', 'amendment', 'pick', 'there and back', 'a road', 'copy'].includes(act[0])) TURNED = new Set()
    if (act[0] === 'copy') TURNED = new Set()
    lookAll(`seed ${seed}, press ${n} (${act[0]})`)
  }
}

describe('a plan picked, pressed at random: A to F hold after every press', () => {
  afterAll(() => { if (process.env.PLAN_PLACE_TALLY) writeFileSync(process.env.PLAN_PLACE_TALLY, [JSON.stringify(tally), ...APART.slice(0, 60)].join('\n')) })
  const seeds = only.length ? only : Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i)
  it.each(seeds)('seed %i', async seed => {
    const log: string[] = []
    try { await round(seed, log) } catch (e) { (e as Error).message = `${(e as Error).message}\n  the presses: ${log.join(' | ')}`; throw e }
  }, 120_000)
})
