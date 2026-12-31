// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED], a file's STUDENTS part, in the whole app (D4822: no bad file can leave the app blank).
   The file is the app's own export of what is on screen with one value in it made wrong by hand, brought back in by
   the File menu's Import, its students said yes to. The Tracker must still be there, and there again once the app is
   closed and opened: a lull list that is no list left it on "Loading…" at every opening. */
/* The case that names no place, every value of a file made wrong in turn, is trk-spoilt-*.test.ts. */
import { expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { app, settle, goTracker, C, TRK_WB } from '../test-support/msq-guard-testkit'
import { again, bringIn, keepClean, loose, NO_TEXT, page, spoiltFile, students } from '../test-support/trk-spoilt-kit'
import { answered } from '../test-support/trk-put-events'
import * as F from './app/fileFormat.js'
import { storage } from './storage.js'
withThird()
spoiltFile()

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
  await app('hunter'); await goTracker(); keepClean()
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
  await app('hunter'); await goTracker(); keepClean()
  const sid = C.roster[0].id, syl = C.curSylId(), id = C.SYL[0].id, f = await students()
  /* (2,000 here: at 4,000,000,000 the tab itself hung, and so would this test on the code before the cure) */
  f.students.byCourse[C.course].bySyllabus[syl].marks[sid] = { [id]: { g: 0, f: 2000 } }
  await bringIn(f); await act(async () => { C.setActive(sid) }); await settle()
  expect(C.failDates(sid, id).length).toBe(99); expect(document.querySelectorAll('#failChips > *').length).toBe(99)
}, 60_000)

/* A STUDENTS FILE WRITES ONLY FOR THE STUDENTS IT LISTS: the question he says yes to promises "Anyone the file does not name
   keeps theirs, untouched" (D132). One taken off a chart's list, his record left under it, was written over with it. */
