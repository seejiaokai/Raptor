// @vitest-environment jsdom
/* EVERY PLAN IS A SHEET OF PAPER, PRESSED AT RANDOM (engine/drafts.ts levelPlans; D4785, D4882, D4781, D4783, D98). Each round is a Friday with two
   to four plans and a string of presses by the app's own controls, drawn from a seed: a meeting filed, re-timed, rejected, accepted, deleted,
   moved to Thursday or to another week and back, its red box and its people; a line typed by hand, re-timed, deleted; a row dragged; Auto sort; a
   template put on; a plan copied, deleted, picked; the four names signed; the day put out, an amendment put out and taken back, an older version
   loaded; another week opened and this one again; Undo, Redo. After every press each parked plan is looked at:
     A  a plan left and come back to BY ANY ROAD over the others, nothing between: the same rows in the same order, with their marks, the
        same count and lines, and the same of the four names; and every plan passed twice on the road reads the same both times
     B  the rows a sheet already had stand on it as they stood, whatever time an input was given since; an input that has come on the programme since,
        for the first time or again, stands at its time by that sheet's own lines, each by those that came before it (D4882, written out here afresh)
     C  the scheduler's own rows of a plan: the same rows, in the same order, word for word; the inputs those of the live day, as they are there
     F  the look at a plan is the day the pick gives; two looks are one day; a look writes nothing into the plan's record
   What turns two lines on the live day itself: ui/ground-order-random.test.tsx. A seed that fails names itself; `only` below runs one. Never part
   of the app. */
import { writeFileSync } from 'node:fs'
import { afterAll, describe, expect, it } from 'vitest'
import { on, PID, useMsqWorld } from '../test-support/msq-world'
import { accept, amend, as, copyPlan, file, FRI, friday, live, load, meeting, moveTo, plainDay, plan, plans, publish, redBox, remove, said, save, seat, settle, type, useFriday, version, withdraw } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { dayDrafts, dayFromPlan, draftDelete } from '../engine/drafts'
import { elogLoad } from '../engine/editlog'
import { INPUTS } from '../engine/inputs'
import { drawnGround } from '../engine/order'
import { dayApproved, dayShownPendCount, SCHED, signShown } from '../engine/publish'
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
/* THE RULING WRITTEN OUT: by start, none last; at one start typed lines first, as typed, then inputs as filed (`INPUTS` holds the newest first). One that comes goes to
   the gap where the fewest of the lines there are against it, of equal gaps the lowest */
const filed = (g: Row) => -(INPUTS as Row[]).findIndex(r => String(r.iid) === String(g.src)), mins = (g: Row) => parseHM(g.str) ?? Infinity
const against = (up: Row, low: Row) => (mins(up) !== mins(low) ? mins(up) > mins(low) : !!up.src && (!low.src || filed(up) > filed(low)))
const comes = (on: Row[], x: Row): Row[] => {
  let best = 0, least = Infinity
  for (let n = 0; n <= on.length; n++) { const bad = on.filter((y, j) => (j < n ? against(y, x) : against(x, y))).length; if (bad <= least) { least = bad; best = n } }
  return [...on.slice(0, best), x, ...on.slice(best)]
}
const drawn = (d: Row): Row[] => drawnGround(d).map((x: any) => x.row)
const own = (d: Row): Row[] => (d.ground || []).filter((g: Row) => !g.src)
const inputs = (d: Row): Row[] => (d.ground || []).filter((g: Row) => g.src && !g.kept)
const shown = (d: Row) => drawn(d).map(g => [g.prog, g.rid, g.str, g.end, g.who, g.more || [], g.rmks || '', g.src || '', g.flag ? 'red' : '', g.cx ? 'cx ' + g.cxr : '', g.info ? 'info' : ''].join('·'))
const out = () => dayApproved(FRI)
/** the day as a person reads it: its rows in their order with the people on them, what waits, the four names. (Whose a waiting line is,
    and when, is left out, and so the lines' order, newest first: what a plan differs by is theirs who put the plan in, so the pick back
    names its own picker: D99.) */
const reads = () => ({ rows: shown(friday()), count: out() ? dayShownPendCount(FRI) : 0, lines: out() ? said().map(l => `${l.where} · ${l.what}${l.cut ? ' (cut)' : ''}`).sort() : [], signed: signShown(FRI) })
/** is the day's list free of rows an older version brought back whose input is gone (they go at the first pick: D4783) */
const settled = () => (friday().ground as Row[]).every(g => !g.src || (!g.kept && dayDrafts(FRI).length > 0 && inputs(looked0()).some(x => x.src === g.src)))
const looked0 = () => dayFromPlan(FRI, others()[0]!.d, { id: others()[0]!.id }).day as Row

