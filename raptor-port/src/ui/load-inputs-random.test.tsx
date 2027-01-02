// @vitest-environment jsdom
/* A LOAD LEAVES THE FILED INPUTS ALONE, PRESSED AT RANDOM (his "Yes" of 1 Jan 27, Question 8; engine/drafts.ts loadVersionToWorkingCopy, ui/leftout.ts). Each
   round is Thursday to Saturday of one week and the Monday of the next, and a string of presses by the app's own controls, drawn from a seed: inputs filed on
   one day or several, accepted, rejected, put under Unavailable, moved, re-timed, given to other people, deleted; lines typed and dragged; days put out,
   amended and taken back; plans copied and picked; Undo and Redo; and any version of any day loaded. After EVERY load:
     A  no input's filing, dates, times, people or arrival changed, and no other day's rows or count
     B  on the day: the very inputs that stood there before, each row as it was; every other row the version's own, in the version's order
     F  what the version and the day both have on the Ground Programme stands in the version's order, an input that left and came back too
     C  the version's stored sheet is byte for byte what it was
     D  the count on the button was right: none said, and the version was the one out, means the day did not change; and a load of it again discards none
     E  the box names exactly the inputs the version had there that are off the day now, and nothing else
   And after every press: a box names no input that is on its day. A seed that fails names itself. Never part of the app. */