const key = (c: string, ...p: string[]) => ['v3', c, ...p].join(':')
const his = async (c: string, s: string, y: string) => Object.fromEntries(await Promise.all(([['marks', [y, 'm', s]], ['dates', [y, 'd', s]], ['pace', ['pace', s]], ['lulls', ['lulls', s]]] as [string, string[]][]).map(async ([n, p]) => [n, await C.storedRecordForTests(key(c, ...p))])))
let home = ''   /* the chart he had open last is his own pick and outlives a test: each starts on the same one */
async function two() {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); keepClean()
  home ||= C.curSylId(); if (C.curSylId() !== home) { await act(async () => { await C.switchSyllabus(home) }); await settle() }
  const c = C.course, y = C.curSylId(), [a, b] = C.roster.map((r: any) => r.id), id = C.SYL[0].id
  for (const s of [a, b]) { await act(async () => {
    await C.storeRecordForTests(key(c, y, 'm', s), JSON.stringify({ [id]: { g: 'marg', f: 0 } })); await C.storeRecordForTests(key(c, y, 'd', s), JSON.stringify({ lastSyll: '2026-08-01', lastCurr: '2026-08-02' }))
    await C.storeRecordForTests(key(c, 'pace', s), JSON.stringify({ epw: 3, target: '2026-12-01' })); await C.storeRecordForTests(key(c, 'lulls', s), JSON.stringify([{ start: '2026-08-05', end: '2026-08-06' }])) }) }
  await settle(); await again(); return { c, y, a, b, id, was: await his(c, a, y), f: await students() }
}
const FULL = { m: { g: 'dco', f: 3 }, d: { lastSyll: '2025-01-01', lastCurr: '2025-01-01' }, p: { epw: 9 }, l: [{ start: '2025-01-01', end: '2025-01-02' }] }
it.each<[string, (cv: any, s: string, y: string, id: string) => void]>([
  ['an empty record of his left', (cv, s, y) => { Object.assign(cv.bySyllabus[y].marks, { [s]: {} }); cv.bySyllabus[y].dates[s] = {}; cv.pace[s] = {}; cv.lulls[s] = [] }],
  ['a full one', (cv, s, y, id) => { cv.bySyllabus[y].marks[s] = { [id]: FULL.m }; cv.bySyllabus[y].dates[s] = FULL.d; cv.pace[s] = FULL.p; cv.lulls[s] = FULL.l }],
  ['nothing', (cv, s, y) => { cv.bySyllabus[y].marks[s] = null; cv.bySyllabus[y].dates[s] = null; cv.pace[s] = null; cv.lulls[s] = null }],
  ['his pace and lulls alone', (cv, s, y) => { delete cv.bySyllabus[y].marks[s]; delete cv.bySyllabus[y].dates[s]; cv.pace[s] = FULL.p; cv.lulls[s] = FULL.l }],
])('a student taken off the file\'s list, %s under it: every record of his as it was', async (_n, spoil) => {
  const { c, y, a, b, id, was, f } = await two(), cv = f.students.byCourse[c]
  for (const s of Object.values(cv.bySyllabus) as any[]) s.roster = (s.roster || []).filter((r: any) => r.id !== a)
  spoil(cv, a, y, id); cv.bySyllabus[y].marks[b] = { [id]: { g: 'dco', f: 1 } }
  expect((await bringIn(f)).join('\n')).toMatch(/students & marks restored/i)
  expect(await his(c, a, y)).toEqual(was); expect(C.roster.some((r: any) => r.id === a), 'still on the chart').toBe(true)
  expect(C.gradeOf(b, id), 'the one it lists is brought in').toBe('dco'); await again(); expect(C.gradeOf(a, id)).toBe('marg')
}, 60_000)
it('off one chart\'s list and on another\'s: that chart alone is brought in; his pace too', async () => {
  const { c, y, a, id, was, f } = await two(), cv = f.students.byCourse[c], other = C.orderedSylIds().find((s: string) => s !== y)
  cv.bySyllabus[other] = { roster: [cv.bySyllabus[y].roster.find((r: any) => r.id === a)], marks: { [a]: { X: { g: 'dco', f: 0 } } }, dates: {} }
  if (!f.students.sylcat.some((e: any) => e.id === other)) f.students.sylcat.push({ id: other, name: C.sylName(other) })
  cv.bySyllabus[y].roster = cv.bySyllabus[y].roster.filter((r: any) => r.id !== a); cv.bySyllabus[y].marks[a] = {}; cv.pace[a] = FULL.p
  await bringIn(f); const now = await his(c, a, y)
  expect([now.marks, now.dates]).toEqual([was.marks, was.dates]); expect(JSON.parse((await his(c, a, other)).marks!)).toEqual({ X: { g: 'dco', f: 0 } }); expect(JSON.parse(now.pace!)).toEqual(FULL.p); expect(id).toBeTruthy()
}, 60_000)
it('the file knows him by another id, and holds a record under this browser\'s own id for him: his listed one is brought in', async () => {
  const { c, y, a, id, f } = await two(), cv = f.students.byCourse[c], r = cv.bySyllabus[y].roster.find((x: any) => x.id === a)
  r.id = 'sfromafar'; cv.bySyllabus[y].marks = { sfromafar: { [id]: { g: 'dpco', f: 0 } }, [a]: {} }; cv.lulls = {}; cv.pace = {}; cv.bySyllabus[y].dates = {}
  await bringIn(f); expect(C.gradeOf(a, id)).toBe('dpco')
}, 60_000)
it('a list of names with a record under an id beside it: that record is no one\'s the file names', async () => {
  const { c, y, a, b, was, f } = await two(), cv = f.students.byCourse[c], name = (s: string) => cv.bySyllabus[y].roster.find((r: any) => r.id === s).name
  const nb = name(b); cv.bySyllabus = { [y]: { roster: [nb], marks: { [nb]: {}, [a]: {} }, dates: { [a]: {} } } }; cv.pace = { [a]: FULL.p }; cv.lulls = { [a]: [] }
  await bringIn(f); expect(await his(c, a, y)).toEqual(was)
}, 60_000)
it.each([['nothing', null, false], ['a word', 'x', false], ['a list', [], false], ['an empty record', {}, true]])('a listed student whose marks in the file are %s: his own stay, but for an empty record, which is a record', async (_n, v, replaced) => {
  const { c, y, a, was, f } = await two(); f.students.byCourse[c].bySyllabus[y].marks[a] = v; f.students.byCourse[c].bySyllabus[y].dates[a] = v; f.students.byCourse[c].pace[a] = v
  await bringIn(f); const now = await his(c, a, y)
  if (replaced) expect(JSON.parse(now.marks!)).toEqual({}); else expect(now).toEqual(was)
}, 60_000)
it('the course is here already: the file\'s own pace, end date and lulls for the whole course do not reach a student it never names', async () => {
  const { c, y, a, b, f } = await two(), cv = f.students.byCourse[c], plan = await C.storedRecordForTests(key(c, 'plan'))
  await act(async () => { for (const s of [a, b]) for (const k of ['pace', 'lulls']) await C.storeRecordForTests(key(c, k, s), '') }); await settle(); await again(); const was = [JSON.stringify(C.pace[a]), JSON.stringify(C.lulls[a])]
  cv.bySyllabus[y].roster = cv.bySyllabus[y].roster.filter((r: any) => r.id !== a); cv.pace = {}; cv.lulls = {}; Object.assign(cv.plan, { epw: 7, target: '2027-01-01', lulls: FULL.l, sylId: y })
  await bringIn(f); await again(); expect([JSON.stringify(C.pace[a]), JSON.stringify(C.lulls[a])]).toEqual(was); expect(JSON.parse((await C.storedRecordForTests(key(c, 'plan')))!)).toEqual({ ...JSON.parse(plan || '{}'), sylId: y })
}, 60_000)
/* A COURSE DELETED HERE KEEPS ITS STUDENTS (D128), so it is here: asked of a list of courses, it was not, and the file's own
   pace, end dates and lulls for the course reached whoever the file never names (D132; two readers, 31 Dec 26) */
