// @vitest-environment jsdom
/* WHO A TRACKER STUDENT IS (his D4900, 31 Dec 26 — [TRK-NO-TYPED-STUDENT]): one of the app's people, known by his fixed id
   alone, shown by the callsign he has in the app now. The people here are Raptor's own (PEOPLE through peoplewire.ts), so
   whatever crosses the bridge crosses here; a student is found by his person, never by a name. */
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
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
const drop = () => { const d = document.createElement('div'); d.innerHTML = renderToStaticMarkup(createElement(Header as any)); return [...d.querySelectorAll('#activeSel option')].map(x => (x.textContent || '').trim()) }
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

/* ---------- the callsign is the app's ---------- */
it('Z01 a callsign changed on Quals: shown at once on both charts, in the list, the picker and the card heads; his grade on him; no enrolment more', async () => {
  await course(); const [x, y] = charts(); await go(x!); await pick(A); const id = his(A); await grade(id, 'dco'); await go(y!); await pick(A)
  await callsign({ [A]: 'Osprey' })
  for (const k of [y!, x!]) { await go(k); expect(C.nameOf(his(A)).toUpperCase()).toBe('OSPREY'); expect(chips().join('|').toUpperCase()).toContain('OSPREY'); expect(drop().join('|').toUpperCase()).toContain('OSPREY'); expect(chips().join('|').toUpperCase()).not.toContain('RAVEN') }
  expect(has(A)).toBe('dco'); await restart(); expect(C.nameOf(his(A)).toUpperCase()).toBe('OSPREY')
})
it('Z05 archived, and his callsign then changed on Admin → Users: the course shows it', async () => { await course(); await pick(A); await archive(A); expect(C.nameOf(his(A)).toUpperCase()).toBe('RAVEN'); await callsign({ [A]: 'Osprey' }); expect(C.nameOf(his(A)).toUpperCase()).toBe('OSPREY') })
it('Z06 + Add never offers an archived, a deleted or a ground man, whatever crosses for the names', async () => {
  P.zzgnd = { cs: 'Ground', seat: 'GND', pers: true }; await archive(B); await del(M); const ids = getPeople().map((p: any) => p.id); expect(ids).toContain(A)
  let shown: string[] = []; await job(() => C.addStudent(), () => { shown = (C.dlg.listFn ? C.dlg.listFn() : C.dlg.list).map((p: any) => p.key); return null }); expect(shown).toContain(A); for (const x of [B, M, 'zzgnd']) expect(shown).not.toContain(x)
})
it('Z07 the Tracker opened before the app\'s people have crossed: nobody blank, nobody off a list, nothing written; the names right once they have', async () => {
  await course(); await pick(A); await grade(his(A), 'dco'); const a = his(A), keep = { ...P }, was = rows()
  for (const k of Object.keys(P)) delete P[k]; await crossed(); await restart(); expect(C.roster.map((r: any) => r.id)).toEqual([a]); expect(C.nameOf(a), 'the callsign he was picked with').toBe('RAVEN'); expect(chips()[0]).toMatch(/[A-Za-z]{2}/); expect(rows()).toEqual(was)
  Object.assign(P, keep); await crossed(); expect(C.nameOf(a).toUpperCase()).toBe('RAVEN'); expect(has(A)).toBe('dco'); expect(rows()).toEqual(was)
})
it('Z08 a person the app does not hold at all (another browser\'s): shown by a name, never blank, never another man', async () => {
  const c = await course(); await pick(B); const y = C.curSylId(), l = await list(c, y); await putList(c, y, [...l, { id: 'sfar', name: 'FARMAN', pid: 'nobodyhere' }]); expect(C.roster.length).toBe(2); expect(C.nameOf('sfar')).toBe('FARMAN'); expect(chips()[1]).toContain('FARMAN')
})
it('Z23 changes in the app that are not about a student\'s name: the Tracker is told nothing, and draws nothing', async () => {
  await course(); await pick(A); await archive(B); let n = 0; const end = C.subscribe(() => { n++ }); for (let i = 0; i < 5; i++) notify(); end(); expect(n).toBe(0)
})
it('Z25 a deleted man with events to do leaves; a new man of his callsign, on the course already or picked after, stays', async () => {
  const c = await course(); await pick(A); await pick(N); await grade(his(N), 'marg'); await del(A); expect(all(A)).toEqual([]); await callsign({ [N]: 'Raven' }); expect(has(N)).toBe('marg'); await restart(); expect(has(N)).toBe('marg'); expect((await list(c, C.curSylId())).length).toBe(1)
})
it('Z26 archived, then restored, then deleted: he keeps his callsign, "archived" or "deleted" is said of him in full, and each is drawn at once', async () => {
  await course(); await pick(A); const a = his(A); let n = 0; const end = C.subscribe(() => { n++ })
  const read = () => [C.nameOf(a), C.goneWord(a), C.fullName(a)]; expect(read()).toEqual(['RAVEN', '', 'RAVEN'])
  await archive(A); expect(read()).toEqual(['RAVEN', 'archived', 'RAVEN · archived']); expect(n).toBeGreaterThan(0); n = 0
  P[A].archived = false; await crossed(); expect(read()).toEqual(['RAVEN', '', 'RAVEN']); expect(n).toBeGreaterThan(0); end()
  const c = C.course, y = C.curSylId(); await del(A); await putList(c, y, [{ id: a, name: 'RAVEN', pid: A, goneKept: true }]); expect(read()).toEqual(['RAVEN', 'deleted', 'RAVEN · deleted'])
})
/* ---------- picked by his person, never by a name (+ Add, Remove, Crew order: Task 3) ---------- */
it('Z02 two men\'s callsigns exchanged on Quals, both on X, the first graded; he is then picked on Y: his own enrolment, the other\'s untouched, each shown by his callsign of now', async () => {
  await course(); const [x, y] = charts(); await go(x!); await pick(A); await pick(B); const [a, b] = [his(A), his(B)]; await grade(a, 'dco'); await grade(b, 'marg')
  await callsign({ [A]: 'Merlin', [B]: 'Raven' }); await go(y!); await pick(A); expect(his(A)).toBe(a); expect(all(B)).toEqual([])
  await go(x!); expect([has(A), has(B)]).toEqual(['dco', 'marg']); expect([a, b].map(i => C.nameOf(i).toUpperCase())).toEqual(['MERLIN', 'RAVEN'])
})
it('Z03 a callsign changed, the old one given to a new man, and he is picked on the same chart: added, his own, ungraded; the first keeps his grade', async () => {
  await course(); await pick(A); const a = his(A); await grade(a, 'dco'); await callsign({ [A]: 'Osprey' }); await callsign({ [N]: 'Raven' })
  await pick(N); expect(his(N)).not.toBe(a); expect([has(A), has(N)]).toEqual(['dco', 0]); expect(C.nameOf(his(N)).toUpperCase()).toBe('RAVEN')
})
it.each([['archived', archive], ['deleted, his course finished', del]])('Z04 a student %s, his callsign given to a new man, who is picked on the course, the same chart and another: both there, each with his own marks, over a restart', async (_n, end) => {
  await course(); const [x, y] = charts(); await go(x!); await pick(A); const a = his(A); await grade(a, 'dco')
  if (end === del) for (let i = 0; i < C.SYL.length; i++) if (C.gradeOf(a, ev(i)) === 0) { C.marks[a][ev(i)] = { g: 'na', f: 0 } } ; if (end === del) await C.storeRecordForTests(`v3:${C.course}:${x}:m:${a}`, JSON.stringify(C.marks[a]))
  await end(A); await callsign({ [N]: 'Raven' }); expect(his(A), 'the premise: he keeps his place').toBe(a)
  await pick(N); expect(his(N)).not.toBe(a); expect([has(A), has(N)]).toEqual(['dco', 0]); await grade(his(N), 'marg')
  await go(y!); await pick(N); expect(C.roster.length).toBe(1); await go(x!); await restart(); if (C.curSylId() !== x) await go(x!)
  expect([has(A), has(N)]).toEqual(['dco', 'marg'])
})
it('Z09 a man whose callsign is STUDENT A is picked on the demo course: his own enrolment; the demo\'s STUDENT A keeps its grade and stays linked to nobody', async () => {
  const s = C.roster.find((r: any) => r.name === 'STUDENT A'); expect(s, 'the premise').toBeTruthy(); await grade(s.id, 'dco'); await callsign({ [A]: 'Student A' })
  await pick(A); expect(his(A)).not.toBe(s.id); expect(has(A)).toBe(0); expect(C.pidOf(s.id)).toBeNull(); expect(C.gradeOf(s.id, ev())).toBe('dco')
})
it('Z10 on X and Y, taken off X where he was picked first, then picked there again: the same enrolment, X clean, Y and his pace as they were', async () => {
  await course(); const [x, y] = charts(); await go(x!); await pick(A); const a = his(A); await grade(a, 'dco'); await C.storeRecordForTests(`v3:${C.course}:pace:${a}`, JSON.stringify({ epw: 7, target: '2027-03-03' })); await restart(); if (C.curSylId() !== x) await go(x!); await go(y!); await pick(A); await grade(a, 'marg'); await go(x!); const pace = JSON.stringify(C.paceOf(a))
  await off(A); await pick(A); expect(his(A)).toBe(a); expect(has(A)).toBe(0); expect(JSON.stringify(C.paceOf(a))).toBe(pace); await go(y!); expect(has(A)).toBe('marg')
})
it('Z11 off every chart of the course, then picked again: a fresh start, nothing of his old grades, end dates or course start', async () => {
  const c = await course(); await pick(A); const a = his(A); await grade(a, 'dco'); await C.storeRecordForTests(`v3:${c}:pace:${a}`, JSON.stringify({ epw: 9, target: '2027-01-01', courseStart: '2020-01-01' })); await restart(); await off(A); await pick(A)
  expect(has(A)).toBe(0); const p = C.paceOf(his(A)); expect(p.target).toBeFalsy(); expect(p.courseStart).not.toBe('2020-01-01')
})
it('Z12 his only chart deleted, then picked on another: the course start asked in + Add is the one he gets (D1018), no old pace', async () => {
  const c = await course(); await job(() => C.addSyl(), m => (/name/i.test(m) ? 'TO GO' : true)); await pick(A); const a = his(A); await C.storeRecordForTests(`v3:${c}:pace:${a}`, JSON.stringify({ epw: 9, target: '2027-01-01', courseStart: '2020-01-01' })); await restart(); if (C.curSylName() !== 'TO GO') await go(C.sylIdOf('TO GO'))
  await job(() => C.delSyl()); await pick(A); const p = C.paceOf(his(A)); expect([p.epw, p.courseStart === '2020-01-01', p.target || null]).toEqual([2, false, null])
})
it('Z13 on two charts, the one he was picked on first deleted: picked nowhere again he is still himself, and a new man of his old callsign is another', async () => {
  await course(); await job(() => C.addSyl(), m => (/name/i.test(m) ? 'TO GO' : true)); await pick(A); const a = his(A); const y = charts()[0]!; await go(y); await pick(A); await grade(his(A), 'dco'); await go(C.sylIdOf('TO GO')); await job(() => C.delSyl()); await go(y)
  expect(his(A)).toBe(a); await callsign({ [A]: 'Osprey' }); await callsign({ [N]: 'Raven' }); await pick(N); expect(his(N)).not.toBe(a); expect([has(A), has(N)]).toEqual(['dco', 0])
})
it('Z14 on a chart since put away, picked on another: the same enrolment and pace', async () => {
  await course(); const [x, y] = charts(); await go(x!); await pick(A); const a = his(A); await C.storeRecordForTests('v3:master:sylhidden', JSON.stringify([x])); await go(y!); await pick(A); expect(his(A)).toBe(a)
})
it('Z15 a chart duplicated: the copy has nobody on it, and he is picked there as himself', async () => {
  await course(); await pick(A); const a = his(A); await grade(a, 'dco'); await job(() => C.dupSyl(), m => (/name/i.test(m) ? 'COPY' : true)); expect(C.roster).toEqual([]); await pick(A); expect(his(A)).toBe(a); expect(has(A)).toBe(0)
})
it('Z16 the course deleted, his callsign changed and given on, the course restored: his grade on him, his callsign of now, and the new man is another', async () => {
  const c = await course(); await pick(A); const a = his(A); await grade(a, 'dco'); await job(() => C.delCourse()); await callsign({ [A]: 'Osprey' }); await callsign({ [N]: 'Raven' }); await C.restoreCourse(c); await C.switchCourse(c); await settle()
  expect(has(A)).toBe('dco'); expect(C.nameOf(a).toUpperCase()).toBe('OSPREY'); await pick(N); expect(his(N)).not.toBe(a)
})
it('Z17 the name of whoever gave a mark stays as it was (D1589); ↶ takes the grade back off the same man after his callsign changed', async () => {
  await course(); await pick(A); const a = his(A); await grade(a, 'dco'); const m = JSON.stringify(C.marks[a]); await callsign({ [A]: 'Osprey' }); expect(JSON.stringify(C.marks[a])).toBe(m); await C.doUndo(); await settle(); expect(has(A)).toBe(0)
})
it('Z20 Crew order with two men of one callsign: the window saved as it opens, then with a row moved: each man once, in the order shown', async () => {
  const c = await course(); await pick(A); await pick(B); await pick(M); await archive(A); const y = C.curSylId(), [a, b, m] = [his(A), his(B), his(M)]; await callsign({ [M]: 'Raven' }); await putList(c, y, (await list(c, y)).map((e: any) => (e.id === m ? { ...e, name: 'RAVEN' } : e)))
  expect(C.roster.map((r: any) => r.id), 'the premise').toEqual([a, b, m]); const save = async (move: boolean) => { C.openOrdCrew(); const w = render(createElement(OrdModal as any)); if (move) { const down = [...w.container.ownerDocument.querySelectorAll('#ordList .ordrow button')].filter(x => /▼|down/i.test((x.textContent || '') + (x.getAttribute('title') || '') + (x.getAttribute('aria-label') || ''))); fireEvent.click(down[0]!) } const s = [...document.querySelectorAll('#ordModal button')].find(x => /save/i.test(x.textContent || ''))!; fireEvent.click(s); await settle(); w.unmount() }
  await save(false); expect(C.roster.map((r: any) => r.id)).toEqual([a, b, m]); await save(true); expect(C.roster.map((r: any) => r.id)).toEqual([b, a, m]); await restart(); expect(C.roster.map((r: any) => r.id)).toEqual([b, a, m])
})
it('Z21 + Add asked twice before the first is done (forced): one enrolment', async () => {
  await course(); let n = 0; const p = [C.addStudent(), C.addStudent()]; let over = false; void Promise.all(p).then(() => { over = true }); for (let i = 0; i < 200 && !over; i++) { while (C.dlg && n < 2) { n++; C.dlgClose({ pick: A }) } await tick() } await settle(); expect(all(A).length).toBe(1)
})
it('Z22 a student since posted to another squadron: still on the course under his callsign, one changed since then too; not offered in + Add; a man here given his old callsign is another', async () => {
  await course(); await pick(A); const a = his(A); await grade(a, 'dco'); setHomeResolver(p => (p === A ? 'u149' : 'u142')); await crossed(); expect(getPeople().map((p: any) => p.id)).not.toContain(A); expect(C.nameOf(his(A)).toUpperCase()).toBe('RAVEN')
  await callsign({ [A]: 'Osprey' }); await callsign({ [N]: 'Raven' }); await pick(N); expect([has(A), has(N)]).toEqual(['dco', 0]); expect(C.nameOf(his(A)).toUpperCase()).toBe('OSPREY')
})
it('Z24 two of one callsign on a chart: the question names him, and ✕ takes off the one pressed', async () => {
  const c = await course(); await pick(A); await pick(M); const y = C.curSylId(), m = his(M); await grade(his(A), 'dco'); await archive(A); await callsign({ [M]: 'Raven' }); await putList(c, y, (await list(c, y)).map((e: any) => (e.id === m ? { ...e, name: 'RAVEN' } : e))); await off(M); expect(all(M)).toEqual([]); expect(has(A)).toBe('dco')
})
it.each([['the switch pressed first, the man picked while it still loads', true], ['the man picked first, the switch pressed inside it', false]])('D1 %s: he is on one of the two charts, never on neither, or it is said', async (_n, first) => {
  const c = await course(); const [x, y] = charts(); await go(x!); const { storage } = await import('./storage.js') as any, get = storage.get, slow = async (k: string) => { const v = await get(k); for (let i = 0; i < 3; i++) await tick(); return v }
  storage.get = slow; let said: string[] = []
  try {
    const add = () => job(async () => { const p = C.addStudent(); await p }, m => (/crew member/i.test(m) ? { pick: A } : true))
    if (first) { const sw = C.switchSyllabus(y); await tick(); said = await add(); await sw } else { const p = add(); for (let i = 0; i < 3; i++) await tick(); const sw = C.switchSyllabus(y); said = await p; await sw }
    await settle()
  } finally { storage.get = get }
  const on = [(await list(c, x!)).length, (await list(c, y!)).length]; expect(on[0]! + on[1]!).toBe(1)
}, 30_000)
/* ---------- each press acts on what it was asked of ---------- */
/* a question left standing until the test answers it */
const asked = async (re: RegExp) => { for (let i = 0; i < 2000 && !(C.dlg && re.test(C.dlg.msg)); i++) await tick(); expect(String(C.dlg && C.dlg.msg)).toMatch(re) }
const rest = async (p: Promise<any>) => { let over = false; const said: string[] = []; void p.then(() => { over = true }); for (let i = 0; i < 4000 && (!over || C.dlg); i++) { if (C.dlg) { said.push(String(C.dlg.msg)); C.dlgClose(true) } await tick() } expect(over).toBe(true); await settle(); return said }
const graded = async () => { const c = await course(), [x, y] = charts(); await go(y!); await pick(A); await grade(his(A), 'marg'); await go(x!); await pick(A); await grade(his(A), 'dco'); return { c, x: x!, y: y!, a: his(A) } }
it('Z30 Remove asked on one chart, the chart switched before it is answered: refused and said, and he keeps his place and grades on both', async () => {
  const { c, x, y, a } = await graded(); const p = C.removeStudent(a); await asked(/^Remove RAVEN/); const sw = C.switchSyllabus(y); await settle(); expect(C.curSylId(), 'the premise').toBe(y); C.dlgClose(true)
  expect(await rest(Promise.all([p, sw]))).toEqual([C.NOT_SAVED]); for (const k of [x, y]) expect((await list(c, k)).map((e: any) => e.id)).toEqual([a]); expect(has(A)).toBe('marg'); await go(x); expect(has(A)).toBe('dco')
})
it('Z31 Remove answered first, the chart switched right behind it: he is off the chart he was asked about and no other', async () => {
  const { c, x, y, a } = await graded(); const p = C.removeStudent(a); await asked(/^Remove RAVEN/); C.dlgClose(true); await tick(); const sw = C.switchSyllabus(y)
  expect(await rest(Promise.all([p, sw]))).toEqual([]); expect(await list(c, x)).toEqual([]); expect((await list(c, y)).map((e: any) => e.id)).toEqual([a]); expect(has(A)).toBe('marg')
})
it.each([['the import moves the chart while Remove\'s question stands', false], ['Remove is answered before the import has moved it', true]])('Z32 %s', async (_n, first) => {
  const { c, x, y, a } = await graded(); await go(y); const f = await file(); await go(x)
  ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(f) })
  try {
    let im: Promise<any>, p: Promise<any>
    if (first) { p = C.removeStudent(a); await asked(/^Remove RAVEN/); im = C.importClick(); await tick(); C.dlgClose(true); const said = await rest(Promise.all([p, im])); expect(said.join('|')).toMatch(OK); expect(said).not.toContain(C.NOT_SAVED) }
    else {
      im = C.importClick(); await asked(/also contains students/i); p = C.removeStudent(a); C.dlgClose(true); await asked(/^Remove RAVEN/); for (let i = 0; i < 2000 && C.curSylId() !== y; i++) await tick(); await settle(); expect(C.curSylId(), 'the premise: the import moved the chart').toBe(y)
      C.dlgClose(true); expect(await rest(Promise.all([p, im]))).toContain(C.NOT_SAVED); expect((await list(c, x)).map((e: any) => e.id), 'on the chart he was asked about').toEqual([a])
    }
  } finally { delete (window as any).__pickOpenForTests }
  await settle(); expect((await list(c, y)).map((e: any) => e.id), 'on the other chart').toEqual([a]); await go(y); expect(has(A)).toBe('marg')
}, 30_000)
it('Z33 picked in + Add and archived before his turn comes: not added, and it is said', async () => {
  const c = await course(), y = C.curSylId(); const p = C.addStudent(); await asked(/crew member/i); const sw = C.switchSyllabus(y); C.dlgClose({ pick: A }); await archive(A)
  expect(await rest(Promise.all([p, sw]))).toEqual([C.NOT_SAVED]); expect(await list(c, y)).toEqual([])
})
it('Z34 picked in + Add, and his session ends before his turn comes: he is added to nothing', async () => {
  const c = await course(), y = C.curSylId(); const p = C.addStudent(); await asked(/crew member/i); C.dlgClose({ pick: A }); endTrackerSession(); await rest(p); expect(await list(c, y)).toEqual([])
})
it('Z35 picked again on the chart he is already on: he is the one on screen, once, his list and pace as they were', async () => {
  const c = await course(), y = C.curSylId(); await pick(A); await grade(his(A), 'dco'); await pick(B); const was = await list(c, y), pace = JSON.stringify(C.paceOf(his(A))); await pick(A); expect(C.active).toBe(his(A)); expect(await list(c, y)).toEqual(was); expect(has(A)).toBe('dco'); expect(JSON.stringify(C.paceOf(his(A)))).toBe(pace)
})
it('Z36 Crew order with an archived man: his name is grey, no word after it (D4960), and A–Z goes by the callsign alone, two alike keeping their places', async () => {
  await course(); for (const p of [A, B, M, N]) await pick(p); await archive(A); await callsign({ [M]: 'Raven', [N]: 'Raven B' }); const [a, b, m, n] = [his(A), his(B), his(M), his(N)]
  C.openOrdCrew(); const w = render(createElement(OrdModal as any)); const names = () => [...document.querySelectorAll('#ordList .onm')].map(x => (x.querySelector('.gonenm') ? 'grey ' : '') + x.textContent)
  expect(names()).toEqual(['grey RAVEN', 'MERLIN', 'RAVEN', 'RAVEN B']); fireEvent.click(document.querySelector('#ordAlpha')!); expect(names()).toEqual(['MERLIN', 'grey RAVEN', 'RAVEN', 'RAVEN B'])
  fireEvent.click(document.querySelector('#ordSave')!); await settle(); w.unmount(); expect(C.roster.map((r: any) => r.id)).toEqual([b, a, m, n])
})