import { afterEach, describe, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { as, plainDay, useFriday } from '../test-support/waiting-doors'
import { DAYS } from '../engine/data'
import { curDraftId, versionInputs } from '../engine/drafts'
import { INPUTS, placeOf } from '../engine/inputs'
import { drawnGround } from '../engine/order'
import { onCommon } from '../engine/grouprows'
import { dayApproved, daySnapOf, dayDiscardCount } from '../engine/publish'
import * as K from '../test-support/ground-load-kit'
import { leftOut } from './leftout'
useMsqWorld(); useFriday()
const { THU, FRI, SAT, go, pend, ver } = K, NEXT = 7, ALL = [THU, FRI, SAT, NEXT]

const STEPS = 45, [FIRST, LAST] = String(process.env.LOAD_SEEDS || '1-10').split('-').map(Number) as [number, number]
const rand = (seed: number) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const rec = (r: any) => JSON.stringify([r.iid, r.acc || '', !!r.odGround, r.came?.t || '', r.date, r.endDate || '', r.s, r.e, r.title, r.type, r.person, r.people])
const filings = () => (INPUTS as any[]).map(rec)
const row = (g: any) => JSON.stringify({ ...g, rid: '' }), here = (n: number): any[] => (DAYS[K.ix(n)] as any).ground
const theirs = (d: any) => (d.ground || []).filter((g: any) => g.src).map(row).sort()
const own = (d: any) => drawnGround(d).filter(x => !x.row.src).map(x => [x.row.rid, x.row.prog, x.row.str, x.row.end].join('|'))
const listed = (d: any) => drawnGround(d).map(x => x.row as any).filter(g => !onCommon(g)).map(g => String(g.src || g.rid))
const others = (n: number) => (DAYS as any[]).map((d, di) => (di === K.ix(n) ? [] : [pend(di), ...(d.ground || []).map(row)]))
const shown = (n: number) => JSON.stringify([drawnGround(DAYS[K.ix(n)]).map(x => row(x.row)), pend(n)])

async function round(seed: number) {
  const r = rand(seed), pick = <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length)]!, road: string[] = [], vers = new Map<number, Set<string>>()
  let loads = 0, boxes = 0, made = 0
  const titles = () => (INPUTS as any[]).map(x => String(x.title || '')).filter(Boolean)
  const load = async (n: number, v: string) => {
    await go(n); const di = K.ix(n), snap: any = daySnapOf(di, v); if (!snap || !dayApproved(di)) return
    const f = filings(), o = others(n), s = JSON.stringify(snap), was = theirs(DAYS[di]), day = shown(n), none = dayDiscardCount(di, v) === 0, out = v === ver(n)
    await K.load(n, v); loads++
    expect(filings(), 'A the inputs').toEqual(f); expect(others(n), 'A the other days').toEqual(o)
    expect(theirs(DAYS[di]), 'B the inputs on the day').toEqual(was); expect(own(DAYS[di]), 'B the version\'s own lines').toEqual(own(snap.d))
    const now = listed(DAYS[di]), then = listed(snap.d); expect(now.filter(x => then.includes(x)), 'F the version\'s order').toEqual(then.filter(x => now.includes(x)))
    expect(JSON.stringify(daySnapOf(di, v)), 'C').toBe(s)
    if (out && none) expect(shown(n), 'D none said, none discarded').toBe(day)
    if (out) expect(dayDiscardCount(di, v), 'D nothing left to discard').toBe(0)
    const on = new Set(here(n).filter(g => g.src).map(g => String(g.src))), off = versionInputs(snap.d).filter(x => !on.has(x.id)).map(x => x.id)
    expect((leftOut(di)?.lines ?? []).map(x => x.id), 'E the box').toEqual(off); if (off.length) boxes++
  }
  type Do = [string, number, (n: number) => Promise<unknown>]
  const some = (f: (t: string, n: number) => Promise<unknown>) => async (n: number) => { const t = titles(); if (t.length) await f(pick(t), n) }
  const presses: Do[] = [
    ['file', 3, async n => { const b = Math.min(n + Math.floor(r() * 3), NEXT); await K.file(pick([['pike'], ['anvil', 'basher'], ['allavail']]), n, b, `T${++made}`, 8 + Math.floor(r() * 8), r() < 0.25 ? { type: 'Other' } : {}).catch(() => undefined) }],   // (a filing the window refuses, a man off or booked, is no press)
    ['line', 3, async n => K.line(n, `L${++made}`, `${String(8 + Math.floor(r() * 7)).padStart(2, '0')}:00`)],
    ['reject', 5, some((t, n) => K.card('x', n, t))], ['accept', 4, some((t, n) => K.card('g', n, t))], ['unavailable', 2, some((t, n) => K.card('u', n, t))],
    ['move', 2, some((t, n) => { const b = pick(ALL); return K.span(Math.min(n, b), Math.max(n, b), t) })], ['a day alone', 1, some((t, n) => K.span(n, n, t))],
    ['off and on again', 5, async n => { await go(n); const g = here(n).filter(x => x.src && !onCommon(x)), t = g.length && (INPUTS as any[]).find(x => x.iid === pick(g).src)?.title; if (t) { await K.card('x', n, t); await K.card('g', n, t) } }],
    ['delete', 2, some(t => K.del(t))], ['people', 1, some(t => K.save({}, t, pick([['pike'], ['anvil', 'badger'], ['allavail']])))],
    ['drag', 4, async n => { await go(n); const p = drawnGround(DAYS[K.ix(n)]).map(x => String((x.row as any).prog)); if (new Set(p).size > 1) await K.drag(n, p[0]!, p[p.length - 1]!) }],
    ['put out', 4, async n => { await go(n); if (here(n).some(g => !g.src && !(g.str && g.end))) return; if (dayApproved(K.ix(n))) await K.amend(n); else await K.pub(n); vers.set(n, (vers.get(n) ?? new Set()).add(ver(n))) }], ['taken back', 1, async n => { await go(n); if (dayApproved(K.ix(n))) await K.unpub(n) }],
    ['copy', 1, async n => { if ((await go(n), K.plans(n).length) < 3) await K.copyPlan(n) }], ['plan', 2, async n => { await go(n); const p = K.plans(n).filter(x => x !== String(curDraftId(K.ix(n)))); if (p.length) await K.plan(n, pick(p)) }],
    ['undo', 3, async () => K.undo(1 + Math.floor(r() * 2))], ['redo', 2, async () => K.redo()],
    ['load', 9, async n => { const v = [...(vers.get(n) ?? [])]; if (v.length) await load(n, pick(v)) }],
  ]
  const bag = presses.flatMap(p => Array<Do>(p[1]).fill(p))
  await K.file(['pike'], THU, SAT, 'Long'); await K.file(['anvil', 'basher'], FRI, FRI, 'Short', 10); await K.file(['badger'], FRI, NEXT, 'Over', 12)
  for (const n of ALL) { await K.line(n, `B${n}`, '11:00'); await K.pub(n); vers.set(n, new Set([ver(n)])) }
  for (let i = 0; i < STEPS; i++) {
    const n = pick(ALL), [name, , go1] = pick(bag); road.push(`${name} ${n}`)
    try {
      await go1(n)
      const b = leftOut(K.ix(FRI)); if (b) for (const x of b.lines) expect(here(FRI).some(g => String(g.src || '') === x.id), 'a line in the box whose input is on').toBe(false)
      for (const x of INPUTS as any[]) if (placeOf(x) === 'r') expect((DAYS as any[]).some(d => (d.ground || []).some((g: any) => g.src === x.iid)), `${x.title} rejected and on a day`).toBe(false)
    } catch (e) { throw new Error(`seed ${seed}, press ${i + 1}: ${road.slice(-14).join(' > ')}\n${(e as Error).message.slice(0, 1500)}`) }
  }
  for (const n of ALL) if (loads < 2) for (const v of vers.get(n)!) await load(n, v)   // (a road that met too few: each version there is, loaded at its end)
  return [loads, boxes]
}
describe(`rounds ${FIRST} to ${LAST}`, () => {
  afterEach(async () => { await go(FRI) })
  for (let s = FIRST; s <= LAST; s++) it(`seed ${s}`, async () => {
    plainDay(); as('saber', 7); (INPUTS as any[]).splice(0); for (const n of [FRI, NEXT]) { await go(n); for (const d of DAYS as any[]) d.ground = []; await K.settle() } await go(FRI)
    const [loads] = await round(s); expect(loads, 'a road that loads').toBeGreaterThan(1)
  }, 120_000)
})
