// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED], a file's STUDENTS part, in the whole app (D4822: no bad file can leave the app blank).
   The file is the app's own export of what is on screen with one value in it made wrong by hand, brought back in by
   the File menu's Import, its students said yes to. The Tracker must still be there, and there again once the app is
   closed and opened: a lull list that is no list left it on "Loading…" at every opening. */
import { afterAll, afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { createElement } from 'react'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, settle, goTracker, C, TRK_WB } from '../test-support/msq-guard-testkit'
import * as F from './app/fileFormat.js'
import { App } from '../ui/App'
import { setPage } from '../state/view'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
/* an error nobody caught is a blank page in the browser: none may be left */
const loose: string[] = [], onLoose = (e: any) => { loose.push(String(e?.message || e).slice(0, 160)) }
process.on('unhandledRejection', onLoose); process.on('uncaughtException', onLoose)
afterAll(() => { process.off('unhandledRejection', onLoose); process.off('uncaughtException', onLoose) })
/* each case starts on the store as the first one found it: a damaged course left behind would fail every case after it */
let clean: any = null
async function fresh() { C.resetInitForTests(); if (clean) TRK_WB.fill(clean); await C.rehydrateForTests() }
afterEach(async () => { vi.restoreAllMocks(); cleanup(); document.body.innerHTML = ''; await fresh() })
const page = () => ({ bar: !!$('#hSearch'), balls: document.querySelectorAll('#flowSvg .ball').length, panel: !!$('#page-tracker .sidecol .card') })
/* the app closed and opened again on what is stored */
async function again() {
  cleanup(); document.body.innerHTML = ''; C.resetInitForTests(); await C.rehydrateForTests()
  render(createElement(App)); await settle(); await doing(() => setPage('tracker'))
  /* waited on what is asked, and not for long: on the fault it never comes */
  await vi.waitFor(() => expect(C.ready && !!$('#page-tracker #board')).toBe(true), { timeout: 2500, interval: 20 }).catch(() => {})
  await settle()
}
async function bringIn(file: any) {
  const said: string[] = []
  ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(file) })
  try {
    let over = false; const p = C.importClick().catch((e: any) => { loose.push(String(e?.message || e).slice(0, 160)) }).then(() => { over = true })
    await act(async () => { for (let i = 0; i < 2000 && !over; i++) { if (C.dlg) { said.push(String(C.dlg.msg)); C.dlgClose(true) } await new Promise(r => setTimeout(r, 2)) } })
    await p
  } finally { delete (window as any).__pickOpenForTests }
  await settle(); return said
}
/* the app's own export of the course on screen: students and marks, no chart */
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a backup is a file: what comes back is exactly its JSON text
const students = async () => JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-30T00:00:00Z', students: await C.collectStudents() })))

