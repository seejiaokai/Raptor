// @vitest-environment jsdom
/* THE WAYS OUT OF A CHART THAT CANNOT BE DRAWN, in the whole app ([TRK-EVENTS-LIST-UNCHECKED]). Only a file made by hand
   brings one in: here one event waits for the same other event 150,000 times, more than the drawing can hold. Its place is
   an empty sheet, the bar and the side panel stay, and from there each way out works, after a reload too: another chart
   picked, Import over it, deleted, and on a shipped chart "Revert edits only". The net itself: trk-chart-net.test.tsx. */
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { createElement } from 'react'
import { withThird } from '../test-support/msq-world'
import { $, app, settle, goTracker, trkDo, C } from '../test-support/msq-guard-testkit'
import { answered, bringIn } from '../test-support/trk-put-events'
import { App } from '../ui/App'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(() => { vi.restoreAllMocks(); if (C.arrangeMode) C.toggleArrange(); cleanup(); document.body.innerHTML = '' })

const balls = () => [...document.querySelectorAll('#flowSvg .ball')]
const page = () => ({ bar: !!$('#hSearch'), board: !!$('#page-tracker #flowSvg'), balls: balls().length, panel: !!$('#page-tracker .sidecol .card') })
const EMPTY = { bar: true, board: true, balls: 0, panel: true }
/* the browser closed and opened again */
async function again() {
  cleanup(); document.body.innerHTML = ''; C.resetInitForTests(); await C.rehydrateForTests()
  render(createElement(App)); await settle(); await act(async () => { await new Promise(x => setTimeout(x, 200)) }); await goTracker()
}
const run = async (go: () => Promise<unknown>, answer?: (msg: string) => any) => { let said: string[] = []; await act(async () => { said = await answered(C, go, answer) }); await settle(); return said }
const imp = async (file: any) => { let said: string[] = []; await act(async () => { said = await bringIn(C, file) }); await settle(); return said }
const pick = async (s: string) => { await act(async () => { await C.switchSyllabus(s) }); await settle(); expect(C.curSylId()).toBe(s) }
const file = (name: string, events: any[]) => ({ format: 'ocu-tracker', version: 2, contains: { charts: true }, charts: { order: [name], syllabi: { [name]: events } } })
const two = (first: string, prereqs: string[]) => [{ id: first, type: 'sim', seq: 1, prereqs: [] }, { id: 'LAST', type: 'sim', seq: 2, prereqs }]
const heavy = (first: string) => two(first, Array(150_000).fill(first)), good = (first: string) => two(first, [first])

/* the first event shares its code with a shipped chart, or with none: the places not given are worked out differently */
it.each(['ST-01', 'ZZ-9'])('a chart of his own, its first event %s: another chart picked, Import over it, deleted', async first => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  await app('hunter'); await goTracker()
  const start = C.curSylId(), n0 = C.SYL.length, name = 'HV-' + first
  await imp(file(name, heavy(first))); const s = C.sylIdOf(name)
  await pick(s); await again()
  expect(C.curSylId(), 'opened again on it').toBe(s); expect(page()).toEqual(EMPTY)

  await pick(start); expect(page(), 'another chart picked').toEqual({ ...EMPTY, balls: n0 })
  await pick(s); expect(page()).toEqual(EMPTY)

  /* the layout tools on the empty sheet break nothing */
  await trkDo(() => C.toggleArrange()); await trkDo(() => C.fitViewClick()); await trkDo(() => C.selectAllClick())
  expect(await run(() => C.resetLayoutClick())).toEqual([expect.stringMatching(/^Reset /)]); expect(page()).toEqual(EMPTY)
  await trkDo(() => C.toggleArrange()); await act(async () => { await C.saveChangesClick() }); await settle()
  expect(C.sylDirty).toBe(false); expect(page()).toEqual(EMPTY)

  expect((await imp(file(name, good(first)))).filter(m => /already exists/.test(m)).length, 'asked once whether to replace it').toBe(1)
  expect(C.curSylId()).toBe(s); expect(page(), 'Import over it').toEqual({ ...EMPTY, balls: 2 })
  expect(new Set(balls().map(b => b.getAttribute('transform'))).size, 'not one on the other').toBe(2)
  await again(); expect(page()).toEqual({ ...EMPTY, balls: 2 })

  await imp(file(name, heavy(first))); expect(page()).toEqual(EMPTY); await again(); expect(page()).toEqual(EMPTY)
  expect(await run(() => C.delSyl())).toEqual([expect.stringMatching(/^Delete syllabus “HV-/)])
  expect(C.sylIdOf(name)).toBeFalsy(); expect(page(), 'deleted').toEqual({ ...EMPTY, balls: C.SYL.length }); expect(C.SYL.length).toBeGreaterThan(5)
  await again(); expect(page()).toEqual({ ...EMPTY, balls: C.SYL.length }); expect(C.SYL.length).toBeGreaterThan(5)
}, 170_000)

