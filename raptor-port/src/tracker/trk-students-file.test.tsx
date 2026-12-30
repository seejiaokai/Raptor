// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED], a file's STUDENTS part, in the whole app (D4822: no bad file can leave the app blank).
   The file is the app's own export of what is on screen with one value in it made wrong by hand, brought back in by
   the File menu's Import, its students said yes to. The Tracker must still be there, and there again once the app is
   closed and opened: a lull list that is no list left it on "Loading…" at every opening. */
import { afterAll, afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { signInAs, withThird } from '../test-support/msq-world'
import { $, app, doing, settle, goTracker, C, TRK_WB } from '../test-support/msq-guard-testkit'
import { answered, putEvents } from '../test-support/trk-put-events'
import * as F from './app/fileFormat.js'
import Header from './components/Header.jsx'
import ArrangeTools from './components/ArrangeTools.jsx'
import SidePanel from './components/SidePanel.jsx'
import Pop from './components/Pop.jsx'
import ShowAllPanel from './components/ShowAllPanel.jsx'
import { CopyModal, DlgModal, EditModal, InfoModal, OrdModal } from './components/Modals.jsx'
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

/* ============ THE CASE THAT NAMES NO PLACE ============
   Every case above names the place it was found in, and twice the next fault was in a place nobody had named. So here the
   file is the app's own backup of a course that holds EVERY KIND OF RECORD, and every kind of path in it (an event's place
   in a list, a code, an id and a student's id each count as one kind) is made in turn each value of a kind the app never
   writes there, and taken out. Whatever it is: the file is refused with nothing stored changed, or it is taken and the
   Tracker is there, an event with a mark is deleted and saved, it opens again and exports, and what was typed here before
   is still here. A new kind of record in a backup is one this makes wrong by itself, once make() below holds it.
   ALL of them on the engine, brought in over the very course (his own work under it), what the page draws made as text
   (React's own drawing, so what throws on the page throws here). Then one value of each kind of path in the whole app,
   brought into a Tracker that has never seen that course: his own road to the database, export, wipe, import (D120). */
const OUT = Symbol('taken out')
const VALUES: [string, any][] = [['a record', { a: 1 }], ['a list', ['x']], ['nothing', null], ['a word', 'x'], ['-1', -1], ['4e9', 4e9], ['no text', NO_TEXT], ['taken out', OUT]]
const TYPED = 'TYPED HERE'
type World = { every: any, text: string, s: string, c: string, a: string, b: string }
let world: World | null = null
/* a press to its end, every question answered as it comes: test-support's `answered`, but waiting without a clock (a timer
   is 15 thousandths of a second on Windows, and there are thousands of waits here) */
const soon = () => new Promise(r => setImmediate(r))
async function run(go: () => any, reply: () => any = () => true): Promise<string[]> {
  const said: string[] = []; let over = false, failed: any = null
  const p = (async () => go())().catch(e => { failed = e || new Error('nothing') }).then(() => { over = true })
  for (let i = 0; i < 20_000 && !over; i++) { if (C.dlg) { said.push(String(C.dlg.msg)); C.dlgClose(reply()) } await soon() }
  if (!over) throw new Error('it never ended')
  await p; await C.whenLoaded(); await soon(); await soon()
  if (failed) throw failed
  return said
}
async function runImport(file: any) {
  ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(file) })
  try { return await run(() => C.importClick()) } finally { delete (window as any).__pickOpenForTests }
}
/* a chart drawn puts listeners on the window that hold it, and the page with it, for good (msq-guard-testkit.ts tells why
   that is left so): the cases above filled 3.9 of the worker's 4 GB, and a thousand more pages come here. So what a case
   put on is taken off at its end, and as each page here begins. Counted only from the first case's end, or from the first
   page here, so nothing a module puts on for good as it loads is touched */
const left: (() => void)[] = []
let counting = false
const swept = () => { for (const off of left.splice(0)) off() }
function sweeping() {
  if (counting) return
  counting = true
  for (const tg of [window, document] as EventTarget[]) {
    const add = tg.addEventListener
    tg.addEventListener = function (type: string, fn: any, o?: any) { left.push(() => { tg.removeEventListener(type, fn, o) }); add.call(tg, type, fn, o) }
  }
}
afterEach(() => { cleanup(); swept(); sweeping() })
/* the engine alone, on what is stored: its chart drawn into a bare box, as the page's own is */
async function engine(fill: any) {
  shut(); while (C.dlg) C.dlgClose(false)
  swept()
  document.body.innerHTML = '<div id="page-tracker"><div id="board"></div></div>'
  C.resetInitForTests(); if (fill) TRK_WB.fill(fill); await C.rehydrateForTests(); await run(() => C.init())
}
function shut() { if (C.arrangeMode) C.toggleArrange(); C.closePop(); C.closeEdit(); C.closeInfo(); C.closeFailLog(); C.closeLullPicker(); C.closeShowAll() }
/* a course with every kind of record, made by the app's own controls; the drawn lines, the arrow shapes and the merged
   crossing put in its store as the canvas files them */
