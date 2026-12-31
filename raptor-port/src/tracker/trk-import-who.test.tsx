// @vitest-environment jsdom
/* WHO AN IMPORT'S STUDENTS ARE (his D4900, D4591, D4611, 31 Dec 26 — [TRK-NO-TYPED-STUDENT], the plan's Task 4): a file's student
   is one of the app's people by his fixed id alone; the names in the file have no vote. The people are Raptor's own (PEOPLE
   through peoplewire.ts), as in trk-who.test.tsx, whose set-up this is. The presses are the File menu's own. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cleanup, fireEvent, render } from '@testing-library/react'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import { setStorageImpl } from './storage.js'
import { getPeople } from './people.js'
import { endTrackerSession } from './role.js'
import { wireTrackerPeople } from './peoplewire'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { notify } from '../state/store'
import { setHomeResolver } from '../engine/roster'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import SidePanel from './components/SidePanel.jsx'
import Header from './components/Header.jsx'
import { OrdModal } from './components/Modals.jsx'

const C: any = core, F: any = FMT, P: any = PEOPLE
const A = 'zzpa', B = 'zzpb', N = 'zzpn', M = 'zzpm'
let wb: Whiteboard, board: HTMLDivElement
const tick = () => new Promise(r => setTimeout(r, 0))
const settle = async () => { await C.whenLoaded(); for (let i = 0; i < 4; i++) await tick() }
const crossed = async () => { indexCallsigns(); notify(); await settle() }
const man = (id: string, cs: string) => { P[id] = { cs, seat: 'FCP', q: 'OCU' } }
const callsign = async (o: Record<string, string>) => { for (const k in o) P[k].cs = o[k]; await crossed() }
const archive = async (id: string) => { Object.assign(P[id], { archived: true, archivedBy: 'admin' }); await crossed() }
const del = async (id: string) => { Object.assign(P[id], { archived: true, archivedBy: 'del', deleted: true, deletedFrom: '2026-12-31' }); await crossed() }
const restart = async () => { C.resetInitForTests(); await C.rehydrateForTests(); await C.init(); await settle() }
/* one job, each question answered as it comes */
async function job(go: () => any, ans: (m: string) => any = () => true) {
  const said: string[] = []; let over = false, err: any = null
  const p = (async () => go())().catch(e => { err = e }).then(() => { over = true })
  for (let i = 0; i < 4000 && !over; i++) { if (C.dlg) { const m = String(C.dlg.msg); said.push(m); C.dlgClose(ans(m)) } await tick() }
  if (!over) throw new Error('it never ended'); await p; if (err) throw err
  await settle(); while (C.dlg) { said.push(String(C.dlg.msg)); C.dlgClose(true); await tick() }
  return said
}
const pick = (pid: string) => job(() => C.addStudent(), m => (/crew member/i.test(m) ? { pick: pid } : true))
const all = (pid: string) => C.roster.filter((r: any) => (C.pidOf(r.id) || r.pid) === pid)
const his = (pid: string) => { const l = all(pid); expect(l.length, pid + ' is on this chart, once').toBe(1); return l[0].id as string }
const off = (pid: string) => job(() => C.removeStudent(his(pid)))
const go = async (y: string) => { await C.switchSyllabus(y); await settle(); expect(C.curSylId()).toBe(y) }
const ev = (i = 0) => C.SYL[i].id as string
async function grade(id: string, g: string, i = 0) { C.setActive(id); C.openPop(ev(i), { clientX: 1, clientY: 1 }); await C.popGrade(g); await settle(); C.closePop(); expect(C.gradeOf(id, ev(i)) || '0').toBe(g) }
const has = (pid: string, i = 0) => C.gradeOf(his(pid), ev(i))
const charts = () => C.orderedSylIds() as string[]
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a backup is a file
const file = async () => JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', students: await C.collectStudents() })))
async function bring(f: any) { (window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(f) }); try { return await job(() => C.importClick()) } finally { delete (window as any).__pickOpenForTests } }
const OK = /students & marks restored/i
const course = async (name = 'ZZ COURSE') => { await job(() => C.addCourse(), m => (/name/i.test(m) ? name : true)); await settle(); expect(C.roster).toEqual([]); return C.course as string }
const chips = () => { const d = document.createElement('div'); d.innerHTML = renderToStaticMarkup(createElement(SidePanel as any)); return [...d.querySelectorAll('.chips .chip')].map(x => (x.textContent || '').trim()) }
const drop = () => { const d = document.createElement('div'); d.innerHTML = renderToStaticMarkup(createElement(Header as any)); return [...d.querySelectorAll('option')].map(x => (x.textContent || '').trim()) }
const rows = () => { const t = (wb.snapshot() as any).tracker as Record<string, string>; return Object.fromEntries(Object.entries(t).sort()) }
/* the store's list of a chart, a row put in by hand (a state only a file or old data can bring today) */
const list = async (c: string, y: string) => JSON.parse((await C.storedRecordForTests(`v3:${c}:${y}:roster`)) || '[]')
const putList = async (c: string, y: string, l: any[]) => { await C.storeRecordForTests(`v3:${c}:${y}:roster`, JSON.stringify(l)); await restart() }