it.each<[string, (plan: any) => void]>([
  ['a pace and an end date', p => { Object.assign(p, { epw: 7, target: '2027-01-01', target2: '2027-02-01' }) }], ['a lull', p => { p.lulls = FULL.l }],
])('a course deleted here, %s for the whole course in the file: neither the student it leaves out nor one added since is reached', async (_n, spoil) => {
  const { c, y, a, f } = await two(), cv = f.students.byCourse[c]
  await act(async () => { for (const r of C.roster) for (const k of ['pace', 'lulls']) await C.storeRecordForTests(key(c, k, r.id), '') }); await settle(); await again()
  await act(async () => { await answered(C, () => C.addStudent(), () => { const l = C.dlg.listFn ? C.dlg.listFn() : C.dlg.list; return { pick: l[0].key } }) }); await settle(); const since = C.active
  const read = () => JSON.stringify([a, since].map(id => [C.pace[id], C.lulls[id] || []])), was = read(); expect(since).not.toBe(a)
  cv.bySyllabus[y].roster = cv.bySyllabus[y].roster.filter((r: any) => r.id !== a); cv.pace = {}; cv.lulls = {}; spoil(cv.plan)
  await act(async () => { await answered(C, () => C.addCourse(), () => 'SECOND') }); await settle(); await act(async () => { await C.switchCourse(c) }); await settle(); await act(async () => { await answered(C, () => C.delCourse()) }); await settle()
  expect(C.COURSES.some((x: any) => x.id === c), 'the premise').toBe(false)
  await bringIn(f); await again(); if (C.course !== c) await act(async () => { await C.switchCourse(c) }); await settle(); expect(C.course).toBe(c); expect(C.roster.map((r: any) => r.id)).toEqual(expect.arrayContaining([a, since])); expect(read()).toBe(was)
}, 60_000)
/* WHO AN ENTRY IS: the enrolment's own id first. Matched by name first, an older backup laid the renamed man's marks over the
   new man who has his old name now (Astra, 31 Dec 26) */