/** B, C and F of one plan, by a look. The day the pick would give */
function looked(t: Row, why: string, trust = false): Row {
  const L = friday(), record = JSON.stringify(t)
  const N = dayFromPlan(FRI, t.d, { id: t.id }).day, again = dayFromPlan(FRI, t.d, { id: t.id }).day
  expect(JSON.stringify(t), `${why}: a look wrote into the record of ${t.name}`).toBe(record)
  expect(JSON.stringify(again), `${why}: two looks at ${t.name} differ`).toBe(JSON.stringify(N))
  /* the inputs are the live day's, as they stand there (D4781) */
  const words = (d: Row) => inputs(d).map(g => JSON.stringify(g)).sort()
  expect(words(N), `${why}: the inputs of ${t.name}`).toEqual(words(L))
  expect(N.ground.filter((g: Row) => g.src).length, `${why}: a dead row on ${t.name}`).toBe(inputs(N).length)
  /* C */
  expect(own(N), `${why}: the own rows of ${t.name}`).toEqual(own(t.d))
  /* B */
  /* (against the plan as it read at the look before, one command ago: so the times of today are the times of the moment each came, and a new time since
     moves no line (D4882). `trust`: after an Undo or a Redo, which puts lines back where they stood: the look is only kept) */
  const base = trust ? undefined : SEEN.get(String(t.id))
  SEEN.set(String(t.id), N)
  if (trust) return N
  const rows = (d: Row) => new Map(drawn(d).map(g => [key(g), g])), then = rows(base ?? t.d), now = rows(N)
  /* (stood: the same arrival of it, by the number an input's row wears; the rest have come since the sheet was laid down) */
  const stood = (k: string) => { const g = then.get(k), h = now.get(k); return !!g && !!h && (!h.src || g.arr === h.arr) }, since = [...now.keys()].filter(k => !stood(k)).map(k => now.get(k)!)
  expect([...now.keys()].filter(stood), `${why}: the order of ${t.name}`).toEqual([...then.keys()].filter(stood))
  let want = [...then.keys()].filter(stood).map(k => now.get(k)!)
  for (const x of since.sort((a, b) => (String(a.arr) < String(b.arr) ? -1 : 1))) { expect(x.src, `${why}: only an input comes to ${t.name}`).toBeTruthy(); want = comes(want, x); tally.came++ }
  expect([...now.keys()], `${why}: where one that came since stands on ${t.name}`).toEqual(want.map(key)); tally.sheets++
  return N
}
const others = () => dayDrafts(FRI).filter((t: Row) => String(t.id) !== live())
/* what was pressed; PLAN_PLACE_TALLY=<file> writes it down */
const tally = { came: 0, picks: 0, roads: 0, steps: 0, sheets: 0, loads: 0, withdrawn: 0, undo: 0, redo: 0 }
const SEEN = new Map<string, Row>()
const lookAll = (why: string, trust = false) => { const parked = new Set(others().map((t: Row) => String(t.id))); for (const k of [...SEEN.keys()]) if (!parked.has(k)) SEEN.delete(k); for (const t of others()) looked(t, why, trust) }
/** a plan picked: F */
async function pick(id: string, why: string) {
  const t = dayDrafts(FRI).find((x: Row) => String(x.id) === id)!, N = looked(t, why)
  tally.picks++; await plan(id)
  expect(live(), `${why}: the pick`).toBe(id)
  expect(shown(friday()), `${why}: the look at ${t.name} is not what the pick gave`).toEqual(shown(N))
}

const TITLES = ['Review', 'Lunch', 'Safety', 'Brief'], TIMES = [['08:00', '08:30'], ['09:00', '09:30'], ['09:00', '10:00'], ['09:00', '10:30'], ['09:00', '11:00'], ['10:00', '10:30']] as const   // (most of one start: rows of one start are what can stand wrong)