/* a value JSON can hold and nothing can turn into text: it throws wherever the app prints it or compares it */
const NO_TEXT = { toString: 1, valueOf: 1 }
const marksAll = (cv: any, s: string, y: string, m: any) => { cv.bySyllabus[y].marks[s] = Object.fromEntries(C.SYL.map((e: any) => [e.id, m])) }
type Bad = [string, (cv: any, sid: string, syl: string) => void]
const BAD: Bad[] = [
  ['the course: lulls a record', cv => { cv.plan.lulls = {} }],
  ['the course: lulls a word', cv => { cv.plan.lulls = 'x' }],
  ['the course: lulls a number', cv => { cv.plan.lulls = 5 }],
  ['the course: a lull that is nothing', cv => { cv.plan.lulls = [null] }],
  ['a student: lulls a record', (cv, s) => { cv.lulls = { ...cv.lulls, [s]: {} } }],
  ['a student: lulls a word', (cv, s) => { cv.lulls = { ...cv.lulls, [s]: 'x' } }],
  ['a student: lulls a number', (cv, s) => { cv.lulls = { ...cv.lulls, [s]: 5 } }],
  ['a student: a lull that is nothing', (cv, s) => { cv.lulls = { ...cv.lulls, [s]: [null] } }],
  ['a student: a lull whose days are records', (cv, s) => { cv.lulls = { ...cv.lulls, [s]: [{ start: { a: 1 }, end: { a: 1 } }] } }],
  ['a student: pace a word', (cv, s) => { cv.pace = { ...cv.pace, [s]: 'x' } }],
  ['a student: pace of records', (cv, s) => { cv.pace = { ...cv.pace, [s]: { epw: { a: 1 }, target: { a: 1 }, target2: [1], courseStart: { a: 1 } } } }],
  ['the course: pace of records', cv => { Object.assign(cv.plan, { epw: { a: 1 }, target: { a: 1 }, target2: [1], mode: { a: 1 } }) }],
  ['a student: a mark that is a word', (cv, s, y) => { cv.bySyllabus[y].marks[s] = Object.fromEntries(C.SYL.map((e: any) => [e.id, 'x'])) }],
  ['a student: a mark of records', (cv, s, y) => { cv.bySyllabus[y].marks[s] = Object.fromEntries(C.SYL.map((e: any) => [e.id, { g: { a: 1 }, d: { a: 1 }, by: { a: 1 }, at: { a: 1 }, fails: 5 }])) }],
  ['a student: dates of records', (cv, s, y) => { cv.bySyllabus[y].dates[s] = { lastSyll: { a: 1 }, lastCurr: [1] } }],
  /* the plan's check, 30 Dec: the fields the app does read, and the value nothing can print */
  ['a student: a lull whose days have no text', (cv, s) => { cv.lulls = { ...cv.lulls, [s]: [{ start: NO_TEXT, end: NO_TEXT }] } }],
  ['a student: a grade with no text', (cv, s, y) => { marksAll(cv, s, y, { g: NO_TEXT, f: 0 }) }],
  ['a student: a failure count with no text', (cv, s, y) => { marksAll(cv, s, y, { g: 0, f: NO_TEXT }) }],
  ['a student: a failure count that is a word', (cv, s, y) => { marksAll(cv, s, y, { g: 0, f: 'many' }) }],
  ['a student: a done day with no text', (cv, s, y) => { marksAll(cv, s, y, { g: 'dco', f: 0, d: NO_TEXT }) }],
  ['a student: a failure day with no text', (cv, s, y) => { marksAll(cv, s, y, { g: 0, f: 2, fd: [NO_TEXT, '2026-08-01'] }) }],
  ['a student: who marked it and when, with no text', (cv, s, y) => { marksAll(cv, s, y, { g: 'dco', f: 1, by: NO_TEXT, at: NO_TEXT }) }],
  ['a student: pace with no text', (cv, s) => { cv.pace = { ...cv.pace, [s]: { epw: NO_TEXT, target: NO_TEXT, target2: NO_TEXT, courseStart: NO_TEXT } } }],
  ['a student: a pace too small to end', (cv, s) => { cv.pace = { ...cv.pace, [s]: { epw: 1e-300, target: '9999-12-31', target2: '0001-01-01' } } }],
  ['the course: pace with no text', cv => { Object.assign(cv.plan, { epw: NO_TEXT, target: NO_TEXT, target2: NO_TEXT, mode: NO_TEXT }) }],
  ['a student: dates with no text', (cv, s, y) => { cv.bySyllabus[y].dates[s] = { lastSyll: NO_TEXT, lastCurr: NO_TEXT, handSyll: NO_TEXT, handCurr: NO_TEXT } }],
]

it.each(BAD)('%s: the Tracker is there, and there again when opened', async (_name, spoil) => {
  const errs = vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); clean ??= TRK_WB.snapshot()
  const before = page(); expect(before.balls, 'the premise: a chart on screen').toBeGreaterThan(5)
  const c = C.course, sid = C.roster[0].id, syl = C.curSylId(), f = await students()
  spoil(f.students.byCourse[c], sid, syl)
  const said = await bringIn(f)
  const after = page(); await again(); const opened = page()
  console.log(_name, '| said', said.map(x => x.slice(0, 90)), '| after', JSON.stringify(after), '| opened', JSON.stringify(opened), '| loose', loose.slice(0, 2), '| errs', [...new Set(errs.mock.calls.map(x => String(x[0]).slice(0, 100)))].slice(0, 2))
  expect(said.some(x => /student/i.test(x)), 'the premise: its students were asked about').toBe(true)
  expect(after, 'after the import').toEqual(before)
  expect(opened, 'opened again').toEqual(before)
  expect(loose, 'no error left uncaught').toEqual([])
}, 60_000)