const names = () => Object.fromEntries(C.roster.map((r: any) => [r.id, r.name]))
it.each([['a new man has his old name', false], ['the two names swapped', true]])('an older backup, and since then a student renamed: %s: it is taken, each man\'s marks on him, under his name here', async (_n, swap) => {
  const { a, b, id, y, c, f } = await two(), was = names(), old = was[a]; let other = b
  f.students.byCourse[c].bySyllabus[y].marks[a] = { [id]: { g: 'dco', f: 0 } }; f.students.byCourse[c].bySyllabus[y].marks[b] = { [id]: { g: 'dpco', f: 0 } }
  const rename = async (who: string, to: string) => { await act(async () => { await answered(C, () => C.renameStudent(who), () => to) }); await settle(); expect(names()[who]).toBe(to) }
  await rename(a, 'FOR A WHILE')
  if (swap) { await rename(b, old); await rename(a, was[b]) } else {
    await act(async () => { await answered(C, () => C.addStudent(), () => old) }); await settle(); other = C.active; expect([a, b]).not.toContain(other)
    await act(async () => { C.openPop(id, { clientX: 1, clientY: 1 }); await C.popGrade('marg') }); await settle()
  }
  const now = names(); expect(now[other]).toBe(old)
  expect((await bringIn(f)).join('\n')).toMatch(/students & marks restored/i); await again()
  expect(names(), 'each under his name here').toEqual(now); expect(C.gradeOf(a, id), 'the file\'s marks, on him').toBe('dco'); expect(C.gradeOf(other, id)).toBe(swap ? 'dpco' : 'marg')
}, 60_000)
it.each<[string, any, any]>([
  ['its own values', { epw: 7, target: '2027-01-01', target2: '2027-02-01' }, { epw: 7, target: '2027-01-01', target2: '2027-02-01' }],
  ['values that are none', { epw: { a: 1 }, target: { a: 1 }, target2: [1] }, { epw: null, target: null, target2: null }],
])('a course new here takes the file\'s plan whole, %s: read for a student with none of his own', async (_n, plan, want) => {
  const { c, y, a, f } = await two(), id = 'cbrandnew1', s = f.students
  s.courses = [{ id, name: 'BRAND NEW' }]; s.byCourse = { [id]: s.byCourse[c] }; const cv = s.byCourse[id]; cv.pace = {}; cv.lulls = {}; Object.assign(cv.plan, plan, { sylId: y })
  expect((await bringIn(f)).join('\n')).toMatch(/students & marks restored/i); await act(async () => { await C.switchCourse(id) }); await settle()
  expect(C.course).toBe(id); const { epw, target, target2 } = C.pace[a]; expect({ epw, target, target2 }).toEqual(want); expect(page().panel).toBe(true)
}, 60_000)
it('a course no list here names, its records still held: a student the file leaves out is not reached', async () => {
  const { c, y, a, b, f } = await two(), cv = f.students.byCourse[c], read = async () => [await C.storedRecordForTests(key(c, 'plan')), await his(c, a, y)]
  const plan = JSON.parse((await C.storedRecordForTests(key(c, 'plan')))!); await act(async () => { await answered(C, () => C.addCourse(), () => 'SECOND') }); await settle()
  await act(async () => { await C.storeRecordForTests('v3:courses', JSON.stringify(C.COURSES.filter((x: any) => x.id !== c))) }); await settle(); await again(); expect(C.COURSES.some((x: any) => x.id === c), 'the premise').toBe(false)
  const was = await read(); cv.bySyllabus[y].roster = cv.bySyllabus[y].roster.filter((r: any) => r.id === b); Object.assign(cv.plan, { epw: 7, target: '2027-01-01', lulls: FULL.l, sylId: y })
  expect((await bringIn(f)).join('\n')).toMatch(/students & marks restored/i); const now = await read()
  expect(JSON.parse(now[0] as string)).toEqual({ ...plan, sylId: y }); expect(now[1]).toEqual(was[1])
}, 60_000)
it('whether the course holds records cannot be asked: taken as held, and the file\'s plan reaches nobody it leaves out', async () => {
  const { c, y, b, f } = await two(), cv = f.students.byCourse[c], plan = JSON.parse((await C.storedRecordForTests(key(c, 'plan')))!), real = storage.list.bind(storage); let asked = 0
  cv.bySyllabus[y].roster = cv.bySyllabus[y].roster.filter((r: any) => r.id === b); Object.assign(cv.plan, { epw: 7, target: '2027-01-01', lulls: FULL.l, sylId: y })
  vi.spyOn(storage, 'list').mockImplementation((async (p: string) => { if (p === 'v3:' + c + ':' && String(new Error('where').stack).includes('courseHasRecords')) { asked++; throw new Error('cannot be asked') } return real(p) }) as any)
  expect((await bringIn(f)).join('\n')).toMatch(/students & marks restored/i); expect(asked, 'the premise').toBeGreaterThan(0); expect(JSON.parse((await C.storedRecordForTests(key(c, 'plan')))!)).toEqual({ ...plan, sylId: y })
}, 60_000)
/* WHOSE ENROLMENT: a chart's list may link him to his person and another's not, so it is asked of all the course's charts */
const P1 = 'person-one', P2 = 'person-two'
it.each<[string, 'refused' | 'taken', (o: { a: string, b: string, link: (id: string, p: string, on?: 'before' | 'after') => void, entry: (id: string) => any }) => void]>([
  ['the file\'s entry is another person\'s, linked here on the chart in the file', 'refused', o => { o.link(o.a, P1); o.entry(o.a).pid = P2 }],
  ['the same, linked here on another chart alone, one before it', 'refused', o => { o.link(o.a, P1, 'before'); o.entry(o.a).pid = P2 }],
  ['the same, on one after it', 'refused', o => { o.link(o.a, P1, 'after'); o.entry(o.a).pid = P2 }],
  ['the file\'s person is linked here to another enrolment of the course', 'refused', o => { o.link(o.b, P1); o.entry(o.a).pid = P1 }],
  ['the file names no person', 'taken', o => { o.link(o.a, P1); delete o.entry(o.a).pid }],
  ['the file names no person, linked here on another chart alone, one before it', 'taken', o => { o.link(o.a, P1, 'before'); delete o.entry(o.a).pid }],
  ['the file names no person, linked here on one after it', 'taken', o => { o.link(o.a, P1, 'after'); delete o.entry(o.a).pid }],
  ['another browser\'s file, its own ids, the person the same', 'taken', o => { o.link(o.a, P1); Object.assign(o.entry(o.a), { id: 'sfromafar', pid: P1, name: 'AS HE IS THERE' }) }],
])('%s: %s', async (_n, want, set) => {
  const { c, y, a, b, id, f } = await two(), cv = f.students.byCourse[c], ids = C.SYLS.map((x: any) => x.id) as string[], at = ids.indexOf(y), list = structuredClone(C.roster) as any[], far = [{ ...list.find(r => r.id === a) }]
  cv.bySyllabus = { [y]: cv.bySyllabus[y] }; const entries = Object.fromEntries(cv.bySyllabus[y].roster.map((r: any) => [r.id, r])); let there = ''; expect(at > 0 && at < ids.length - 1, 'the premise: a chart either side').toBe(true)
  for (const r of list) delete r.pid; for (const r of cv.bySyllabus[y].roster) delete r.pid; delete far[0].pid
  set({ a, b, link: (s, p, on) => { if (on) { far[0].pid = p; there = ids[on === 'before' ? at - 1 : at + 1]! } else list.find(r => r.id === s).pid = p }, entry: s => entries[s] })
  await act(async () => { await C.storeRecordForTests(key(c, y, 'roster'), JSON.stringify(list)); if (there) await C.storeRecordForTests(key(c, there, 'roster'), JSON.stringify(far)) }); await settle(); await again()
  const e = entries[a]; cv.bySyllabus[y].marks = { [e.id]: { [id]: { g: 'dco', f: 0 } } }; const was = await his(c, a, y), said = (await bringIn(f)).join('\n')
  if (want === 'refused') { expect(said).toMatch(/names a different person/i); expect(await his(c, a, y)).toEqual(was); expect(C.gradeOf(a, id)).toBe('marg') } else {
    expect(said).toMatch(/students & marks restored/i); expect(C.gradeOf(a, id)).toBe('dco'); expect(C.roster.filter((r: any) => r.pid === P1).map((r: any) => r.id), 'his link stays, on him alone').toEqual([a]) }
  await again(); expect(C.roster.length, 'nobody twice').toBe(list.length)
}, 60_000)
/* HIS OWN BACKUP IS TAKEN, whatever ordinary presses came before it (three readers, 31 Dec 26) */
const add = async (answer: (l: any[]) => any) => { let said: string[] = []; await act(async () => { said = await answered(C, async () => { await C.addStudent(); await C.whenLoaded(); for (let i = 0; i < 50 && !C.dlg; i++) await new Promise(r => setImmediate(r)) }, m => (/crew member/.test(m) ? answer(C.dlg?.listFn ? C.dlg.listFn() : []) : true)) }); await settle(); return said }
const rename = async (who: string, to: string) => { await act(async () => { await answered(C, () => C.renameStudent(who), () => to) }); await settle(); expect(C.roster.find((r: any) => r.id === who)?.name).toBe(to) }
const go = async (y: string) => { await act(async () => { await C.switchSyllabus(y) }); await settle(); expect(C.curSylId()).toBe(y) }
/* one list of every name each enrolment of the course has, over all its charts */
const labels = async (c: string) => { const o: Record<string, Set<string>> = {}; for (const e of C.SYLS) for (const r of JSON.parse((await C.storedRecordForTests(key(c, e.id, 'roster'))) || '[]')) (o[r.id] ??= new Set()).add(r.name); return Object.values(o).map(x => x.size) }
const taken = async () => { const f = await students(); expect((await bringIn(f)).join('\n')).toMatch(/students & marks restored/i) }
it.each([['on the chart before', 0], ['on the chart after', 1]])('a callsign typed on one chart, the same man picked from the roster on another, renamed, and a second man picked %s: refused, one man to an enrolment, and the backup is taken', async (_n, first) => {
  const { c } = await two(), [x, y] = C.orderedSylIds() as string[]; const at = first ? [y!, x!] : [x!, y!]; let p: any[] = []
  await go(at[0]!); await add(l => { const on = new Set(C.roster.map((r: any) => r.name)); p = l.filter(q => !on.has(String(q.label).toUpperCase())); return String(p[0].label) }); const id = C.active, typed = C.roster.find((r: any) => r.id === id); expect(typed.pid, 'the premise: typed, linked to nobody').toBeFalsy()
  await go(at[1]!); await add(() => ({ pick: p[0].key })); expect(C.active, 'the same enrolment').toBe(id); await rename(id, String(p[1].label).toUpperCase())
  await go(at[0]!); const n = C.roster.length; expect((await add(() => ({ pick: p[1].key }))).join('\n')).toMatch(/linked to a different person on the roster/); expect(C.roster.length).toBe(n)
  const who = new Set<string>(); for (const e of C.SYLS) for (const r of JSON.parse((await C.storedRecordForTests(key(c, e.id, 'roster'))) || '[]')) if (r.id === id && r.pid) who.add(r.pid); expect([...who]).toEqual([p[0].key]); await taken()
  await add(() => ({ pick: p[0].key })); expect(C.roster.find((r: any) => r.id === id)?.pid, 'the man himself picked there: his link carried').toBe(p[0].key); await taken()
}, 90_000)
it('a typed student linked on another chart, his callsign typed on a third: the link rides along', async () => {
  await two(); const [x, y, z] = C.orderedSylIds() as string[]; let p: any[] = []
  await go(x!); await add(l => { const on = new Set(C.roster.map((r: any) => r.name)); p = l.filter(q => !on.has(String(q.label).toUpperCase())); return String(p[0].label) }); const id = C.active
  await go(y!); await add(() => ({ pick: p[0].key })); await go(z!); await add(() => String(p[0].label)); expect(C.active).toBe(id); expect(C.roster.find((r: any) => r.id === id)?.pid).toBe(p[0].key)
}, 60_000)
it('a backup, then a student of it added to a second chart and renamed: brought back, one name on every chart, and the next backup is taken', async () => {
  const { c, a, y, f } = await two(), other = C.orderedSylIds().find((s: string) => s !== y)
  const only = f.students.byCourse[c], man = only.bySyllabus[y].roster.find((r: any) => r.id === a); only.bySyllabus[other] = { roster: [], marks: {}, dates: {} }
  if (!f.students.sylcat.some((e: any) => e.id === other)) f.students.sylcat.push({ id: other, name: C.sylName(other) })
  await go(other); await add(() => man.name); expect(C.active).toBe(a); await rename(a, 'HIS NEW NAME')
  expect((await bringIn(f)).join('\n')).toMatch(/students & marks restored/i); await again(); expect(new Set(await labels(c)), 'one name each').toEqual(new Set([1])); await taken(); await again(); expect(C.roster.length).toBeGreaterThan(0)
}, 60_000)
it.each([['the new man still here: both as they are here', false], ['the new man taken off, and his old name given back: both as in the file', true]])('a renamed student and a new man of his old name, backed up; brought back with %s', async (_n, back) => {
  const { a } = await two(), old = C.roster.find((r: any) => r.id === a).name; await rename(a, 'HIS NEW NAME'); await add(() => old); const b = C.active, both = Object.fromEntries(C.roster.map((r: any) => [r.id, r.name])), f = await students()
  if (back) { await act(async () => { await answered(C, () => C.removeStudent(b)) }); await settle(); await rename(a, old) }
  expect((await bringIn(f)).join('\n')).toMatch(/students & marks restored/i); await again(); expect(Object.fromEntries(C.roster.map((r: any) => [r.id, r.name]))).toEqual(both)
}, 60_000)
it('the file links him to his person on one chart alone, and that is not the man here: refused', async () => {
  const { c, y, a, f } = await two(), cv = f.students.byCourse[c], other = C.orderedSylIds().find((s: string) => s !== y), list = structuredClone(C.roster) as any[], was = await his(c, a, y)
  list.find(r => r.id === a).pid = 'person-one'; await act(async () => { await C.storeRecordForTests(key(c, y, 'roster'), JSON.stringify(list)) }); await settle(); await again()
  const e = cv.bySyllabus[y].roster.find((r: any) => r.id === a); delete e.pid; cv.bySyllabus = { [y]: cv.bySyllabus[y], [other]: { roster: [{ ...e, name: e.name, pid: 'person-two' }], marks: {}, dates: {} } }
  if (!f.students.sylcat.some((x: any) => x.id === other)) f.students.sylcat.push({ id: other, name: C.sylName(other) }); cv.bySyllabus[y].roster = cv.bySyllabus[y].roster.map((r: any) => (r.id === a ? { ...r, id: 'sfromafar' } : r)); cv.bySyllabus[other].roster[0].id = 'sfromafar'; cv.bySyllabus[y].marks = { sfromafar: {} }
  expect((await bringIn(f)).join('\n')).toMatch(/names a different person/i); expect(await his(c, a, y)).toEqual(was)
}, 60_000)
it('his own full backup, brought back into a Tracker that has nothing of it: every student\'s record byte for byte', async () => {
  await two(); await act(async () => { await answered(C, () => C.renCourse(), () => 'HIS OWN COURSE') }); await settle()
  const f = await students(), kept = () => { const o: Record<string, string> = TRK_WB.snapshot().tracker; return Object.fromEntries(Object.entries(o).map(([k, v]) => [k.slice(k.indexOf('@') + 1), v] as [string, string]).filter(([k]) => /:(m|d|pace|lulls|enr|plan)(:|$)/.test(k))) }
  const was = kept(), ids = Object.keys(was); expect(ids.length).toBeGreaterThan(6)
  /* wiped: the app ships its demo course again, and his own is not there until the file brings it */
  const all = TRK_WB.snapshot(); TRK_WB.fill({ ...all, tracker: {} }); await again(); expect(C.COURSES.some((x: any) => x.name === 'HIS OWN COURSE'), 'the premise').toBe(false); await bringIn(f)
  const now = kept(); for (const k of ids) if (was[k]) expect(now[k], k).toEqual(was[k])
}, 60_000)

