// @vitest-environment jsdom
/* THE TRIAL'S OWN CHECKS (redesign 3, 2 Jan 27): an input that came while a plan was parked is written on that plan as at the moment it came.
   TWINS: plans that are copies of one another, with nothing typed, dragged or sorted since, must read the same after ANY string of presses on inputs.
   Then the named cases of the brief. Never part of the app. */
import { afterAll, describe, expect, it } from 'vitest'
import { on, PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { accept, amend, as, copyPlan, FRI, friday, live, load, meeting, moveTo, plainDay, plan, plans, publish, remove, save, settle, type, useFriday, version } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import * as K from '../test-support/ground-load-kit'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { dayDrafts, dayFromPlan } from '../engine/drafts'
import { elogLoad } from '../engine/editlog'
import { idsOf, INPUTS } from '../engine/inputs'
import { drawnGround } from '../engine/order'
import { dayApproved, dayShownPendCount } from '../engine/publish'
import { loadWeek } from '../state/store'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { setStoredRowProbe } from '../state/perms'
import { Whiteboard } from '../storage/whiteboard'
import { globalRedo, globalUndo } from '../undo/timeline'
import { pickDayTpl } from '../ui/board'
import { commitInput, draftOf } from '../ui/inputedit'

useMsqWorld(); useFriday()

type Row = Record<string, any>
const rand = (seed: number) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const rows = (d: Row = friday()) => drawnGround(d).map((x: any) => `${x.row.prog}${x.row.src ? '' : '.'}`).join(' ')
const timed = (d: Row = friday()) => drawnGround(d).map((x: any) => `${x.row.prog}${x.row.src ? '' : '.'}@${x.row.str || '-'}`).join(' ')
const look = (id: string): Row => { const t = dayDrafts(FRI).find((x: Row) => String(x.id) === id)!; return dayFromPlan(FRI, t.d, { id, away: t.away }).day }
const others = () => plans().filter(x => x !== live())
const pend = () => (dayApproved(FRI) ? dayShownPendCount(FRI) : -1)
const end = (t: string) => `${String(+t.slice(0, 2) + 1).padStart(2, '0')}:${t.slice(3)}`
const typed = async (name: string, s: string | null) => {
  press({ gradd: String(FRI) }); await settle(); const i = friday().ground.length - 1
  await type(`gr:${FRI}.${i}.prog`, name); if (s) { await type(`gr:${FRI}.${i}.str`, s); await type(`gr:${FRI}.${i}.end`, '16:00') }
}
const fileAt = async (who: string[], title: string, t: string | null) => {
  const s = t ? +t.slice(0, 2) * 60 + +t.slice(3) : 0
  const draft = draftOf({ person: who[0], type: 'Meeting', title, date: 'Jul 17', yr: 2026, allday: !t, s, e: s + 60, remarks: '' })
  expect(commitInput(null, { ...draft, start: '2026-07-17', end: '2026-07-17' } as any, who)).toBe(true); await settle()
}
const retime = (t: string, title = 'Review') => save({ allday: false, sTime: t, eTime: end(t) }, title)
const drag = async (p: string, q: string) => { const at = (s: string) => `mv:g.${FRI}.${friday().ground.findIndex((g: Row) => g.prog === s)}`; arrow(at(p), at(q)); await settle() }
const undo = async (k = 1) => { for (let i = 0; i < k; i++) { expect(globalUndo().ok).toBe(true); await settle() } }
const redo = async (k = 1) => { for (let i = 0; i < k; i++) { expect(globalRedo().ok).toBe(true); await settle() } }

/* a button pressed: it was there, and it took */
const acc = async (dest: 'g' | 'u' | 'x', t = 'Review') => { expect(await accept(dest, t), `${t}: the button ${dest}`).toBe(true) }
/* off Ground to Unavailable, and back from wherever it stands off the programme: each road goes by Reject, as on screen */
const away = async (t = 'Review') => { await acc('x', t); await acc('u', t); expect(meeting(t).acc).toBe('u') }
const back = async (t = 'Review') => { if (meeting(t).acc === 'u') await acc('x', t); await acc('g', t) }
const forAll = (t: string) => idsOf(meeting(t)).map(String).includes('allavail')
const turnAll = async (t: string) => { const was = forAll(t); await save({}, t, was ? ['pike'] : ['allavail']); expect(forAll(t), `${t}: ALL AVAIL or named`).toBe(!was) }

/* ---- twins ---- */
const took = { undo: 0, redo: 0, away: 0, all: 0 }
const STEPS = 45
const [FIRST, LAST] = String(process.env.TWIN_SEEDS || '1-30').split('-').map(Number) as [number, number]
const TITLES = ['Review', 'Lunch', 'Safety', 'Brief', 'Yarn'], TIMES = ['07:00', '08:00', '09:00', '09:00', '10:00', '11:00', '14:00', null] as const

async function twins(seed: number, log: string[]) {
  const r = rand(seed), of = <T,>(l: readonly T[]): T => l[Math.floor(r() * l.length)]!
  let n = 0
  /* (the clock alone: a sign-in, the same person's too, ends the Undo list) */
  const clock = () => on(15, 7 + Math.floor(n / 60), n % 60)
  const onDay = (t: string) => !!meeting(t) && (friday().ground as Row[]).some(g => g.src && !g.kept && String(g.src) === String(meeting(t).iid))
  const itsDay = (t: string) => !!meeting(t) && String(meeting(t).date) === 'Jul 17'
  plainDay(); as('saber', 6)
  friday().ground = []; await settle()
  for (let k = of([0, 1, 2, 3, 3]); k > 0; k--) await typed('OWN' + k, of(TIMES))
  for (let k = of([0, 1, 2]); k > 0; k--) await fileAt([of(['pike', 'badger'])], TITLES[k]!, of(TIMES))
  await copyPlan(); if (r() < 0.5) await copyPlan()
  const same = (why: string) => { for (const id of others()) expect(timed(look(id)), `${why}: plan ${id} against the live day`).toBe(timed()) }
  same(`seed ${seed}, the copies`)
  const all = () => JSON.stringify([live(), timed(), others().map(id => [id, timed(look(id))])])
  const ACTS: [name: string, weight: number, can: () => boolean, go: () => Promise<unknown>][] = [
    ['file', 6, () => TITLES.some(t => !meeting(t)), () => fileAt([of(['pike', 'badger'])], of(TITLES.filter(x => !meeting(x))), of(TIMES))],
    ['a member files', 2, () => TITLES.some(t => !meeting(t)), async () => { signInAs('ranger'); await fileAt([PID.ranger], of(TITLES.filter(x => !meeting(x))), of(TIMES)); as('saber', 7 + Math.floor(n / 60), n % 60); await settle() }],
    ['re-time', 8, () => TITLES.some(onDay), () => retime(of(TIMES.filter(Boolean)) as string, of(TITLES.filter(onDay)))],
    ['all day', 1, () => TITLES.some(onDay), async () => { const t = of(TITLES.filter(onDay)); await save(meeting(t).allday ? { allday: false, sTime: '09:00', eTime: '10:00' } : { allday: true }, t) }],
    ['reject', 2, () => TITLES.some(onDay), () => acc('x', of(TITLES.filter(onDay)))],
    ['unavailable', 2, () => TITLES.some(t => onDay(t) && !forAll(t)), async () => { await away(of(TITLES.filter(t => onDay(t) && !forAll(t)))); took.away++ }],
    ['accept', 4, () => TITLES.some(t => itsDay(t) && !onDay(t)), () => back(of(TITLES.filter(t => itsDay(t) && !onDay(t))))],
    ['reject and accept', 3, () => TITLES.some(onDay), async () => { const t = of(TITLES.filter(onDay)); await acc('x', t); await acc('g', t) }],
    ['delete', 1, () => TITLES.some(t => meeting(t)), () => remove(of(TITLES.filter(t => meeting(t))))],
    ['to Thursday', 1, () => TITLES.some(onDay), () => moveTo(3, of(TITLES.filter(onDay)))],
    ['back to Friday', 3, () => TITLES.some(t => meeting(t) && !itsDay(t)), () => moveTo(FRI, of(TITLES.filter(t => meeting(t) && !itsDay(t))))],
    ['ALL AVAIL or named', 2, () => TITLES.some(onDay), async () => { await turnAll(of(TITLES.filter(onDay))); took.all++ }],
    ['copy', 2, () => plans().length < 4, () => copyPlan()],
    ['pick', 6, () => plans().length > 1, async () => { const was = timed(); await plan(of(others())); expect(timed(), `seed ${seed}, press ${n}: the pick of a twin changed the day`).toBe(was) }],
    ['another week and back', 1, () => true, async () => { loadWeek('20/07/2026'); await settle(); loadWeek('13/07/2026'); await settle(); elogLoad(); clock() }],
    /* one that took is gone back and forth once, and each side comes back exactly, on every plan; one refused changes nothing */
    ['Undo', 4, () => true, async () => { const was = all(), ok = globalUndo().ok; await settle(); const now = all(); if (!ok) { expect(now).toBe(was); return } took.undo++; await redo(); expect(all(), `seed ${seed}, press ${n}: Redo of that Undo`).toBe(was); await undo(); expect(all(), `seed ${seed}, press ${n}: that Undo again`).toBe(now) }],
    ['Redo', 3, () => true, async () => { const was = all(), ok = globalRedo().ok; await settle(); const now = all(); if (!ok) { expect(now).toBe(was); return } took.redo++; await undo(); expect(all(), `seed ${seed}, press ${n}: Undo of that Redo`).toBe(was); await redo(); expect(all(), `seed ${seed}, press ${n}: that Redo again`).toBe(now) }],
  ]
  for (n = 1; n <= STEPS; n++) {
    const can = ACTS.filter(a => a[2]()), sum = can.reduce((s, a) => s + a[1], 0)
    let x = r() * sum; const act = can.find(a => (x -= a[1]) < 0) ?? can[0]!
    clock(); log.push(`${n}: ${act[0]}`)
    await act[3]()
    if (process.env.TWIN_DEBUG && n >= +process.env.TWIN_DEBUG) console.log(`press ${n} ${act[0]} live ${live()}\n  LIVE ${timed()}\n` + others().map(id => `  ${id}   ${timed(look(id))}\n  ${id} raw ${timed(dayDrafts(FRI).find((x: Row) => String(x.id) === id)!.d)}`).join('\n') + '\n' + (INPUTS as Row[]).map(i => `  ${i.title} ${String(i.iid).slice(-4)} acc=${i.acc} came=${JSON.stringify(i.came)}`).join('\n') + '\n  rows ' + (friday().ground as Row[]).map(g => `${g.prog}:${String(g.src || g.rid).slice(-4)}@${String(g.arr || '').slice(-6)}`).join(' '))
    if (plans().length > 1) same(`seed ${seed}, press ${n} (${act[0]})`)
  }
}
describe('twins: plans that are copies, nothing typed or dragged since, read the same after every press on the inputs', () => {
  const seeds = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i)
  afterAll(() => { if (seeds.length >= 20) for (const [what, n] of Object.entries(took)) expect(n, `how often it was really pressed: ${what}`).toBeGreaterThan(10) })
  it.each(seeds)('seed %i', async seed => {
    const log: string[] = []
    try { await twins(seed, log) } catch (e) { (e as Error).message = `${(e as Error).message}\n  the presses: ${log.join(' | ')}`; throw e }
  }, 120_000)
})

