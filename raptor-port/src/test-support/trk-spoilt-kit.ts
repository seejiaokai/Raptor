/* [TRK-EVENTS-LIST-UNCHECKED], A TRACKER FILE SPOILED BY HAND: what its tests share (30 Dec 26, his D4822: no bad file
   can leave the app blank). Moved whole out of tracker/trk-students-file.test.tsx, not one assertion changed: in one file
   the lot took eight minutes. That file keeps the cases that name their place; the case that names none is below, each part
   of it run by a small file of its own (tracker/trk-spoilt-*.test.ts). Each file calls withThird() and spoiltFile() at its
   top. A plain .ts file on purpose: it exports helpers, never a component. */
import { afterAll, afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { signInAs } from './msq-world'
import { $, app, doing, settle, goTracker, C, TRK_WB } from './msq-guard-testkit'
import { answered, putEvents } from './trk-put-events'
import * as F from '../tracker/app/fileFormat.js'
import Header from '../tracker/components/Header.jsx'
import ArrangeTools from '../tracker/components/ArrangeTools.jsx'
import SidePanel from '../tracker/components/SidePanel.jsx'
import Pop from '../tracker/components/Pop.jsx'
import ShowAllPanel from '../tracker/components/ShowAllPanel.jsx'
import { CopyModal, DlgModal, EditModal, InfoModal, OrdModal } from '../tracker/components/Modals.jsx'
import { App } from '../ui/App'
import { setPage } from '../state/view'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
/* an error nobody caught is a blank page in the browser: none may be left */
export const loose: string[] = []
const onLoose = (e: any) => { loose.push(String(e?.message || e).slice(0, 160)) }
/* each case starts on the store as the first one found it: a damaged course left behind would fail every case after it */
let clean: any = null
export const keepClean = () => { clean ??= TRK_WB.snapshot() }
async function fresh() { C.resetInitForTests(); if (clean) TRK_WB.fill(clean); await C.rehydrateForTests() }
/* called once by each file, at its top, after withThird() */
export function spoiltFile() {
  process.on('unhandledRejection', onLoose); process.on('uncaughtException', onLoose)
  afterAll(() => { process.off('unhandledRejection', onLoose); process.off('uncaughtException', onLoose) })
  afterEach(async () => { vi.restoreAllMocks(); cleanup(); document.body.innerHTML = ''; await fresh() })
  afterEach(() => { cleanup(); swept(); sweeping() })
}
export const page = () => ({ bar: !!$('#hSearch'), balls: document.querySelectorAll('#flowSvg .ball').length, panel: !!$('#page-tracker .sidecol .card') })
/* the app closed and opened again on what is stored */
export async function again() {
  cleanup(); document.body.innerHTML = ''; C.resetInitForTests(); await C.rehydrateForTests()
  render(createElement(App)); await settle(); await doing(() => setPage('tracker'))
  /* waited on what is asked, and not for long: on the fault it never comes */
  await vi.waitFor(() => expect(C.ready && !!$('#page-tracker #board')).toBe(true), { timeout: 2500, interval: 20 }).catch(() => {})
  await settle()
}
export async function bringIn(file: any) {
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
export const students = async () => JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-30T00:00:00Z', students: await C.collectStudents() })))
/* a value JSON can hold and nothing can turn into text: it throws wherever the app prints it or compares it */
export const NO_TEXT = { toString: 1, valueOf: 1 }

/* ============ THE CASE THAT NAMES NO PLACE ============
   Every case in trk-students-file.test.tsx names the place it was found in, and twice the next fault was in a place nobody had named. So here the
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
   that is left so): the named cases filled 3.9 of the worker's 4 GB, and a thousand more pages come here. So what a case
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

/* the parts, one test file each (trk-spoilt-engine-<part>.test.ts): the whole in one file took eight minutes, and GitHub
   runs a file on one machine. trk-spoilt-refused.test.ts holds that every part has its file */
export const PARTS = [1, 2, 3, 4]
export const enginePart = (which: number) => it.each([which])('every kind of value in the app\'s own backup made wrong in every way, on the engine, part %i: refused with nothing changed, or taken and all of the Tracker there', async part => {
  keepClean()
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

export const refusedFiles = () => it('in the whole app, each kind of path whose file is refused: said so, the page and the store as they were', async () => {
  keepClean(); const w = await make(), mine = paths(w).filter(p => refusedAsRead(w, p.at)), faults: string[] = []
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

/* one test file each: trk-spoilt-app-<part>.test.ts */
export const APP_PARTS = [1, 2, 3]
export const appPart = (which: number) => it.each([which])('in the whole app, each kind of path whose file is taken, brought into a Tracker without that course, part %i: there after it, after a marked event is deleted and saved, and opened again', async part => {
  keepClean(); const w = await make(), mine = paths(w).filter(p => !refusedAsRead(w, p.at)).filter((_, i) => i % APP_PARTS.length === part - 1), faults: string[] = []; let deleted = 0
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
