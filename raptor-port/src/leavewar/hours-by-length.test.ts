// A LEAVE WITH SET HOURS COUNTS BY ITS LENGTH ([LW-HOURS-BY-LENGTH] — his D2968, answered Q12 A: D3031 on the day-window
// branch): six hours or less a half day (0.5), more than six a whole day (1), exactly six a half; a half day counts as the
// morning or the afternoon by the side of noon its middle falls on — as a medical with set hours has counted since his
// rule of 17 Aug 26 (absences.ts medRowPortion, whose body a leave across noon now shares).
//
// Until this build such a leave counted by the halves it touched: 10:00–14:00, four hours across noon, was a whole day —
// on the box, off the balance and out of the manning.
//
// The first block is the new rule, with his numbers (each line that failed before the change says so). The second is what
// must NOT move — the presets, a leave wholly inside one half (open, put to him), a medical's own readings, the other
// kinds, and how two short leaves in one half are charged together (open, put to him — the brief's point 3): every line of
// it passes on the code as it stood before the change (run against it — the bug-check order's §8, point 7). The third is
// through the real inputs door.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { contribsOfInput, inputWindow, medRowPortion, rowPortion } from './absences'
import { AM, FULL, PM, barsWrite, dayView, forbiddenPair, type Contrib, type DayView } from './engine/dayview'
import { freeHalfBeside } from './ui/matrixrowparts'
import { INPUTS, holds } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { initStore as raptorInitStore, writeInputs } from '../state/store'
import { setMe, setSession } from '../state/auth'
import { projectPeople } from './state/raptorRoster'
import { getState, initStore as lwInitStore, lwHistInit, recordsAt, setBidState, setCell, setPeople, setRole } from './state/store'
import { memoryBackend } from './state/storage'
import { dayPanelData } from './state/daypanel'
import { wireLeaveWarSync } from './sync'
import { _resetTimeline } from '../undo/timeline'
import { installGlobalUndo } from '../state/undo-wire'

const hm = (h: number, m = 0) => h * 60 + m
/* Ranger is the member's callsign; his person record is `bane`. Tue 8 Dec 26 is an ordinary working day. */
const DAY = '2026-12-08'
let seq = 0
const row = (o: Record<string, unknown>) => ({ iid: `h${++seq}`, person: 'bane', date: 'Dec 8', yr: 2026, allday: true, ...o })
const hours = (type: string, s: number, e: number, o: Record<string, unknown> = {}) => row({ type, allday: false, s, e, ...o })
const on = (date: string, ...rows: Array<Record<string, unknown>>): Contrib[] =>
  rows.flatMap(r => contribsOfInput(r as never)).filter(([d]) => d === date).map(([, c]) => c)
const view = (...rows: Array<Record<string, unknown>>): DayView => dayView(on(DAY, ...rows))
const charged = (v: DayView) => v.charges.reduce((n, c) => n + c.amount, 0)
/** what the day reads for ONE leave: its box's notation, the days it takes off the balance, the half charged, the manning */
const reads = (v: DayView) => ({ code: v.code, charged: charged(v), half: v.charges.length === 1 ? v.charges[0]!.half ?? 'both' : 'several', away: v.away })