/* ---- the named cases ---- */
const start = async () => { plainDay(); as('saber', 7); friday().ground = []; await settle() }

it('three inputs, times changed between, one changed twice and back: the other plan reads as the live one, nothing pending', async () => {
  await start(); const b = await copyPlan(), a = plans().find(x => x !== b)!
  await fileAt(['pike'], 'Review', '09:00'); await retime('13:00'); await fileAt(['badger'], 'Lunch', '12:00'); await retime('08:00', 'Lunch'); await retime('10:00')
  await fileAt(['rocky'], 'Safety', '09:00'); await retime('12:00', 'Lunch'); await retime('09:00'); await retime('15:00', 'Safety'); await retime('09:00', 'Safety')
  const was = timed(); expect(rows()).toBe('LUNCH SAFETY REVIEW')
  expect(timed(look(a))).toBe(was)
  await publish(); expect(pend()).toBe(0)
  for (const p of [a, b, a, b]) { await plan(p); expect([timed(), pend()]).toEqual([was, 0]) }
  await undo(4); expect([timed(), pend()]).toEqual([was, 0]); await redo(4); expect([timed(), pend()]).toEqual([was, 0])
})
it('a copy made between two arrivals: all three plans read the same', async () => {
  await start(); const b = await copyPlan()
  await fileAt(['pike'], 'Review', '09:00'); await retime('11:00')
  const c = await copyPlan()
  await fileAt(['badger'], 'Lunch', '10:00'); await retime('08:00', 'Review'); await fileAt(['rocky'], 'Safety', '09:00')
  const was = timed(); expect(rows()).toBe('LUNCH REVIEW SAFETY')
  for (const p of plans()) if (p !== c) expect(timed(look(p)), p).toBe(was)
  for (const p of [b, plans()[0]!, c]) { await plan(p); expect(timed()).toBe(was) }
})
it.each(['rejected and accepted', 'deleted and undone', 'to Unavailable and back', 'to Thursday and back', 'ALL AVAIL and named again'])('%s, another re-timed between: the other plan reads as the live one', async how => {
  await start(); await fileAt(['pike'], 'Review', '09:00'); await fileAt(['badger'], 'Lunch', '10:00')
  const b = await copyPlan(), a = plans().find(x => x !== b)!
  await retime('12:00', 'Lunch')
  if (how === 'rejected and accepted') { await acc('x'); expect(rows()).toBe('LUNCH'); await retime('08:00', 'Lunch'); await acc('g') }
  else if (how === 'deleted and undone') { await remove(); await undo() }
  else if (how === 'to Unavailable and back') { await away(); expect(rows()).toBe('LUNCH'); await retime('08:00', 'Lunch'); await back() }
  else if (how === 'to Thursday and back') { await moveTo(3); expect(rows()).toBe('LUNCH'); await retime('08:00', 'Lunch'); await moveTo(FRI) }
  else { await turnAll('Review'); await retime('08:00', 'Lunch'); await turnAll('Review') }
  await retime('13:00', 'Lunch'); await retime('07:00')
  expect(rows()).toBe(how === 'deleted and undone' ? 'REVIEW LUNCH' : 'LUNCH REVIEW')   // (an Undo puts it back where it stood; each other way on goes to its time)
  const was = timed()
  expect(timed(look(a))).toBe(was); await plan(a); expect(timed()).toBe(was); await plan(b); expect(timed()).toBe(was)
})
it('an input with no time, and one given a time since: last on both, and it stays', async () => {
  await start(); await typed('MAP', '09:00'); const b = await copyPlan(), a = plans().find(x => x !== b)!
  await fileAt(['pike'], 'Review', null); await fileAt(['badger'], 'Lunch', '08:00'); await retime('07:00')
  expect(rows()).toBe('LUNCH MAP. REVIEW'); expect(rows(look(a))).toBe('LUNCH MAP. REVIEW')
})
it('typed lines on the other plan only, and its own dragged order: the arrival goes to the time it came with among THAT plan\'s lines, and nothing of them moves', async () => {
  await start(); await typed('MAP', '09:00'); await typed('TEA', '11:00')
  const b = await copyPlan(), a = plans().find(x => x !== b)!
  await typed('EXTRA', '10:00'); await drag('TEA', 'MAP'); expect(rows()).toBe('TEA. MAP. EXTRA.')   // plan B: its own line, its own order
  await plan(a); expect(rows()).toBe('MAP. TEA.')
  await fileAt(['pike'], 'Review', '10:00'); expect(rows()).toBe('MAP. REVIEW TEA.')
  await retime('15:00'); await fileAt(['badger'], 'Lunch', '12:00'); expect(rows()).toBe('MAP. REVIEW TEA. LUNCH')
  const seen = rows(look(b))
  /* B's own lines as they stood; REVIEW by 10:00 and LUNCH by 12:00 (REVIEW then at 15:00) where they break B's order least */
  expect(seen).toBe('TEA. MAP. EXTRA. LUNCH REVIEW')
  await retime('06:00'); await retime('05:00', 'Lunch'); expect(rows(look(b))).toBe(seen)               // a new time moves no line on a parked plan
  await plan(b); expect(rows()).toBe(seen); await plan(a); expect(rows()).toBe('MAP. REVIEW TEA. LUNCH'); await plan(b); expect(rows()).toBe(seen)
  await undo(3); expect(rows()).toBe('MAP. REVIEW TEA. LUNCH')
})
it('Auto sort on one plan: that plan alone is sorted', async () => {
  await start(); await typed('MAP', '09:00'); const b = await copyPlan(), a = plans().find(x => x !== b)!
  await fileAt(['pike'], 'Review', '10:00'); await retime('08:00'); await fileAt(['badger'], 'Lunch', '09:30')
  expect(rows()).toBe('MAP. REVIEW LUNCH')
  press({ sortsec: `g.${FRI}` }); await settle(); expect(rows()).toBe('REVIEW MAP. LUNCH')
  expect(rows(look(a))).toBe('MAP. REVIEW LUNCH'); await plan(a); expect(rows()).toBe('MAP. REVIEW LUNCH'); await plan(b); expect(rows()).toBe('REVIEW MAP. LUNCH')
})
it('Undo and Redo of each step and of the pick', async () => {
  await start(); const b = await copyPlan(), a = plans().find(x => x !== b)!
  const seen: string[] = []
  const steps = [() => fileAt(['pike'], 'Review', '09:00'), () => retime('11:00'), () => fileAt(['badger'], 'Lunch', '10:00'), () => retime('08:00', 'Review'), () => plan(a)]
  for (const s of steps) { await s(); seen.push(timed() + ' | ' + timed(look(others()[0]!))) }
  expect(rows()).toBe('LUNCH REVIEW')
  for (let k = steps.length - 1; k > 0; k--) { await undo(); expect(timed() + ' | ' + timed(look(others()[0]!)), `undo to ${k}`).toBe(seen[k - 1]) }
  for (let k = 1; k < steps.length; k++) { await redo(); expect(timed() + ' | ' + timed(look(others()[0]!)), `redo to ${k + 1}`).toBe(seen[k]) }
})
it('a reload between the arrivals and the pick', async () => {
  await start(); const wb = new Whiteboard(); wireRows(wb); writeSeedRows(wb)
  try {
    const b = await copyPlan(), a = plans().find(x => x !== b)!
    await fileAt(['pike'], 'Review', '09:00'); await retime('11:00'); await fileAt(['badger'], 'Lunch', '10:00')
    expect(rows()).toBe('LUNCH REVIEW')
    hydrate(wb); await settle(); as('saber', 8)
    expect(Object.keys(meeting('Lunch').came.plans)).toEqual([a])
    expect(rows()).toBe('LUNCH REVIEW'); expect(rows(look(a))).toBe('LUNCH REVIEW'); await plan(a); expect(rows()).toBe('LUNCH REVIEW')
  } finally { setStoredRowProbe(null) }
})
it('filed by a member, for a week that is not on screen', async () => {
  plainDay(); as('saber', 7)
  const F2 = 11   // Friday 24 Jul
  await K.go(F2); (K.sheet(F2) as Row).ground = []; await settle()
  const b = await K.copyPlan(F2), a = K.plans(F2).find(x => x !== b)!
  await K.go(FRI)
  signInAs('ranger')
  /* (REVIEW is at 09:00 as SYNC comes, and is given 11:00 after: by the times of today the two would stand the other way round) */
  await K.file([PID.ranger], F2, F2, 'Review', 9); await K.file([PID.ranger], F2, F2, 'Sync', 10); expect(await K.save({ sTime: '11:00', eTime: '12:00' })).toBe(true)
  expect(Object.keys(K.inp('Sync').came.plans || {})).toEqual([a])
  as('saber', 9); await K.go(F2)
  expect(K.names(K.sheet(F2))).toBe('REVIEW SYNC')
  await K.plan(F2, a); expect(K.names(K.sheet(F2))).toBe('REVIEW SYNC'); await K.plan(F2, b); expect(K.names(K.sheet(F2))).toBe('REVIEW SYNC')
  await K.go(FRI)
})
it.each(['no plans', 'with at', 'no came'])('an older save, %s: nothing breaks, and the starts of today are asked', async how => {
  await start(); await typed('MAP', '10:00'); const b = await copyPlan(), a = plans().find(x => x !== b)!
  await fileAt(['pike'], 'Review', '09:00'); await retime('11:00'); await fileAt(['badger'], 'Lunch', '10:30')
  expect(rows()).toBe('REVIEW MAP. LUNCH')
  for (const r of INPUTS as Row[]) if (r.came) {
    if (how === 'no plans') delete r.came.plans
    else if (how === 'with at') { delete r.came.plans; r.came.at = '09:00' }   // (the first mend's field, on a save made between: it is not asked)
    else { for (const g of friday().ground as Row[]) if (g.src === r.iid) delete g.arr; delete r.came }
  }
  expect(rows(look(a))).toBe('MAP. LUNCH REVIEW')
  await plan(a); await plan(b); await plan(a)
})
it('a template put on the live plan: the other plan is as it would have been', async () => {
  await start(); DAYTPL_CFG.splice(0); await typed('MAP', '10:00'); const tpl = addDayTpl(FRI, 'Usual')!.id
  const b = await copyPlan(), a = plans().find(x => x !== b)!
  await fileAt(['pike'], 'Review', '09:00'); await retime('11:00'); await fileAt(['badger'], 'Lunch', '10:30')
  const was = rows(look(a)); expect(was).toBe('REVIEW MAP. LUNCH')
  expect(pickDayTpl(FRI, tpl)).toBe('applied'); await settle()
  expect(rows()).toBe('MAP. REVIEW LUNCH')                 // the template: the meetings as they stood (D5001)
  expect(rows(look(a))).toBe(was); await plan(a); expect(rows()).toBe(was)
})
it('a version loaded: one it never had goes by the time of today; one it had stands where the version has it', async () => {
  await start(); await typed('MAP', '10:00'); await fileAt(['pike'], 'Review', '11:00'); await drag('REVIEW', 'MAP'); expect(rows()).toBe('REVIEW MAP.')
  await publish(); const v = version()
  await fileAt(['badger'], 'Lunch', '09:00'); await retime('12:00', 'Lunch'); expect(rows()).toBe('LUNCH REVIEW MAP.')
  await accept('x'); await accept('g'); expect(rows()).toBe('LUNCH MAP. REVIEW')
  expect(await amend()).toBe(true)
  await load(v); expect(rows()).toBe('REVIEW MAP. LUNCH')
})
