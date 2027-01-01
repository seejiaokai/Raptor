// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED] THE LAST NET, in the whole app: a chart that cannot be drawn, or a panel that cannot be
   worked out from it, for a reason no rule names, leaves the bar, the menus and the way to mend it, Import, on screen.
   Thrown on, either took the page with it, at every opening. What such a chart is, on the engine: trk-any-name.test.ts. */
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { createElement } from 'react'
import { withThird } from '../test-support/msq-world'
import { $, app, press, typeIn, settle, goTracker, trkDo, C } from '../test-support/msq-guard-testkit'
import { APP_WORDS, BROWSER_WORDS } from '../test-support/trk-chart-random'
import { addEvent, putEvents } from '../test-support/trk-put-events'
import * as F from './app/fileFormat.js'
import { App } from '../ui/App'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
/* each test on a page of its own: one left standing draws every window again beside the next one's */
afterEach(() => { vi.restoreAllMocks(); if (C.arrangeMode) C.toggleArrange(); cleanup(); document.body.innerHTML = '' })
const SYLS = 'v3:master:syls'
const page = () => ({ bar: !!$('#hSearch'), board: !!$('#page-tracker #flowSvg'), balls: document.querySelectorAll('#flowSvg .ball').length, panel: !!$('#page-tracker .sidecol .card') })
async function again() {
  cleanup(); document.body.innerHTML = ''; C.resetInitForTests(); await C.rehydrateForTests()
  render(createElement(App)); await settle(); await act(async () => { await new Promise(x => setTimeout(x, 200)) })
  await goTracker()
}
/* the chart on screen given these events by the File menu's Import; what the app said, in order */
async function put(events: any[]) { let said: string[] = []; await act(async () => { said = await putEvents(C, F, events) }); await settle(); return said.join('\n') }

it('a stored chart that will not draw: the app opens, its layout editor too, and Import mends it', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  await app('hunter'); await goTracker()
  const good = structuredClone(C.SYL), whole = page(), s = C.curSylId()
  expect(whole).toEqual({ bar: true, board: true, balls: good.length, panel: true })
  /* nothing on it is against any rule; it is only more than the drawing can hold */
  const defs = JSON.parse((await C.storedRecordForTests(SYLS)) || '{}')
  defs[s] = good.map((e: any, i: number) => i === 1 ? { ...e, prereqs: Array(150_000).fill(good[0].id) } : e)
  await act(async () => { await C.storeRecordForTests(SYLS, JSON.stringify(defs)) }); await settle(); await again()
  expect(page(), 'an empty sheet, and all the rest of the page').toEqual({ ...whole, balls: 0 })
  await trkDo(() => C.toggleArrange()); expect(page()).toEqual({ ...whole, balls: 0 }); await trkDo(() => C.toggleArrange())
  expect(await put(good)).toMatch(/Brought in[\s\S]*It is saved/)
  expect(page().balls, 'mended, it draws').toBe(good.length)
  await again(); expect(page()).toEqual(whole)
}, 170_000)

it('a panel that cannot be worked out draws nothing and comes back when it can; the bar, the chart and its editor stay', async () => {
  const said = vi.spyOn(console, 'error').mockImplementation(() => {})
  await app('hunter'); await goTracker()
  const whole = page(), who = C.active; expect(whole.panel).toBe(true); expect(who).toBeTruthy()
  const pace = C.pace[who]
  C.pace[who] = { get epw() { throw new Error('a reason nobody thought of') } }
  await act(async () => { C.notify() })
  expect(said, 'told to whoever looks for the cause').toHaveBeenCalled()
  expect(page()).toEqual({ ...whole, panel: false })
  await trkDo(() => C.toggleArrange()); await trkDo(() => C.openEdit(C.SYL[0].id)); expect($('#editModal'), 'the ball editor opens').toBeTruthy()
  await trkDo(() => C.closeEdit()); await trkDo(() => C.toggleArrange())
  C.pace[who] = pace; await act(async () => { C.notify() })
  expect(page()).toEqual(whole)
}, 170_000)

