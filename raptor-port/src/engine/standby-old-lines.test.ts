// @vitest-environment jsdom
/* A FLYING WAVE TURNED INTO SC, AVALON OR BB NO LONGER STARTS ANYBODY'S DAY FROM ITS OLD IN-TIME LINES
   ([SC-OLD-INTIME-LINE], 23 Dec 26). The Scheduler Board's title list only relabels a wave (his 10 Aug 26 ruling), so the
   lines typed above it stay. With the row's R and B empty, crew rest fell through to them and warned from 09:00 for a
   shift starting 12:00. His D2064: an SC MAIN's crew rest is measured to its typed B or rally, and to its START where both
   are blank. The same reading opens the SANS window, the long day, Insights' hours, the "Busy before" note and the bands
   of the day. Read through buildDay / validate, as the app reads it: those hand the reader lines already parsed, so a
   check of the reader alone would pass on a build that still warns. The retitle by the real list: ui/putback-marks.test.tsx. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from './data'
import { INPUTS } from './inputs'
import { SCHED, setSign, setDayApproved, publishALDay, dayDelta, markEdit } from './publish'
import { VCONF } from './rules'
import { validate, workingWarn, officialWarn, workSpan, dayEvents, restIfPlaced, traceOf, restTraceEntries } from './validate'
import { waveWindows, waveInTime } from './events'
import { slotRules, availByWave } from './avail'
import { computeInsights } from './insights'
import { dayOilSpans } from './oil'
import { reportingSortKeys } from './reporting'
import { sortInTimes } from './reorder'
import { SAWAVE, makeStandalone, CURWEEK, setCurWeek } from './waves'
import { emptyWeek, shiftWeekKey } from './weeks-data'
import { stashPut, stashClear } from './weekstash'
import { setSession } from '../state/auth'

const saved = { d: JSON.stringify(DAYS), i: JSON.stringify(INPUTS), book: JSON.stringify(SCHED), v: { ...VCONF }, week: CURWEEK }
const MON = 0, TUE = 1
const h = (hh: number, mm = 0) => hh * 60 + mm
const day = (di: number): any => DAYS[di]
const ac = (p = '', o: any = {}) => ({ p, w: '', rmks: '', area: '', opts: {}, ...o })
const form = (o: any = {}) => ({ cs: 'VL', msn: 'BFM', to: '12:00', ld: '16:00', br: '', rl: '', aircraft: [ac('bane')], ...o })
const wave = (intimes: string[] = [], o: any = {}) => ({ label: 'WAVE 1', night: false, intimes, traffic: [], formations: [form()], ...o })
/* what the board's title list writes (ui/board.ts, the data-wsel change): the kind and its flags, nothing else */
const retitle = (w: any, kind: string | null) => {
  const S = kind ? (SAWAVE as any)[kind] : null
  if (S) Object.assign(w, { standalone: true, kind, noconf: !!S.all, night: kind !== 'sc', label: S.label })
  else { delete w.standalone; delete w.kind; delete w.noconf; w.night = false; w.label = 'WAVE 1' }
  return w
}
const ws = (b: any, di: number, code: string, id = 'bane') => ((((b.byDay || [])[di] || {}).warns || []) as any[]).filter(w => w.code === code && (w.who || []).includes(id))
const rest = (di = TUE) => { validate(); return ws(workingWarn(), di, 'CREW_REST') }
/* Monday's LATE lands 20:00: with the debrief his day ends 22:00, so he is clear at 10:00 on Tuesday */
const lateMonday = () => day(MON).waves.push(wave([], { formations: [form({ cs: 'LATE', to: '19:00', ld: '20:00' })] }))
const put = (w: any, di = TUE) => { day(di).waves.push(w); return w }

beforeEach(() => {
  Object.assign(VCONF, { briefLead: 140, step: 60, dekit: 30, reportLead: 180, debrief: 120, crewRest: 720, longDay: 720, maxRun: 6 })
  DAYS.forEach((d: any) => Object.assign(d, { waves: [], sims: { amt: [], oft: [] }, ground: [], allhands: [], dutywaves: [] }))
  INPUTS.splice(0); Object.assign(SCHED, { orig: {}, cur: {}, als: [], pending: {}, changes: {}, added: {}, dayOK: {}, sign: {}, signBind: {}, retired: {}, correcting: {}, drafts: {}, curDraft: {} })
  setSession({ user: 'ad', role: 'admin' } as any)
})
afterEach(() => {
  stashClear(); setCurWeek(saved.week)
  DAYS.splice(0, DAYS.length, ...JSON.parse(saved.d)); INPUTS.splice(0, INPUTS.length, ...JSON.parse(saved.i))
  Object.keys(SCHED).forEach(k => delete (SCHED as any)[k]); Object.assign(SCHED, JSON.parse(saved.book)); Object.assign(VCONF, saved.v)
  validate(); setSession(null)
})

