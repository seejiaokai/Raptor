// @vitest-environment jsdom
/* THE THREE NOTES ABOUT HOW AN IN-TIME LINE IS TYPED — no in-time found, more than 8 hours before take-off, not sure
   (D4474) — on the real page and the real board: only schedulers see them (D4476); hiding one takes its red text under the
   lines with it (D4477); on a published day that hide makes nothing pending (D4478), where every other hide still waits
   for the next amendment (D471). The plan: docs/superpowers/plans/2026-12-23-intime-one-rule-plan.md, section 17. */
import { describe, expect, it } from 'vitest'
import { act } from 'react'
import { DAYS } from '../engine/data'
import { dayCurVer, dayDelta, dayDiscardCount, dayPendingItems, dayShownPendCount, daySigned, SCHED, setSign } from '../engine/publish'
import { loadVersionToWorkingCopy } from '../engine/drafts'
import { computeInsights } from '../engine/insights'
import { LINE_NOTES } from '../engine/reporting'
import { validate, workingWarn } from '../engine/validate'
import { schedWrite, SCHED_TYPES } from '../state/sched-commit'
import { notify } from '../state/store'
import { afterSchedMutate, DPREV, DWOPEN, setPage, VWORK, WARNOFF } from '../state/view'
import { boardWarnHTML } from './board'
import { dayInfoHTML, dayPreviewHTML, viewDayHTML } from './html'
import { $, BOARD, PAGES, W, WEEK, AL, board, caret, click, fill, key, leave, publish, schedPage, tick } from './schedpage-testkit'

schedPage()
const NONE = 'RU: no in-time found on In-time line 2. Type a time like 09:00.'
const EARLY = 'VL: in-time 04:00 is more than 8h before take-off 12:40. Check the in-time.'
const UNSURE = 'VL: In-time line 1 has two times. The app uses 10:00, not 09:00. Check the in-time.'
const ORDER = 'VL: in-time 12:00 is later than suggested brief 10:20.'
/* each note, with the two lines that raise it alone */
const THREE: [string, string, string[]][] = [
  ['no in-time found', NONE, ['VL IN TIME 09:00', 'RU IN TIME TBC']],
  ['more than 8 hours before take-off', EARLY, ['VL IN TIME 04:00', 'RU IN TIME 10:00']],
  ['not sure', UNSURE, ['VL IN TIME 10:00 CHANGED TO 09:00', 'RU IN TIME 10:00']],
]
const store = async (...x: string[]) => { await act(async () => { W().intimes = x; validate(); notify() }); await tick() }
const el = (h: string) => { const d = document.createElement('div'); d.innerHTML = h; return d }
const rows = (h: string) => [...el(h).querySelectorAll('.witem,.wln')].map(e => e.textContent!)
const has = (h: string, msg: string) => rows(h).some(t => t.includes(msg))
const note = (r: string) => $(`${r} .intimes[data-intimes="0|0"] [data-reporting-feedback]`).textContent
const openWeek = async () => { await act(async () => { DWOPEN.add(0); notify() }); await tick() }
/* the ✕ or the arrow on the line of the list that says `msg`, on the page itself */
const press = async (r: string, msg: string) => {
  const scope = r === BOARD ? '#schedBoard .wln' : `${WEEK} .witem`
  if (r === WEEK) await openWeek()
  const row = [...document.querySelectorAll(scope)].find(e => e.textContent!.includes(msg)); expect(row, msg).toBeTruthy()
  await click(row!.querySelector('[data-woff]') as HTMLElement)
}
const onView = <T,>(fn: () => T): T => { setPage('viewsched'); DWOPEN.add(0); try { return fn() } finally { setPage('editsched') } }
const issues = (h: string) => +(el(h).querySelector('.daywarn b')!.textContent!.match(/\d+/) || ['0'])[0]
const both = it.each(PAGES)

