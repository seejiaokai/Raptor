/* THE DAY'S NOTES MATCHED BY THEIR WORDS, EVERY SHORT RUN OF PRESSES (his D4964, 1 Jan 27; D98, D4165; [UNPUBLISH-MARKS]): no app, the
   matching alone (units.ts noteMatch). The rule is small enough to say apart from the code: of each wording, as many notes wait as
   the day has more of than the version that is out; the rest each take the colour of one issued note of those same words. Which of
   two notes of the very same words waits, or takes which colour, is not held here: accepted by D4964. */
import { expect, it } from 'vitest'
import { noteMatch } from './units'

type Nt = { rid: string, t: string }
type St = { l: Nt[], how: string }
const day = (l: Nt[]) => ({ notes: l }) as any
const text = (l: Nt[]) => l.map(n => n.t).join('')
let id = 0
/** every press one list of notes allows: a note taken off, typed over, dragged, or added at the foot */
const presses = (s: St, words: string[]): St[] => {
  const out: St[] = [], go = (l: Nt[], h: string) => out.push({ l, how: s.how + ' ' + h })
  s.l.forEach((n, i) => {
    go(s.l.filter((_, j) => j !== i), 'off ' + i)
    for (const w of words) if (w !== n.t) go(s.l.map((m, j) => j === i ? { rid: m.rid, t: w } : m), 'type ' + i + w)
    s.l.forEach((_, j) => { if (j !== i) { const l = s.l.slice(); l.splice(j, 0, l.splice(i, 1)[0]!); go(l, 'drag ' + i + '>' + j) } })
  })
  for (const w of words) go([...s.l, { rid: 'n' + id++, t: w }], 'add ' + w)
  return out
}
const bases = (words: string[], max: number) => {
  const out: string[] = []
  const rec = (s: string) => { if (s) out.push(s); if (s.length < max) for (const w of words) rec(s + w) }
  rec(''); return out
}
const made = (s: string): Nt[] => [...s].map((t, i) => ({ rid: 'o' + i, t }))
const count = (s: string, w: string) => s.split(w).length - 1

it('D4964: of each wording, only what the day has more of than went out waits; every other note takes a colour of its own words', () => {
  const bad: string[] = []
  let runs = 0
  for (const was of bases(['A', 'B', 'C'], 3)) {
    const base = made(was)
    let level: St[] = [{ l: base, how: was }]
    for (let d = 0; d < (was.length > 2 ? 2 : 3); d++) {
      level = level.flatMap(s => presses(s, ['A', 'B', 'C']))
      for (const s of level) {
        runs++
        const kept: number[] = noteMatch(day(base), day(s.l)).kept, is = text(s.l)
        const say = s.how + ' => ' + s.l.map((n, j) => n.t + (kept[j]! < 0 ? '*' : kept[j])).join(' ')
        const taken = kept.filter(i => i >= 0)
        if (kept.length !== s.l.length || new Set(taken).size !== taken.length) bad.push('one issued note twice: ' + say)
        s.l.forEach((n, j) => { if (kept[j]! >= 0 && base[kept[j]!]!.t !== n.t) bad.push('a colour from other words: ' + say) })
        for (const w of ['A', 'B', 'C']) {
          const waits = s.l.filter((n, j) => n.t === w && kept[j]! < 0).length
          if (waits !== Math.max(0, count(is, w) - count(was, w))) bad.push(w + ', ' + waits + ' wait: ' + say)
        }
      }
    }
  }
  expect(runs).toBeGreaterThan(20000)
  expect(bad.slice(0, 10)).toEqual([])
}, 200000)

it('D4964: put back to what went out, then one more press, marks the same as that press alone', () => {
  const bad: string[] = []
  let tried = 0
  for (const was of [...bases(['A', 'B', 'C'], 3), 'ABCD', 'AABC', 'ABBC', 'AAAB']) {
    const base = made(was)
    /* the hidden ids a person's presses can leave under the same words: any order of the old ones, any of them new */
    const orders = (l: string[]): string[][] => l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r]))
    const sets = new Map<string, string[]>()
    for (const p of orders(base.map(b => b.rid))) for (let mask = 0; mask < 1 << p.length; mask++) { const q = p.map((x, i) => mask >> i & 1 ? 'z' + i : x); sets.set(q.join(), q) }
    const alone = presses({ l: base, how: was }, ['A', 'B', 'C', 'D'])
    for (const q of sets.values()) {
      const back = presses({ l: base.map((b, i) => ({ rid: q[i]!, t: b.t })), how: was }, ['A', 'B', 'C', 'D'])
      alone.forEach((x, i) => {
        tried++
        const k1: number[] = noteMatch(day(base), day(x.l)).kept, k2: number[] = noteMatch(day(base), day(back[i]!.l)).kept
        /* a note whose words stand once on both days: its mark, exactly. Notes of the same words: how many of them wait */
        const is = text(x.l)
        const read = (k: number[]) => x.l.map((n, j) => count(was, n.t) < 2 && count(is, n.t) < 2 ? n.t + k[j] : '').join('')
          + ['A', 'B', 'C', 'D'].map(w => w + x.l.filter((n, j) => n.t === w && k[j]! < 0).length).join('')
        if (read(k1) !== read(k2)) bad.push('[' + q.join() + '] ' + x.how + ': ' + k1 + ' alone, ' + k2 + ' after the put-back')
      })
    }
  }
  expect(tried).toBeGreaterThan(40000)
  expect(bad.slice(0, 10)).toEqual([])
}, 200000)