describe('a leave with set hours counts by its length (his D2968, answered Q12 A)', () => {
  it('Ranger, LL 10:00–14:00 on Tue 8 Dec: half a day, the morning — its middle is 12:00 (WAS a whole day)', () => {
    expect(reads(view(hours('LL', hm(10), hm(14))))).toEqual({ code: '*LL', charged: 0.5, half: 'am', away: 0.5 })
    expect(rowPortion(hours('LL', hm(10), hm(14)) as never)).toBe('am')
  })
  it('08:00–14:00, six hours exactly: a half, the morning (WAS a whole day)', () => {
    expect(reads(view(hours('LL', hm(8), hm(14))))).toEqual({ code: '*LL', charged: 0.5, half: 'am', away: 0.5 })
  })
  it('08:00–14:01, a minute over six hours: a whole day', () => {
    expect(reads(view(hours('LL', hm(8), hm(14, 1))))).toEqual({ code: 'LL', charged: 1, half: 'both', away: 1 })
  })
  it('13:00–18:00: a half, the afternoon', () => {
    expect(reads(view(hours('LL', hm(13), hm(18))))).toEqual({ code: 'LL*', charged: 0.5, half: 'pm', away: 0.5 })
  })
  it('11:00–17:00, six hours with its middle at 14:00: a half, the afternoon (WAS a whole day)', () => {
    expect(reads(view(hours('LL', hm(11), hm(17))))).toEqual({ code: 'LL*', charged: 0.5, half: 'pm', away: 0.5 })
  })
  it('00:00–23:59: a whole day', () => {
    expect(reads(view(hours('LL', 0, hm(23, 59))))).toEqual({ code: 'LL', charged: 1, half: 'both', away: 1 })
  })
  it('every kind of leave reads the same way, OIL taken included (OL, OIL, CCL 10:00–14:00 — WAS a whole day each)', () => {
    for (const t of ['OL', 'OIL', 'CCL']) expect(reads(view(hours(t, hm(10), hm(14)))), t).toMatchObject({ charged: 0.5, half: 'am', away: 0.5 })
  })
  it('it no longer continues the run of whole LL / OL days (the 14-day run reads whole days only) — WAS counted in the run', () => {
    expect(view(hours('LL', hm(10), hm(14))).annualFull).toBe(false)
    expect(view(hours('LL', hm(8), hm(14, 1))).annualFull).toBe(true)
  })

  /* A READING PUT TO HIM (chat 226's scenario design — the agent's reading, READING D3031, not his ruling): a middle at exactly 12:00
     counts as the MORNING, as a medical's does (the same body), though his noon rule gives 12:00 itself to the afternoon. */
  it('a middle at exactly 12:00 counts as the morning, as a medical\'s does; a minute later, the afternoon', () => {
    expect(rowPortion(hours('LL', hm(10), hm(14)) as never)).toBe('am')
    expect(medRowPortion(hours('ATT C', hm(10), hm(14)) as never)).toBe('am')
    expect(rowPortion(hours('LL', hm(10), hm(14, 1)) as never)).toBe('pm')
    expect(medRowPortion(hours('ATT C', hm(10), hm(14, 1)) as never)).toBe('pm')
  })

  /* THE REAL HOURS STILL DECIDE EVERY CLASH (his 20 Sep 26 rule — "judge on real times"), as a medical's do */
  it('LL 10:00–14:00 is drawn as a morning yet still refuses an afternoon bid, by its real hours — as an OML 09:00–14:00 does', () => {
    const ll = on(DAY, hours('LL', hm(10), hm(14)))[0]!
    const oml = on(DAY, hours('OML', hm(9), hm(14)))[0]!
    const pmBid: Contrib = { id: 'bid', kind: 'request', code: 'LL', win: PM, state: 'pending' }
    expect(ll.win).toEqual(AM)
    expect(ll.wins).toEqual([[hm(10), hm(14)]])
    expect(barsWrite(pmBid, ll)).toBe(true)
    expect(barsWrite(pmBid, oml)).toBe(true)
    /* …and neither half of that day is offered as free, for the leave as for the medical */
    expect(freeHalfBeside(dayView([ll]))).toBeNull()
    expect(freeHalfBeside(dayView([oml]))).toBeNull()
  })
  it('a leave that ends by noon leaves the afternoon free, and one after 14:00 does not clash with it', () => {
    const early = on(DAY, hours('LL', hm(8), hm(10)))[0]!
    expect(freeHalfBeside(dayView([early]))).toBe('pm')
    const late = on(DAY, hours('OL', hm(14), hm(16)))[0]!
    expect(forbiddenPair(on(DAY, hours('LL', hm(10), hm(14)))[0]!, late)).toBe(false)
    expect(forbiddenPair(on(DAY, hours('LL', hm(10), hm(14, 30)))[0]!, late)).toBe(true)
  })
})

