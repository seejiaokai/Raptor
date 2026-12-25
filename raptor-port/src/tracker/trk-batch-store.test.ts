// @vitest-environment jsdom
/* THE TRACKER BATCH (D495, 17 Oct 26) — what it SAVES. Plan: docs/superpowers/plans/2026-10-17-tracker-batch-triage.md.
   The Tracker on a real whiteboard (as trk-restore.test.ts), so every assertion reads what was STORED, not memory:
   - D981: a man deleted through Post out leaves every course still running for him — his place on its lists, nothing
     of his record — and stays where all of his events are done or N.A.;
   - [TRK-UNDO-WRITES-DEFAULTS]: the first ↶ of a mark stores no pace, lull list or dates nobody made, and takes the
     marks record away again when there was none;
   - [TRK-SAVE-FAIL-SAYS-SAVED]: the Tracker's corner says no "saved" while Raptor's saver has failed.
   Each was run RED against the code before the batch (the evidence sheet's break list names the lines). */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import * as core from './app/core.js'
import { setStorageImpl, setSaveHealth, setStorageKept } from './storage.js'
import { setPeople, setGonePeople, getGonePeople } from './people.js'
import { deletedForTracker } from './peoplewire'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import { wireRows } from '../state/persist'

const C: any = core
let board: HTMLDivElement
let wb: Whiteboard
const settle = () => new Promise(r => setTimeout(r, 0))
const until = async (f: () => any) => { for (let i = 0; i < 400; i++) { if (f()) return; await settle() } throw new Error('timed out') }
const stored = (k: string) => wb.has('tracker', k)
const rosterKey = (c: string, syl: string) => `v3:${c}:${syl}:roster`
const storedList = async (c: string, syl: string) => JSON.parse((await C.storedRecordForTests(rosterKey(c, syl))) || '[]')
/* + Add, picking a squadron member from the bridge's list */
async function addMember(pid: string) {
  const p = C.addStudent(); await until(() => C.dlg)
  C.dlgClose({ pick: pid }); await p; await C.whenLoaded(); await settle()
}

beforeAll(async () => {
  wb = new Whiteboard()
  wireRows(wb)
  setStorageImpl(trackerTarget(wb))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  setPeople([
    { id: 'pgoA', cs: 'GOA', seat: 'FCP', q: 'OCU', sxo: false },
    { id: 'pgoB', cs: 'GOB', seat: 'RCP', q: 'OCU', sxo: false },
    { id: 'pgoC', cs: 'GOC', seat: 'FCP', q: 'OCU', sxo: false },
    { id: 'pgoD', cs: 'GOD', seat: 'FCP', q: 'OCU', sxo: false },
  ])
  await C.init()
  await C.whenLoaded()
})
afterAll(() => { board.remove(); setStorageImpl(null); setSaveHealth(null) })

