// @vitest-environment jsdom
/* HOW A LINE OF THE HISTORY IS READ (D167, D168, D263; round 15, 23 Dec 26): one line may name days that several inputs hold,
   and days with a gap between them, so no reader may take its first input for "the line's input" or its outer edge for "the
   line's days". Each case is a thing a person does, read back through the reader he sees it in. */
import { describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { ELOG, elogFlush, elogLoad, elogWeekRows, lineRuns, rowTouches, weekDates, type ELogRow } from '../engine/editlog'
import { placeApproved } from '../leavewar/state/store'
import { saveWordsAlone } from '../leavewar/ui/wordskeeper'
import { linesFor } from '../ui/changesmodel'

useMsqWorld()
const P = 'bane'                                              // Ranger, 142's
const D = (n: number) => `2026-07-${n}`
const at = (...ns: number[]) => ns.map(n => ({ personId: P, date: D(n) }))
const leave = (...ns: number[]) => { for (const n of ns) expect(placeApproved(at(n), 'LL', { remarks: 'Trip' }).approved).toBe(1) }
const reworded = (from: number, to: number) =>
  expect(saveWordsAlone(at(...Array.from({ length: to - from + 1 }, (_, i) => from + i)), { t: 'Family', till: undefined, docs: [] }).kept).toBe('saved')
const saved = (): ELogRow[] => { elogFlush(); elogLoad(); return ELOG.rows }
const remark = () => saved().filter(r => / · remarks$/.test(r.lbl))

describe('two separate leaves re-worded in one press', () => {
  it('a week lying between them holds none of it: not in the list, and not in the look-up behind the phone’s gold-dot hint', () => {
    signInAs('saber')
    leave(17, 27)
    reworded(17, 27)
    expect(remark()).toHaveLength(1)
    expect(linesFor(weekDates('20/07/2026'))).toEqual([])
    expect(elogWeekRows('20/07/2026')).toEqual([])
    for (const wk of ['13/07/2026', '27/07/2026']) expect(elogWeekRows(wk).some(r => / · remarks$/.test(r.lbl)), wk).toBe(true)
  })
})

describe('the runs of days a line keeps', () => {
  const row = (more: object) => ({ t: 1, who: 'Saber', di: null, key: '', lbl: 'x', from: '', to: '', ...more }) as unknown as ELogRow
  it('are the days it is on, and nothing between them', () => {
    const r = row({ date: D(14), end: D(20), runs: [[D(14), D(15)], [D(20), D(20)]], wdate: D(23), wend: D(27), wruns: [[D(23), D(23)], [D(27), D(27)]] })
    expect(Array.from({ length: 16 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))).toEqual([14, 15, 20, 23, 27])
    expect(lineRuns(r)).toEqual({ now: [[D(14), D(15)], [D(20), D(20)]], was: [[D(23), D(23)], [D(27), D(27)]] })
  })
  it('a line kept before the runs, and one of a single run, read the same way', () => {
    expect(lineRuns(row({ date: D(14), end: D(20), days: [D(14), D(20)] })).now).toEqual([[D(14), D(14)], [D(20), D(20)]])
    expect(lineRuns(row({ date: D(14), end: D(16), wdate: D(14) }))).toEqual({ now: [[D(14), D(16)]], was: [[D(14), D(14)]] })
    expect(lineRuns(row({ date: null }))).toEqual({ now: [], was: [] })
  })
})