describe('crew rest on a wave turned SC, its old line still above it (D2064)', () => {
  for (const line of ['09:00 IN TIME', 'VL IN TIME 09:00']) it(`"${line}", R and B empty: measured to START 12:00`, () => {
    lateMonday(); const w = put(wave([line]))
    expect(rest(), 'the premise: as a flying wave he reports 09:00, one hour short').toHaveLength(1)
    retitle(w, 'sc')
    expect(rest(), 'SC: his day starts at 12:00, two hours after he is clear').toHaveLength(0)
    expect(w.intimes, 'the line itself is kept').toEqual([line])
    retitle(w, null)
    expect(rest(), 'an ordinary title back: the line counts again').toHaveLength(1)
  })
  it('a typed B or a typed R starts his day, as before', () => {
    lateMonday(); const w = retitle(put(wave(['06:00 IN TIME'])), 'sc'), f = w.formations[0]
    f.br = '09:30'
    expect(rest()[0].msg).toContain('in-time 09:30: ')
    f.br = ''; f.rl = '09:15'
    expect(rest()[0].msg).toContain('rally 09:15: ')
  })
  it('a line later than START moves nothing', () => {
    lateMonday(); const w = retitle(put(wave(['13:00 IN TIME'])), 'sc')
    w.formations[0].to = '09:00'
    expect(rest()[0].msg).toContain('starts 09:00')
    expect(dayEvents(TUE, 'bane')[0].report).toBe(h(9))
  })
  for (const kind of ['avalon', 'bb']) it(`${kind}: a row ticked to fly, boxes empty, is measured to START; a typed B is its report`, () => {
    lateMonday(); const w = retitle(put(wave(['09:00 IN TIME'])), kind), f = w.formations[0]
    f.aircraft[0].fly = true
    expect(rest()).toHaveLength(0)
    f.br = '09:30'
    expect(rest()[0].msg).toContain('in-time 09:30: ')
  })
})

describe('what else the same time opened', () => {
  it('the long day and Insights\' hours run from START', () => {
    const w = put(wave(['03:00 IN TIME'])); w.formations[0].to = '08:00'
    retitle(w, 'sc'); validate()
    expect(workSpan(dayEvents(TUE, 'bane'))).toMatchObject({ s: h(8), span: h(8) })
    expect(ws(workingWarn(), TUE, 'LONGDAY'), '13 hours from 03:00, 8 from 08:00').toHaveLength(0)
    expect(computeInsights().hours.find((x: any) => x.id === 'bane')!.mins).toBe(h(8))
  })
  it('no "Busy before" note for what stands between the old line and START', () => {
    retitle(put(wave(['09:00 IN TIME'])), 'sc'); day(TUE).ground.push({ prog: 'MTG', str: '10:00', end: '11:00', who: 'bane' }); validate()
    expect(ws(workingWarn(), TUE, 'SC_INTIME')).toHaveLength(0)
    day(TUE).waves[0].formations[0].br = '09:00'; validate()
    expect(ws(workingWarn(), TUE, 'SC_INTIME'), 'a typed B 09:00 raises it, as before').toHaveLength(1)
  })
  it('the crew list judges SANS from START', () => {
    const w = put(wave(['09:00 IN TIME']))
    expect(slotRules(`${TUE}.0.0.0.p`).sansStart, 'the premise').toBe(h(9))
    retitle(w, 'sc')
    expect(slotRules(`${TUE}.0.0.0.p`).sansStart).toBe(h(12))
    w.formations[0].br = '09:30'
    expect(slotRules(`${TUE}.0.0.0.p`).sansStart).toBe(h(9, 30))
  })
  it('the question before a drop measures from START too', () => {
    lateMonday(); const w = put(wave(['09:00 IN TIME'])); w.formations[0].aircraft[0].p = 'ignite'; validate()
    const seat = `${TUE}.0.0.0.w`
    expect(restIfPlaced('bane', seat), 'the premise: short of rest behind the man already there').toMatchObject({ dir: 'back' })
    retitle(w, 'sc'); validate()
    expect(restIfPlaced('bane', seat)).toBeNull()
  })
  it('OIL is as it was: START to END', () => {
    retitle(put(wave(['09:00 IN TIME'])), 'sc')
    expect(dayOilSpans(day(TUE)).bane).toEqual([[h(12), h(16)]])
  })
})