describe('D981 — a man deleted through Post out leaves the courses still running for him', () => {
  it('events still to do: he leaves the list (stored), and nothing of his record is erased; a man not deleted stays', async () => {
    const c = C.course, syl = C.curSylId()
    await addMember('pgoA'); await addMember('pgoB')
    const a = C.roster.find((r: any) => r.pid === 'pgoA').id, b = C.roster.find((r: any) => r.pid === 'pgoB').id
    /* one mark for A, so a record of his exists to be kept */
    C.setActive(a, { land: false }); C.openPop(C.SYL[0].id, { clientX: 1, clientY: 1 }); await C.popGrade('dco'); await settle()
    const marksKey = `v3:${c}:${syl}:m:${a}`
    expect(stored(marksKey), 'his mark is stored').toBe(true)
    setGonePeople(['pgoA'])
    await C.whenLoaded(); await settle()
    expect(C.roster.some((r: any) => r.id === a), 'gone from the chart on screen').toBe(false)
    expect((await storedList(c, syl)).some((r: any) => r.id === a), 'gone from the stored list').toBe(false)
    expect((await storedList(c, syl)).some((r: any) => r.id === b), 'the man not deleted stays').toBe(true)
    expect(stored(marksKey), 'his marks are kept, out of sight — never erased (D290, D299)').toBe(true)
    expect(C.active, 'the picker is not left on him').not.toBe(a)
    expect(await C.storedRecordForTests(`v3:${c}:lastStudent`), 'the course\'s "last graded" no longer names him').toBeFalsy()
  })

  it('every event done (DCO / DPCO / Marginal) or N.A.: he STAYS, his record kept', async () => {
    const c = C.course, syl = C.curSylId()
    await addMember('pgoC')
    const id = C.roster.find((r: any) => r.pid === 'pgoC').id
    /* his whole chart done — one N.A., one Marginal, one DPCO, the rest DCO (a calculation fixture: his marks, as stored) */
    const all: any = {}
    C.SYL.forEach((e: any, i: number) => { all[e.id] = { g: i === 0 ? 'na' : i === 1 ? 'marg' : i === 2 ? 'dpco' : 'dco', f: 0 } })
    C.marks[id] = all; await C.storeRecordForTests(`v3:${c}:${syl}:m:${id}`, JSON.stringify(all)); await settle()
    setGonePeople(['pgoA', 'pgoC'])
    await C.whenLoaded(); await settle()
    expect(C.roster.some((r: any) => r.id === id), 'he stays on the chart').toBe(true)
    expect((await storedList(c, syl)).some((r: any) => r.id === id), 'and on the stored list').toBe(true)
  })

  it('one event left (not done, not N.A.) is enough to leave; and a course not on screen is left too', async () => {
    const first = C.course, syl = C.curSylId()
    /* a second course, with him on it and nothing marked; then back to the first */
    const pc = C.addCourse(); await until(() => C.dlg); C.dlgClose('GONECRS'); await pc; await C.whenLoaded(); await settle()
    const second = C.course; expect(second).not.toBe(first)
    const sylHere = C.curSylId()
    await addMember('pgoD')
    const d = C.roster.find((r: any) => r.pid === 'pgoD').id
    await C.switchCourse(first); await C.whenLoaded(); await settle()
    expect(C.course).toBe(first)
    /* on the first course, all of his events done but one */
    await addMember('pgoD')
    const d1 = C.roster.find((r: any) => r.pid === 'pgoD').id
    const nearly: any = {}; C.SYL.forEach((e: any, i: number) => { if (i) nearly[e.id] = { g: 'dco', f: 0 } })
    C.marks[d1] = nearly; await C.storeRecordForTests(`v3:${first}:${syl}:m:${d1}`, JSON.stringify(nearly)); await settle()
    setGonePeople(['pgoA', 'pgoC', 'pgoD'])
    await C.whenLoaded(); await settle()
    expect(C.roster.some((r: any) => r.id === d1), 'one event to do: he leaves this course').toBe(false)
    expect((await storedList(second, sylHere)).some((r: any) => r.id === d), 'and the course not on screen').toBe(false)
  })

  it('tested ONCE, at the delete: a man who stayed is not taken off later, when his chart gains an event to do', async () => {
    const c = C.course, syl = C.curSylId()
    const id = C.roster.find((r: any) => r.pid === 'pgoC').id
    /* D981, changed 26 Dec 26 (chat 599): this line used to read a mark on his list entry; the course's own record says it */
    const gone = JSON.parse(await C.storedRecordForTests(`v3:${c}:gone`))
    expect(gone.pgoC, 'the course has it on record that he stays on this chart').toEqual([syl])
    expect(gone.pgoA, 'and that the man with events to do left it').toEqual([])
    /* a grade of his put back to Not done (as a chart gaining an event would leave him one to do) */
    const m = { ...C.marks[id], [C.SYL[4].id]: { g: 0, f: 0 } }
    C.marks[id] = m; await C.storeRecordForTests(`v3:${c}:${syl}:m:${id}`, JSON.stringify(m)); await settle()
    setGonePeople(['pgoA', 'pgoC', 'pgoD', 'pgoLATER'])   /* someone else deleted later */
    await C.whenLoaded(); await settle()
    expect(C.roster.some((r: any) => r.id === id), 'he is still on his finished course').toBe(true)
    expect((await storedList(c, syl)).some((r: any) => r.id === id), 'and on its stored list').toBe(true)
  })

  it('the bridge only acts on a change: the same list again writes nothing', async () => {
    let n = 0; const off = wb.subscribe(() => { n++ })
    setGonePeople(['pgoLATER', 'pgoD', 'pgoC', 'pgoA'])   /* the same ids, another order */
    await C.whenLoaded(); await settle(); off()
    expect(n, 'nothing saved').toBe(0)
  })
})

