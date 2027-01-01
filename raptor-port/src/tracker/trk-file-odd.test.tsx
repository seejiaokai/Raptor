// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED], WHAT A FILE LEAVES ODD ON THE PAGE, in the whole app: the first code read's finds
   (31 Dec 26). None blanks the app; each said or did something untrue once the file was in: a course complete with an
   event still to do, a window that never came, good details lost beside a bad one, a new event not last, a count that
   shrank at the next opening. That the app stays up is trk-students-file.test.tsx and trk-spoilt-*.test.ts. */
import { expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { $, app, press, settle, goTracker, trkDo, C } from '../test-support/msq-guard-testkit'
import { again, bringIn, keepClean, loose, page, spoiltFile, students } from '../test-support/trk-spoilt-kit'
import { addEvent, answered } from '../test-support/trk-put-events'
import { addFromRoster, pidFor } from '../test-support/trk-pick-student'
import * as F from './app/fileFormat.js'
withThird()
spoiltFile()

// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a backup is a file: what comes back is exactly its JSON text
const chart = async (s: string) => JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: await C.collectCharts([s]) })))
const start = async () => { vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0; await app('hunter'); await goTracker(); keepClean() }
const ballPressed = async (id: string) => {
  const b = [...document.querySelectorAll('#flowSvg .ball')].find(x => (x as HTMLElement).dataset.id === id)!
  await act(async () => { b.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 5, clientY: 5 })) }); await settle()
}
const showAllRows = () => [...document.querySelectorAll('#saBody .sarow')].map(r => r.textContent || '')
const totals = () => Object.fromEntries([...document.querySelectorAll('#page-tracker .sidecol .num')].map(n => [n.querySelector('.l')?.textContent, n.querySelector('.v')?.textContent]).filter(([l]) => ['Complete', 'Done', 'Remaining'].includes(l || '')))

it.each([['no word the app knows', 'simulator'], ['left out', undefined]])('an event whose type is %s, every other one done: the course is not complete', async (_n, type) => {
  await start()
  const s = C.curSylId(), f = await chart(s), odd = f.charts.syllabi[s][0]
  if (type) odd.type = type; else delete odd.type
  expect((await bringIn(f)).join('\n')).toMatch(/It is saved/)
  const who = C.active, all = C.SYL.map((e: any) => e.id)
  C.marks[who] = Object.fromEntries(all.filter((id: string) => id !== odd.id).map((id: string) => [id, { g: 'dco', f: 0 }]))
  await act(async () => { C.notify() })
  expect(C.stats(who)).toMatchObject({ totAct: all.length, totDone: all.length - 1, remaining: 1 })
  expect(totals(), 'what the panel prints').toEqual({ Done: String(all.length - 1), Remaining: '1', Complete: ((all.length - 1) / all.length * 100).toFixed(1) + '%' })
  /* not applicable is still counted neither way, and done is done */
  C.marks[who][odd.id] = { g: 'na', f: 0 }; expect(C.stats(who)).toMatchObject({ totAct: all.length - 1, remaining: 0 })
  C.marks[who][odd.id] = { g: 'dpco', f: 0 }; expect(C.stats(who)).toMatchObject({ totAct: all.length, remaining: 0, totPct: 1 })
}, 60_000)

it.each(['__proto__', 'constructor', 'toString'])('a grade that is a word of the browser\'s own (%s) is none: Show All lists every event, and the marking window opens', async g => {
  await start()
  const sid = C.roster[0].id, syl = C.curSylId(), ids = C.SYL.map((e: any) => e.id), f = await students()
  f.students.byCourse[C.course].bySyllabus[syl].marks[sid] = { [ids[0]]: { g, f: 1 }, [ids[1]]: { g: 'dco', f: 0 } }
  await bringIn(f); await act(async () => { C.setActive(sid) }); await settle()
  expect([C.gradeOf(sid, ids[0]), C.failOf(sid, ids[0]), C.gradeOf(sid, ids[1])], 'the rest of his record is kept').toEqual([0, 1, 'dco'])
  await press($('#showAllBtn'), 'Show All'); expect(showAllRows()).toHaveLength(ids.length)
  await press($('#saClose'), 'Close'); await ballPressed(ids[0]); expect($('#pop')).toBeTruthy()
  await act(async () => { await C.popGrade('marg') }); await settle(); expect(C.gradeOf(sid, ids[0]), 'he can be graded').toBe('marg')
}, 60_000)

