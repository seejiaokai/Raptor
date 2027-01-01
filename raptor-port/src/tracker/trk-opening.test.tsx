// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED] THE TRACKER OPENS WHATEVER IS STORED, AND OPENING LOSES NOTHING, in the whole app (31 Dec 26,
   the three mends of docs/superpowers/plans/2026-12-31-trk-three-mends-plan.md, (a) and (c)). A field no rule reads, nested
   deep, stopped the Tracker at every opening; one odd value on a drawn line dropped the line, and an event then lost a
   prerequisite. And the net under it: what cannot be read makes the Tracker view-only until a reading works. */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { app, settle, trkDo, C } from '../test-support/msq-guard-testkit'
import { again, bringIn, loose, page, spoiltFile } from '../test-support/trk-spoilt-kit'
import { addEvent, answered } from '../test-support/trk-put-events'
import { copy, backup, chart, start, defs, store, deep, works, TOO_DEEP } from '../test-support/trk-opening-kit'

/* A REASON NOBODY THOUGHT OF: a helper that throws when it is asked from the function named (the call stack says so) */
const trap = vi.hoisted(() => ({ at: '', gone: false }))
const boom = vi.hoisted(() => () => { if (trap.at && trap.at.split('|').some(x => String(new Error('where').stack).includes(x))) throw new Error('a reason nobody thought of') })
const guarded = vi.hoisted(() => (real: any, names: string[]) => ({ ...real, ...Object.fromEntries(names.map(n => [n, (...a: any[]) => { boom(); return real[n](...a) }])) }))
vi.mock('./app/fileFormat.js', async real => guarded(await real(), ['readMarks', 'flexFromProblem']))
vi.mock('./app/courseIds.js', async real => guarded(await real(), ['isCourseEntry']))
vi.mock('./app/eventDetails.js', async real => guarded(await real(), ['isDetailsTable']))
vi.mock('./people.js', async real => { const r: any = await real(); return { ...r, getGonePeople: () => (trap.gone ? ['nobody'] : r.getGonePeople()), whoamiId: () => { boom(); return r.whoamiId() } } })
withThird()
spoiltFile()
beforeEach(() => { trap.at = ''; trap.gone = false })

