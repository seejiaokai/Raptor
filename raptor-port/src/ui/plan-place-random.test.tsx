// @vitest-environment jsdom
/* WHERE A ROW STANDS ONCE ANOTHER PLAN OF THE DAY IS PICKED, PRESSED AT RANDOM (engine/drafts.ts dayFromPlan, landAsLive; D4781, D4783,
   D98, D4165). Each round is a Friday with two to four plans and a string of presses by the app's own controls, drawn from a seed: a
   meeting filed, re-timed, rejected, accepted, deleted, moved to Thursday and back; a line typed by hand, re-timed, deleted; a row
   dragged; Auto sort; a plan copied, picked; the four names signed; the day put out, an amendment put out; Undo, Redo. After every
   press each parked plan is looked at, and at every pick the day is compared with the look and with the day left:
     A  a plan picked and the first picked again, nothing between: the same rows in the same order, count, lines, names and signatures
     B  two inputs of one start stand as on the live day, unless a list is dragged by hand
     C  the scheduler's own rows of a plan: the same rows, in the same order, word for word
     D  an input that stands to every other input, and to every row of its start both days have, as on the live day has not passed a
        row of the plan's own
     E  plans alike in their own rows: the pick moves nothing and counts nothing; and an input never stands the other way to a row
        both days have, unless a hand turned those rows themselves
     F  the look at a plan is the day the pick gives; two looks are one day; a look writes nothing into the plan's record
   A seed that fails names itself; `only` below runs one. Never part of the app. */
import { describe, expect, it } from 'vitest'
import { PID, useMsqWorld } from '../test-support/msq-world'
import { accept, amend, as, copyPlan, file, FRI, friday, live, meeting, moveTo, plainDay, plan, plans, publish, remove, said, save, settle, type, useFriday } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { dayDrafts, dayFromPlan } from '../engine/drafts'
import { groundOrder } from '../engine/order'
import { dayApproved, dayShownPendCount, daySigned } from '../engine/publish'
import { parseHM } from '../engine/time'
import { globalRedo, globalUndo } from '../undo/timeline'
import { writeSign } from './oilsign'

useMsqWorld(); useFriday()

/* (twelve rounds of thirty-four presses here; 1 to 120 were run on 29 Dec 26, all green: more by a range of seeds, PLAN_PLACE_SEEDS=41-80) */
const STEPS = 34, only: number[] = []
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
const shown = (d: Row) => drawn(d).map(g => [g.prog, g.rid, g.str, g.end, g.who, g.more || [], g.rmks || '', g.src || ''].join('·'))
const out = () => dayApproved(FRI)
/** the day as a person reads it: its rows in their order with the people on them, what waits, the four names. (Whose a waiting line is,
    and when, is left out, and so the lines' order, newest first: what a plan differs by is theirs who put the plan in, so the pick back
    names its own picker: D99.) */