async function make(): Promise<World> {
  if (world) return world
  signInAs('hunter'); await engine(null)
  await run(() => C.addCourse(), () => 'EVERY KIND'); await run(() => C.addSyl(), () => 'EVERY CHART'); await run(() => C.renSyl(), () => 'EVERY CHART TWO')
  const s = C.curSylId() as string, c = C.course as string
  for (let i = 0; i < 2; i++) await run(() => C.addStudent(), () => { const l = C.dlg.listFn ? C.dlg.listFn() : C.dlg.list; return { pick: l[i].key } })
  const ev = (id: string, type: string, prereqs: string[], more = {}) => ({ id, type, seq: 1, phase: 'P', prereqs, ...more })
  await run(() => putEvents(C, F, [ev('FL-1', 'flight', [], { label: 'Flight one', num: '1' }), ev('SM-1', 'sim', ['FL-1']), ev('AC-1', 'acad', ['FL-1']), ev('TS-1', 'test', ['SM-1', 'AC-1']), ev('DV-1', 'device', []), ev('FL-2', 'flight', ['TS-1'])]))
  const [a, b] = C.roster.map((r: any) => r.id); C.setActive(a)
  const pop = (id: string, go: () => any) => run(async () => { C.openPop(id, { clientX: 1, clientY: 1 }); await go(); C.closePop() })
  /* a done day; two failures on a day; a failure with no day; one that need not be flown */
  await pop('FL-1', async () => { C.popDoneChanged('2026-05-04'); await C.popGrade('dco') })
  await pop('SM-1', async () => { C.popFailDateChanged('2026-05-05'); await C.popFail(1); await C.popFail(1) })
  await pop('AC-1', async () => { await C.popFail(1); await C.setFailDate(a, 'AC-1', 0, '') })
  await pop('TS-1', () => C.popGrade('na'))
  await C.setLastSyll(a, '2026-05-06'); await C.setLastCurr(a, '2026-05-07')
  await C.setEpw(a, '3'); await C.setTarget(a, '2026-12-01'); await C.setTarget2(a, '2026-12-31'); await C.setCourseStart(a, '2026-04-01')
  C.openLullPicker(a, null); await C.lullDayClick('2026-08-03'); await C.lullDayClick('2026-08-07')
  await run(() => C.saveInfoFor('TS-1', { ...C.infoFor('TS-1'), name: TYPED, fmt: 'Brief', hrs: '1.5', crew: 'Two', pre: 'Read it' }))
  const lay = JSON.parse(await C.storedRecordForTests('v3:master:lay:' + s) || '{}'), pt = (x: number, y: number) => ({ x, y })
  C.SYL.forEach((e: any, i: number) => { lay[e.id] = pt(100 + 120 * (i % 3), 80 + 130 * Math.floor(i / 3)) })
  Object.assign(lay, {
    __lines: [{ id: 'L1', pts: [pt(100, 110), pt(100, 300), pt(340, 300)], a: { t: 'ball', id: 'FL-1', side: 'S' }, b: { t: 'line', id: 'L2', i: 0, u: 0.5 }, arrow: 1 },
      { id: 'L2', pts: [pt(60, 200), pt(400, 200)], a: { t: 'edge', p: 'FL-1', c: 'SM-1', i: 0, u: 0.5 }, b: null }],
    __edgeMeta: { 'FL-1▸AC-1': { arrow: 1, mid: pt(200, 150) }, 'FL-1▸SM-1': { fromSide: 'S', toSide: 'N', flip: true } },
    __merges: ['FL-1▸AC-1|FL-1▸SM-1'], __unmerges: ['L:L1|L:L2'], __derived: ['L2'], __font: { __all: 10, 'FL-1': 12 } })
  await C.storeRecordForTests('v3:master:lay:' + s, JSON.stringify(lay))
  /* the course's own chart, and the old course-wide pace and lulls, which a student with none of his own takes */
  const plan = JSON.parse(await C.storedRecordForTests('v3:' + c + ':plan')); Object.assign(plan, { sylId: s, epw: 2, target: '2026-11-30', target2: '2026-12-30', lulls: [{ start: '2026-08-10', end: '2026-08-12' }] })
  await run(() => C.storeRecordForTests('v3:' + c + ':plan', JSON.stringify(plan)))
  /* one built-in deleted, so the backup names it (D127); then the whole backup, of this chart and this course alone */
  await C.switchSyllabus(C.orderedSylIds().filter((x: string) => C.builtinOf(x)).at(-1)); await run(() => C.delSyl()); await run(() => C.switchSyllabus(s))
  await engine(TRK_WB.snapshot()); expect([C.course, C.curSylId(), C.active], 'opened again on that course, that chart and that student').toEqual([c, s, a])
  const charts = await C.collectCharts([s], { deleted: true }), all = await C.collectStudents()
  const students = { ...all, courses: all.courses.filter((x: any) => x.id === c), byCourse: { [c]: all.byCourse[c] }, sylcat: all.sylcat.filter((x: any) => x.id === s) }
  world = { every: TRK_WB.snapshot(), text: JSON.stringify(F.buildFile({ savedAt: '2026-12-30T00:00:00Z', charts, students })), s, c, a, b }
  return world
}
/* every record and every leaf of the file, the first met of each kind of path */
function paths(w: World): { kind: string, at: (string | number)[] }[] {
  const file = JSON.parse(w.text), codes = new Set(file.charts.syllabi[w.s].map((e: any) => e.id)), met = new Map<string, (string | number)[]>()
  const walk = (v: any, at: (string | number)[], kind: string) => {
    if (at.length && !met.has(kind)) met.set(kind, at)
    if (v && typeof v === 'object') for (const k of Object.keys(v)) {
      const name = Array.isArray(v) ? '#' : k === w.s ? '<chart>' : k === w.c ? '<course>' : k === w.a || k === w.b ? '<student>' : codes.has(k) ? '<code>' : k.includes('▸') ? '<arrow>' : k
      walk(v[k], [...at, Array.isArray(v) ? Number(k) : k], kind ? kind + '.' + name : name)
    }
  }
  walk(file, [], ''); return [...met].map(([kind, at]) => ({ kind, at }))
}
function spoilt(w: World, at: (string | number)[], v: any) {
  const file = JSON.parse(w.text); let o = file; for (const k of at.slice(0, -1)) o = o[k]
  const k = at.at(-1)!; if (v !== OUT) o[k] = v; else if (Array.isArray(o)) o.splice(k as number, 1); else delete o[k]
  return file
}
/* A LIST WITH NO END MUST FAIL THE TEST, NOT HANG IT: one entry was made a failure, four thousand million of them. So while
   a case runs, every list that grows entry by entry is counted, and stopped at twenty million (a sound case on a shipped chart of 210
   events makes three) */