it('a shipped chart replaced by one that cannot be drawn: "Revert edits only", and deleted then restored', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  await app('hunter'); await goTracker()
  const s = C.curSylId(), n0 = C.SYL.length, charts: any = structuredClone(await C.collectCharts([s])), evs = charts.syllabi[s]
  evs[1].prereqs = Array(150_000).fill(evs[0].id); evs.push({ id: 'EXTRA', type: 'sim', seq: 999, prereqs: [] })
  const bad = { format: 'ocu-tracker', version: 3, contains: { charts: true }, charts }
  await imp(bad); expect(page()).toEqual(EMPTY); await again(); expect(C.curSylId()).toBe(s); expect(page()).toEqual(EMPTY)

  expect(await run(() => C.delSyl(), () => '__alt__')).toEqual([expect.stringMatching(/is a built-in syllabus that has saved edits/)])
  expect(C.curSylId()).toBe(s); expect(page(), 'reverted').toEqual({ ...EMPTY, balls: n0 }); await again(); expect(page()).toEqual({ ...EMPTY, balls: n0 })

  await imp(bad); expect(page()).toEqual(EMPTY)
  await run(() => C.delSyl()); expect(C.curSylId()).not.toBe(s); expect(page(), 'deleted').toEqual({ ...EMPTY, balls: C.SYL.length }); expect(C.SYL.length).toBeGreaterThan(5)
  await act(async () => { await C.restoreHiddenSyl(s) }); await pick(s); expect(page(), 'restored as shipped').toEqual({ ...EMPTY, balls: n0 })
}, 170_000)

/* a long line of events, each waiting for the one before, the last first: no rule is against it, but the longer it is the
   deeper the app has to go. 1,500 is drawn whole. 12,000 is past what the checks can follow: the file is refused, and
   nothing has changed; were it taken, on a browser that goes deeper, the ways out hold for it as for any other. */
it.each([1500, 12000])('a chain of %i events by Import: taken whole and deleted again, or refused with nothing changed', async n => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  await app('hunter'); await goTracker()
  const name = 'CHAIN-' + n, evs = Array.from({ length: n }, (_, i) => ({ id: 'Q' + i, type: 'sim', seq: i, prereqs: i ? ['Q' + (i - 1)] : [] })).reverse()
  const state = async () => ({ on: C.curSylId(), charts: structuredClone(C.SYLS), stored: await C.storedRecordForTests('v3:master:syls'), unsaved: C.sylDirty, page: page() })
  const was = await state(), said = await imp(file(name, evs)), s = C.sylIdOf(name)
  expect(said.length, 'told once').toBe(1)
  if (n === 1500) expect(s, 'taken').toBeTruthy()
  if (!s) { expect(await state()).toEqual(was); await again(); expect(await state()).toEqual(was); return }
  await pick(s); if (n === 1500) expect(page()).toEqual({ ...EMPTY, balls: n })
  const there = page(); expect(there).toEqual({ ...EMPTY, balls: there.balls }); await again(); expect(page()).toEqual(there)
  await run(() => C.delSyl()); expect(C.sylIdOf(name)).toBeFalsy(); expect(page()).toEqual({ ...EMPTY, balls: C.SYL.length }); expect(C.SYL.length).toBeGreaterThan(5)
}, 170_000)