describe('the bands of the day', () => {
  const bands = () => waveWindows(day(TUE)).map((w: any) => [w.label, w.s, w.e])
  const two = (line: string) => { put(wave(['05:00 IN TIME'], { formations: [form({ to: '07:00', ld: '08:00' })] })); return put(wave([line], { label: 'WAVE 2' })) }
  it('the first wave\'s band ends at the SC wave\'s START, not at its old line', () => {
    const w = two('09:00 IN TIME')
    expect(bands()[0], 'the premise').toEqual(['WAVE 1', 0, h(9)])
    retitle(w, 'sc')
    expect(bands()).toEqual([['WAVE 1', 0, h(12)], ['SC', h(12), 1440]])
    expect(availByWave(day(TUE)).wins.map((w: any) => w.s), 'and the free-crew strip is drawn on those bands').toEqual([0, h(12)])
  })
  it('a line later than START does not move it either', () => {
    retitle(two('13:00 IN TIME'), 'sc')
    expect(bands()[1]).toEqual(['SC', h(12), 1440])
  })
  it('every formation taken off, or cancelled: the old line opens no band', () => {
    const w = retitle(two('09:00 IN TIME'), 'sc')
    w.formations[0].cx = 'WX'
    expect(waveInTime(w), 'cancelled: its START, as for a wave with no lines').toBe(h(12))
    w.formations = []
    expect(waveInTime(w)).toBeNull()
    expect(bands()).toEqual([['WAVE 1', 0, 1440]])
    retitle(w, null)
    expect(waveInTime(w), 'an ordinary wave with no formation left still reads its line').toBe(h(9))
  })
  it('an R or a B typed on an SC, AVALON or BB row moves no band', () => {
    for (const kind of ['sc', 'avalon', 'bb']) {
      const w: any = makeStandalone(kind); w.formations.length = 1
      Object.assign(w.formations[0], { to: '12:00', ld: '16:00', rl: '10:00', br: '10:30' })
      expect(waveInTime(w), kind).toBe(h(12))
    }
  })
})

describe('the lines stay lines', () => {
  it('D4425: hidden there, so no sort moves them; a flying wave\'s are sorted', () => {
    const typed = ['11:00 IN TIME', 'WX/NOTAMS', '09:00 IN TIME'], w = put(wave(typed.slice()))
    retitle(w, 'sc'); expect(sortInTimes(TUE, 0)).toBe(false); expect(w.intimes).toEqual(typed)
    delete w.standalone; delete w.kind
    expect(reportingSortKeys(w)).toEqual([h(11), null, h(9)]); expect(sortInTimes(TUE, 0)).toBe(true)
    expect(w.intimes).toEqual(['09:00 IN TIME', '11:00 IN TIME', 'WX/NOTAMS'])
  })
})

describe('across the week\'s edge', () => {
  const WK = '03/08/2026', NEXT = shiftWeekKey(WK, 1), PREV = shiftWeekKey(WK, -1)
  beforeEach(() => { stashClear(); setCurWeek(WK); DAYS.splice(0, DAYS.length, ...emptyWeek(WK).days) })
  it('Sunday draws no "breaks Monday" mark from the old line of next Monday\'s SC wave', () => {
    day(6).waves.push(wave([], { formations: [form({ cs: 'LATE', to: '19:00', ld: '20:00' })] }))
    const next: any[] = emptyWeek(NEXT).days, w = wave(['09:00 IN TIME']); next[0].waves = [w]
    stashPut(NEXT, JSON.stringify({ d: next })); validate()
    expect(restTraceEntries(traceOf(6, 'bane')), 'the premise').toHaveLength(1)
    retitle(w, 'sc'); stashPut(NEXT, JSON.stringify({ d: next })); validate()
    expect(restTraceEntries(traceOf(6, 'bane'))).toHaveLength(0)
  })
  it('Monday is still measured from the END of last Sunday\'s SC wave', () => {
    const prev: any[] = emptyWeek(PREV).days
    prev[6].waves = [retitle(wave(['09:00 IN TIME'], { formations: [form({ to: '14:00', ld: '22:00' })] }), 'sc')]
    stashPut(PREV, JSON.stringify({ d: prev }))
    day(0).waves.push(wave(['09:00 IN TIME']))
    expect(rest(0)[0].msg).toContain('22:00')
  })
})

describe('a published day', () => {
  const sign = () => { setSign(TUE, 'cur', 'ignite'); setSign(TUE, 'sked', 'bane'); setSign(TUE, 'plan', 'stiff'); setSign(TUE, 'appr', 'pump') }
  it('keeps the warning it went out with until the new title goes out', () => {
    lateMonday(); const w = put(wave(['09:00 IN TIME']))
    validate(); sign(); setDayApproved(TUE, true); validate()
    expect(ws(officialWarn(), TUE, 'CREW_REST'), 'the premise').toHaveLength(1)
    retitle(w, 'sc'); markEdit(`wl:${TUE}.0`, 'WAVE 1', 'SC'); validate()
    expect(dayDelta(TUE).length).toBeGreaterThan(0)
    expect(ws(officialWarn(), TUE, 'CREW_REST'), 'still out as a flying wave').toHaveLength(1)
    expect(ws(workingWarn(), TUE, 'CREW_REST')).toHaveLength(0)
    sign(); publishALDay(TUE); validate()
    expect(dayDelta(TUE)).toEqual([])
    expect(ws(officialWarn(), TUE, 'CREW_REST')).toHaveLength(0)
  })
})
