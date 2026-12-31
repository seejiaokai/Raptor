// @vitest-environment jsdom
/* WHO "TO GO OUT" NAMES, AT RANDOM ([ASTRA-LOOK-BACK-FAULTS], D4597; D99). The naming broke eleven ways nobody had thought to try, so
   here a fixed run of dice types, adds, deletes and moves lines, notes, rows, times and people on a published day, lines that read the
   same among them. Before the redesign 38 lines of one hand's own work were named wrongly or not at all in 60 rounds. */
import { beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { arrow, as, cleanDay, day, di, out, plan, press, twoPlans, waits } from '../test-support/waiting-kit'
import { elogLoad } from '../engine/editlog'
import { dayPendingItems, markEdit } from '../engine/publish'
import { fillSlot, setSlotVal } from '../engine/slots'
import { commitSchedVoid } from '../state/sched-commit'
import { afterSchedMutate, writeText } from '../state/store'
import { globalRedo, globalUndo } from '../undo/timeline'

useMsqWorld()
beforeEach(cleanDay)
const WORDS = ['TANKER 0900', 'TANKER 1000', 'TANKER 1100', 'HELO 0900', 'HELO 1000', 'BUS', 'VIP / BUS · MET', 'HELO 0900 WX']
const NOTES = ['Alpha', 'Bravo', 'Charlie', 'Alpha 2', '']
const dice = (seed: number) => { let n = seed * 7919 + 13; return (k: number) => { n = (n * 48271) % 2147483647; return n % k } }
type Roll = (k: number) => number
const save = (field: 'intimes' | 'traffic', f: (l: string[]) => string[]) => {
  const w = day().waves[0], was = (w[field] || []).slice(), sep = field === 'intimes' ? ' / ' : ' · '; w[field] = f(was.slice())
  if (JSON.stringify(was) === JSON.stringify(w[field])) return
  markEdit(`${field === 'intimes' ? 'it' : 'tr'}:0.0`, was.join(sep), w[field].join(sep)); afterSchedMutate()
}
const ACTS: Record<string, (r: Roll) => void> = {
  type: r => save(r(2) ? 'intimes' : 'traffic', l => { if (l.length) l[r(l.length)] = WORDS[r(WORDS.length)]!; return l }),
  add: r => save(r(2) ? 'intimes' : 'traffic', l => { if (l.length < 5) l.splice(r(2) ? l.length : 0, 0, WORDS[r(WORDS.length)]!); return l }),
  del: r => save(r(2) ? 'intimes' : 'traffic', l => { l.splice(r(l.length || 1), 1); return l }),
  move: r => save(r(2) ? 'intimes' : 'traffic', l => { const [x] = l.splice(r(l.length || 1), 1); if (x != null) l.splice(r(l.length + 1), 0, x); return l }),
  drag: r => { const n = day().waves[0].intimes.length; if (n > 1) { const a = r(n - 1); arrow(`mv:it.0.0.${a}`, `mv:it.0.0.${a + 1}`) } },
  noteType: r => { const n = day().notes.length; if (n) writeText(`dn:0.${r(n)}`, NOTES[r(NOTES.length)]!) },
  noteAdd: () => { if (day().notes.length < 5) press({ nadd: '0' }) },
  noteDel: r => { const n = day().notes.length; if (n) press({ ndel: `0.${r(n)}` }) },
  noteMove: r => { const n = day().notes.length; if (n > 1) { const a = r(n - 1); arrow(`mv:n.0.${a}`, `mv:n.0.${a + 1}`) } },
  row: r => { const a = r(day().allhands.length - 1); arrow(`mv:p.0.${a}`, `mv:p.0.${a + 1}`) },
  time: r => writeText(`ap:0.${r(day().allhands.length)}.str`, ['0700', '0800', '0900'][r(3)]!),
  who: r => {
    const a = r(day().allhands.length), p = ['pike', 'bane', 'split', 'rocky'][r(4)]!, x = day().allhands[a], l: string[] = Array.isArray(x.who) ? x.who : x.who ? [x.who] : [], k = l.indexOf(p)
    commitSchedVoid('sched.slot', () => { if (k >= 0) setSlotVal(`a:0.${a}.${k}`, ''); else fillSlot(`a:0.${a}.+`, p) })
  },
}
const LISTS = Object.keys(ACTS).filter(k => !['row', 'time', 'who'].includes(k))
const start = () => {
  cleanDay(); minute = 0; as('saber', 8)
  day().waves[0].intimes = ['TANKER 0900', 'HELO 1000', 'TANKER 1000']; day().waves[0].traffic = ['HELO 0900', 'BUS', 'TANKER 0900']
  day().notes = ['Alpha', 'Bravo', 'Alpha'].map((t, i) => ({ rid: 'n' + i, t }))
}
let minute = 0
const tick = (who: string) => { minute += 1; as(who, 9 + Math.floor(minute / 60), minute % 60) }
const go = (who: string, r: Roll, n: number, acts = Object.keys(ACTS)) => { for (let i = 0; i < n; i++) { tick(who); ACTS[acts[r(acts.length)]!]!(r); settleWorld() } }
const mine = () => waits().filter(l => !/^Warning|Logic|earns/.test(l[0]))
const SEEDS = Array.from({ length: 16 }, (_, i) => i + 1)

describe('at random', { timeout: 60_000 }, () => {
  it('one hand alone: every line is theirs, and none reads "earlier"', () => {
    const bad: unknown[] = []; let seen = 0
    for (const s of SEEDS) { start(); out(); go('hunter', dice(s), 7); for (const l of mine()) { seen++; if (l[2] !== 'Hunter') bad.push([s, l]) } }
    expect(seen).toBeGreaterThan(40); expect(bad).toEqual([])
  })
  it('Saber works, Hunter puts that plan away and works on the one that went out: nothing is Saber\'s; brought back, all of it is Saber\'s again', () => {
    const bad: unknown[] = []
    for (const s of SEEDS) {
      start(); const { a, b } = twoPlans(); out()
      const r = dice(s); go('saber', r, 5); const before = waits(); tick('hunter'); plan(a); expect(dayPendingItems(di)).toHaveLength(0)
      if (s % 2) { go('hunter', r, 4); for (const l of mine()) if (l[2] !== 'Hunter') bad.push([s, l]) }
      tick('hunter'); plan(b); if (JSON.stringify(waits()) !== JSON.stringify(before)) bad.push([s, before, waits()])
    }
    expect(bad).toEqual([])
  })
  it('Undo gives back the names of before the act, Redo those after it, and a reload changes none', () => {
    const bad: unknown[] = []
    for (const s of SEEDS) {
      start(); out(); const r = dice(s); go('saber', r, 3); go('hunter', r, 2)
      const before = JSON.stringify(waits()), stood = JSON.stringify(day()); go('hunter', r, 1); const after = JSON.stringify(waits())
      if (JSON.stringify(day()) === stood) continue
      elogLoad(); if (JSON.stringify(waits()) !== after) bad.push([s, 'reload'])
      expect(globalUndo().ok).toBe(true); settleWorld(); if (JSON.stringify(waits()) !== before) bad.push([s, 'undo', before, JSON.stringify(waits())])
      expect(globalRedo().ok).toBe(true); settleWorld(); if (JSON.stringify(waits()) !== after) bad.push([s, 'redo', after, JSON.stringify(waits())])
    }
    expect(bad).toEqual([])
  })
  /* An independent reading, straight off the lists as they stood round each act: whoever is named for a line put that very text there or
     took it, and for an order made two texts pass each other or brought one of them. Nobody is ever left unnamed. */
  it('two hands on the same lists: whoever is named did it', () => {
    const bad: unknown[] = [], n = (l: string[], w: string) => l.filter(x => x === w).length
    const over = (l: string[], x: string, y: string) => l.reduce((m, w, i) => m + (w === x ? n(l.slice(i + 1), y) : 0), 0)
    let seen = 0
    for (let s = 1; s <= 40; s++) {
      start(); out()
      const r = dice(s), log: { who: string; was: any; now: any }[] = []
      const snap = () => ({ it: day().waves[0].intimes.slice(), tr: day().waves[0].traffic.slice(), dn: day().notes.map((x: any) => x.t) })
      for (let i = 0; i < 8; i++) { const who = ['Saber', 'Hunter'][r(2)]!, was = snap(); go(who.toLowerCase(), r, 1, LISTS); log.push({ who, was, now: snap() }) }
      const said = waits()
      for (const it of dayPendingItems(di)) {
        const u = it.unit!, at = u.boxes[0]!, key = at.addr.slice(0, 2) as 'it' | 'tr' | 'dn'
        if (!['it', 'tr', 'dn'].includes(key)) continue
        const touched = (x: typeof log[number]) => {
          const a: string[] = x.was[key], b: string[] = x.now[key]
          if (u.aspect !== 'order') return (at.to != null && n(b, at.to) > n(a, at.to)) || (at.from != null && n(b, at.from) < n(a, at.from))
          const to: string[] = JSON.parse(at.to!)
          /* (a line of the day that went out taken off can make another line that one, moved: then the taking made the order) */
          if ((JSON.parse(at.from!) as string[]).some(w => n(b, w) < n(a, w) && !to.includes(w))) return true
          return to.some((x1, i) => to.slice(i + 1).some(y => x1 !== y && over(b, x1, y) > over(a, x1, y)))
        }
        const hands = log.filter(touched).map(x => x.who)
        const on = said.filter(l => u.aspect === 'order' ? /order changed/.test(l[0]) && l[1].startsWith((JSON.parse(at.from!) as string[]).map(x => x.slice(0, 40)).join(', ')) : l[1].includes(String(at.to ?? at.from)))
        seen++
        if (on.some(l => l[2] === 'earlier' || l[2] === '')) bad.push([s, u.aspect, at, on])
        if (on.length === 1 && !on[0]![2].split(', ').every(w => hands.includes(w))) bad.push([s, u.aspect, at, on, hands])   // (an order can have several names: each did it)
      }
    }
    expect(seen).toBeGreaterThan(120); expect(bad).toEqual([])
  })
})
