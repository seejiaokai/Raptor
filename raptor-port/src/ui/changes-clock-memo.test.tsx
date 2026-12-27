// @vitest-environment jsdom
/* THE HISTORY CLOCK IS PAID FOR ONCE (changesmodel.ts chgDayHasLines). Every day heading asks, on every draw, whether its
   day holds any line of the change history; the answer is worked out once and kept until the history or the week moves,
   however many headings ask. Counted in reads, not milliseconds, so the test is not at the mercy of the machine. It reads
   no sign-off box either: S5 of chat 352's fix read found the old count reading all seven days' boxes on every heading,
   about 45% of a week's paint (that count is out: his D4585).
   And the kept answer is never another history's: a squadron change puts another history in place, which can hold as many
   lines under the same numbers. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import * as log from '../engine/editlog'
import * as pub from '../engine/publish'
import { CURWEEK } from '../engine/waves'
import { setPage } from '../state/view'
import { notify, writeText } from '../state/store'
import { chgDayHasLines } from './changesmodel'
import { dayStatHTML } from './html'
import { writeSign } from './oilsign'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => { DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0)) })
useMsqWorld()
beforeEach(() => { signInAs('saber'); setPage('editsched') })
afterEach(() => { vi.restoreAllMocks() })

const { ELOG } = log
const DI = [0, 1, 2, 3, 4, 5, 6], MON = 0, TUE = 1, THU = 3, FRI = 4
const iso = (di: number) => log.weekDates(CURWEEK)[di]!
const start = (di: number, at: string) => { expect(writeText(`ap:${di}.0.str`, at)).toBe(true) }
/* one repaint of Edit Schedule, each heading in its own read pass (ui/html.ts dayHTML opens one per day): the days whose
   heading wears the clock */
const paint = (days = DI) => days.filter(di => pub.publishReadPass(() => dayStatHTML(di, true)).includes('dhist'))
const clocks = () => DI.filter(chgDayHasLines)

describe('the History clock: worked out once for the whole week', () => {
  it('a repaint with nothing changed reads no line; one after a change reads the history once, for seven headings as for one', () => {
    start(TUE, '06:10'); start(FRI, '07:11')
    expect(paint(), 'the answer warm').toEqual([TUE, FRI])
    /* what every reading of a line's days goes through */
    const read = vi.spyOn(log, 'rowTouches')
    notify(); expect(paint()).toEqual([TUE, FRI])
    expect(read, 'nothing changed').toHaveBeenCalledTimes(0)
    /* the same history, unread, for one heading and then for the week: other line objects, as a load puts there */
    start(THU, '08:12')
    const again = () => { ELOG.rows = ELOG.rows.map(r => ({ ...r })); read.mockClear() }
    again(); expect(paint([MON])).toEqual([])
    const once = read.mock.calls.length
    expect(once, 'the history is read for it').toBeGreaterThan(0)
    again(); expect(paint()).toEqual([TUE, THU, FRI])
    expect(read, 'the whole week costs what one heading cost').toHaveBeenCalledTimes(once)
  })
  it('it reads no sign-off box, on a week signed, after a change either', () => {
    for (const di of DI) for (const r of pub.SIGN_ROLES as any[]) writeSign(di, r[0], PID.saber)
    expect(DI.filter(di => Object.values(pub.signShown(di)).some(Boolean)).length, 'days with a box showing a name').toBeGreaterThan(0)
    const box = vi.spyOn(pub, 'signShown')
    start(FRI, '07:11'); box.mockClear()
    expect(clocks()).toContain(FRI)
    expect(box).toHaveBeenCalledTimes(0)
  })
})

describe('the History clock follows the history that is loaded', () => {
  it('another one in its place, as long and with the same next number: its days, never the last one\'s', () => {
    start(FRI, '07:11')
    expect([clocks(), paint()]).toEqual([[FRI], [FRI]])
    const was = ELOG.rows, k = [was.length, ELOG.next]
    ELOG.rows = was.map(r => ({ ...r, di: TUE, date: iso(TUE) }))
    expect([ELOG.rows.length, ELOG.next], 'the premise').toEqual(k)
    expect([clocks(), paint()]).toEqual([[TUE], [TUE]])
    ELOG.rows = was
    expect(clocks(), 'and back').toEqual([FRI])
  })
})