/* THE TWO LIKE FINDS, in a file's CHARTS part, by the same doors */
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a backup is a file: what comes back is exactly its JSON text
const chart = async (s: string) => JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-30T00:00:00Z', charts: await C.collectCharts([s]) })))

it.each([['a record', { toString: 1 }], ['a list of one', [{ toString: 1, valueOf: 1 }]]])('a typed detail that cannot be made text (%s): the import goes on to its end', async (_n, bad) => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); keepClean()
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
  await app('hunter'); await goTracker(); keepClean()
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

/* grading him writes his record as read; Undo then takes the grade back, and the count must stay the one read */
it('↶ Undo after a grade on a student a bad file spoiled: his records are read again, never trusted', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); keepClean()
  const before = page(), sid = C.roster[0].id, syl = C.curSylId(), f = await students(), cv = f.students.byCourse[C.course], [a, d] = C.SYL.map((e: any) => e.id)
  cv.bySyllabus[syl].marks[sid] = { [a]: { g: 0, f: 2000 } }
  cv.bySyllabus[syl].dates[sid] = { lastSyll: NO_TEXT, lastCurr: NO_TEXT }
  cv.lulls = { ...cv.lulls, [sid]: {} }; cv.pace = { ...cv.pace, [sid]: { epw: NO_TEXT, target: NO_TEXT } }
  await bringIn(f); await act(async () => { C.setActive(sid) }); await settle()
  await act(async () => { C.openPop(d, { clientX: 1, clientY: 1 }); await C.popGrade('dco'); C.closePop() }); await settle()
  expect(C.gradeOf(sid, d), 'the premise: graded').toBe('dco')
  await act(async () => { await C.doUndo() }); await settle()
  expect(C.gradeOf(sid, d), 'the premise: undone').not.toBe('dco')
  expect(C.failDates(sid, a).length, 'the count as read').toBe(99); expect(page(), 'the page is there').toEqual(before); expect(loose).toEqual([])
}, 60_000)