describe('left as it is — written and run before the change', () => {
  it('whole day, AM and PM presets of a leave', () => {
    expect(reads(view(row({ type: 'LL' })))).toEqual({ code: 'LL', charged: 1, half: 'both', away: 1 })
    expect(reads(view(row({ type: 'LL', allday: false, half: 'am', s: 0, e: 720 })))).toEqual({ code: '*LL', charged: 0.5, half: 'am', away: 0.5 })
    expect(reads(view(row({ type: 'LL', allday: false, half: 'pm', s: 721, e: 1439 })))).toEqual({ code: 'LL*', charged: 0.5, half: 'pm', away: 0.5 })
    expect(inputWindow(row({ type: 'LL' }) as never)).toEqual({ win: FULL, tail: null })
    expect(inputWindow(row({ type: 'LL', allday: false, half: 'am', s: 0, e: 720 }) as never)).toEqual({ win: AM, tail: null })
    expect(inputWindow(row({ type: 'LL', allday: false, half: 'pm', s: 721, e: 1439 }) as never)).toEqual({ win: PM, tail: null })
    /* a preset wins over whatever hours ride with it */
    expect(rowPortion(row({ type: 'LL', allday: false, half: 'pm', s: hm(8), e: hm(9) }) as never)).toBe('pm')
  })
  it('a thin leave row with neither flag nor times fails closed to the whole day', () => {
    expect(rowPortion({ iid: 't1', person: 'bane', date: 'Dec 8', yr: 2026, type: 'LL' } as never)).toBe('full')
    expect(reads(dayView(on(DAY, { iid: 't2', person: 'bane', date: 'Dec 8', yr: 2026, type: 'LL' })))).toEqual({ code: 'LL', charged: 1, half: 'both', away: 1 })
    expect(rowPortion({ iid: 't3', person: 'bane', date: 'Dec 8', yr: 2026, type: 'LL', allday: false, s: hm(10) } as never)).toBe('full')
  })
  it('a short leave wholly in one half was half a day and stays so (08:00–10:00 the morning, 14:00–16:00 the afternoon)', () => {
    expect(reads(view(hours('LL', hm(8), hm(10))))).toEqual({ code: '*LL', charged: 0.5, half: 'am', away: 0.5 })
    expect(reads(view(hours('LL', hm(14), hm(16))))).toEqual({ code: 'LL*', charged: 0.5, half: 'pm', away: 0.5 })
  })
  /* OPEN, PUT TO HIM (chat 226 — the builder's finding; the scenario design's reading 1 asked for a whole day here, and it
     is NOT built): a leave wholly inside one half stays that half, whatever its length. By its length alone 12:30–19:00
     (six and a half hours) would be a whole day, as a medical of those hours is — and so would the piece the app itself
     keeps when a medical cuts a whole-day leave ("keep leave from 2pm", owner, 20 Sep 26): 14:00–23:59 would take a whole
     day off his balance beside the medical's morning, against scenarios-bughunt.test.ts "straddling noon" ("the leave
     pays its own afternoon"). Until he answers (READING D3031), only a leave ACROSS noon changes. */
  it('a leave wholly inside one half stays that half, however long: 12:30–19:00 the afternoon, 05:00–12:00 the morning — half a day each', () => {
    expect(reads(view(hours('LL', hm(12, 30), hm(19))))).toEqual({ code: 'LL*', charged: 0.5, half: 'pm', away: 0.5 })
    expect(reads(view(hours('LL', hm(5), hm(12))))).toEqual({ code: '*LL', charged: 0.5, half: 'am', away: 0.5 })
    expect(reads(view(hours('LL', hm(14), hm(23, 59))))).toEqual({ code: 'LL*', charged: 0.5, half: 'pm', away: 0.5 })
    expect(inputWindow(hours('LL', hm(12, 30), hm(19)) as never)).toEqual({ win: [hm(12, 30), hm(19)], tail: null })
    /* …where a medical of the same hours is a whole day, as it was */
    expect(inputWindow(hours('ATT C', hm(12, 30), hm(19)) as never).win).toEqual(FULL)
  })
  it('a leave that starts at exactly 12:00 sits in the afternoon (his noon rule, 20 Sep 26): 12:00–18:01 half a day', () => {
    expect(reads(view(hours('LL', hm(12), hm(18, 1))))).toEqual({ code: 'LL*', charged: 0.5, half: 'pm', away: 0.5 })
    expect(reads(view(hours('LL', hm(12), hm(14))))).toEqual({ code: 'LL*', charged: 0.5, half: 'pm', away: 0.5 })
  })
  it('an overnight leave counts on its first day as it did — 20:00–04:00 and 22:00–02:00 half a day, the afternoon — and its tail only clashes on the next', () => {
    const r = hours('LL', hm(20), hm(4))
    expect(reads(view(r))).toEqual({ code: 'LL*', charged: 0.5, half: 'pm', away: 0.5 })
    expect(inputWindow(r as never)).toEqual({ win: [hm(20), 1439], tail: [0, hm(4)] })
    const next = on('2026-12-09', r)
    expect(next).toHaveLength(1)
    expect(next[0]).toMatchObject({ spill: true, win: [0, hm(4)] })
    expect(dayView(next)).toMatchObject({ code: null, away: 0, charges: [] })
    expect(reads(view(hours('LL', hm(22), hm(2))))).toEqual({ code: 'LL*', charged: 0.5, half: 'pm', away: 0.5 })
    /* one from the morning into the next day is across noon and longer than six hours: the whole day, as it was */
    expect(reads(view(hours('LL', hm(8), hm(2))))).toEqual({ code: 'LL', charged: 1, half: 'both', away: 1 })
  })
  it('a short leave\'s window is its typed hours alone, as it was (08:00–10:00)', () => {
    expect(inputWindow(hours('LL', hm(8), hm(10)) as never)).toEqual({ win: [hm(8), hm(10)], tail: null })
    expect(on(DAY, hours('LL', hm(8), hm(10)))[0]!.wins).toBeUndefined()
  })
  it('a medical with set hours: every reading it had (the six-hour rule, his 17 Aug 26)', () => {
    const med = (s: number, e: number, t = 'ATT C') => inputWindow(hours(t, s, e) as never)
    expect(med(hm(14), hm(16))).toEqual({ win: PM, real: [hm(14), hm(16)], tail: null })
    expect(med(hm(9), hm(14))).toEqual({ win: AM, real: [hm(9), hm(14)], tail: null })
    expect(med(hm(10), hm(14))).toEqual({ win: AM, real: [hm(10), hm(14)], tail: null })
    expect(med(hm(8), hm(14))).toEqual({ win: AM, real: [hm(8), hm(14)], tail: null })
    expect(med(hm(8), hm(14, 1))).toEqual({ win: FULL, real: [hm(8), hm(14, 1)], tail: null })
    expect(med(hm(8), hm(17))).toEqual({ win: FULL, real: [hm(8), hm(17)], tail: null })
    expect(med(hm(12, 30), hm(19))).toEqual({ win: FULL, real: [hm(12, 30), hm(19)], tail: null })
    expect(med(hm(12), hm(18, 1))).toEqual({ win: PM, real: [721, hm(18, 1)], tail: null })
    expect(med(hm(20), hm(2), 'HL')).toEqual({ win: PM, real: [hm(20), 1439], tail: [0, hm(2)] })
    /* typed hours of 00:00–12:00 with no AM preset are twelve hours: a whole day */
    expect(med(0, 720)).toEqual({ win: FULL, real: [0, 720], tail: null })
    expect(medRowPortion(row({ type: 'OML' }) as never)).toBe('full')
    expect(medRowPortion(row({ type: 'OML', allday: false, half: 'am', s: 0, e: 720 }) as never)).toBe('am')
    /* its day: a medical is never charged a balance, and counts him out by its half */
    expect(view(hours('OML', hm(9), hm(14)))).toMatchObject({ code: '*OML', away: 0.5, charges: [] })
  })
  it('a course, an overseas duty and a commitment under Unavailable keep their own hours, read by the halves they touch', () => {
    for (const [t, extra] of [['CSE', { acc: 'u' }], ['OD', {}], ['Other', { acc: 'u' }], ['Attach', { acc: 'u' }]] as const) {
      expect(inputWindow(hours(t, hm(10), hm(14), extra) as never), t).toEqual({ win: [hm(10), hm(14)], tail: null })
      expect(view(hours(t, hm(10), hm(14), extra)).away, t).toBe(1)
      expect(view(hours(t, hm(8), hm(10), extra)).away, t).toBe(0.5)
    }
    expect(view(hours('Other', hm(10), hm(14), { acc: 'u' })).code).toBe('OTH')
    expect(view(hours('Other', hm(8), hm(10), { acc: 'u' })).code).toBe('*OTH')
  })

  /* OPEN, PUT TO HIM (the brief's point 3): two short set-hours leaves in the same half are charged ONE half day together
     (his 20 Sep 26 rule: a half is charged once however many leave records share it), by the one covering more of the half,
     a tie to the earlier start. Kept exactly; only how ONE leave's portion is found changed. */
  it('two short leaves in one morning (LL 08:00–09:00 and OL 10:00–11:00): one half day in all, charged to the earlier, no clash', () => {
    const a = hours('LL', hm(8), hm(9)), b = hours('OL', hm(10), hm(11))
    for (const v of [view(a, b), view(b, a)]) {
      expect(v.charges).toEqual([{ counter: 'annual', amount: 0.5, code: 'LL', id: a.iid, half: 'am' }])
      expect(v).toMatchObject({ code: '*LL', away: 0.5, amber: false, mark: '+1' })
      expect(v.main!.id).toBe(a.iid)
    }
  })
  it('…the longer of two in one half pays (CCL 08:00–09:00 beside LL 09:30–11:30), and the pair in the afternoon the same', () => {
    const short = hours('CCL', hm(8), hm(9)), long = hours('LL', hm(9, 30), hm(11, 30))
    expect(view(short, long).charges).toEqual([{ counter: 'annual', amount: 0.5, code: 'LL', id: long.iid, half: 'am' }])
    const p1 = hours('LL', hm(13), hm(14)), p2 = hours('OL', hm(15), hm(16))
    expect(view(p2, p1).charges).toEqual([{ counter: 'annual', amount: 0.5, code: 'LL', id: p1.iid, half: 'pm' }])
    expect(view(p2, p1).main!.id).toBe(p1.iid)
  })
  it('a morning leave and an afternoon leave with set hours: half a day each, a whole day in all', () => {
    const a = hours('LL', hm(8), hm(10)), b = hours('OL', hm(14), hm(16))
    expect(charged(view(a, b))).toBe(1)
    expect(view(a, b)).toMatchObject({ away: 1, amber: false, annualFull: true })
  })
  it('two leaves on overlapping hours clash; back to back they do not', () => {
    expect(view(hours('LL', hm(8), hm(10)), hours('OL', hm(9), hm(11))).amber).toBe(true)
    expect(view(hours('LL', hm(8), hm(10)), hours('OL', hm(10), hm(11))).amber).toBe(false)
  })
})

