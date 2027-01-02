/* WHO MADE WHAT STANDS, FROM WHAT EACH ACT DID (engine/waiting.ts; D4597, D99). The screen's own tests are ui/whodid*.test.tsx; here
   the decision by itself: every run of three new orders of three lines, held against a reading of its own; and that the lines the
   count says stood are crossed exactly where it says "new order". */
import { describe, expect, it } from 'vitest'
import { DAYS } from './data'
import { matchLines, pairLines, type Entry } from './listmatch'
import { ensureRowIds } from './rowids'
import type { Day } from './schema'
import { unitsOf } from './units'
import { handsOf, whatChanged, type Act } from './waiting'

const orders = <T,>(l: T[]): T[][] => l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r]))
const di = 0
const dayWith = (kind: 'intimes' | 'traffic' | 'notes', l: string[]): Day => {
  ensureRowIds(DAYS as any)
  const d = structuredClone(DAYS[di]) as any
  if (kind === 'notes') d.notes = l.map((t, i) => ({ rid: 'n' + i, t })); else d.waves[0][kind] = l
  return d
}
/* the acts that led from one day to the next, each by its number, and the unit that says "order changed" */
const play = (days: Day[]) => {
  const acts: Act<number>[] = days.slice(1).flatMap((d, i) => { const did = whatChanged(days[i]!, d, di); return did ? [{ by: i, did }] : [] })
  const last = days.at(-1)!, order = unitsOf(days[0]!, last, di).filter(u => u.aspect === 'order')
  return { order, hands: handsOf(acts, days[0]!, last, di) }
}

describe('three lines, three acts, each hand its own', () => {
  const L = ['IN TIME 0900 + WX', 'STEP BRIEF', 'HELO DROP']
  it.each(['intimes', 'traffic', 'notes'] as const)('%s: every run of three orders names the newest act that turned a pair still turned', kind => {
    let seen = 0
    const wrong: unknown[] = []
    for (const a of orders(L)) for (const b of orders(L)) for (const c of orders(L)) {
      const run = [L, a, b, c], { order, hands } = play(run.map(l => dayWith(kind, l)))
      const turned = (l: string[], x: string, y: string) => l.indexOf(x) > l.indexOf(y)
      /* the reading of its own: of each pair turned at the end, the act since which it has been; the newest of those */
      const since = L.flatMap((x, i) => L.slice(i + 1).map(y => [x, y] as const)).filter(([x, y]) => turned(c, x, y))
        .map(([x, y]) => { let k = 3; while (k > 1 && turned(run[k - 1]!, x, y)) k--; return k - 1 })
      expect(order.length, JSON.stringify(run)).toBe(since.length ? 1 : 0)
      if (!since.length) continue
      seen++
      const who = hands.unit(order[0]!), want = Math.max(...since)
      if (who !== want) wrong.push([run, who, want])
    }
    expect(seen).toBe(180); expect(wrong).toEqual([])
  })
})

it('where something changed and no act tells of it, nobody is named', () => {
  const A = ['ONE', 'TWO', 'THREE'], days = [A, ['TWO', 'ONE', 'THREE'], ['TWO', 'THREE', 'ONE']].map(l => dayWith('notes', l))
  const first = whatChanged(days[0]!, days[1]!, di)!
  const { order } = play(days)
  expect(handsOf([{ by: 'Saber', did: first }], days[0]!, days[2]!, di).unit(order[0]!)).toBeNull()
})

it('every kind of change the count can list is told by the one act that made it: each box, each part of it, each row, each list', () => {
  ensureRowIds(DAYS as any)
  const was = structuredClone(DAYS[di]) as any, now = structuredClone(DAYS[di]) as any
  const rows = (d: any): any[] => [...d.waves.flatMap((w: any) => w.formations.flatMap((f: any) => f.aircraft)), ...d.allhands, ...d.ground.filter((g: any) => !g.src), ...d.dutywaves.flatMap((b: any) => b.rows), ...Object.values(d.sims).flat() as any[]]
  /* one part of every row: a flag here, a cancel there, a remark, a time */
  rows(now).forEach((r, i) => { const k = i % 5; if (k === 0) r.flag = !r.flag; else if (k === 1) { r.cx = true; r.cxr = 'WX' } else if (k === 2) r.rmks = 'NEW ' + i; else if (k === 3) r.str = '05:0' + (i % 10); else r.info = !r.info })
  for (const w of now.waves) { w.intimes = ['IN TIME 05:00', ...(w.intimes || [])].reverse(); w.traffic = [...(w.traffic || []), 'NEW LINE']; for (const f of w.formations) { f.cs += 'X'; f.to = '05:15'; f.area = 'AREA 9' } }
  now.notes = [...(now.notes || []).slice().reverse(), { rid: 'zz', t: 'NEW NOTE' }]; now.prognotes = 'NEW'
  now.waves[0].formations[0].aircraft[0].opts = { tpod: true, bombs: 'MK82' }
  now.allhands.push(now.allhands.shift()); now.allhands.splice(2, 1); now.ground.push({ rid: 'gg', prog: 'ADDED', str: '10:00', end: '11:00', who: '' })
  const acts = [{ by: 'the one act', did: whatChanged(was, now, di)! }], hands = handsOf(acts, was, now, di)
  const units = unitsOf(was, now, di), kinds = new Set(units.map(u => u.aspect))
  expect(units.length).toBeGreaterThan(40); expect(kinds.size).toBeGreaterThan(5)
  expect(units.filter(u => u.boxes.some(b => !/^(inp|iu):/.test(b.addr)) && hands.unit(u) !== 'the one act').map(u => [u.item, u.aspect, u.boxes.map(b => [b.addr, b.from, b.to])])).toEqual([])
})

it('nothing a person could see changed: no record', () => {
  expect(whatChanged(dayWith('notes', ['SAME', 'SAME']), (() => { const d = dayWith('notes', ['SAME', 'SAME']) as any; d.notes.reverse(); return d })(), di)).toBeNull()
})

it('the lines that stood are crossed exactly where the count says "new order", and the count reads as before', () => {
  const WORDS = ['A', 'B', 'C', 'A', 'D 0900', 'D 1000', ''], list = (l: string[]): Entry[] => l.map((word, at) => ({ word, at }))
  let n = 77, checked = 0
  const roll = (k: number) => { n = (n * 48271) % 2147483647; return n % k }
  for (let i = 0; i < 3000; i++) {
    const a = list(Array.from({ length: roll(6) }, () => WORDS[roll(7)]!)), b = list(Array.from({ length: roll(6) }, () => WORDS[roll(7)]!))
    const { stood, ...count } = matchLines(a, b)
    expect(count).toEqual(pairLines(a, b))
    const crossed = stood.some(([p, q]) => stood.some(([r, s]) => p < r && q > s))
    expect(crossed, JSON.stringify([a.map(x => x.word), b.map(x => x.word)])).toBe(count.reordered); checked++
  }
  expect(checked).toBe(3000)
})