it.each([['a record', { a: 1 }], ['nothing', null], ['a list', ['x']], ['yes', true]])('a typed detail in the file that is %s never takes his own typing with it (D122)', async (_n, bad) => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); keepClean()
  const s = C.curSylId(), a = C.SYL.map((e: any) => e.id).find((id: string) => C.docInfoFor(id).crew), f = await chart(s)
  expect(a, 'the premise: an event shipped with its crew').toBeTruthy()
  await act(async () => { await C.saveInfoFor(a, { ...C.infoFor(a), name: 'TYPED HERE' }) }); await settle()
  f.charts.eventInfoBySyl = { [s]: { [a]: { name: bad, crew: '' } } }
  await bringIn(f)
  expect([C.infoFor(a).name, C.infoFor(a).crew], 'his name stays; a field the file says was emptied is emptied').toEqual(['TYPED HERE', ''])
}, 60_000)

it('a typed detail in the file that cannot be made text never takes his own typing with it (D122)', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); keepClean()
  const s = C.curSylId(), a = C.SYL[0].id, f = await chart(s)
  await act(async () => { await C.saveInfoFor(a, { ...C.infoFor(a), name: 'TYPED HERE' }) }); await settle()
  f.charts.eventInfoBySyl = { [s]: { [a]: { name: NO_TEXT, crew: 'Two' } } }
  const said = await bringIn(f)
  expect(said[said.length - 1]).toMatch(/It is saved/)
  expect([C.infoFor(a).name, C.infoFor(a).crew]).toEqual(['TYPED HERE', 'Two']); expect(loose).toEqual([])
}, 60_000)

it('the same in an older file, its details in one table for every chart: the import goes on to its end', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); keepClean()
  const s = C.curSylId(), [a, b] = C.SYL.map((e: any) => e.id), f = await chart(s)
  delete f.charts.eventInfoBySyl; f.charts.eventInfo = { [a]: { name: NO_TEXT }, [b]: { name: 'Typed in the file' } }
  const said = await bringIn(f)
  expect(said[said.length - 1]).toMatch(/It is saved/); expect(C.infoFor(b).name).toBe('Typed in the file'); expect(loose).toEqual([])
}, 60_000)

it('a drawn line whose id holds a quote: its end is dragged like any other', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0
  await app('hunter'); await goTracker(); keepClean()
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