/* A WINDOW LEFT OPEN ON A MAN WHO THEN LEAVES (the Opus scenario designer's first find, 31 Dec 26): deleted by keyboard, or by a posting on its day */
it('Z37 Crew order open, and a man on it deleted with events to do: his row goes, the others stay in the order set, and it saves', async () => {
  await course(); for (const p of [A, B, M]) await pick(p); const [b, m] = [his(B), his(M)]
  C.openOrdCrew(); const w = render(createElement(OrdModal as any)); const names = () => [...document.querySelectorAll('#ordList .onm')].map(x => x.textContent)
  fireEvent.click(document.querySelector('#ordAlpha')!); const was = names(); expect(was).toHaveLength(3); const his0 = C.nameOf(his(A))
  await del(A); w.rerender(createElement(OrdModal as any)); expect(names()).toEqual(was.filter(x => x !== his0))
  fireEvent.click(document.querySelector('#ordSave')!); await settle(); w.unmount(); expect(new Set(C.roster.map((r: any) => r.id))).toEqual(new Set([b, m])); expect(C.roster).toHaveLength(2)
})
it('Z38 Failures, Down days, a lull period or Copy to… open on a man then deleted with events to do: shut; open on another, it stays, he is no longer ticked in Copy to…', async () => {
  for (const mine of [true, false]) {
    await course('ZZ ' + mine); for (const p of [A, B, M]) await pick(p); const a = his(A), b = his(B), m = his(M), on = mine ? a : b
    C.openFailLog(on); C.openDownLog(on); C.openLullPicker(on); C.openLullCopy(on); C.toggleLullCopy(mine ? b : a, true); C.toggleLullCopy(m, true)
    const down = C.downLog; expect(C.failLog, 'the premise').toBe(on); expect(C.lullCopy.picked).toHaveLength(2)
    await del(A)
    expect([C.failLog, C.downLog, C.lullPick && C.lullPick.student, C.lullCopy && C.lullCopy.from]).toEqual(mine ? [null, null, null, null] : [b, down, b, b])
    if (!mine) expect(C.lullCopy.picked).toEqual([m])
    C.closeFailLog(); C.closeDownLog(); C.closeLullPicker(); C.closeLullCopy(); Object.assign(P[A], { archived: false, deleted: false }); delete P[A].archivedBy; await crossed()
  }
})
it('Z40 the marking window open on one man as another is deleted with events to do: it stays, on him, and his grade is his; open on the man who leaves, it shuts and marks nobody', async () => {
  for (const mine of [false, true]) {
    await course('ZZ pop ' + mine); for (const p of [A, B, M]) await pick(p); const a = his(A), b = his(B), m = his(M), on = mine ? a : b, ev = C.SYL[0].id
    C.setActive(on); C.openPop(ev, { clientX: 1, clientY: 1 }); expect(C.pop?.id, 'the premise').toBe(ev)
    await del(A); expect(C.roster.map((r: any) => r.id), 'he has left').toEqual([b, m])
    expect([C.pop ? C.pop.id : null, C.active]).toEqual(mine ? [null, b] : [ev, b])
    if (!mine) { await C.popGrade('dco'); await settle(); C.closePop() }
    expect([b, m].map(s => C.gradeOf(s, ev) || '0')).toEqual(mine ? ['0', '0'] : ['dco', '0'])
    Object.assign(P[A], { archived: false, deleted: false }); delete P[A].archivedBy; await crossed()
  }
})
/* WHAT IS OPEN ON A STUDENT AS HE CHANGES OR LEAVES (the third read, 1 Jan 27) */
const panel = async () => { const { useSyncExternalStore } = await import('react'), Live = () => { useSyncExternalStore(C.subscribe, C.getVersion); return createElement(SidePanel as any, { zoom: 1 }) }; return render(createElement(Live)) }
const back = async (id: string) => { Object.assign(P[id], { archived: false, deleted: false }); delete P[id].archivedBy; delete P[id].deletedFrom; await crossed() }
it('Z41 the cursor in Set pace as the man picked is deleted: what is typed next is nobody\'s; as he is archived, or another man leaves, it is his still', async () => {
  const epw = () => document.querySelector('#epwIn') as HTMLInputElement, kept = async (id: string) => String(JSON.parse((await C.storedRecordForTests(`v3:${C.course}:pace:${id}`)) || '{}').epw)
  for (const way of ['he is deleted', 'he is archived', 'another is deleted']) {
    await course('ZZ ' + way); for (const p of [A, B, M]) await pick(p); const [a, b, m] = [his(A), his(B), his(M)]; for (const s of [a, b, m]) await C.setEpw(s, '2'); C.setActive(b); await settle()
    const w = await panel(); epw().focus(); await act(async () => { await (way === 'he is archived' ? archive(B) : del(way === 'he is deleted' ? B : A)) })
    const at = document.activeElement as HTMLInputElement; if (at.id === 'epwIn') await act(async () => { fireEvent.change(at, { target: { value: at.value + '5' } }); await settle() })
    expect([await kept(a), await kept(b), await kept(m)], way).toEqual(way === 'he is deleted' ? ['2', '2', '2'] : ['2', '25', '2']); w.unmount(); for (const p of [A, B]) await back(p)
  }
})
it('Z42 "Remove his lull period?" open as he is deleted: shut, and his period stays on record; as he is archived it says so and still removes; as another leaves it is as it was; a question waiting behind it goes with its man alone', async () => {
  for (const way of ['deleted', 'archived', 'another', 'waiting']) {
    await course('ZZ ' + way); for (const p of [A, B]) await pick(p); const b = his(B); C.openLullPicker(b); await C.lullDayClick('2027-01-11'); await C.lullDayClick('2027-01-12'); await settle()
    const key = `v3:${C.course}:lulls:${b}`, was = await C.storedRecordForTests(key); expect(was, 'the premise').toMatch(/2027-01-11/)
    const first = way === 'waiting' ? C.uiConfirm('another question') : null, p = C.removeLull(b, 0); await tick()
    if (way === 'archived') await archive(B); else await del(way === 'another' ? A : B)
    expect(C.dlg ? String(C.dlg.msg).split('’s lull')[0] : null, way).toBe(({ deleted: null, archived: 'Remove MERLIN · archived', another: 'Remove MERLIN', waiting: 'another question' } as any)[way])
    if (way === 'waiting') { C.dlgClose(true); await tick(); expect(C.dlg, 'the one behind it went with him').toBe(null) }
    while (C.dlg) { C.dlgClose(true); await tick() } await first; await p; await settle(); if (way === 'deleted' || way === 'waiting') expect(await C.storedRecordForTests(key), way).toBe(was); else expect(JSON.parse((await C.storedRecordForTests(key))!), way).toEqual([])
    for (const x of [A, B]) await back(x)
  }
})
it('Z43 an event\'s bubble, a failure\'s and Remove\'s question left open: his name goes grey, or says the word, as he is archived, and is as it was when he is restored; as he leaves, none of them is on him', async () => {
  const el = document.createElement('i'), bub = () => { const x = document.getElementById('detailBubble'); return x && x.style.display === 'block' ? x : null }, grey = () => [...(bub()?.querySelectorAll('.gonenm') || [])].map(x => x.textContent); document.body.appendChild(el)
  for (const kind of ['event', 'failure']) {
    await course('ZZ ' + kind); for (const p of [A, B]) await pick(p); const a = his(A), e0 = ev(); for (const s of [a, his(B)]) await C.storeRecordForTests(`v3:${C.course}:${C.curSylId()}:m:${s}`, JSON.stringify({ [e0]: { g: 'dco', f: 1 } })); await go(C.curSylId()); C.setActive(a)
    if (kind === 'event') C.showEventBubble(e0, el, true); else C.showFailBubble(a, e0, 0, el, true); const q = C.removeStudent(a); await tick()
    expect([bub()?.textContent?.includes('RAVEN'), grey(), String(C.dlg.msg).split(' from ')[0]], 'the premise').toEqual([true, [], 'Remove RAVEN'])
    await archive(A); expect([bub()?.textContent?.includes('RAVEN'), new Set(grey()), String(C.dlg.msg).split(' from ')[0]], kind).toEqual([true, new Set(['RAVEN']), 'Remove RAVEN · archived'])
    await back(A); expect([grey(), String(C.dlg.msg).split(' from ')[0]], kind).toEqual([[], 'Remove RAVEN'])
    await del(A); expect(all(A), 'he left').toEqual([]); expect(bub()?.textContent?.includes('RAVEN') || false, kind).toBe(false); expect(C.dlg, kind).toBe(null); await q; C.hideDetailBubble(); await back(A)
  }
  el.remove()
})
it('Z45 a callsign with markup in it is plain text wherever his name is drawn as a string: an event\'s bubble and a failure\'s, here and archived', async () => {
  const el = document.createElement('i'); document.body.appendChild(el); await course(); await pick(A); const a = his(A), e0 = ev(); await C.storeRecordForTests(`v3:${C.course}:${C.curSylId()}:m:${a}`, JSON.stringify({ [e0]: { g: 'dco', f: 1 } })); await go(C.curSylId()); C.setActive(a)
  await callsign({ [A]: '<img id="zzpwn">' })
  for (const gone of [false, true]) { if (gone) await archive(A); for (const show of [() => C.showEventBubble(e0, el, true), () => C.showFailBubble(a, e0, 0, el, true)]) { show(); const b = document.getElementById('detailBubble')!; expect(b.textContent!.toUpperCase(), 'the premise: he is named in it').toContain('ZZPWN'); expect(document.querySelector('#detailBubble img')).toBe(null); C.hideDetailBubble() } }
  el.remove()
})
it('Z44 the hover on his puck says archived or deleted, and on a man still here says neither (D4960\'s fourth reading)', async () => {
  await course(); for (const p of [A, B, M]) await pick(p); for (const p of [A, B]) await C.storeRecordForTests(`v3:${C.course}:${C.curSylId()}:m:${his(p)}`, JSON.stringify(Object.fromEntries(C.SYL.map((e: any) => [e.id, { g: 'dco', f: 0 }])))); await go(C.curSylId()); await archive(A); await del(B)
  const d = document.createElement('div'); d.innerHTML = renderToStaticMarkup(createElement(SidePanel as any)); const t = [...d.querySelectorAll('.chips .puck')].map(x => x.getAttribute('title') || '')
  expect(t.map(x => [/^(Raven|Merlin|Fourth) · /.test(x), (/ · (archived|deleted)$/.exec(x) || [])[1]])).toEqual([[true, 'archived'], [true, 'deleted'], [true, undefined]])
})
/* THE NAME IS GREY WHEREVER THE TRACKER DRAWS IT, NO WORD AFTER IT (D4960; the three places the reader of the walk's order found writing the old word in the name's own ink) */
it('Z39 the grey name in Crew order, in an event\'s bubble and in a failure\'s bubble, for an archived and a deleted man, and not for a man here', async () => {
  await course(); for (const p of [A, B, M]) await pick(p); const [a, b, m] = [his(A), his(B), his(M)], ev = C.SYL[0].id
  for (const s of [a, b, m]) { C.setActive(s); await C.storeRecordForTests(`v3:${C.course}:${C.curSylId()}:m:${s}`, JSON.stringify(Object.fromEntries(C.SYL.map((e: any) => [e.id, { g: 'dco', f: 1 }])))) } await go(C.curSylId()); await archive(A); await del(B)
  const words = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; expect(d.textContent).not.toMatch(/archived|deleted/); return [...d.querySelectorAll('.gonenm')].map(x => x.textContent) }, chip = document.createElement('span'); document.body.appendChild(chip)
  for (const [s, w] of [[a, [C.nameOf(a)]], [b, [C.nameOf(b)]], [m, []]] as const) {
    expect(C.gradeOf(s, ev), 'the premise').toBe('dco'); expect(words(C.markHtml(s, ev)), 'an event\'s bubble').toEqual(w); expect(C.markHtml(s, ev)).toContain(C.nameOf(s))
    C.showFailBubble(s, ev, 0, chip); expect(words(document.getElementById('detailBubble')?.innerHTML || 'no bubble'), 'a failure\'s bubble').toEqual(w)
  }
  expect(readFileSync('src/tracker/tracker.css', 'utf8'), 'the bubble hangs outside the page, whose own rule for the grey name does not reach it').toMatch(/^#detailBubble \.gonenm\{color:/m)
  C.openOrdCrew(); const w = render(createElement(OrdModal as any)); expect([...document.querySelectorAll('#ordList .onm')].map(x => [x.textContent, !!x.querySelector('.gonenm')])).toEqual([[C.nameOf(a), true], [C.nameOf(b), true], [C.nameOf(m), false]]); w.unmount(); C.closeOrd(); chip.remove()
})