const seed = { ...P }
beforeEach(async () => {
  for (const k of [A, B, N, M]) delete P[k]
  man(A, 'Raven'); man(B, 'Merlin'); man(N, 'Newman'); man(M, 'Fourth')
  try { localStorage.clear() } catch { /* none */ }
  wb = new Whiteboard(); setStorageImpl(trackerTarget(wb))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  while (C.dlg) C.dlgClose(null)
  wireTrackerPeople(); await crossed(); await restart()
})
afterEach(() => { setHomeResolver(null); cleanup(); board.remove(); for (const k of Object.keys(P)) if (!(k in seed)) delete P[k]; document.body.innerHTML = '' })

/* his marks as the store holds them on the chart on screen, whoever is on the list */
const kept = async (id: string) => JSON.parse((await C.storedRecordForTests(`v3:${C.course}:${C.curSylId()}:m:${id}`)) || '{}')[ev()]?.g || 0
const finish = async (pid: string) => { const id = his(pid), m = Object.fromEntries(C.SYL.map((e: any) => [e.id, { g: 'dco', f: 0 }])); await C.storeRecordForTests(`v3:${C.course}:${C.curSylId()}:m:${id}`, JSON.stringify(m)); await restart() }
const cvOf = (f: any) => f.students.byCourse[C.course], on = (f: any) => cvOf(f).bySyllabus[C.curSylId()]
/* the same file as another browser made it: every enrolment id its own */
const afar = (f: any) => { let t = JSON.stringify(f); const ids = new Set<string>(); for (const cv of Object.values(f.students.byCourse) as any[]) for (const b of Object.values(cv.bySyllabus) as any[]) for (const e of b.roster) ids.add(e.id); for (const i of ids) t = t.split(i).join('sfar' + i.slice(1)); return JSON.parse(t) }
/* the same as an older file: names alone */
const byNames = (f: any) => { const g = structuredClone(f); for (const cv of Object.values(g.students.byCourse) as any[]) { const nm: any = {}; for (const b of Object.values(cv.bySyllabus) as any[]) for (const e of b.roster) nm[e.id] = e.name; const re = (o: any) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [nm[k] || k, v])); for (const b of Object.values(cv.bySyllabus) as any[]) { b.roster = b.roster.map((e: any) => e.name); b.marks = re(b.marks); b.dates = re(b.dates) } cv.pace = re(cv.pace); cv.lulls = re(cv.lulls) } return g }

const seen = () => C.roster.map((r: any) => [C.nameOf(r.id), C.pidOf(r.id) || null, C.gradeOf(r.id, ev())])