/* FIX ROUND 1 (the four code reads of pull request 875 — Fable F1, Opus 2): the build let two set-hours leaves whose typed
   hours TOGETHER cross noon and run past six hours cost half a day, where `main` charged a whole one — a leave across noon
   now counts in one half, so nobody was left to pay for the other. READING D3031, put to him by the host: the day's leaves
   counted together by their length. Each line below failed (0.5, away 0.5) before the fix. */
describe('two set-hours leaves that together cross noon and run past six hours are a whole day (READING D3031)', () => {
  const whole = (v: DayView) => ({ charged: charged(v), away: v.away })
  it('LL 06:00–10:00 beside LL 10:00–14:00 — eight hours back to back: a whole day, away the whole day, in the run', () => {
    const a = hours('LL', hm(6), hm(10)), b = hours('LL', hm(10), hm(14))
    for (const v of [view(a, b), view(b, a)]) {
      expect(whole(v)).toEqual({ charged: 1, away: 1 })
      expect(v.annualFull).toBe(true)
      expect(v.amber).toBe(false)
      /* the morning to the one with more of it, the afternoon to the one whose hours run into it */
      expect(v.charges).toEqual(expect.arrayContaining([
        { counter: 'annual', amount: 0.5, code: 'LL', id: a.iid, half: 'am' },
        { counter: 'annual', amount: 0.5, code: 'LL', id: b.iid, half: 'pm' },
      ]))
    }
  })
  it('OL 07:00–09:00 beside LL 09:00–14:00 — seven hours: a whole day, both halves the LL\'s, as on main', () => {
    const ol = hours('OL', hm(7), hm(9)), ll = hours('LL', hm(9), hm(14))
    const v = view(ol, ll)
    expect(whole(v)).toEqual({ charged: 1, away: 1 })
    expect(v.charges).toEqual([{ counter: 'annual', amount: 1, code: 'LL', id: ll.iid }])
  })
  it('LL 00:00–08:59 beside LL 09:00–15:00: a whole day', () => {
    expect(whole(view(hours('LL', 0, hm(8, 59)), hours('LL', hm(9), hm(15))))).toEqual({ charged: 1, away: 1 })
  })
  it('LL 11:00–15:00 beside LL 15:00–18:00 — seven hours: a whole day, the morning to the one whose hours start in it', () => {
    const a = hours('LL', hm(11), hm(15)), b = hours('LL', hm(15), hm(18))
    const v = view(a, b)
    expect(whole(v)).toEqual({ charged: 1, away: 1 })
    expect(v.charges).toEqual(expect.arrayContaining([
      { counter: 'annual', amount: 0.5, code: 'LL', id: a.iid, half: 'am' },
      { counter: 'annual', amount: 0.5, code: 'LL', id: b.iid, half: 'pm' },
    ]))
  })
  it('a CCL beside an LL the same way: the whole day, and not a run of whole LL / OL days', () => {
    const v = view(hours('CCL', hm(6), hm(10)), hours('LL', hm(10), hm(14)))
    expect(whole(v)).toEqual({ charged: 1, away: 1 })
    expect(v.annualFull).toBe(false)
  })
  it('unchanged: one leave of 10:00–14:00 half a day; six hours together across noon (08:00–10:00 + 10:00–14:00) half a day; a short one beside it (08:00–09:00 + 10:00–14:00) half a day', () => {
    expect(whole(view(hours('LL', hm(10), hm(14))))).toEqual({ charged: 0.5, away: 0.5 })
    expect(whole(view(hours('LL', hm(8), hm(10)), hours('LL', hm(10), hm(14))))).toEqual({ charged: 0.5, away: 0.5 })
    expect(whole(view(hours('LL', hm(8), hm(9)), hours('LL', hm(10), hm(14))))).toEqual({ charged: 0.5, away: 0.5 })
  })
  it('unchanged: two leaves both inside one half, however long together (05:00–08:00 + 08:00–12:00; 13:00–17:00 + 17:00–21:00): half a day', () => {
    expect(whole(view(hours('LL', hm(5), hm(8)), hours('LL', hm(8), hm(12))))).toEqual({ charged: 0.5, away: 0.5 })
    expect(whole(view(hours('LL', hm(13), hm(17)), hours('LL', hm(17), hm(21))))).toEqual({ charged: 0.5, away: 0.5 })
  })
})