async function round(seed: number, log: string[]) {
  const r = rand(seed), of = <T,>(l: readonly T[]): T => l[Math.floor(r() * l.length)]!
  const most = of([2, 3, 3, 4, 4])
  let n = 0, lines = 0
  DAYTPL_CFG.splice(0)
  /* (signed in only as the person changes: a sign-in ends the Undo list) */
  let here = 'saber'
  const who = () => { const w = r() < 0.5 ? 'saber' : 'hunter', h = 7 + Math.floor(n / 60); if (w === here) on(15, h, n % 60); else as(w, h, n % 60); here = w; return w }
  const all = () => JSON.stringify([live(), shown(friday()), others().map((t: Row) => [String(t.id), shown(dayFromPlan(FRI, t.d, { id: t.id }).day)])])
  let moved = false
  const at = (p: string) => friday().ground.findIndex((g: Row) => g.prog === p && (!!g.src || /^OWN/.test(p)))
  const mine = () => (friday().ground as Row[]).filter(g => !g.src && /^OWN/.test(String(g.prog)))
  const onDay = (t: string) => !!meeting(t) && (friday().ground as Row[]).some(g => g.src && !g.kept && String(g.src) === String(meeting(t).iid))
  const itsDay = (t: string) => !!meeting(t) && String(meeting(t).date) === 'Jul 17'
  plainDay(); as('saber', 6); SEEN.clear()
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
    ['file', 3, () => TITLES.some(t => !meeting(t)), async () => { const t = of(TITLES.filter(x => !meeting(x))); await file([of(['pike', 'badger'])], t); lookAll(`seed ${seed}, press ${n} (filed)`); if (r() < 0.6) { const [sTime, eTime] = of(TIMES); await save({ sTime, eTime }, t) } }],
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
      const all = friday().ground as Row[]
      arrow(`mv:g.${FRI}.${all.indexOf(d[k]!)}`, `mv:g.${FRI}.${all.indexOf(d[k + 1]!)}`); await settle()
    }],
    ['Auto sort', 3, () => true, async () => { press({ sortsec: `g.${FRI}` }); await settle() }],
    ['copy', 6, () => plans().length < most, () => copyPlan()],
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
      const why = `seed ${seed}, press ${n}`, all = () => JSON.stringify([reads(), others().map((t: Row) => shown(dayFromPlan(FRI, t.d, { id: t.id }).day))])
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
    ['a template', 1, () => !out(), async () => { const on = () => drawn(friday()).filter(g => g.src && !g.kept).map(g => String(g.src)), was = on(); expect(pickDayTpl(FRI, tpl)).toBe('applied'); await settle(); expect(on(), `seed ${seed}, press ${n}: a template turned inputs round (D5001)`).toEqual(was) }],
    ['a version loaded', 3, () => out(), async () => { await load(of(versions())); tally.loads++ }],
    ['taken back', 3, () => out() && versions().length > 1, async () => { if (await withdraw()) tally.withdrawn++ }],
    ['another week and back', 1, () => true, () => away()],
    ['a plan deleted', 1, () => plans().length > 2, async () => { const id = of(plans().filter(x => x !== live())); expect(schedWriteValue(SCHED_TYPES.draftDelete, () => draftDelete(FRI, id))).toBe(true); await settle() }],
    ['sign', 2, () => true, async () => { for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, role, PID.saber); await settle() }],
    ['out', 4, () => !out(), () => publish()],
    ['amendment', 3, () => out(), () => amend()],
    ['Undo', 3, () => true, async () => { const was = all(); moved = globalUndo().ok; await settle(); const now = all(); if (!moved) { expect(now).toBe(was); return } tally.undo++; expect(globalRedo().ok).toBe(true); await settle(); expect(all(), `seed ${seed}, press ${n}: Redo of that Undo`).toBe(was); expect(globalUndo().ok).toBe(true); await settle(); expect(all(), `seed ${seed}, press ${n}: that Undo again`).toBe(now) }],
    ['Redo', 2, () => true, async () => { const was = all(); moved = globalRedo().ok; await settle(); if (!moved) { expect(all()).toBe(was); return } tally.redo++ }],
  ]
  await copyPlan(); lookAll(`seed ${seed}, the first copy`)
  /* in most rounds two plans have a line the first has not, before anything else is pressed: a road by the first is then one by a plan that cannot say */
  if (most > 2 && r() < 0.7) { await typed(['09:00', '10:00']); await copyPlan(); lookAll(`seed ${seed}, the second copy`) }
  for (n = 1; n <= STEPS; n++) {
    const can = ACTS.filter(a => a[2]()), sum = can.reduce((s, a) => s + a[1], 0)
    let x = r() * sum; const act = can.find(a => (x -= a[1]) < 0) ?? can[0]!
    const by = who(); log.push(`${n} ${by}: ${act[0]}`)
    moved = false; await act[3]()
    lookAll(`seed ${seed}, press ${n} (${act[0]})`, moved)
  }
}

describe('a plan picked, pressed at random: A, B, C and F hold after every press', () => {
  afterAll(() => { if (process.env.PLAN_PLACE_TALLY) writeFileSync(process.env.PLAN_PLACE_TALLY, JSON.stringify(tally)) })
  const seeds = only.length ? only : Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i)
  it.each(seeds)('seed %i', async seed => {
    const log: string[] = []
    try { await round(seed, log) } catch (e) { (e as Error).message = `${(e as Error).message}\n  the presses: ${log.join(' | ')}`; throw e }
  }, 120_000)
})