/* THE DOORS THAT BRING A COURSE'S LIST BACK ([C389-MSQ-FAULTS] R3-4, 26 Dec 26): a deleted course is restored with its
   students and marks (D128), and a file brings its students in — neither may bring back a man deleted since, who had
   events to do there. He showed as a student again until the app was next started. */
describe('D981, D299 — a man deleted through Post out is not brought back by a restored course or an import', () => {
  const pids = () => C.roster.map((r: any) => r.pid).sort()
  const idOf = (pid: string) => C.roster.find((r: any) => r.pid === pid).id
  const go = async (c: string) => { await C.switchCourse(c); await C.whenLoaded(); await settle(); expect(C.course).toBe(c) }
  /* a new course with these men on it, on screen */
  async function courseWith(name: string, ...on: string[]) {
    const pc = C.addCourse(); await until(() => C.dlg); C.dlgClose(name); await pc; await C.whenLoaded(); await settle()
    for (const pid of on) await addMember(pid)
    return { c: C.course as string, syl: C.curSylId() as string }
  }
  async function finish(c: string, syl: string, id: string) {
    const all: any = {}; C.SYL.forEach((e: any) => { all[e.id] = { g: 'dco', f: 0 } })
    C.marks[id] = all; await C.storeRecordForTests(`v3:${c}:${syl}:m:${id}`, JSON.stringify(all)); await settle()
  }
  async function deleteCourseOnScreen() {
    const p = C.delCourse(); await until(() => C.dlg); C.dlgClose(true); await p; await C.whenLoaded(); await settle()
  }
  /* the men deleted so far, these with them (the bridge hands the whole list each time) */
  const deleteMen = async (...more: string[]) => { setGonePeople([...getGonePeople(), ...more]); await C.whenLoaded(); await settle() }

  beforeAll(() => {
    setPeople(['E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].map(x => ({ id: 'pgo' + x, cs: 'GO' + x, seat: 'FCP', q: 'OCU', sxo: false })))
  })

  it('D981, D128 — a course deleted, then the men: restored, the man with events to do is off it at once, his marks kept; the finished man is on it', async () => {
    const home = C.course
    const { c, syl } = await courseWith('BACKCRS', 'pgoE', 'pgoF')
    const e = idOf('pgoE'), f = idOf('pgoF')
    C.setActive(e, { land: false }); C.openPop(C.SYL[0].id, { clientX: 1, clientY: 1 }); await C.popGrade('dco'); await settle()
    await finish(c, syl, f)
    await deleteCourseOnScreen()
    await deleteMen('pgoE', 'pgoF')
    await C.restoreCourse(c); await go(c)
    expect(pids(), 'restored: the finished man alone').toEqual(['pgoF'])
    expect((await storedList(c, syl)).map((r: any) => r.pid), 'and as stored').toEqual(['pgoF'])
    expect(stored(`v3:${c}:${syl}:m:${e}`), 'the marks of the man who left are kept, out of sight').toBe(true)
    await go(home)
  })

  it('D981 — tested at the delete, a deleted course too: a finished man is on the course restored, though he has an event to do since', async () => {
    const home = C.course
    const { c, syl } = await courseWith('LATERCRS', 'pgoG')
    const g = idOf('pgoG'); await finish(c, syl, g)
    await deleteCourseOnScreen()
    await deleteMen('pgoG')
    /* one of his events to do again (as his chart gaining an event would leave him one) */
    const m = JSON.parse(await C.storedRecordForTests(`v3:${c}:${syl}:m:${g}`)); delete m[C.SYL[4].id]
    await C.storeRecordForTests(`v3:${c}:${syl}:m:${g}`, JSON.stringify(m)); await settle()
    await C.restoreCourse(c); await go(c)
    expect(pids(), 'he is still on the course he had finished').toEqual(['pgoG'])
    await deleteMen('pgoLATER2')   /* and no later delete takes him off it */
    expect(pids()).toEqual(['pgoG'])
    await go(home)
  })

  it('D981 — a man deleted while the Tracker was closed: its start takes him off a deleted course too', async () => {
    const home = C.course
    const { c } = await courseWith('SHUTCRS', 'pgoH')
    await deleteCourseOnScreen()
    C.resetInitForTests()   /* the Tracker closed */
    await deleteMen('pgoH')
    await C.init(); await C.whenLoaded(); await settle()
    await C.restoreCourse(c); await go(c)
    expect(pids(), 'restored without him').toEqual([])
    await go(home)
  })

  it('D981, D132 — a backup made before the delete, imported after it: the man with events to do is not on the list again; the finished man and a man not deleted are', async () => {
    const home = C.course
    const { c, syl } = await courseWith('FILECRS', 'pgoI', 'pgoJ', 'pgoK')
    const i = idOf('pgoI'); await finish(c, syl, idOf('pgoJ'))
    const file = structuredClone(await C.collectStudents())
    await deleteMen('pgoI', 'pgoJ')
    expect(pids(), 'he left at the delete').toEqual(['pgoJ', 'pgoK'])
    await C.applyStudents(file, null, 3); await C.whenLoaded(); await settle()
    expect(C.course).toBe(c)
    expect(pids(), 'and the import does not bring him back').toEqual(['pgoJ', 'pgoK'])
    expect((await storedList(c, syl)).map((r: any) => r.pid).sort(), 'nor on the stored list').toEqual(['pgoJ', 'pgoK'])
    expect(stored(`v3:${c}:${syl}:m:${i}`), 'his marks are kept, out of sight').toBe(true)
    await go(home)
  })
  it('D981, D299 — a backup made while he still had an event to do, imported after he finished and was deleted: he is not tested again, and stays', async () => {
    const home = C.course
    const { c, syl } = await courseWith('OLDFILE', 'pgoL', 'pgoM')
    const file = structuredClone(await C.collectStudents())
    await finish(c, syl, idOf('pgoL'))
    await deleteMen('pgoL')
    expect(pids(), 'the premise: he had finished, so he stayed at the delete').toEqual(['pgoL', 'pgoM'])
    await C.applyStudents(file, null, 3); await C.whenLoaded(); await settle()
    expect(C.course).toBe(c)
    expect(pids(), 'on the chart after the import').toEqual(['pgoL', 'pgoM'])
    expect((await storedList(c, syl)).map((r: any) => r.pid).sort(), 'and on the stored list').toEqual(['pgoL', 'pgoM'])
    await go(home)
  })
})

describe('[TRK-UNDO-WRITES-DEFAULTS] — the first ↶ of a mark stores nothing nobody made', () => {
  it('a student with nothing stored: one mark, ↶ — no pace, lull list or dates stored, and his marks record goes again', async () => {
    const c = C.course, syl = C.curSylId()
    /* a student on the list with NO records of his own stored (as a list that came in from a file, or the demo's) */
    /* ...and, as the chart's load fills them (loadStudent), his pace and lull list held in memory at their defaults */
    const id = 'sNEWUNDO'; C.roster.push({ id, name: 'NEW UNDO' }); C.marks[id] = {}; C.dates[id] = { lastSyll: null, lastCurr: null }
    C.pace[id] = { epw: 2, target: null, target2: null }; C.lulls[id] = []
    const k = { m: `v3:${c}:${syl}:m:${id}`, d: `v3:${c}:${syl}:d:${id}`, p: `v3:${c}:pace:${id}`, l: `v3:${c}:lulls:${id}` }
    for (const key of Object.values(k)) expect(stored(key), key + ' not stored before').toBe(false)
    C.setActive(id, { land: false }); C.openPop(C.SYL[0].id, { clientX: 1, clientY: 1 }); await C.popGrade('dco'); await settle()
    expect(stored(k.m), 'the mark stored').toBe(true)
    await C.doUndo(); await settle()
    expect(C.gradeOf(id, C.SYL[0].id), 'the mark taken back').toBe(0)
    expect(stored(k.p), 'no pace stored').toBe(false)
    expect(stored(k.l), 'no lull list stored').toBe(false)
    expect(stored(k.d), 'no dates stored').toBe(false)
    expect(stored(k.m), 'his marks record gone again, not left as {}').toBe(false)
    expect(C.paceOf(id).epw, 'the chart still shows his default pace').toBe(2)
    /* ↷ puts the mark back, stored */
    await C.doRedo(); await settle()
    expect(C.gradeOf(id, C.SYL[0].id)).toBe('dco')
    expect(stored(k.m), 'the mark stored again').toBe(true)
    expect(stored(k.p), 'still no pace nobody set').toBe(false)
  })

  it('a student whose pace IS stored: ↶ of a mark keeps it stored, as it was', async () => {
    const id = 'sNEWUNDO', c = C.course
    await C.setEpw(id, '3'); await settle()
    const pk = `v3:${c}:pace:${id}`
    expect(stored(pk)).toBe(true)
    C.openPop(C.SYL[1].id, { clientX: 1, clientY: 1 }); await C.popGrade('dco'); await settle()
    await C.doUndo(); await settle()
    expect(stored(pk), 'the pace he set is still stored').toBe(true)
    expect(JSON.parse(wb.get('tracker', pk)!).epw).toBe('3')
  })
})

describe('[TRK-SAVE-FAIL-SAYS-SAVED] — no "saved" while the saver has failed', () => {
  it('words that say saved step aside while a save has failed, and come back once it lands', async () => {
    let status = 'saved'; const subs = new Set<() => void>()
    setSaveHealth({ get status() { return status }, onStatus(f: () => void) { subs.add(f); return () => subs.delete(f) } })
    await C.saveOrderList(C.orderedSylNames())
    expect(C.saveWords().text, 'saved, while it is').toMatch(/saved/)
    status = 'failed'; subs.forEach(f => f()); await settle()
    expect(C.saveWords().text, 'nothing says saved while Raptor says Not saved').toBe('')
    status = 'saved'; subs.forEach(f => f()); await settle()
    expect(C.saveWords().text, 'back once Retry has landed').toMatch(/saved/)
  })
})

/* D1901 (8 Nov 26, [TRK-NOSTORE-SAVED]): in a browser that keeps nothing the corner says nothing of saving — Raptor's
   "Not kept" band speaks — while an error still shows */
describe('D1901 — no "saved" in a browser that keeps nothing', () => {
  it('saved and saving step aside while the browser keeps nothing; an error stays; a browser that keeps has them back', async () => {
    setSaveHealth(null)
    await C.saveOrderList(C.orderedSylNames())
    expect(C.saveWords().text, 'saved, in a browser that keeps').toMatch(/saved/)
    setStorageKept(false)
    try {
      expect(C.saveWords().text, 'nothing says saved').toBe('')
      C.saveStat.cls = 'saving'; C.saveStat.text = '● saving…'
      expect(C.saveWords().text, 'nothing says saving').toBe('')
      C.saveStat.cls = 'err'; C.saveStat.text = 'could not read the file'
      expect(C.saveWords().text, 'an error still shows').toBe('could not read the file')
    } finally { setStorageKept(true) }
    await C.saveOrderList(C.orderedSylNames())
    expect(C.saveWords().text, 'back in a browser that keeps').toMatch(/saved/)
  })
})

describe('D981 — only a DELETED man leaves; the bridge names no one else', () => {
  it('archived, posted out, SANS, a guest: none is on the deleted list; the deleted man is', () => {
    expect(deletedForTracker({ a: { archived: true }, b: { deleted: true, archived: true }, c: { san: true }, d: {}, e: { special: true } })).toEqual(['b'])
  })
})

describe('D980 — the grade an event already has, pressed again, saves nothing', () => {
  it('Not done on an unmarked event: no saved group, no undo step', async () => {
    const id = C.SYL[5].id
    expect(C.gradeOf(C.active, id)).toBe(0)
    let n = 0; const off = wb.subscribe(() => { n++ })
    const canUndo0 = C.undoWhat()
    C.openPop(id, { clientX: 1, clientY: 1 }); await C.popGrade('0'); await settle()
    off()
    expect(n, 'nothing saved').toBe(0)
    expect(C.undoWhat(), 'no new undo step').toBe(canUndo0)
    expect(C.pop, 'it closes, as Close does').toBeNull()
  })
  it('DCO on an event already DCO on the same day: nothing saved; on another day: a re-date is saved', async () => {
    const id = C.SYL[6].id
    C.openPop(id, { clientX: 1, clientY: 1 }); await C.popGrade('dco'); await settle()
    let n = 0; const off = wb.subscribe(() => { n++ })
    C.openPop(id, { clientX: 1, clientY: 1 }); await C.popGrade('dco'); await settle()
    expect(n, 'the same day again: nothing saved').toBe(0)
    C.openPop(id, { clientX: 1, clientY: 1 }); C.popDoneChanged('2026-01-05', false); await C.popGrade('dco'); await settle()
    off()
    expect(n, 'another day: saved').toBeGreaterThan(0)
    expect(C.marks[C.active][id].d).toBe('2026-01-05')
  })
})