/* FIX ROUND 1 (Fable F3, Opus 5, Astra 2): of two leaves counted in one half the EARLIER by its typed hours is the day's
   top record — the grid's box — whichever was filed first; before the fix the later one, across noon, stood on top
   because the half it counts in starts at midnight. */
describe('two leaves counted in one half: the earlier by its typed hours is the day\'s box', () => {
  it('LL 08:00–09:00 beside OL 09:00–13:00: the box is the LL, both filing orders (WAS the OL)', () => {
    const ll = hours('LL', hm(8), hm(9)), ol = hours('OL', hm(9), hm(13))
    for (const v of [view(ll, ol), view(ol, ll)]) {
      expect(v.main!.id).toBe(ll.iid)
      expect(v.code).toBe('*LL')
      expect(v.all.map(c => c.id)).toEqual([ll.iid, ol.iid])
      /* the charge is unchanged: the longer of the two pays the half they share */
      expect(v.charges).toEqual([{ counter: 'annual', amount: 0.5, code: 'OL', id: ol.iid, half: 'am' }])
    }
  })
  it('LL 06:00–10:00 beside LL 10:00–14:00: the earlier first; a whole day still stands over a half', () => {
    const a = hours('LL', hm(6), hm(10)), b = hours('LL', hm(10), hm(14))
    expect(view(b, a).all.map(c => c.id)).toEqual([a.iid, b.iid])
    const long = hours('LL', hm(8), hm(17)), bid: Contrib = { id: 'bid', kind: 'request', code: 'OL', win: AM, state: 'refused' }
    expect(dayView([bid, ...on(DAY, long)]).main!.id).toBe(long.iid)
  })
})