it('a window that cannot be drawn is shut, and the others open: Show All, the marking window, the details window, Edit poke-ball', async () => {
  await start()
  const who = C.active, ids = C.SYL.map((e: any) => e.id), whole = page(), was = C.marks[who]
  /* a mark nothing can read, for a reason no rule names */
  const trap = () => { C.marks[who] = Object.defineProperty({ ...was }, ids[3], { enumerable: true, configurable: true, get() { if (trapOn) throw new Error('a reason nobody thought of') ; return undefined } }) }
  let trapOn = false; trap()
  trapOn = true; await act(async () => { C.openShowAll() }); await settle()
  expect(C.showAllOpen, 'shut, not left open and unseen').toBe(false); expect($('#saBody')).toBeNull()
  trapOn = false; await act(async () => { C.notify() }); await settle()
  await ballPressed(ids[1]); expect($('#pop'), 'the marking window opens').toBeTruthy(); await act(async () => { C.closePop() })
  await press($('#showAllBtn'), 'Show All'); expect(showAllRows(), 'and Show All, once it can be drawn').toHaveLength(ids.length); await press($('#saClose'), 'Close')
  C.marks[who] = was
  /* Edit poke-ball, on an event whose links cannot be read */
  await trkDo(() => C.toggleArrange()); const ev = C.byid[ids[2]], links = ev.prereqs
  Object.defineProperty(ev, 'label', { configurable: true, get() { if (trapOn) throw new Error('a reason nobody thought of') ; return undefined } })
  trapOn = true; await act(async () => { C.openEdit(ids[2]) }); await settle()
  expect(C.editId, 'shut').toBeNull(); expect($('#page-tracker #board'), 'the page is there').toBeTruthy()
  trapOn = false; delete ev.label; await act(async () => { C.notify() }); await trkDo(() => C.openEdit(ids[1])); expect($('#editModal'), 'the next ball\'s editor opens').toBeTruthy()
  await trkDo(() => C.closeEdit()); await trkDo(() => C.toggleArrange()); expect(C.byid[ids[2]].prereqs).toEqual(links); expect(page()).toEqual(whole)
}, 120_000)

it('details under half a character are left out, and the good ones beside them come in and stay', async () => {
  await start()
  const s = C.curSylId(), [a, b] = C.SYL.map((e: any) => e.id), f = await chart(s)
  f.charts.eventInfoBySyl = { [s]: { '\ud800': { name: 'Odd' }, [b]: { name: 'Typed in the file' }, 'x\udc00': { crew: 'Odd' }, [a]: { crew: 'Two' } } }
  expect((await bringIn(f)).join('\n')).toMatch(/It is saved/)
  const right = () => { expect([C.infoFor(b).name, C.infoFor(a).crew]).toEqual(['Typed in the file', 'Two']) }
  right(); await again(); right(); expect(loose).toEqual([])
}, 60_000)

it.each<[string, (l: any[]) => void]>([
  ['left out of every event', l => l.forEach(e => { delete e.seq })], ['a word on one', l => { l[2].seq = 'x' }],
  ['a number nobody can count to on one', l => { l[2].seq = '9'.repeat(400) }], ['left out of one', l => { delete l[2].seq }], ['nothing on one', l => { l[2].seq = null }],
  /* the list sorts a number typed in quotes as that number, so the count of the last one reads it so too; on an event alone in its group, for Show All puts the groups by their lowest */
  ...['500', ' 500 ', '5e2', '500.5'].map((v): [string, (l: any[]) => void] => ['typed in quotes as ' + JSON.stringify(v) + ' on one alone in its group', l => { l.push({ id: 'ZED-1', label: 'ZED-1', type: 'sim', prereqs: [], seq: v }) }]),
  ['typed in quotes on every event', l => l.forEach((e, i) => { e.seq = String(i * 10) })],
])('the order number %s in a file: a new event still goes last, on screen and when opened again (D4822)', async (_n, spoil) => {
  await start()
  const s = C.curSylId(), f = await chart(s); spoil(f.charts.syllabi[s]); expect((await bringIn(f)).join('\n')).toMatch(/Brought in/)
  await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'NEW-9', 'sim') })
  await act(async () => { await C.saveChangesClick() }); await settle(); if (C.arrangeMode) await trkDo(() => C.toggleArrange())
  await again(); expect(Number.isFinite(C.byid['NEW-9'].seq), 'stored as a number').toBe(true)
  await press($('#showAllBtn'), 'Show All')
  const rows = showAllRows(); expect(rows).toHaveLength(C.SYL.length); expect(rows.findIndex(r => r.includes('NEW-9'))).toBe(rows.length - 1)
}, 60_000)