it('the worst codes and types there are, through the windows themselves: Show All, Find, the marking window, the ball editor, saved and opened again', async () => {
  const wrong = vi.spyOn(console, 'error').mockImplementation(() => {})
  await app('hunter'); await goTracker()
  const s = C.curSylId(), codes = [...APP_WORDS, ...APP_WORDS.map(w => w + '-1'), ...BROWSER_WORDS.map(w => w + '-1'), '~__lines', 'A,B', 'A', 'B', 'p▸q', 'a|b', 'x\ny', 'q"r', "'", '\\', '<b>', '&amp;', ' ', 'z'.repeat(2000), '😀', '1.10', '0']
  const kinds = ['sim', 'flight', 'acad', 'test', 'device', '__proto__', 'constructor', 'toString']
  const list = codes.map((id, i) => ({ id, type: kinds[i % kinds.length], seq: i, phase: 'P', prereqs: i ? [codes[i - 1]] : [], ...(i % 9 === 0 ? { label: '__proto__', num: '__lines' } : {}) }))
  /* one of them, named as the chart's own drawn lines are, by its + button and ✓ Save changes; the rest by a file */
  const drawnLines = C.layout.__lines.length, own = list.shift()!; expect(own.id).toBe('__lines'); expect(drawnLines, 'the premise: a chart with lines drawn').toBeGreaterThan(50)
  expect(await put(list), 'taken').toMatch(/Brought in/)
  await trkDo(() => C.toggleArrange()); await act(async () => { expect(await addEvent(C, own.id), 'its name asked, and no refusal').toHaveLength(1) })
  await trkDo(() => C.toggleArrange()); await press($('#saveChanges'), '✓ Save changes'); await settle(); expect(C.sylDirty).toBe(false)
  const whole = { bar: true, board: true, balls: codes.length, panel: true }
  const round = async (why: string) => {
    expect(page(), why).toEqual(whole); expect(C.layout.__lines, why + ': its drawn lines').toHaveLength(drawnLines)
    await press($('#showAllBtn'), 'Show All'); expect(document.querySelectorAll('#saBody .sarow').length, why + ': Show All lists each').toBe(codes.length)
    for (const q of ['constructor', '__', 'A,', '"']) { await typeIn('#saSearch', q); expect(document.querySelectorAll('#saBody .sarow').length, why + ' ' + q).toBeGreaterThan(0) }
    await press($('#saClose'), 'Close')
    for (const q of ['__proto__-1', '__lines', 'a|b']) { await act(async () => { ($('#hSearch') as any).focus() }); await typeIn('#hSearch', q); expect([...document.querySelectorAll('.findrow')].length, why + ' ' + q).toBeGreaterThan(0) }
    await typeIn('#hSearch', '')
  }
  await round('saved')
  for (const c of ['__lines', '__font', 'constructor-1', 'x\ny', 'q"r']) {
    const b = [...document.querySelectorAll('#flowSvg .ball')].find(x => (x as HTMLElement).dataset.id === c)!
    await act(async () => { b.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 5, clientY: 5 })) }); await settle()
    expect($('#pop'), 'the marking window on ' + c).toBeTruthy(); await act(async () => { await C.popGrade('dco') }); await settle()
    expect(C.gradeOf(C.active, c)).toBe('dco')
    const was = C.byid[c].prereqs.slice(); await trkDo(() => C.toggleArrange()); await trkDo(() => C.openEdit(c))
    await press($('#edSave'), 'the ball editor\'s Save'); expect($('#editModal'), c).toBeNull(); expect(C.byid[c].prereqs, c).toEqual(was); await trkDo(() => C.toggleArrange())
  }
  await act(async () => { await C.saveChangesClick() }); await settle(); await again(); expect(C.curSylId()).toBe(s); await round('opened again')
  for (const c of ['__lines', '__font', 'constructor-1', 'x\ny', 'q"r']) expect(C.gradeOf(C.active, c), c).toBe('dco')
  expect(wrong.mock.calls.map(c => String(c[0]).slice(0, 160)).filter(t => /could not be drawn|error occurred|Uncaught/.test(t)), 'no net was needed').toEqual([])
}, 170_000)

/* the same by Import, on a chart of his own that shares a code with a shipped one: its missing places are worked out at the
   opening, before anything is drawn, and that threw past the net (the plan's check, 30 Dec 26) */
it.each(['ST-01', 'ZZ-9'])('a file whose chart will not draw, its first event %s: taken, opened again, exported, copied and mended', async first => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  await app('hunter'); await goTracker()
  const name = 'HEAVY-' + first, events = [{ id: first, type: 'sim', seq: 1, prereqs: [] }, { id: 'LAST', type: 'sim', seq: 2, prereqs: Array(150_000).fill(first) }]
  const answer = async (go: () => Promise<any>, a: any) => { const p = go(); for (let i = 0; i < 400 && !C.dlg; i++) await new Promise(r => setTimeout(r, 5)); const m = String(C.dlg?.msg); C.dlgClose(a); await new Promise(r => setTimeout(r, 30)); while (C.dlg) { C.dlgClose(true); await new Promise(r => setTimeout(r, 30)) } await p; return m }
  ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify({ format: 'ocu-tracker', version: 2, contains: { charts: true }, charts: { order: [name], syllabi: { [name]: events } } }) })
  try { await act(async () => { expect(await answer(() => C.importClick(), true)).toContain('Brought in ' + name) }) } finally { delete (window as any).__pickOpenForTests }
  await settle()
  const s = C.SYLS.find((e: any) => e.name === name).id
  await act(async () => { await C.switchSyllabus(s) }); await settle()
  expect(page()).toMatchObject({ bar: true, board: true, balls: 0, panel: true })
  await again(); expect(C.curSylId()).toBe(s); expect(page(), 'opened again').toMatchObject({ bar: true, board: true, balls: 0, panel: true })
  const file = await C.collectCharts([s]); expect(file.syllabi[s][1].prereqs.length, 'exported whole').toBe(150_000)
  await act(async () => { await answer(() => C.dupSyl(), name + ' 2') }); await settle()
  expect(page()).toMatchObject({ bar: true, board: true, balls: 0 })
  await act(async () => { await C.switchSyllabus(s) }); await settle()
  expect(await put([events[0], { ...events[1], prereqs: [first] }])).toContain('Brought in ' + name)
  expect(page().balls, 'mended, it draws').toBe(2)
  const at = [...document.querySelectorAll('#flowSvg .ball')].map(b => b.getAttribute('transform')); expect(new Set(at).size, 'and not stacked').toBe(2)
  await again(); expect(page().balls).toBe(2)
}, 170_000)