describe('through the inputs door', () => {
  const ISNAP = JSON.stringify(INPUTS)
  const toast = HOOKS.toast
  let said: string[] = []
  beforeEach(() => {
    INPUTS.length = 0
    JSON.parse(ISNAP).forEach((r: unknown) => INPUTS.push(r))
    setSession({ user: 'ad', role: 'admin' })
    raptorInitStore()
    lwInitStore(memoryBackend())
    setPeople(projectPeople())
    wireLeaveWarSync()
    _resetTimeline(); lwHistInit(); installGlobalUndo()
    said = []
    HOOKS.toast = (m: unknown) => { said.push(String(m)) }
  })
  afterEach(() => { HOOKS.toast = toast; _resetTimeline(); setSession(null); setMe('bane') })

  let n = 0
  function file(person: string, type: string, date: string, extra: Record<string, unknown> = {}): boolean {
    const r: Record<string, unknown> = { iid: `hd${++n}`, person, type, date, yr: 2026, allday: true, remarks: '', mod: '2026-02-01', ...extra }
    if (r.allday === false) delete r.allday
    return writeInputs(() => { INPUTS.unshift(r) })
  }
  const rowsOf = (person: string, type: string) => INPUTS.filter((r: any) => holds(r, person) && r.type === type)
  it('D4069 — 10:00–14:00 counts as AM but replaces both refused halves by its actual hours', () => {
    setRole('admin')
    for (const code of ['*LL', 'LL*']) {
      expect(setCell('bane', DAY, code)).toBe(true)
      setBidState('bane', DAY, 'refused')
    }
    expect(recordsAt('bane', DAY)).toMatchObject([{ state: 'refused' }, { state: 'refused' }])
    expect(file('bane', 'OL', 'Dec 8', { allday: false, s: hm(10), e: hm(14) })).toBe(true)
    expect(recordsAt('bane', DAY)).toEqual([])
    expect(getState().grid.bane?.[DAY]).toBe('*OL')
  })
  const viewAt = (p: string, d: string): DayView | undefined => (getState().wars.find(w => w.period.start <= d && d <= w.period.end) as any)?.views?.[p]?.[d]

  it('Ranger\'s LL 10:00–14:00 on Tue 8 Dec, filed on the Inputs page: the grid\'s box a morning LL, half a day charged, half a man away (WAS a whole day)', () => {
    expect(file('bane', 'LL', 'Dec 8', { allday: false, s: hm(10), e: hm(14) })).toBe(true)
    expect(getState().grid.bane?.[DAY]).toBe('*LL')
    expect(reads(viewAt('bane', DAY)!)).toEqual({ code: '*LL', charged: 0.5, half: 'am', away: 0.5 })
  })
  it('a second leave over its real hours is still refused (OL 13:00–15:00), one clear of them is taken (OL 14:00–16:00) — two halves, a whole day in all', () => {
    expect(file('bane', 'LL', 'Dec 8', { allday: false, s: hm(10), e: hm(14) })).toBe(true)
    expect(file('bane', 'OL', 'Dec 8', { allday: false, s: hm(13), e: hm(15) })).toBe(false)
    expect(said.some(m => m.includes('already has LL on 8 Dec (10:00–14:00)'))).toBe(true)
    expect(file('bane', 'OL', 'Dec 8', { allday: false, s: hm(14), e: hm(16) })).toBe(true)
    expect(charged(viewAt('bane', DAY)!)).toBe(1)
  })
  it('left as it is: a medical over part of its hours cuts it by its real hours (LL 10:00–14:00, ATT C 13:00–15:00 → LL 10:00–12:00)', () => {
    expect(file('bane', 'LL', 'Dec 8', { allday: false, s: hm(10), e: hm(14) })).toBe(true)
    expect(file('bane', 'ATT C', 'Dec 8', { allday: false, s: hm(13), e: hm(15) })).toBe(true)
    const ll = rowsOf('bane', 'LL')
    expect(ll).toHaveLength(1)
    expect([ll[0].s, ll[0].e, ll[0].half]).toEqual([hm(10), hm(12), undefined])
    expect(charged(viewAt('bane', DAY)!)).toBe(0.5)
  })
  it('left as it is: a medical clear of its hours leaves it whole (LL 10:00–14:00, ATT C 15:00–16:00)', () => {
    expect(file('bane', 'LL', 'Dec 8', { allday: false, s: hm(10), e: hm(14) })).toBe(true)
    expect(file('bane', 'ATT C', 'Dec 8', { allday: false, s: hm(15), e: hm(16) })).toBe(true)
    const ll = rowsOf('bane', 'LL')
    expect([ll[0].s, ll[0].e]).toEqual([hm(10), hm(14)])
  })
  it('left as it is: a whole-day leave cut by a medical of 09:00–14:00 is kept from 14:00', () => {
    expect(file('bane', 'LL', 'Dec 8')).toBe(true)
    expect(file('bane', 'ATT C', 'Dec 8', { allday: false, s: hm(9), e: hm(14) })).toBe(true)
    const ll = rowsOf('bane', 'LL')
    expect(ll).toHaveLength(1)
    expect([ll[0].allday, ll[0].s, ll[0].e, ll[0].half]).toEqual([false, hm(14), 1439, undefined])
  })
  /* …AND IT STILL PAYS ONLY ITS OWN AFTERNOON (owner, 20 Sep 26 — "keep leave from 2pm"): the piece the app keeps,
     14:00–23:59, is nine hours 59 minutes wholly in the afternoon. Counted by its length alone it would take a WHOLE day
     off his balance beside the medical's morning — why a leave wholly inside one half is left as it was (the open
     question above). */
  it('left as it is: the leave the app keeps from 14:00 after a medical of 09:00–14:00 is half a day, beside the medical\'s morning', () => {
    expect(file('bane', 'LL', 'Dec 8')).toBe(true)
    expect(file('bane', 'ATT C', 'Dec 8', { allday: false, s: hm(9), e: hm(14) })).toBe(true)
    const v = viewAt('bane', DAY)!
    expect(v.charges).toEqual([expect.objectContaining({ amount: 0.5, half: 'pm' })])
    expect(v.away).toBe(1)
    expect(v.amber).toBe(false)
    /* a medical preset to the morning still leaves the afternoon PRESET, half a day — as before */
    expect(file('rocky', 'LL', 'Dec 9')).toBe(true)
    expect(file('rocky', 'ATT C', 'Dec 9', { allday: false, half: 'am', s: 0, e: 720 })).toBe(true)
    expect(charged(viewAt('rocky', '2026-12-09')!)).toBe(0.5)
  })

  /* FIX ROUND 1 (Opus 3): the medical's cut said "that leave goes back to the balance" even where the leave cost half a
     day before the cut and half a day after it. The clause stays only where his leave charge on those days fell. */
  it('a medical that cuts a leave without lowering its charge says only that it is cut (LL 10:00–14:00, ATT C 08:00–11:00 → LL 12:01–14:00, half a day both times)', () => {
    expect(file('bane', 'LL', 'Dec 8', { allday: false, s: hm(10), e: hm(14) })).toBe(true)
    expect(charged(viewAt('bane', DAY)!)).toBe(0.5)
    expect(file('bane', 'ATT C', 'Dec 8', { allday: false, s: hm(8), e: hm(11) })).toBe(true)
    expect(charged(viewAt('bane', DAY)!)).toBe(0.5)
    const cut = said.filter(m => m.includes('is cut for the ATT C'))
    expect(cut).toHaveLength(1)
    expect(cut[0]).toMatch(/LL on 8 Dec is cut for the ATT C$/)
    expect(said.join(' ')).not.toContain('goes back to the balance')
  })
  it('…the other way too (ATT C 13:00–15:00 leaves LL 10:00–12:00)', () => {
    expect(file('bane', 'LL', 'Dec 8', { allday: false, s: hm(10), e: hm(14) })).toBe(true)
    expect(file('bane', 'ATT C', 'Dec 8', { allday: false, s: hm(13), e: hm(15) })).toBe(true)
    expect(said.some(m => /LL on 8 Dec is cut for the ATT C$/.test(m))).toBe(true)
    expect(said.join(' ')).not.toContain('goes back to the balance')
  })
  it('left as it is: where the charge falls the sentence keeps its end (a whole-day LL cut to its afternoon; an LL of three days losing its middle day)', () => {
    expect(file('bane', 'LL', 'Dec 8')).toBe(true)
    expect(file('bane', 'ATT C', 'Dec 8', { allday: false, half: 'am', s: 0, e: 720 })).toBe(true)
    expect(said.some(m => /LL on 8 Dec is cut for the ATT C — that leave goes back to the balance$/.test(m))).toBe(true)
    said = []
    expect(file('rocky', 'LL', 'Dec 14', { endDate: 'Dec 16' })).toBe(true)
    expect(file('rocky', 'ATT C', 'Dec 15')).toBe(true)
    expect(said.some(m => /LL on 15 Dec is cut for the ATT C — that leave goes back to the balance$/.test(m))).toBe(true)
  })

  /* FIX ROUND 1, AN OLD FAULT THAT RIDES WITH IT (Opus 6, Fable F4, Astra 3): the day panel's Away line knew a half only by
     the two exact preset windows, so a leave with set hours inside one half read "LL … 1" there while the grid drew a
     morning and the balance took half a day. It reads the engine's own half now. */
  it('the day panel\'s Away line: LL 08:00–11:00 is a morning, half a day; 14:00–16:00 an afternoon; two such days one day in all (WAS "LL", 1 a day)', () => {
    expect(file('bane', 'LL', 'Dec 8', { allday: false, s: hm(8), e: hm(11) })).toBe(true)
    expect(file('rocky', 'LL', 'Dec 8', { allday: false, s: hm(14), e: hm(16) })).toBe(true)
    expect(file('ammo', 'OL', 'Dec 8', { endDate: 'Dec 9', allday: false, s: hm(8), e: hm(11) })).toBe(true)
    const line = (p: string) => dayPanelData(DAY).away.find(a => a.personId === p)
    expect(line('bane')).toMatchObject({ code: '*LL', days: 0.5, from: DAY, to: DAY, state: 'approved' })
    expect(line('rocky')).toMatchObject({ code: 'LL*', days: 0.5 })
    expect(line('ammo')).toMatchObject({ code: '*OL', days: 1, from: DAY, to: '2026-12-09' })
  })
  it('the day panel\'s Away line, left as it is: the presets, a whole day, a leave across noon, and a course or an overseas duty with hours bare', () => {
    expect(file('bane', 'LL', 'Dec 8', { allday: false, half: 'pm', s: 721, e: 1439 })).toBe(true)
    expect(file('rocky', 'LL', 'Dec 8')).toBe(true)
    expect(file('ammo', 'LL', 'Dec 8', { allday: false, s: hm(10), e: hm(14) })).toBe(true)
    expect(file('dj', 'OD', 'Dec 8', { allday: false, s: hm(8), e: hm(11) })).toBe(true)
    const line = (p: string) => dayPanelData(DAY).away.find(a => a.personId === p)
    expect(line('bane')).toMatchObject({ code: 'LL*', days: 0.5 })
    expect(line('rocky')).toMatchObject({ code: 'LL', days: 1 })
    expect(line('ammo')).toMatchObject({ code: '*LL', days: 0.5 })
    expect(line('dj')).toMatchObject({ code: 'OD', days: 1 })
  })
})