async function fused<T>(go: () => Promise<T>): Promise<T> {
  const push = Array.prototype.push; let n = 0
  // eslint-disable-next-line no-extend-native -- the one way to stop a loop that never comes back to the test; put back below
  Array.prototype.push = function (this: any[], ...x: any[]) { if (++n > 20_000_000) { n = 0; throw new Error('a list with no end') } return push.apply(this, x) }
  try { return await go() } finally { Array.prototype.push = push }
}
/* what the Tracker's page draws from the store, its windows among it (App.jsx's own list) */
const PIECES: any[] = [Header, ArrangeTools, SidePanel, Pop, ShowAllPanel, InfoModal, EditModal, OrdModal, CopyModal, DlgModal]
const drawnAs = (list: any[]) => list.map(P => renderToStaticMarkup(createElement(P, { zoom: 1 }))).join('')
const marked = () => C.SYL.find((e: any) => C.gradeOf(C.active, e.id) || C.failOf(C.active, e.id))
/* what the browser says of a fault in the code, never what the app says of a file */
const RAW = /is not (iterable|a function|defined|an object)|Cannot (read|convert|set|use)|undefined|\[object|Unexpected token/
/* one file brought in and the Tracker pressed after it: what is not as it must be, in words */
let atStart = false   /* the engine stands as make() left it: nothing has been taken since */
async function pressed(w: World, file: any, kind: string, v: any): Promise<string[]> {
  const STOP = new Error('stop'), bad: string[] = [], errs = vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  const step = async (what: string, go: () => any) => { try { await go() } catch (e: any) { bad.push(what + ': ' + String(e?.message || e).slice(0, 120)); throw STOP } }
  const there = (what: string, all: boolean) => {
    C.renderBoard(); const balls = document.querySelectorAll('#flowSvg .ball').length
    if (balls !== C.SYL.length) bad.push(what + ': ' + balls + ' balls of ' + C.SYL.length)
    const who = C.active, id = C.SYL[0]?.id; let html = ''
    for (const r of C.roster) if (r.id !== who) { C.setActive(r.id); html += drawnAs([SidePanel]) }
    if (who) C.setActive(who)
    if (all) {
      /* the chart's editor with its lines in hand, then every window that reads the course or the event */
      C.toggleArrange(); C.setTool('editlines'); C.toggleArrange()
      if (id && who) { C.openPop(id, { clientX: 1, clientY: 1 }); C.openFailLog(who); C.openLullPicker(who, (C.lulls[who] || []).length ? 0 : null); C.openEdit(id); C.openInfo(id) }
      C.openShowAll(); html += drawnAs(PIECES); shut()
    } else html += drawnAs([SidePanel])
    if (html.split('id="failsCard"').length - 1 !== C.roster.length) bad.push(what + ': a panel is not there')
    if (html.length > 3_000_000) bad.push(what + ': a page of ' + html.length + ' letters')
  }
  try {
    if (!atStart) await step('opening', () => engine(w.every))
    const before = JSON.stringify(TRK_WB.snapshot()); let said: string[] = []
    atStart = false
    await step('the import', async () => { said = await runImport(file) })
    const last = said.at(-1) || '', taken = /It is saved\./.test(last), same = JSON.stringify(TRK_WB.snapshot()) === before
    if (!last) bad.push('the import: it said nothing')
    const raw = said.find(x => RAW.test(x)); if (raw) bad.push('it said a programmer\'s words: ' + raw.slice(0, 90))
    if (!taken && !same) bad.push('refused (' + last.slice(0, 80) + '), and the store changed')
    await step('after the import', () => there('after the import', true))
    /* the detail typed here: gone only where the file named its own, a word or a number, in that very place */
    const own = kind === 'charts.eventInfoBySyl.<chart>.<code>.name' && (typeof v === 'string' || typeof v === 'number') ? String(v) : TYPED
    if (C.infoFor('TS-1', w.s).name !== own) bad.push('the detail typed here reads ' + JSON.stringify(C.infoFor('TS-1', w.s).name))
    atStart = !taken && same && !bad.length
    if (!taken) return bad
    const gone = marked() || C.SYL[0]
    if (gone) await step('an event deleted and ✓ Save changes', async () => {
      const n = C.SYL.length; C.openEdit(gone.id); await run(() => C.deleteFromEditModal())
      if (C.SYL.length >= n) throw new Error('it is not deleted')
      await run(() => C.saveChangesClick()); if (C.sylDirty) throw new Error('not saved')
      there('after the save', false)
    })
    await step('opened again', async () => { await engine(null); if (!C.ready || C.bootError) throw new Error('it does not open: ' + C.bootError); there('opened again', true) })
    if (gone && C.SYL.some((e: any) => e.id === gone.id)) bad.push('opened again: the event deleted is back')
    // eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the backup as the file holds it, its text read back: a structuredClone would keep what a file cannot hold
    await step('the export', async () => { F.readFile(JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-30T00:00:00Z', charts: await C.collectCharts(null, { deleted: true }), students: await C.collectStudents() })))) })
  } catch (e) { if (e !== STOP) bad.push(String((e as any)?.message || e)) } finally { if (bad.length) atStart = false }
  if (loose.length) bad.push('left uncaught: ' + loose[0])
  const net = errs.mock.calls.find(x => /could not be (drawn|laid out)/.test(String(x[0]))); if (net) bad.push('the chart could not be drawn (the net held): ' + String(net[1]).slice(0, 90))
  errs.mockRestore()
  return bad
}

const PARTS = [1, 2, 3, 4]
it.each(PARTS)('every kind of value in the app\'s own backup made wrong in every way, on the engine, part %i: refused with nothing changed, or taken and all of the Tracker there', async part => {
  clean ??= TRK_WB.snapshot()
  const w = await make(), all = paths(w).flatMap(p => VALUES.map(([name, v]) => ({ ...p, name, v }))), faults: string[] = []
  expect(all.length, 'the premise: a backup holding every kind of record').toBeGreaterThan(1000)
  atStart = false; expect(await pressed(w, JSON.parse(w.text), '', undefined), 'the premise: the backup itself is taken and all is there').toEqual([])
  await engine(w.every); expect((await runImport(JSON.parse(w.text))).at(-1), 'its chart and its students').toMatch(/^Brought in EVERY CHART TWO · students & marks restored/); expect(marked()?.id).toBe('FL-1')
  sweeping()
  for (const [i, x] of all.entries()) {
    if (i % PARTS.length !== part - 1) continue
    for (const f of await fused(() => pressed(w, spoilt(w, x.at, x.v), x.kind, x.v))) faults.push(x.kind + ' = ' + x.name + ' | ' + f)
  }
  expect(faults).toEqual([])
}, 240_000)

/* THE SAME IN THE WHOLE APP, one value of each kind of path: the one nothing can print. A file refused leaves the page and
   the store as they are, so those are brought in one after another into one page; each other has a page of its own. */
const refusedAsRead = (w: World, at: (string | number)[]) => { try { F.readFile(spoilt(w, at, NO_TEXT)); return false } catch { return true } }
const noTracker = () => { const p = page(); return p.bar && p.panel && p.balls === C.SYL.length ? null : JSON.stringify(p) + ' of ' + C.SYL.length }
async function wiped() {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  cleanup(); document.body.innerHTML = ''; swept(); await fresh(); await app('hunter'); await goTracker()
  sweeping()
}

it('in the whole app, each kind of path whose file is refused: said so, the page and the store as they were', async () => {
  clean ??= TRK_WB.snapshot(); const w = await make(), mine = paths(w).filter(p => refusedAsRead(w, p.at)), faults: string[] = []
  expect(mine.length, 'the premise').toBeGreaterThan(30)
  await wiped(); const before = JSON.stringify(TRK_WB.snapshot()); expect(noTracker()).toBeNull()
  for (const { kind, at } of mine) {
    const said = await fused(() => bringIn(spoilt(w, at, NO_TEXT)))
    if (said.length !== 1 || !/ file/.test(said[0]!) || RAW.test(said[0]!))faults.push(kind + ' | it said ' + JSON.stringify(said))
    if (noTracker()) faults.push(kind + ' | ' + noTracker())
    if (JSON.stringify(TRK_WB.snapshot()) !== before) { faults.push(kind + ' | the store changed'); break }
  }
  await again(); expect(noTracker(), 'opened again').toBeNull(); expect(faults).toEqual([]); expect(loose).toEqual([])
}, 120_000)

const APP_PARTS = [1, 2, 3]
it.each(APP_PARTS)('in the whole app, each kind of path whose file is taken, brought into a Tracker without that course, part %i: there after it, after a marked event is deleted and saved, and opened again', async part => {
  clean ??= TRK_WB.snapshot(); const w = await make(), mine = paths(w).filter(p => !refusedAsRead(w, p.at)).filter((_, i) => i % APP_PARTS.length === part - 1), faults: string[] = []; let deleted = 0
  for (const { kind, at } of mine) {
    const there = (what: string) => { const no = noTracker(); if (no) faults.push(kind + ' | ' + what + ': ' + no) }
    try {
      await wiped()
      const said = await fused(() => bringIn(spoilt(w, at, NO_TEXT))); if (!said.length) faults.push(kind + ' | the import said nothing')
      there('after the import')
      /* the course and the chart opened, as he would; each is there unless that part of the file was refused */
      await act(async () => { if (C.COURSES.some((x: any) => x.id === w.c)) await C.switchCourse(w.c); if (C.sylEntry(w.s)) await C.switchSyllabus(w.s) }); await settle(); there('the course opened')
      const gone = marked()
      if (gone) {
        deleted++
        await act(async () => { C.openEdit(gone.id); await answered(C, () => C.deleteFromEditModal()); await answered(C, () => C.saveChangesClick()) }); await settle()
        if (C.sylDirty || C.byid[gone.id]) faults.push(kind + ' | the event deleted is not saved'); there('after the save')
      }
      await again(); there('opened again')
    } catch (e: any) { faults.push(kind + ' | ' + String(e?.message || e).slice(0, 160)) }
    if (loose.length) faults.push(kind + ' | left uncaught: ' + loose[0])
  }
  expect(faults).toEqual([])
  expect(deleted, 'the premise: their students came in too').toBeGreaterThan(mine.length / 2)
}, 300_000)