const reads = () => ({ rows: shown(friday()), count: out() ? dayShownPendCount(FRI) : 0, lines: out() ? said().map(l => `${l.where} · ${l.what}${l.cut ? ' (cut)' : ''}`).sort() : [], signed: daySigned(FRI) })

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
  if (N.gman || L.gman) return N
  const aN = places(drawn(N)), aL = places(drawn(L)), ins = inputs(N)
  /* B */
  for (const x of ins) for (const y of ins) if (x !== y && start(x) === start(y)) expect(above(aN, x, y), `${why}: ${x.prog} and ${y.prog} on ${t.name}`).toBe(above(aL, x, y))
  /* the plan as it was parked, less the inputs gone, each input as it now stands */
  const now = new Map(inputs(L).map(g => [String(g.src), g])), seen = new Set<string>()
  const P = { ground: (t.d.ground as Row[]).filter(g => !g.src || (now.has(String(g.src)) && !seen.has(String(g.src)) && !!seen.add(String(g.src)))).map(g => (g.src ? now.get(String(g.src))! : g)) }
  const aP = places(drawn(P)), had = inputs(P), liveOwn = new Map(own(L).filter(g => g.rid).map(g => [g.rid, g]))
  const bothHave = own(N).filter(o => o.rid && liveOwn.has(o.rid) && start(liveOwn.get(o.rid)!) === start(o))
  /* E: a row both days have, which stands to every other such row of its start as on the live day, has every input on its live side */
  const turned = (o: Row) => bothHave.some(p => p !== o && start(p) === start(o) && above(aP, o, p) !== above(aL, o, p))
  for (const o of bothHave) if (!turned(o)) for (const x of ins) if (start(x) === start(o)) expect(above(aN, x, o), `${why}: ${x.prog} and ${o.prog}, which both days have, on ${t.name}`).toBe(above(aL, x, o))
  /* D */
  for (const x of had) {
    const moved = had.some(y => y !== x && start(y) === start(x) && above(aP, x, y) !== above(aL, x, y)) || bothHave.some(o => start(o) === start(x) && above(aP, x, o) !== above(aL, x, o))
    if (!moved) for (const o of own(N)) if (start(o) === start(x)) expect(above(aN, x, o), `${why}: ${x.prog} passed ${o.prog} on ${t.name}`).toBe(above(aP, x, o))
  }
  /* E: plans alike in their own rows show one list */
  if (JSON.stringify(own(N)) === JSON.stringify(own(L))) expect(shown(N), `${why}: ${t.name} has the live day's own rows`).toEqual(shown(L))
  return N
}
const others = () => dayDrafts(FRI).filter((t: Row) => String(t.id) !== live())
const lookAll = (why: string) => { for (const t of others()) looked(t, why) }

/** a plan picked: F, B and E against the day left */
async function pick(id: string, why: string) {
  const t = dayDrafts(FRI).find((x: Row) => String(x.id) === id)!, L = JSON.parse(JSON.stringify(friday())), was = reads()
  const N = looked(t, why)
  await plan(id)
  expect(live(), `${why}: the pick`).toBe(id)
  expect(shown(friday()), `${why}: the look at ${t.name} is not what the pick gave`).toEqual(shown(N))
  if (!N.gman && !L.gman && JSON.stringify(own(N)) === JSON.stringify(own(L))) expect({ rows: reads().rows, count: reads().count }, `${why}: ${t.name} differs in no own row, and the pick changed the day`).toEqual({ rows: was.rows, count: was.count })
}

const TITLES = ['Review', 'Lunch', 'Safety', 'Brief'], TIMES = [['08:00', '08:30'], ['09:00', '09:30'], ['09:00', '10:00'], ['10:00', '10:30']] as const