describe('D4476 only schedulers see the three notes', () => {
  it.each(THREE)('%s: on Edit Schedule and the board, never on View-only Sched, a draft day', async (_n, msg, lines) => {
    await store(...lines); await openWeek()
    expect(rows($(WEEK).outerHTML).some(t => t.includes(msg))).toBe(true); expect(has(boardWarnHTML(0), msg)).toBe(true)
    const h = onView(() => viewDayHTML(0)); expect(has(h, msg)).toBe(false)
    expect(issues(h), 'nor in its count').toBe(issues($(WEEK).outerHTML) - 1)
  })
  it.each(THREE)('%s: nor on a published day, its Working draft, its day window or a look back', async (_n, msg, lines) => {
    await store(...lines); await publish(); const v = dayCurVer(0)
    expect(has(onView(() => viewDayHTML(0)), msg)).toBe(false)
    VWORK.add(0); try { expect(has(onView(() => viewDayHTML(0)), msg)).toBe(false) } finally { VWORK.delete(0) }
    expect(has(onView(() => dayInfoHTML(0)), msg)).toBe(false); expect(has(dayInfoHTML(0), msg), 'the scheduler\'s own').toBe(true)
    DWOPEN.add(0); DPREV.set(0, v as any)
    try { expect(has(dayPreviewHTML(0, v, false), msg)).toBe(false); expect(has(boardWarnHTML(0, true), msg)).toBe(false) } finally { DPREV.delete(0) }
  })
  it('an in-time later than the brief still shows there, draft and published', async () => {
    await store('VL IN TIME 12:00', 'RU IN TIME 10:00'); expect(has(onView(() => viewDayHTML(0)), ORDER)).toBe(true)
    await publish(); expect(has(onView(() => viewDayHTML(0)), ORDER)).toBe(true)
  })
  it('a tap on a line there still finds its own warning: the places in the list are kept', async () => {
    await store('VL IN TIME 04:00', 'RU IN TIME TBC')
    const all = workingWarn().byDay[0].warns, h = el(onView(() => viewDayHTML(0)))
    const seen = [...h.querySelectorAll<HTMLElement>('.witem[data-wix]')].filter(e => e.dataset.wdi === '0'); expect(seen.length).toBeGreaterThan(0)
    for (const e of seen) expect(e.textContent).toContain(all[+e.dataset.wix!].msg.slice(0, 12))
  })
  it('Insights counts what View-only Sched shows', async () => {
    await store('VL IN TIME 04:00', 'RU IN TIME TBC')
    const all = workingWarn().all.filter((w: any) => !w.off), left = all.filter((w: any) => !LINE_NOTES.has(w.code)), I = computeInsights()
    expect(all.length - left.length, 'the day holds two of them').toBe(2)
    expect([I.issues, I.dayStats[0].warns, I.byType.REPORT_EARLY, I.byType.REPORT_UNRESOLVED]).toEqual([left.length, left.filter((w: any) => w.di === 0).length, undefined, undefined])
  })
  it('a note typed since the day was published is not called new, nor one gone called clearing', async () => {
    await store('VL IN TIME 09:00', 'RU IN TIME TBC'); await publish(); await openWeek()
    await store('VL IN TIME 04:00', 'RU IN TIME 10:00'); await openWeek()
    const row = [...document.querySelectorAll(`${WEEK} .witem`)].find(e => e.textContent!.includes(EARLY))!
    expect(row.querySelector('.wsig')).toBeNull(); expect([...document.querySelectorAll(`${WEEK} .witem.gone`)].some(e => e.textContent!.includes('none found'))).toBe(false)
  })
})