it('a failure count no one could reach: the student has no more than 99 on an event, and the page draws no more', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); clean ??= TRK_WB.snapshot()
  const sid = C.roster[0].id, syl = C.curSylId(), id = C.SYL[0].id, f = await students()
  /* (2,000 here: at 4,000,000,000 the tab itself hung, and so would this test on the code before the cure) */
  f.students.byCourse[C.course].bySyllabus[syl].marks[sid] = { [id]: { g: 0, f: 2000 } }
  await bringIn(f); await act(async () => { C.setActive(sid) }); await settle()
  expect(C.failDates(sid, id).length).toBe(99); expect(document.querySelectorAll('#failChips > *').length).toBe(99)
}, 60_000)

/* THE TWO LIKE FINDS, in a file's CHARTS part, by the same doors */
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a backup is a file: what comes back is exactly its JSON text
const chart = async (s: string) => JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-30T00:00:00Z', charts: await C.collectCharts([s]) })))

it.each([['a record', { toString: 1 }], ['a list of one', [{ toString: 1, valueOf: 1 }]]])('a typed detail that cannot be made text (%s): the import goes on to its end', async (_n, bad) => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); clean ??= TRK_WB.snapshot()
  const before = page(), s = C.curSylId(), [a, b] = C.SYL.map((e: any) => e.id), f = await chart(s)
  f.charts.eventInfoBySyl = { [s]: { [a]: { name: bad, crew: 'Two' }, [b]: { name: 'Typed in the file' } } }
  const said = await bringIn(f)
  expect(said[said.length - 1], 'the last word: what was brought in').toMatch(/It is saved/)
  expect(page(), 'after the import').toEqual(before)
  expect(C.infoFor(b).name, 'the next event\'s detail came in').toBe('Typed in the file')
  expect(C.infoFor(a).crew, 'and what can be read beside the bad one').toBe('Two')
  await again(); expect(page(), 'opened again').toEqual(before); expect(C.infoFor(b).name).toBe('Typed in the file')
  expect(loose, 'no error left uncaught').toEqual([])
}, 60_000)

/* ✓ Save changes reads the students' records from the store by a road of its own (core.js sweepChart) */
it('✓ Save changes after an event is deleted: the count stays read, and a last-flown day with no text does not stop the save', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); clean ??= TRK_WB.snapshot()
  const sid = C.roster[0].id, syl = C.curSylId(), f = await students(), cv = f.students.byCourse[C.course].bySyllabus[syl]
  const fl = C.SYL.filter((e: any) => e.type === 'flight').map((e: any) => e.id)
  cv.marks[sid] = { [fl[0]]: { g: 'dco', f: 0, d: '2026-08-03' }, [fl[1]]: { g: 0, f: 2000 }, [fl[2]]: { g: 'dco', f: 0, d: '2026-08-04' } }
  cv.dates[sid] = { lastSyll: NO_TEXT, lastCurr: NO_TEXT, handSyll: true, handCurr: true }
  await bringIn(f); await act(async () => { C.setActive(sid); C.toggleArrange(); C.openEdit(fl[0]) }); await settle()
  await act(async () => { const d = C.deleteFromEditModal(); await vi.waitFor(() => expect(C.dlg).toBeTruthy()); C.dlgClose(true); await d }); await settle()
  const threw: string[] = []
  await act(async () => { await C.saveChangesClick().catch((e: any) => { threw.push(String(e.message)) }) }); await settle()
  expect(threw, 'the save goes through').toEqual([]); expect(C.sylDirty, 'saved').toBe(false)
  expect(C.failDates(sid, fl[1]).length, 'the count as read').toBe(99); expect(page().panel).toBe(true)
  if (C.arrangeMode) await act(async () => { C.toggleArrange() })
}, 60_000)

