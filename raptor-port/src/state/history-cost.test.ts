// @vitest-environment jsdom
/* WHAT THE HISTORY'S LINES COST (round 15, 23 Dec 26). An input may run to 31 Dec 9999 (a SANS availability), and one save may
   change hundreds of inputs. A walk over the days of the one, or a search of the whole list for each of the other, passed every
   test of what the lines SAY and took a person's Delete from 7 s to 23 s. Held two ways: the same presses on a three-day input
   are the measure, and the looks at the list are counted, which no machine's speed can hide. */
import { describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { ELOG, elogClear, elogFlush, type ELogRow } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { globalRedo, globalUndo } from '../undo'
import { changeLinesFor, logReversed } from './changelines'
import { writeInputs } from './store'

useMsqWorld()
const P = 'bane'
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const rows = (): ELogRow[] => { elogFlush(); return ELOG.rows.slice() }

describe('an input that runs to 31 Dec 9999 costs what a three-day one costs', () => {
  const TIMES: Record<string, number> = {}
  const presses = (end: string): ELogRow[] => {
    signInAs('saber')
    wipe()
    const t0 = performance.now()
    expect(writeInputs(() => { INPUTS.push({ iid: 'run', type: 'Meeting', people: [{ p: P }], date: 'Jul 15', endDate: end, yr: 2026, allday: true, remarks: 'Trip' } as any) })).toBe(true)
    expect(writeInputs(() => { INPUTS.find(x => x.iid === 'run')!.remarks = 'Private' })).toBe(true)
    const said = rows()
    /* …and cut to one day, and deleted, each step taken back and done again */
    const twice = () => { for (const f of [globalUndo, globalRedo]) expect(f().ok).toBe(true) }
    twice()
    expect(writeInputs(() => { delete (INPUTS.find(x => x.iid === 'run') as any).endDate })).toBe(true)
    twice()
    expect(globalUndo().ok).toBe(true)
    expect(writeInputs(() => { INPUTS.splice(INPUTS.findIndex(x => x.iid === 'run'), 1) })).toBe(true)
    twice()
    elogFlush()
    TIMES[end] = performance.now() - t0
    for (const r of ELOG.rows) expect([r.days, r.wdays, r.runs, r.wruns], r.lbl).toEqual([undefined, undefined, undefined, undefined])
    expect(ELOG.rows.filter(r => r.rv)).toHaveLength(7)
    return said
  }
  const said = (rs: ELogRow[]) => rs.map(r => `${r.lbl} | ${r.date} ${r.end}`)
  it('three days: the measure', () => {
    expect(said(presses('Jul 17'))).toEqual(['Ranger · Meeting added · 15 Jul–17 Jul (on the programme) | 2026-07-15 2026-07-17', 'Ranger · Meeting 15 Jul–17 Jul · remarks | 2026-07-15 2026-07-17'])
  })
  it('to 31 Dec 9999: the same lines, no list of days on any, and no more than five times the three-day one and a second for the machine', () => {
    const rs = presses('Dec 31 9999')
    expect(said(rs)).toEqual(['Ranger · Meeting added · 15 Jul–31 Dec (on the programme) | 2026-07-15 9999-12-31', 'Ranger · Meeting 15 Jul–31 Dec · remarks | 2026-07-15 9999-12-31'])
    expect(TIMES['Dec 31 9999']!, `three days took ${Math.round(TIMES['Jul 17'] ?? -1)} ms, the open-ended one ${Math.round(TIMES['Dec 31 9999']!)} ms`).toBeLessThan((TIMES['Jul 17'] ?? 0) * 5 + 1000)
  })
})

describe('300 meetings changed in one save', () => {
  it('the list of inputs is looked through once, not once a meeting', () => {
    signInAs('saber')
    const batch = Array.from({ length: 300 }, (_, i) => ({ iid: `run${i}`, type: 'Meeting', date: 'Jul 15', endDate: 'Jul 26', yr: 2026, people: [{ p: P }], allday: true, remarks: 'Old' }))
    expect(writeInputs(() => { INPUTS.push(...batch as any) })).toBe(true)
    wipe()
    /* every way of searching the list from the top, counted */
    let looks = 0
    const ways = ['find', 'findIndex', 'filter', 'some'] as const
    try {
      for (const w of ways) Object.defineProperty(INPUTS, w, { configurable: true, value: (f: (r: any) => unknown) => (Array.prototype[w] as any).call(INPUTS, (r: any) => { looks++; return f(r) }) })
      changeLinesFor({ origin: 'user', type: 'inputs.edit', scope: { module: 'inputs' }, changes: batch.map(b => ({ collection: 'inputs', id: b.iid, before: b, after: { ...b, remarks: 'New' } })) } as any)
    } finally { for (const w of ways) Reflect.deleteProperty(INPUTS, w) }
    expect(rows().filter(r => / · remarks$/.test(r.lbl))).toHaveLength(300)
    expect(looks).toBeLessThan(4 * INPUTS.length)
  })
  /* (ten times the inputs may take ten times as long, and twice that for the machine, and a second: a search for each would
     take a hundred times) */
  it('30, 100 and 300 of them, re-worded, re-dated and undone: the time grows with their number, not with its square', () => {
    signInAs('saber')
    const batch = Array.from({ length: 300 }, (_, i) => ({ iid: `run${i}`, type: 'Meeting', date: 'Jul 15', endDate: 'Jul 26', yr: 2026, people: [{ p: P }], allday: true, remarks: 'Old' }))
    expect(writeInputs(() => { INPUTS.push(...batch as any) })).toBe(true)
    const time = (n: number) => {
      wipe()
      const changes = batch.slice(0, n).map(b => ({ collection: 'inputs', id: b.iid, before: b, after: { ...b, date: 'Jul 16', remarks: 'New' } }))
      const t0 = performance.now()
      changeLinesFor({ origin: 'user', type: 'inputs.edit', scope: { module: 'inputs' }, changes } as any)
      logReversed({ label: 'edit', forward: changes as any }, 'undo')
      const took = performance.now() - t0
      expect(rows().filter(r => !r.rv)).toHaveLength(2 * n)
      return took
    }
    time(30)                                          // (the first run warms the code up, and is not counted)
    const [a, b, c] = [time(30), time(100), time(300)]
    expect(c, `30: ${Math.round(a)} ms, 100: ${Math.round(b)} ms, 300: ${Math.round(c)} ms`).toBeLessThan(a * 20 + 1000)
  })
})