it('a failure count: every + is kept, past 99 too; a bare number reads at most 99, a listed failure always counts; a half is no failure', async () => {
  await start()
  const sid = C.roster[0].id, syl = C.curSylId(), [a, b, d, e, g] = C.SYL.map((x: any) => x.id), f = await students()
  f.students.byCourse[C.course].bySyllabus[syl].marks[sid] = { [a]: { g: 0, f: 97 }, [b]: { g: 0, f: 2.5 }, [d]: { g: 0, f: 4e9 }, [e]: { g: 0, f: 4e9, fd: Array(120).fill('2026-08-01') }, [g]: { g: 0, f: 2 } }
  await bringIn(f); await act(async () => { C.setActive(sid) }); await settle()
  const counts = () => [a, b, d, e, g].map(id => C.failDates(sid, id).length)
  expect(counts(), 'as read').toEqual([97, 2, 99, 120, 2])
  await ballPressed(a); expect($('#pop')).toBeTruthy()
  await act(async () => { for (let i = 0; i < 5; i++) await C.popFail(1) }); await settle(); expect(counts()).toEqual([102, 2, 99, 120, 2])
  await act(async () => { await C.popFail(-1) }); expect(C.failDates(sid, a)).toHaveLength(101); await act(async () => { await C.popFail(1) })
  await act(async () => { await C.setFailDate(sid, g, 0, '2026-01-05') }); expect(C.failDates(sid, g)).toEqual(['2026-01-05', null])
  await again(); await act(async () => { C.setActive(sid) }); expect(counts(), 'opened again').toEqual([102, 2, 99, 120, 2]); expect(C.failDates(sid, g)).toEqual(['2026-01-05', null])
}, 60_000)

it('an event that waits for one the file left out: his other words are saved, that link stays, and a link he types to no event is still refused', async () => {
  await start()
  const s = C.curSylId(), f = await chart(s), l = f.charts.syllabi[s], other = l.find((e: any) => (e.prereqs || []).length), gone = other.prereqs[0]
  f.charts.syllabi[s] = l.filter((e: any) => e.id !== gone); await bringIn(f)
  await trkDo(() => C.toggleArrange()); const was = C.byid[other.id].prereqs.slice(); expect(was).toContain(gone)
  const vals = { text: 'Mine', type: other.type, num: '', crew: '', pre: '', links: was.join(', ') }
  C.openEdit(other.id); expect(await C.saveEdit(vals)).toBeNull(); expect(C.byid[other.id]).toMatchObject({ label: 'Mine', prereqs: was })
  C.openEdit(other.id); expect(await C.saveEdit({ ...vals, links: was.join(', ') + ', NOBODY-9' })).toMatch(/No such event: NOBODY-9$/); expect(C.byid[other.id].prereqs).toEqual(was)
  await trkDo(() => C.closeEdit()); await act(async () => { await C.saveChangesClick() }); await settle(); if (C.arrangeMode) await trkDo(() => C.toggleArrange())
}, 60_000)

it('+ Add of a student another chart holds, his stored pace and lulls spoiled: read as at the opening, the Info panel there', async () => {
  await start()
  await act(async () => { await addFromRoster(C, 'ODD STU') }); await settle()   /* one of the app's people, picked on both charts (D4900) */
  const c = C.course, him = { ...C.roster.find((r: any) => r.pid === pidFor('ODD STU')) }, f = await students(), cv = f.students.byCourse[c]
  cv.pace = { ...cv.pace, [him.id]: 'x' }; cv.lulls = { ...cv.lulls, [him.id]: { a: 1 } }
  const kept = await C.storedRecordForTests('v3:' + c + ':lulls:' + him.id); await bringIn(f)
  expect(await C.storedRecordForTests('v3:' + c + ':lulls:' + him.id), 'what is no list does not take the place of his own').toBe(kept)
  await act(async () => { await C.storeRecordForTests('v3:' + c + ':lulls:' + him.id, '{"a":1}'); await C.storeRecordForTests('v3:' + c + ':pace:' + him.id, '"x"') }); await settle()
  const other = C.orderedSylIds().find((s: string) => s !== C.curSylId())
  await act(async () => { await C.switchSyllabus(other) }); await settle()
  expect(C.roster.some((r: any) => r.id === him.id), 'the premise: not on this chart').toBe(false)
  await act(async () => { await addFromRoster(C, 'ODD STU') }); await settle()
  expect(C.roster.some((r: any) => r.id === him.id), 'the same enrolment').toBe(true)
  await act(async () => { C.setActive(him.id) }); await settle()
  expect(C.lulls[him.id]).toEqual([]); expect(typeof C.pace[him.id]).toBe('object'); expect(page().panel).toBe(true); expect(loose).toEqual([])
}, 60_000)

it('⧉ Duplicate of a chart whose label is a record: the copy keeps it, as the chart does', async () => {
  await start()
  const s = C.curSylId(), f = await chart(s), id = f.charts.syllabi[s][0].id; f.charts.syllabi[s][0].label = { en: 'Alpha' }
  await bringIn(f)
  await act(async () => { await answered(C, () => C.dupSyl(), () => 'ODD COPY') }); await settle()
  const copy = C.SYLS.find((e: any) => e.name === 'ODD COPY').id, defs = JSON.parse(await C.storedRecordForTests('v3:master:syls'))
  expect(defs[copy].find((e: any) => e.id === id).label).toEqual({ en: 'Alpha' })
}, 60_000)