it.each([['a record', { a: 1 }], ['nothing', null], ['a list', ['x']], ['yes', true]])('a typed detail in the file that is %s never takes his own typing with it (D122)', async (_n, bad) => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); clean ??= TRK_WB.snapshot()
  const s = C.curSylId(), a = C.SYL.map((e: any) => e.id).find((id: string) => C.docInfoFor(id).crew), f = await chart(s)
  expect(a, 'the premise: an event shipped with its crew').toBeTruthy()
  await act(async () => { await C.saveInfoFor(a, { ...C.infoFor(a), name: 'TYPED HERE' }) }); await settle()
  f.charts.eventInfoBySyl = { [s]: { [a]: { name: bad, crew: '' } } }
  await bringIn(f)
  expect([C.infoFor(a).name, C.infoFor(a).crew], 'his name stays; a field the file says was emptied is emptied').toEqual(['TYPED HERE', ''])
}, 60_000)

it('a typed detail in the file that cannot be made text never takes his own typing with it (D122)', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); clean ??= TRK_WB.snapshot()
  const s = C.curSylId(), a = C.SYL[0].id, f = await chart(s)
  await act(async () => { await C.saveInfoFor(a, { ...C.infoFor(a), name: 'TYPED HERE' }) }); await settle()
  f.charts.eventInfoBySyl = { [s]: { [a]: { name: NO_TEXT, crew: 'Two' } } }
  const said = await bringIn(f)
  expect(said[said.length - 1]).toMatch(/It is saved/)
  expect([C.infoFor(a).name, C.infoFor(a).crew]).toEqual(['TYPED HERE', 'Two']); expect(loose).toEqual([])
}, 60_000)

it('the same in an older file, its details in one table for every chart: the import goes on to its end', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); clean ??= TRK_WB.snapshot()
  const s = C.curSylId(), [a, b] = C.SYL.map((e: any) => e.id), f = await chart(s)
  delete f.charts.eventInfoBySyl; f.charts.eventInfo = { [a]: { name: NO_TEXT }, [b]: { name: 'Typed in the file' } }
  const said = await bringIn(f)
  expect(said[said.length - 1]).toMatch(/It is saved/); expect(C.infoFor(b).name).toBe('Typed in the file'); expect(loose).toEqual([])
}, 60_000)

it('a drawn line whose id holds a quote: its end is dragged like any other', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); clean ??= TRK_WB.snapshot()
  const s = C.curSylId(), f = await chart(s), thrown: string[] = [], onErr = (e: any) => { thrown.push(String(e.message || e.error).slice(0, 120)); e.preventDefault() }
  const lay = f.charts.layouts[s] ||= {}
  lay.__lines = [...(lay.__lines || []), { id: 'q"x', pts: [{ x: 100, y: 100 }, { x: 200, y: 100 }, { x: 200, y: 220 }] }]
  await bringIn(f)
  await act(async () => { C.toggleArrange() }); await settle(); await act(async () => { C.setTool('editlines') }); await settle()
  const end = () => [...document.querySelectorAll('#flowSvg .lend')].filter(h => (h as HTMLElement).dataset.lid === 'q"x').at(-1)!
  const ptr = (t: string, x: number, y: number) => new PointerEvent(t, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true })
  /* picked by a press on it, as in the app */
  const hit = [...document.querySelectorAll('#flowSvg .linehit')].find(x => (x as HTMLElement).dataset.lid === 'q"x')!
  await act(async () => { hit.dispatchEvent(ptr('pointerdown', 150, 100)); window.dispatchEvent(ptr('pointerup', 150, 100)) }); await settle()
  expect(end(), 'the premise: the line is drawn and picked, its end can be taken').toBeTruthy()
  const h = end(), was = [h.getAttribute('cx'), h.getAttribute('cy')]
  window.addEventListener('error', onErr)
  try { await act(async () => { h.dispatchEvent(ptr('pointerdown', 200, 220)); window.dispatchEvent(ptr('pointermove', 260, 300)) }) } finally { window.removeEventListener('error', onErr) }
  expect(thrown, 'the move is taken').toEqual([])
  expect([h.getAttribute('cx'), h.getAttribute('cy')], 'the end follows the pointer').not.toEqual(was)
  await act(async () => { window.dispatchEvent(ptr('pointerup', 260, 300)) }); await settle()
  await act(async () => { C.toggleArrange() }); await settle()
}, 60_000)