async function round(seed: number, log: string[]) {
  const r = rand(seed), of = <T,>(l: readonly T[]): T => l[Math.floor(r() * l.length)]!
  const most = 2 + Math.floor(r() * 3)
  let n = 0, lines = 0
  const who = () => { const w = r() < 0.5 ? 'saber' : 'hunter'; as(w, 7 + Math.floor(n / 60), n % 60); return w }
  const at = (p: string) => friday().ground.findIndex((g: Row) => g.prog === p)
  const mine = () => (friday().ground as Row[]).filter(g => !g.src && /^OWN/.test(String(g.prog)))
  const onDay = (t: string) => at(t.toUpperCase()) >= 0
  plainDay(); as('saber', 6)
  /* a start: one or two meetings and a line, then the first copy */
  await file(['pike']); if (r() < 0.5) await file(['badger'], 'Lunch')
  const ACTS: [name: string, weight: number, can: () => boolean, go: () => Promise<unknown>][] = [
    ['file', 3, () => TITLES.some(t => !meeting(t)), async () => { const t = of(TITLES.filter(x => !meeting(x))); await file([of(['pike', 'badger'])], t); if (r() < 0.6) { const [sTime, eTime] = of(TIMES); await save({ sTime, eTime }, t) } }],
    ['re-time', 3, () => TITLES.some(onDay), async () => { const [sTime, eTime] = of(TIMES); await save({ sTime, eTime }, of(TITLES.filter(onDay))) }],
    ['all day', 1, () => TITLES.some(onDay), async () => { const t = of(TITLES.filter(onDay)); await save(meeting(t).allday ? { allday: false, sTime: '09:00', eTime: '10:00' } : { allday: true }, t) }],
    ['reject', 2, () => TITLES.some(onDay), () => accept('x', of(TITLES.filter(onDay)))],
    ['accept', 3, () => TITLES.some(t => meeting(t) && !onDay(t)), () => accept('g', of(TITLES.filter(t => meeting(t) && !onDay(t))))],
    ['reject and accept', 3, () => TITLES.some(onDay), async () => { const t = of(TITLES.filter(onDay)); await accept('x', t); await accept('g', t) }],
    ['delete', 1, () => TITLES.some(t => meeting(t)), () => remove(of(TITLES.filter(t => meeting(t))))],
    ['to Thursday', 1, () => TITLES.some(onDay), () => moveTo(3, of(TITLES.filter(onDay)))],
    ['back to Friday', 2, () => TITLES.some(t => meeting(t) && !onDay(t)), () => moveTo(FRI, of(TITLES.filter(t => meeting(t) && !onDay(t))))],
    ['a line typed', 4, () => mine().length < 5, async () => {
      press({ gradd: String(FRI) }); await settle(); const i = friday().ground.length - 1, [s, e] = of(TIMES)
      await type(`gr:${FRI}.${i}.prog`, 'OWN' + ++lines); if (r() < 0.8) { await type(`gr:${FRI}.${i}.str`, s); await type(`gr:${FRI}.${i}.end`, e) }
    }],
    ['a line re-timed', 2, () => mine().length > 0, async () => { const g = of(mine()), [s, e] = of(TIMES); await type(`gr:${FRI}.${at(g.prog)}.str`, s); await type(`gr:${FRI}.${at(g.prog)}.end`, e) }],
    ['a line deleted', 2, () => mine().length > 0, async () => { press({ grdel: `${FRI}.${at(of(mine()).prog)}` }); await settle() }],
    ['drag', 2, () => friday().ground.length > 1, async () => { const d = groundOrder(friday().ground, friday().gman), k = Math.floor(r() * (d.length - 1)); arrow(`mv:g.${FRI}.${d[k]!.ri}`, `mv:g.${FRI}.${d[k + 1]!.ri}`); await settle() }],
    ['Auto sort', 2, () => true, async () => { press({ sortsec: `g.${FRI}` }); await settle() }],
    ['copy', 2, () => plans().length < most, () => copyPlan()],
    ['pick', 7, () => plans().length > 1, () => pick(of(plans().filter(x => x !== live())), `seed ${seed}, press ${n}`)],
    ['there and back', 7, () => plans().length > 1, async () => {
      const home = live(), was = reads(), why = `seed ${seed}, press ${n}`
      await pick(of(plans().filter(x => x !== home)), why); who(); await pick(home, why)
      expect(reads(), `${why}: there and back`).toEqual(was)
    }],
    ['sign', 2, () => true, async () => { for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, role, PID.saber); await settle() }],
    ['out', 2, () => !out(), () => publish()],
    ['amendment', 1, () => out(), () => amend()],
    ['Undo', 3, () => true, async () => { globalUndo(); await settle() }],
    ['Redo', 2, () => true, async () => { globalRedo(); await settle() }],
  ]
  await copyPlan(); lookAll(`seed ${seed}, the first copy`)
  for (n = 1; n <= STEPS; n++) {
    const can = ACTS.filter(a => a[2]()), sum = can.reduce((s, a) => s + a[1], 0)
    let x = r() * sum; const act = can.find(a => (x -= a[1]) < 0) ?? can[0]!
    const by = who(); log.push(`${n} ${by}: ${act[0]}`)
    await act[3]()
    lookAll(`seed ${seed}, press ${n} (${act[0]})`)
  }
}

describe('a plan picked, pressed at random: A to F hold after every press', () => {
  const seeds = only.length ? only : Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i)
  it.each(seeds)('seed %i', async seed => {
    const log: string[] = []
    try { await round(seed, log) } catch (e) { (e as Error).message = `${(e as Error).message}\n  the presses: ${log.join(' | ')}`; throw e }
  }, 120_000)
})