it('I01 a backup, then two men\'s callsigns exchanged: taken, each his own grade, each shown by his callsign of now; the next backup is taken too', async () => {
  await course(); await pick(A); await pick(B); await grade(his(A), 'dco'); await grade(his(B), 'marg'); const f = await file(); await grade(his(A), '0'); await callsign({ [A]: 'Merlin', [B]: 'Raven' })
  expect((await bring(f)).join('|')).toMatch(OK); await restart(); expect([has(A), has(B)]).toEqual(['dco', 'marg']); expect([A, B].map(p => C.nameOf(his(p)).toUpperCase())).toEqual(['MERLIN', 'RAVEN']); expect((await bring(await file())).join('|')).toMatch(OK); expect(C.roster.length).toBe(2)
}, 30_000)
it('I02 a chain of three callsigns moved along since the backup, the last man taken off: taken, each his own grade', async () => {
  await course(); for (const p of [A, B, M]) await pick(p); await grade(his(A), 'dco'); await grade(his(B), 'marg'); await grade(his(M), 'dpco'); const f = await file(); await off(M); await callsign({ [M]: 'Gone away' }); await callsign({ [B]: 'Fourth' }); await callsign({ [A]: 'Merlin' })
  expect((await bring(f)).join('|')).toMatch(OK); await restart(); expect([has(A), has(B), has(M)]).toEqual(['dco', 'marg', 'dpco'])
}, 30_000)
it('I03 a backup with A in it; A taken off, his callsign given to a new man who is on the course and graded: taken, A back with his grade, the new man\'s not written over', async () => {
  await course(); await pick(A); await grade(his(A), 'dco'); const f = await file(); await off(A); await callsign({ [A]: 'Osprey' }); await callsign({ [N]: 'Raven' }); await pick(N); await grade(his(N), 'marg')
  expect((await bring(f)).join('|')).toMatch(OK); await restart(); expect([has(A), has(N)]).toEqual(['dco', 'marg']); expect(C.nameOf(his(A)).toUpperCase()).toBe('OSPREY')
}, 30_000)
it('I04 made before A was deleted with events to do; the new man of his callsign on the course now: A not added, the new man untouched, and everyone else in the file brought in', async () => {
  await course(); await pick(A); await pick(B); await grade(his(A), 'dco'); await grade(his(B), 'marg'); const a = his(A), f = await file(); await grade(his(B), '0'); await del(A); expect(all(A), 'the premise: he left').toEqual([]); await callsign({ [N]: 'Raven' }); await pick(N); await grade(his(N), 'dpco')
  expect((await bring(f)).join('|')).toMatch(OK); await restart(); expect(all(A)).toEqual([]); expect([has(B), has(N)]).toEqual(['marg', 'dpco']); expect(his(N)).not.toBe(a)
}, 30_000)
it('I05 the store holds A (archived) and N under one callsign on one chart; a file that lists N alone is brought in: A keeps his place, his grade reachable', async () => {
  const c = await course(); await pick(A); await grade(his(A), 'dco'); const y = C.curSylId(), l = await list(c, y); await archive(A); await callsign({ [N]: 'Raven' }); await putList(c, y, [...l, { id: 'snew', name: 'RAVEN', pid: N }]); const f = await file(); on(f).roster = on(f).roster.filter((e: any) => e.pid === N); on(f).marks = { snew: { [ev()]: { g: 'marg', f: 0 } } }
  const said = (await bring(f)).join('|'); await restart(); expect(his(A)).toBeTruthy(); expect(has(A)).toBe('dco'); expect(said).toMatch(OK); expect(has(N)).toBe('marg')
}, 30_000)
it('I06 the app\'s own backup of a course with two men of one callsign: taken over itself, and into a Tracker that has nothing of it, each his own grade', async () => {
  const c = await course(); await pick(A); await grade(his(A), 'dco'); const y = C.curSylId(), l = await list(c, y); await archive(A); await callsign({ [N]: 'Raven' }); await putList(c, y, [...l, { id: 'snew', name: 'RAVEN', pid: N }]); await grade(his(N), 'marg'); const f = await file()
  expect((await bring(f)).join('|')).toMatch(OK); expect([has(A), has(N)]).toEqual(['dco', 'marg'])
  setStorageImpl(trackerTarget(new Whiteboard())); await restart(); expect((await bring(f)).join('|')).toMatch(OK); await C.switchCourse(c); await settle(); if (C.curSylId() !== y) await go(y); expect([has(A), has(N)]).toEqual(['dco', 'marg'])
}, 30_000)
it('I07 a file\'s student linked to nobody who wears the callsign of a man here: the man\'s grade is not written over, whatever becomes of the other', async () => {
  await course(); await pick(A); await grade(his(A), 'dco'); const a = his(A), f = await file(); on(f).roster = [{ id: 'sother', name: 'RAVEN' }]; on(f).marks = { sother: { [ev()]: { g: 'marg', f: 0 } } }; cvOf(f).pace = {}; await bring(f); await restart(); expect(await kept(a)).toBe('dco'); expect(C.pidOf(a)).toBe(A)
}, 30_000)
it('I08 a man of the file (his person known) and a student here linked to nobody who wears that name: two students, the one here still linked to nobody, its grade kept', async () => {
  const s = C.roster.find((r: any) => r.name === 'STUDENT A'); await grade(s.id, 'dco'); const f = await file(); on(f).roster = [{ id: 'sother', name: 'STUDENT A', pid: A }]; on(f).marks = { sother: { [ev()]: { g: 'marg', f: 0 } } }; cvOf(f).pace = {}; cvOf(f).lulls = {}
  await bring(f); await restart(); expect(C.gradeOf(s.id, ev())).toBe('dco'); expect(C.pidOf(s.id)).toBeNull(); expect(has(A)).toBe('marg')
}, 30_000)
it('I09 the demo\'s own students, linked to nobody: the app\'s own backup gives them back their grades (over itself), the link still nobody\'s', async () => {
  const s = C.roster.find((r: any) => r.name === 'STUDENT A'); await grade(s.id, 'dco'); const f = await file(); await grade(s.id, '0'); expect((await bring(f)).join('|')).toMatch(OK); await restart(); expect(C.gradeOf(s.id, ev())).toBe('dco'); expect(C.pidOf(s.id)).toBeNull(); expect(C.roster.length).toBe(2)
}, 30_000)
it('I10 another browser\'s file, every id its own, a callsign changed here since: each man once, the file\'s grade on him, his callsign of now', async () => {
  await course(); await pick(A); await pick(B); const a = his(A); await grade(a, 'dco'); const f = afar(await file()); await grade(a, 'marg'); await callsign({ [A]: 'Osprey' }); expect((await bring(f)).join('|')).toMatch(OK); await restart(); expect(his(A)).toBe(a); expect(has(A)).toBe('dco'); expect(C.roster.length).toBe(2); expect(C.nameOf(a).toUpperCase()).toBe('OSPREY')
}, 30_000)
it('I11 the same, and the callsign given to another man on the course: neither takes the other\'s', async () => {
  await course(); await pick(A); const a = his(A); await grade(a, 'dco'); const f = afar(await file()); await grade(a, 'marg'); await callsign({ [A]: 'Osprey' }); await callsign({ [B]: 'Raven' }); await pick(B); await grade(his(B), 'dpco'); expect((await bring(f)).join('|')).toMatch(OK); await restart(); expect([has(A), has(B)]).toEqual(['dco', 'dpco'])
}, 30_000)
it('I12 a person this app does not hold, wearing the callsign of a man here: the man untouched; the stranger, if taken, is another, with a name', async () => {
  await course(); await pick(A); await grade(his(A), 'dco'); const f = await file(); on(f).roster = [{ id: 'sother', name: 'RAVEN', pid: 'nobodyhere' }]; on(f).marks = { sother: { [ev()]: { g: 'marg', f: 0 } } }; cvOf(f).pace = {}; const said = (await bring(f)).join('|'); await restart(); expect(has(A)).toBe('dco'); const x = all('nobodyhere'); if (x.length) expect(C.nameOf(x[0].id)).toMatch(/\w/); expect(said, 'taken').toMatch(OK)
}, 30_000)
it('I13 an older file by names alone, one of the names now another man\'s callsign: that man\'s grade is not written over in silence', async () => {
  await course(); await pick(A); await grade(his(A), 'dco'); const f = byNames(await file()); await callsign({ [A]: 'Osprey' }); await off(A); await callsign({ [N]: 'Raven' }); await pick(N); await grade(his(N), 'marg'); await bring(f); await restart(); expect(has(N)).toBe('marg')
}, 30_000)
it('I14 an older file by names alone, nobody\'s callsign moved since: his grade is either brought in or said to be left out, never dropped in silence', async () => {
  await course(); await pick(A); const a = his(A); await grade(a, 'dco'); const f = byNames(await file()); await grade(a, 'marg'); const said = (await bring(f)).join('|'); await restart(); const g = C.roster.map((r: any) => C.gradeOf(r.id, ev())); expect(g, 'a list of names alone stays in the backup').toEqual(['marg']); expect(said).toContain('The students could not be brought in.'); expect(said).not.toContain('It is saved.')
}, 30_000)
it('I15 the callsign in the file never becomes the name shown or the name the next export carries for him', async () => {
  await course(); await pick(A); const f = await file(); await off(A); await callsign({ [A]: 'Osprey' }); await pick(A); expect(C.nameOf(his(A)).toUpperCase(), 'the premise').toBe('OSPREY'); await bring(f); await restart(); expect(C.nameOf(his(A)).toUpperCase()).toBe('OSPREY'); expect(chips()[0]!.toUpperCase()).toContain('OSPREY')
}, 30_000)
it('I16 deleted after he had finished: his entry, marks and dates closed to an older file (D981, D4591), his callsign another man\'s on the same chart', async () => {
  await course(); await pick(A); await grade(his(A), 'marg'); const f = await file(); await finish(A); await del(A); expect(all(A).length, 'the premise: he stays').toBe(1); await callsign({ [N]: 'Raven' }); await pick(N); expect((await bring(f)).join('|')).toMatch(OK); await restart(); expect([has(A), has(N)]).toEqual(['dco', 0])
}, 30_000)
it('I17 one person under two enrolments in a file (two charts, an older split), into a Tracker that has nothing of it: neither grade is lost', async () => {
  const c = await course(); const [x, y] = charts(); await go(x!); await pick(A); await grade(his(A), 'dco'); const f = await file(), cv = f.students.byCourse[c]; cv.bySyllabus[y!] = { roster: [{ id: 'ssplit', name: 'RAVEN 2', pid: A }], marks: { ssplit: { [ev()]: { g: 'marg', f: 0 } } }, dates: {} }; if (!f.students.sylcat.some((e: any) => e.id === y)) f.students.sylcat.push({ id: y, name: C.sylName(y) })
  setStorageImpl(trackerTarget(new Whiteboard())); await restart(); const said = (await bring(f)).join('|'); if (!OK.test(said)) { expect(C.COURSES.some((e: any) => e.id === c), 'refused whole').toBe(false); return } await C.switchCourse(c); await settle(); await go(x!); expect(has(A)).toBe('dco'); await go(y!); const v = JSON.parse((await C.storedRecordForTests(`v3:${c}:${y}:m:${his(A)}`))!); expect(Object.values(v).map((q: any) => q.g)).toEqual(['marg'])
}, 30_000)
it('I18 the same person twice on one chart of a file, two grades: refused, or neither lost', async () => {
  await course(); await pick(A); await grade(his(A), 'dco'); const f = await file(); on(f).roster.push({ id: 'stwice', name: 'RAVEN 2', pid: A }); on(f).marks.stwice = { [ev(1)]: { g: 'marg', f: 0 } }; await grade(his(A), 'dpco'); const said = (await bring(f)).join('|'); await restart(); if (OK.test(said)) { const g = C.roster.flatMap((r: any) => [C.gradeOf(r.id, ev()), C.gradeOf(r.id, ev(1))]); expect(g).toContain('dco'); expect(g).toContain('marg') } else expect(has(A)).toBe('dpco')
}, 30_000)
it('I19 a person id no key can hold (a colon) in a file: the course is not damaged, others are still there after a restart', async () => {
  await course(); await pick(A); await grade(his(A), 'dco'); const f = await file(); on(f).roster.push({ id: 'sodd', name: 'ODD', pid: 'a:b:roster' }, { id: 'sodd2', name: 'ODD2', pid: '__proto__' }); on(f).marks.sodd = { [ev()]: { g: 'marg', f: 0 } }; await bring(f); await restart(); expect(has(A)).toBe('dco'); expect(C.roster.every((r: any) => /\w/.test(C.nameOf(r.id)))).toBe(true); await pick(B); await restart(); his(B)
}, 30_000)
it('I20 a file whose entry holds the id of a man here but another man\'s person: this man\'s grade never becomes the other\'s', async () => {
  await course(); await pick(A); await grade(his(A), 'dco'); const a = his(A), f = await file(); on(f).roster = [{ id: a, name: 'MERLIN', pid: B }]; on(f).marks = { [a]: { [ev()]: { g: 'marg', f: 0 } } }; const said = (await bring(f)).join('|'); await restart(); expect(has(A)).toBe('dco'); if (OK.test(said)) expect(has(B)).toBe('marg')
}, 30_000)
it('I21 a file for a chart put on another chart here, the man on both under one callsign shared: his grade on a chart the file does not hold stays', async () => {
  await course(); const [x, y] = charts(); await go(x!); await pick(A); await grade(his(A), 'dco'); const f = await file(); await go(y!); await pick(A); await grade(his(A), 'marg'); await go(x!); await grade(his(A), '0'); await callsign({ [A]: 'Osprey' }); expect((await bring(f)).join('|')).toMatch(OK); await restart(); await go(y!); expect(has(A)).toBe('marg'); await go(x!); expect(has(A)).toBe('dco'); expect(new Set((await Promise.all([x!, y!].map(k => list(C.course, k)))).flat().map((e: any) => e.id)).size, 'one enrolment').toBe(1)
}, 30_000)
it('I22 the course deleted here, a callsign given on, then the backup brought in: his grade on him, the new man nowhere', async () => {
  const c = await course(); await pick(A); await grade(his(A), 'dco'); const f = await file(); await job(() => C.delCourse()); await callsign({ [A]: 'Osprey' }); await callsign({ [N]: 'Raven' }); expect((await bring(f)).join('|')).toMatch(OK); await C.switchCourse(c); await settle(); expect(has(A)).toBe('dco'); expect(all(N)).toEqual([]); expect(C.nameOf(his(A)).toUpperCase()).toBe('OSPREY')
}, 30_000)
it('I23 the backup over itself, nothing changed since: every stored record byte for byte as it was, demo and picked, on two charts', async () => {
  await C.switchCourse(C.COURSES[0].id); await settle(); await pick(A); await grade(his(A), 'dco'); await go(charts()[1]!); await pick(A); await pick(B); await archive(B); await restart(); const was = rows(), f = await file(); expect((await bring(f)).join('|')).toMatch(OK); await restart(); const now = rows(); expect(Object.keys({ ...was, ...now }).filter(k => was[k] !== now[k])).toEqual([])
}, 30_000)
it('I24 picked on X, his callsign changed, then picked on Y: his own backup is one the app takes, over itself and into a Tracker that has nothing of it', async () => {
  const c = await course(); const [x, y] = charts(); await go(x!); await pick(A); await grade(his(A), 'dco'); await callsign({ [A]: 'Osprey' }); await go(y!); await pick(A); await pick(B); await grade(his(A), 'marg'); const f = await file(); expect((await bring(f)).join('|')).toMatch(OK)
  setStorageImpl(trackerTarget(new Whiteboard())); await restart(); expect((await bring(f)).join('|')).toMatch(OK); await C.switchCourse(c); await settle(); await go(x!); expect(has(A)).toBe('dco'); await go(y!); expect(has(A)).toBe('marg'); expect(C.roster.length).toBe(2)
}, 30_000)
it('I25 archived and no longer on the course, his backup brought in: he is back with his grade, as any student, under his callsign', async () => {
  await course(); await pick(A); await grade(his(A), 'dco'); const f = await file(); await off(A); await archive(A); expect((await bring(f)).join('|')).toMatch(OK); await restart(); expect(has(A)).toBe('dco'); expect(C.nameOf(his(A)).toUpperCase()).toBe('RAVEN')
}, 30_000)
it('I26 the demo course from another browser, its students linked to nobody and every id its own: no grade lost without a word', async () => {
  const s = C.roster.find((r: any) => r.name === 'STUDENT A'); await grade(s.id, 'dco'); const f = afar(await file()); await grade(s.id, 'marg'); const said = (await bring(f)).join('|'); await restart(); const l = C.roster.map((r: any) => [r.name, r.pid || null, C.gradeOf(r.id, ev())]); if (!l.some((e: any) => e[2] === 'dco')) expect(said).toMatch(/left out|not brought in|could not be brought/i)
}, 30_000)
it('A2 the demo course of another squadron\'s Tracker brought in here, twice: how many STUDENT A there are, and with which grades', async () => {
  await grade(C.roster[0].id, 'dco'); const c = C.course, f = await file(); setStorageImpl(trackerTarget(new Whiteboard())); await restart(); await grade(C.roster[0].id, 'marg'); await bring(f); const once = seen(); await bring(f); await restart(); const l = seen();
  expect(l.filter((x: any) => x[0] === 'STUDENT A').map((x: any) => x[2]).sort(), 'neither grade lost').toEqual(['dco', 'marg']); expect(l.length, 'the second time adds nobody').toBe(once.length)
}, 30_000)
it('B1 a person this app does not hold: whose grades they are can still be told from what is stored and from the next backup', async () => {
  await course(); await pick(B); const f = await file(); on(f).roster.push({ id: 'sfar', name: 'FARMAN', pid: 'nobodyhere' }); on(f).marks.sfar = { [ev()]: { g: 'marg', f: 0 } }; expect((await bring(f)).join('|')).toMatch(OK); await restart(); const l = await list(C.course, C.curSylId()), next = await file();
  expect(l.find((e: any) => e.pid === 'nobodyhere').name).toBe('FARMAN'); expect(on(next).roster.find((e: any) => e.pid === 'nobodyhere').name).toBe('FARMAN')
}, 30_000)
it('B2 the same person added to the app afterwards under his fixed id: his callsign shows, and picked he is the same enrolment', async () => {
  await course(); await pick(B); const f = await file(); on(f).roster.push({ id: 'sfar', name: 'FARMAN', pid: 'zzfar' }); on(f).marks.sfar = { [ev()]: { g: 'marg', f: 0 } }; await bring(f); await restart(); const id = his('zzfar'); man('zzfar', 'Farman'); await crossed(); expect(C.nameOf(id).toUpperCase()).toBe('FARMAN'); await pick('zzfar'); expect(his('zzfar')).toBe(id); expect(has('zzfar')).toBe('marg')
}, 30_000)
it('C1 names alone in a file of the newest version, brought in twice: what is there after', async () => {
  await course(); await pick(A); await grade(his(A), 'dco'); const f = byNames(await file()); await bring(f); await bring(f); await restart(); expect(has(A)).toBe('dco'); expect(C.roster.length, 'nobody added twice').toBeLessThanOrEqual(2)
}, 30_000)
it('U3 a deleted man left out of an import: somebody is told', async () => {
  await course(); await pick(A); await pick(B); await grade(his(A), 'dco'); const f = await file(); await del(A); const said = (await bring(f)).join('|'); expect(said).toContain('Not brought in, deleted since the backup was made: RAVEN (ZZ COURSE).')
}, 30_000)
it('U4 (U1, asserted) Crew order changed since the backup: after the import it is the order here', async () => {
  await course(); for (const p of [A, B, M]) await pick(p); const f = await file(); await C.saveCrewOrder([...C.roster].reverse().map((r: any) => r.id)); await settle(); expect(C.roster.map((r: any) => C.pidOf(r.id)), 'the premise').toEqual([M, B, A]); await bring(f); await restart(); expect(C.roster.map((r: any) => C.pidOf(r.id))).toEqual([M, B, A])
}, 30_000)
it('D4611 the question says the day the file was made; a man on two charts, deleted since, is named once a course; with nobody else in the file, nothing is said to be saved', async () => {
  await course(); const [x, y] = charts(); await go(x!); await pick(A); await go(y!); await pick(A); const f = await file(); f.savedAt = '2025-08-03T02:00:00.000Z'; await del(A)
  f.students.courses = f.students.courses.filter((e: any) => e.id === C.course); f.students.byCourse = { [C.course]: cvOf(f) }
  const said = await bring(f); expect(said[0]).toMatch(/^This file also contains students and marks\. It was made on 3 Aug 25\.\n\nBring them in too\? /)
  expect(said.at(-1)).toBe('Nothing was brought in.\n\nNot brought in, deleted since the backup was made: RAVEN (ZZ COURSE).'); expect(all(A)).toEqual([])
}, 30_000)
it('D4611 a file with no date: the question says nothing of one', async () => {
  await course(); await pick(A); const f = await file(); f.savedAt = null; expect((await bring(f))[0]).toMatch(/^This file also contains students and marks\.\n\nBring them in too\? /)
}, 30_000)