describe('D4477 a hidden note takes its red text with it', () => {
  both('%s: gone with the ✕, back with the arrow', async (_n, r) => {
    for (const [, msg, lines] of THREE) {
      await store(...lines); if (r === BOARD) await board(); expect(note(r)).toBe(msg)
      await press(r, msg); expect(note(r), 'hidden').toBe(''); await press(r, msg); expect(note(r), 'flagged again').toBe(msg)
    }
  })
  both('%s: only that note goes, and a time out of order goes the same way (the agent\'s reading)', async (_n, r) => {
    await store('VL IN TIME 12:00', 'RU IN TIME TBC'); if (r === BOARD) await board(); expect(note(r)).toBe(`${ORDER} ${NONE}`)
    await press(r, NONE); expect(note(r)).toBe(ORDER); await press(r, ORDER); expect(note(r)).toBe('')
  })
  both('%s: it stays gone while he types in another line and while he only looks, and is back once it says something else', async (_n, r) => {
    await store('VL IN TIME 09:00', 'RU IN TIME TBC'); if (r === BOARD) await board(); await press(r, NONE)
    const b = (i: number) => $(`${r} [data-itline="0|0|${i}"]`)
    const e = await fill(b(0), 'VL IN TIME 0930'); expect(note(r), 'typing above it').toBe(''); await leave(e); expect(note(r)).toBe('')
    await fill(b(1), 'RU IN TIME'); await key(caret(), 'Escape'); expect(note(r), 'typed and taken back').toBe('')
    const f = await fill(b(1), 'RU IN TIME 0400'); await leave(f); expect(note(r)).toBe('RU: in-time 04:00 is more than 8h before take-off 13:40. Check the in-time.')
  })
})

describe('D4479 a note hidden on TBC never hides a slip typed there later', () => {
  const SLIP = 'RU: the app can’t read the time on In-time line 2. Type a time like 09:00.'
  /* one the reader tells at once, one that waits for the box to be left */
  for (const slip of ['RU IN TIME 07:0', 'RU IN TIME 7PM']) both('%s: ' + slip, async (_n, r) => {
    await store('VL IN TIME 09:00', 'RU IN TIME TBC'); if (r === BOARD) await board(); await press(r, NONE); expect(note(r)).toBe('')
    const b = $(`${r} [data-itline="0|0|1"]`)
    await leave(await fill(b, slip)); expect(note(r)).toBe(SLIP); expect(workingWarn().byDay[0].warns.filter((w: any) => w.msg === SLIP).map((w: any) => !!w.off)).toEqual([false])
    /* back to TBC, and its own hide still stands; the slip's note hides by itself */
    await leave(await fill($(`${r} [data-itline="0|0|1"]`), 'RU IN TIME TBC')); expect(note(r), 'TBC again').toBe('')
    await leave(await fill($(`${r} [data-itline="0|0|1"]`), slip)); await press(r, SLIP); expect(note(r), 'hidden too').toBe('')
  })
})

describe('D4477 the same words in two waves are two notes, each with its own ✕', () => {
  /* the day's second wave flies an RU too, its line 2 worded as the first wave's */
  const note2 = (r: string) => $(`${r} .intimes[data-intimes="0|1"] [data-reporting-feedback]`).textContent
  const twin = async (one: string[], two: string[]) => {
    await act(async () => { W(1).formations[0].cs = 'RU'; W(1).formations[0].to = '19:40'; W(1).intimes = two }); await store(...one)
  }
  const TBC = ['VL IN TIME 09:00', 'RU IN TIME TBC'], TBC2 = ['MASS BRIEF 17:00', 'RU IN TIME TBC']
  const told = () => workingWarn().byDay[0].warns.filter((w: any) => w.msg === NONE)
  both('%s: one line a wave in the list, and a hide takes the red text of its own wave alone', async (_n, r) => {
    await twin(TBC, TBC2); if (r === BOARD) await board()
    expect(told().map((w: any) => w.key)).toEqual(['it:0.0', 'it:0.1']); expect([note(r), note2(r)]).toEqual([NONE, NONE])
    await press(r, NONE); expect([note(r), note2(r)], 'the first wave alone').toEqual(['', NONE]); expect(told().map((w: any) => !!w.off)).toEqual([true, false])
    await press(r, NONE); expect([note(r), note2(r)], 'flagged again').toEqual([NONE, NONE])
  })
  it('one typed later in the other wave is told, not hidden before anyone has read it', async () => {
    await twin(TBC, ['MASS BRIEF 17:00']); await press(WEEK, NONE); expect(told().map((w: any) => !!w.off)).toEqual([true])
    await twin(TBC, TBC2); expect([note(WEEK), note2(WEEK)]).toEqual(['', NONE]); expect(told().map((w: any) => !!w.off)).toEqual([true, false])
  })
  it('the hide keeps to its wave when the two change places', async () => {
    await twin(TBC, TBC2); await press(WEEK, NONE)
    await act(async () => { const ws = DAYS[0].waves as any[], a = ws[0]; ws[0] = ws[1]; ws[1] = a; validate(); notify() }); await tick()
    expect([note(WEEK), note2(WEEK)]).toEqual([NONE, '']); expect(told().map((w: any) => !!w.off)).toEqual([false, true])
  })
  it('on a published day neither makes anything pending', async () => {
    await twin(TBC, TBC2); await publish(); expect(dayDelta(0)).toEqual([]); await press(WEEK, NONE)
    expect([note(WEEK), note2(WEEK)]).toEqual(['', NONE]); expect(dayDelta(0)).toEqual([]); expect(dayShownPendCount(0)).toBe(0)
  })
})