describe('(a) a value nested deep, wherever it stands', () => {
  const AT: [string, (f: any, s: string, c: string, m: string, v: any) => void][] = [
    ['an event\'s field the app does not show', (f, s, _c, _m, v) => { f.charts.syllabi[s][1].phase = v }],
    ['an event\'s field nobody knows', (f, s, _c, _m, v) => { f.charts.syllabi[s][1].odd = v }],
    ['an event\'s label', (f, s, _c, _m, v) => { f.charts.syllabi[s][1].label = v }],
    ['a place', (f, s, _c, _m, v) => { f.charts.layouts[s][f.charts.syllabi[s][1].id].odd = v }],
    ['a drawn line', (f, s, _c, _m, v) => { f.charts.layouts[s].__lines[0].odd = v }],
    ['a setting nobody knows', (f, s, _c, _m, v) => { f.charts.layouts[s].__later = v }],
    ['a student\'s mark', (f, s, c, m, v) => { f.students.byCourse[c].bySyllabus[s].marks[m] = { [f.charts.syllabi[s][1].id]: { g: 'dco', f: 0, odd: v } } }],
    ['a student\'s days', (f, s, c, m, v) => { f.students.byCourse[c].bySyllabus[s].dates[m] = { lastSyll: null, lastCurr: null, odd: v } }],
    ['a student\'s pace', (f, _s, c, m, v) => { f.students.byCourse[c].pace[m] = { epw: 2, odd: v } }],
    ['a student\'s lull', (f, _s, c, m, v) => { f.students.byCourse[c].lulls[m] = [{ start: '2026-08-01', end: '2026-08-02', odd: v }] }],
    ['the course\'s plan', (f, _s, c, _m, v) => { f.students.byCourse[c].plan.odd = v }],
  ]
  const round = async (spoil: (f: any, s: string, c: string, m: string) => void) => {
    await start()
    const whole = page(), s = C.curSylId(), f = await backup(); expect(whole.balls, 'the premise').toBeGreaterThan(5)
    spoil(f, s, C.course, C.roster[0].id)
    expect((await bringIn(f)).at(-1)).toMatch(/It is saved/); expect(page(), 'after the import').toEqual(whole)
    await again(); expect(page(), 'opened again').toEqual(whole)
    const out = await backup(); expect(out.charts.order).toEqual([s])
    await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'NEW-9') }); await act(async () => { await C.saveChangesClick() }); await settle()
    if (C.arrangeMode) await trkDo(() => C.toggleArrange())
    expect(C.sylDirty).toBe(false); await again(); expect(page()).toEqual({ ...whole, balls: whole.balls + 1 }); expect(loose).toEqual([])
    return { s, f, out }
  }
  it('the premise: a copy of a value so deep fails, and its text does not', () => { expect(works(() => structuredClone(deep(TOO_DEEP)))).toBe(false); expect(works(() => JSON.stringify([[deep(TOO_DEEP)]]))).toBe(true) })
  it.each(AT)('too deep to copy, on %s: the page is there after the import and opened again, it exports, and ✓ Save changes saves', async (_n, put) => {
    const { s, f, out } = await round((x, y, c, m) => put(x, y, c, m, deep(TOO_DEEP)))
    const id = f.charts.syllabi[s][1].id, sent = f.charts.syllabi[s][1], kept = (await defs())[s].find((e: any) => e.id === id)
    for (const k of ['phase', 'odd', 'label']) if (Array.isArray(sent[k])) {
      expect(JSON.stringify(kept[k]) === JSON.stringify(sent[k]), 'still in the store after ✓ Save changes').toBe(true)
      expect(JSON.stringify(out.charts.syllabi[s].find((e: any) => e.id === id)[k]) === JSON.stringify(sent[k]), 'and in the file').toBe(true)
    }
  }, 60_000)
  it('500 deep on all of them at once', async () => { await round((x, y, c, m) => { for (const [, put] of AT) put(x, y, c, m, deep(500)) }) }, 60_000)

  it('two events of one code, each with a value the app cannot show: each keeps its own through ✓ Save changes', async () => {
    await start()
    const s = C.curSylId(), f = await chart(s), l = f.charts.syllabi[s], id = l[2].id
    l[2].phase = ['one']; l.splice(3, 0, { ...l[2], phase: ['two'] })
    await bringIn(f); await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'NEW-9') })
    await act(async () => { await C.saveChangesClick() }); await settle(); if (C.arrangeMode) await trkDo(() => C.toggleArrange())
    expect((await defs())[s].filter((e: any) => e.id === id).map((e: any) => e.phase)).toEqual([['one'], ['two']])
  }, 60_000)

  it('Export writes the file where the indented text cannot be made, and says so where none can', async () => {
    await start()
    const real = JSON.stringify; let wrote = '', refuse = (i: any) => !!i
    ;(window as any).__pickSaveForTests = async () => ({ name: 'out.json', createWritable: async () => ({ write: async (t: any) => { wrote = String(t) }, close: async () => {}, abort: async () => {} }) })
    const press = async () => { await act(async () => { await C.openCopy() }); await act(async () => { await answered(C, () => C.saveCopyClick()) }); await settle() }
    try {
      vi.spyOn(JSON, 'stringify').mockImplementation(((v: any, r: any, i: any) => { if (v && v.format && refuse(i)) throw new RangeError('too deep'); return real(v, r, i) }) as any)
      await press(); expect(JSON.parse(wrote).charts.order).toEqual([C.curSylId()]); expect(C.copyOpen).toBe(false)
      wrote = ''; refuse = () => true; await press(); expect(wrote).toBe(''); expect(C.saveWords().text).toMatch(/copy NOT saved/)
    } finally { delete (window as any).__pickSaveForTests }
    expect(loose).toEqual([])
  }, 60_000)
})