/* THE REPORT SAYS WHAT CAME IN ON A SKIPPED CHART (walker B's find 1, 1 Jan 27): "Skipped, left as they are here" stood over a
   chart whose students had just taken the file's marks. */
const whole = async (ids: string[]) => ({ ...(await file()), ...F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: await C.collectCharts(ids), students: await C.collectStudents() }) })
const skipAll = (f: any, people: boolean) => { (window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(f) }); return job(() => C.importClick(), m => (/already exists/.test(m) ? false : /also contains students/.test(m) ? people : true)).finally(() => { delete (window as any).__pickOpenForTests }) }
it('W01 a chart skipped, its students brought in: the report says the chart is unchanged and the file\'s marks came in; without the students it is left as it is', async () => {
  await course(); const y = C.curSylId() as string, z = charts().find(x => x !== y)!; await pick(A); await grade(his(A), 'dco'); const nm = C.curSylName(), one = await whole([y]), two = await whole([y, z]); await go(y)
  await grade(his(A), 'marg')
  let said = await skipAll(one, false); expect(said.at(-1)).toBe('Nothing was brought in.\n\nSkipped, left as they are here: ' + nm + '.'); expect(has(A), 'his mark here').toBe('marg')
  said = await skipAll(one, true); expect(has(A), 'the file\'s mark, as the question said').toBe('dco')
  expect(said.at(-1)).toBe('Students & marks restored.\n\nIt is saved.\n\nSkipped: ' + nm + '. The chart itself is unchanged, but students the file lists on it may now have the file’s marks.')
  said = await skipAll(two, true); expect(said.at(-1)).toMatch(/\n\nSkipped: [^,.]+, [^,.]+\. The charts themselves are unchanged, but students the file lists on them may now have the file’s marks\.$/)
})
/* THE QUESTION BEFORE A STUDENT GOES SAYS WHAT GOES (walker B's find 3, 1 Jan 27): pace and lull periods are the course's, and
   stay while he is on another chart of it. */