describe('D4478 on a published day hiding one of the three makes nothing pending', () => {
  const quiet = () => { expect(dayDelta(0)).toEqual([]); expect(dayPendingItems(0)).toEqual([]); expect(dayShownPendCount(0)).toBe(0); expect(dayDiscardCount(0)).toBe(0) }
  const four = () => act(async () => { setSign(0, 'cur', 'ignite'); setSign(0, 'sked', 'bane'); setSign(0, 'plan', 'stiff'); setSign(0, 'appr', 'pump'); notify() })
  it.each(THREE)('%s: hidden, then flagged again', async (_n, msg, lines) => {
    await store(...lines); await publish(); quiet()
    await press(WEEK, msg); expect(note(WEEK)).toBe(''); expect(WARNOFF.size).toBe(1); quiet()
    await press(WEEK, msg); expect(note(WEEK)).toBe(msg); quiet()
  })
  it('any other hide beside it still waits, an in-time later than the brief among them, and the four signed for that stay', async () => {
    await store('VL IN TIME 12:00', 'RU IN TIME TBC'); await publish(); await press(WEEK, NONE); quiet()
    await press(WEEK, ORDER); expect(dayDelta(0).map((e: any) => e.kind)).toEqual(['hide']); expect(dayShownPendCount(0)).toBe(1)
    await four(); expect(daySigned(0)).toBe(true); await press(WEEK, NONE); expect(daySigned(0), 'a note flagged again takes nobody\'s name off').toBe(true)
    await AL(); quiet()
  })
  it('Load onto working copy leaves the note as he has it, and takes any other hide back', async () => {
    await store('VL IN TIME 12:00', 'RU IN TIME TBC'); await publish(); await press(WEEK, NONE); await press(WEEK, ORDER)
    expect(dayDiscardCount(0)).toBe(1)
    await act(async () => { schedWrite(SCHED_TYPES.mutate, () => { expect(loadVersionToWorkingCopy(0, dayCurVer(0))).toBe(true); afterSchedMutate() }); notify() }); await tick()
    expect(note(WEEK), 'the order is told again, the note is not').toBe(ORDER); quiet()
  })
  it('an amendment that went out with it hidden, and one flagged again after, say nothing either', async () => {
    await store('VL IN TIME 09:00', 'RU IN TIME TBC'); await publish(); await press(WEEK, NONE)
    await act(async () => { DAYS[0].waves[0].formations[0].aircraft[0].rmks = 'NEW'; validate(); notify() }); await AL(); quiet()
    await press(WEEK, NONE); quiet(); expect(SCHED.als.length).toBe(1)
  })
})