it('W02 Remove\'s question: his marks and dates on this syllabus go, his pace and lull periods only with the last syllabus of the course; and so it is', async () => {
  const c = await course(), y = C.curSylId() as string, z = charts().find(x => x !== y)!; await pick(A); await go(z); await pick(A); const id = his(A), paceKey = `v3:${c}:pace:${id}`
  expect(await C.storedRecordForTests(paceKey), 'the premise: a pace is stored').toBeTruthy()
  const said = await off(A); expect(said[0]).toBe('Remove RAVEN from ' + C.curSylName() + '?\n\nTheir marks and dates on this syllabus are deleted. Their pace and lull periods are deleted too, unless this student is also on another syllabus of this course. This cannot be undone.')
  expect(await C.storedRecordForTests(paceKey), 'on the other chart still: kept').toBeTruthy()
  await go(y); await off(A); expect(await C.storedRecordForTests(paceKey), 'off the last one: gone').toBeFalsy()
})
/* A DELETED MAN LEFT OUT OF AN IMPORT leaves nothing behind (the third read's Opus, 1 Jan 27: with his marks, dates and pace stored
   under a number nobody holds, every test stayed green) */
it('W03 a backup made before a man was deleted: he is left out, and so is every record of his', async () => {
  await course(); for (const p of [A, B]) await pick(p); await grade(his(A), 'dco'); await C.setEpw(his(A), '3'); await settle(); const f = await file(); await del(A); expect(all(A), 'the premise: he left').toEqual([])
  const was = Object.keys(rows()); expect((await bring(f)).join('|')).toMatch(OK); expect(Object.keys(rows()).filter(k => !was.includes(k))).toEqual([])
})
/* the same report with a deleted man in the file (the third read, 1 Jan 27): it said of everyone the file lists that the file's marks were in */
it('W04 a chart skipped, its students brought in: a man deleted since is left out and named; a deleted finisher\'s grade put right here stays, and one off the chart since comes back with the file\'s; the report is true of all three', async () => {
  await course(); const y = C.curSylId() as string, open = / may now have the file’s marks\.$/; for (const p of [A, B]) { await pick(p); await grade(his(p), 'dco') } let f = await whole([y]); await del(B)
  let said = (await skipAll(f, true)).at(-1)!; expect(said).toMatch(/deleted since the backup was made: MERLIN/); expect(said).toMatch(open); expect(all(B)).toEqual([])
  await finish(A); await del(A); f = await whole([y]); await grade(his(A), 'marg'); said = (await skipAll(f, true)).at(-1)!; expect(has(A), 'as it is here').toBe('marg'); expect(said).toMatch(open)
  await off(A); expect(all(A), 'the premise').toEqual([]); said = (await skipAll(f, true)).at(-1)!; expect(has(A), 'back, with the mark of the file').toBe('dco'); expect(said).toMatch(open)
})
/* a guard only old stored data can reach: a course here whose students still stand under names takes nothing of a file */
it('W05 a course here not converted yet: the file\'s students are refused and said, and what is stored of the course is as it was', async () => {
  const c = await course(); await pick(A); await grade(his(A), 'dco'); const f = await file(); await grade(his(A), 'marg'); await job(() => C.storeRecordForTests(`v3:${c}:idmig`, '')); const was = rows()
  const said = (await bring(f)).join('|'); expect(said).toMatch(/could not be brought in/); expect(rows()).toEqual(was)
})
