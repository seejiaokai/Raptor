// @vitest-environment jsdom
/* A MAN DELETED ON ADMIN → USERS, ON THE TRACKER (owner D981, D299) — chat 599, 26 Dec 26, the second redesign.
   The rule in one sentence: he stays on a course only if all his events there were done when that Tracker first found him
   on it as a deleted man; from then on only a hand on the Tracker changes his place or his record there, and a file that
   brings him in anew is judged the same way. A chart with no events yet does not keep him: he finished nothing there, and
   leaves that chart alone (D4591 — the last block below; the rest of the sentence is about charts that have events) —
   unless a mark of his there, done or N.A., is still stored: an import left it empty after he had worked on it (D132).
   How: where he stays his own entry on that chart's list is marked (`goneKept`), and an import passes a marked entry by,
   with his marks, dates, pace and lull periods (core.js leaveRunningCoursesNow, applyStudents). That he LEFT is not kept.
   One file: `npx vitest run src/tracker/gone-kept.test.ts`. Its random companion: gone-random.test.ts.
   KEEP = right at 5fa39c9966 too, and must stay so. FAULT = red there, for the reason its title says (the two of a file
   opened where he is LIVING: red at cf01ad1795). */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import { setStorageImpl, setSaveHealth } from './storage.js'
import { setPeople, setGonePeople, getGonePeople } from './people.js'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import { wireRows } from '../state/persist'
import { addEvent, answered } from '../test-support/trk-put-events'
const C: any = core, F: any = FMT
let board: HTMLDivElement, shipped = { c: '', s: '' }   /* the course and chart the app opens on, its students linked to nobody */
const everyone = (...but: string[]) => Array.from({ length: 90 }, (_, i) => ({ id: 'p' + i, cs: 'MAN' + i, seat: 'FCP', q: 'OCU', sxo: false })).filter(p => !but.includes(p.id)) as any
const tick = () => new Promise(r => setTimeout(r, 0))
const until = async (f: () => any) => { for (let i = 0; i < 800; i++) { if (f()) return; await tick() } throw new Error('timed out') }
const settle = async () => { await C.whenLoaded(); await tick(); await tick() }
const raw = (k: string) => C.storedRecordForTests(k)
const listOf = async (c: string, s: string) => JSON.parse((await raw(`v3:${c}:${s}:roster`)) || '[]')
const namesOn = async (c: string, s: string) => (await listOf(c, s)).map((r: any) => r.name).sort()
async function addMember(pid: string) { const p = C.addStudent(); await until(() => C.dlg); C.dlgClose({ pick: pid }); await p; await settle() }
async function newCourse(name: string, ...on: string[]) { const p = C.addCourse(); await until(() => C.dlg); C.dlgClose(name); await p; await settle(); for (const x of on) await addMember(x); return C.course as string }
const idOf = (pid: string) => C.roster.find((r: any) => r.pid === pid).id
const allDone = () => { const all: any = {}; C.SYL.forEach((e: any) => { all[e.id] = { g: 'dco', f: 0, d: '2026-11-03' } }); return all }
async function finish(pid: string) { const id = idOf(pid), all = allDone(); C.marks[id] = all; await C.storeRecordForTests(`v3:${C.course}:${C.curSylId()}:m:${id}`, JSON.stringify(all)); await tick() }
async function chart(s: string) { await C.switchSyllabus(s); await settle(); expect(C.curSylId()).toBe(s) }
const otherChart = (s: string) => C.orderedSylIds().find((x: string) => x !== s) as string
const del = async (...m: string[]) => { setGonePeople([...getGonePeople(), ...m]); await settle() }
const restart = async () => { C.resetInitForTests(); await C.init(); await settle() }
async function yes(go: () => Promise<any>, answer: any = true) { const p = go(); await until(() => C.dlg); C.dlgClose(answer); await p; await settle() }
const remove = (pid: string) => yes(() => C.removeStudent(idOf(pid)))
const delChart = () => yes(() => C.delSyl())
/* a press inside Edit chart layout, which is left again after it */
async function editing(job: () => Promise<any>) { C.toggleArrange(); try { return await job() } finally { C.toggleArrange() } }
/* + Sim: the name asked and nothing more, and the event is on the chart, not saved yet */
async function sim(id: string) {
  expect(await editing(() => addEvent(C, id))).toEqual(['Name for the new sim event:']); expect(C.byid[id], 'the event added').toBeTruthy(); expect(C.sylDirty).toBe(true)
}
/* every event taken off by hand: Select all, Delete, its question answered yes; then ✓ Save changes. Never by Import: that
   wipes nobody's marks (D132), and a deletion that is saved does (D124) */
async function takeOffAll() {
  const said = await editing(() => { C.selectAllClick(); return answered(C, () => C.toolButtonClick('delball')) })
  expect(said.length, 'one question').toBe(1); expect(said[0]).toMatch(/^Delete [\s\S]*marks on (it|them) are removed when you press ✓ Save changes/); expect(C.SYL).toEqual([])
  await C.persistSyl(); await settle()
}
/* the link drawn with Connect: the first ball pressed, then the one that waits for it */
async function connect(before: string, after: string) {
  await editing(async () => {
    C.setTool('connect')
    for (const id of [before, after]) { [...board.querySelectorAll<SVGElement>('#flowSvg .ball')].find(b => b.dataset.id === id)!.dispatchEvent(new MouseEvent('click', { bubbles: true })); await tick() }
    expect(C.dlg, 'nothing refused').toBeNull()
  })
}
/* + Add syllabus: a new, empty one. `draw` gives the chart on screen its first event, ✓ Save changes unless told not to */
async function blank(name: string) { await yes(() => C.addSyl(), name); expect(C.SYL.length, 'the premise: no events').toBe(0); return C.curSylId() as string }
async function draw(id: string, save = true) {
  await sim(id); if (save) await C.persistSyl(); await settle()
}
async function dup(name: string) { await yes(() => C.dupSyl(), name); return C.curSylId() as string }
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a backup is a file: what comes back is exactly its JSON text
const backup = async (ids?: string[]) => JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-26T00:00:00Z', charts: await C.collectCharts(ids || [C.curSylId()], ids ? { deleted: true } : {}), students: ids ? undefined : await C.collectStudents() })))
/* the same file as another Tracker holds it: the course under an id and a name of its own, with no list of it here */
let copies = 0
const asNewCourse = (file: any, c: string, name: string, id = 'c' + Date.now().toString(36) + 'copy' + copies++) => {
  const f = structuredClone(file); f.students.courses = [{ id, name }]; f.students.byCourse = { [id]: f.students.byCourse[c] }; return { id, f }
}
/* a chart that has events gains one, by + Sim and ✓ Save changes (D474) */
async function addBall(id: string) { const n = C.SYL.length; expect(n).toBeGreaterThan(0); await sim(id); await C.persistSyl(); await settle(); expect(C.SYL.length).toBe(n + 1) }
/* the File menu's own Import; how = the answer to "already exists" (true = Replace it, '__alt__' = Add as new) */
async function imp(file: any, how: any = true, newName = '') {
  ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(file) })
  const said: string[] = []
  try {
    let over = false; const p = C.importClick().then(() => { over = true })
    while (!over) { await until(() => C.dlg || over); if (over) break
      const m = String(C.dlg.msg); said.push(m)
      if (/already exists/.test(m)) C.dlgClose(how); else if (/^Name for/.test(m)) C.dlgClose(newName); else C.dlgClose(true)
      await tick() }
    await p
  } finally { delete (window as any).__pickOpenForTests }
  await settle(); return said
}
/* built-in chart 2024 put away by a backup that names it deleted, its lists kept; `on` puts the men on it first */
async function putAway(on: () => Promise<void>) {
  const id = C.sylIdOf('2024') as string; await chart(id); await delChart()
  const file = await backup(C.orderedSylIds()); expect(file.charts.deleted).toContain(id)
  await C.restoreHiddenSyl(id); await chart(id); await on()
  await imp(file); expect(C.orderedSylIds(), 'put away by the import').not.toContain(id)
  return id
}
beforeAll(async () => {
  const wb = new Whiteboard(); wireRows(wb); setStorageImpl(trackerTarget(wb))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  setPeople(everyone())
  await C.init(); await settle(); shipped = { c: C.course, s: C.curSylId() }
})
afterAll(() => { board.remove(); setStorageImpl(null); setSaveHealth(null) })

describe('a deleted man who had FINISHED is never lost (D981, D299)', () => {
  it('KEEP — a backup from before he finished, a restart, the backup again: he stays; the man with events to do is gone', async () => {
    const c = await newCourse('ONE', 'p0', 'p1', 'p2'), s = C.curSylId(), file = await backup()
    await finish('p0'); await del('p0', 'p1')
    expect(await namesOn(c, s)).toEqual(['MAN0', 'MAN2'])
    await imp(file); expect(await namesOn(c, s), 'after the import').toEqual(['MAN0', 'MAN2'])
    await restart(); await imp(file); await restart()
    expect(await namesOn(c, s), 'after a restart, the import again and a restart').toEqual(['MAN0', 'MAN2'])
  })

  it('KEEP — judged once: his chart gains an event after his delete, the app restarts, a backup comes in: he stays', async () => {
    const c = await newCourse('TWO', 'p3'), s = C.curSylId(); await finish('p3'); const file = await backup(); await del('p3')
    await addBall('ZZ-2'); await restart(); expect(await namesOn(c, s)).toEqual(['MAN3'])
    await imp(file); await restart(); expect(await namesOn(c, s)).toEqual(['MAN3'])
  })

  it('FAULT — his record is closed with his place: a backup from before he finished changes no mark, date, pace or lull period of his, and does of the man beside him', async () => {
    const c = await newCourse('THREE', 'p4', 'p5'), s = C.curSylId(), a = idOf('p4'), b = idOf('p5')
    const his = async (id: string) => [await raw(`v3:${c}:${s}:m:${id}`), await raw(`v3:${c}:${s}:d:${id}`), await raw(`v3:${c}:pace:${id}`), await raw(`v3:${c}:lulls:${id}`)]
    const put = async (id: string, epw: number) => { await C.storeRecordForTests(`v3:${c}:${s}:d:${id}`, JSON.stringify({ lastSyll: `2026-11-0${epw}`, lastCurr: null })); await C.storeRecordForTests(`v3:${c}:pace:${id}`, JSON.stringify({ epw, target: null, target2: null, courseStart: '2026-10-01' })); await C.storeRecordForTests(`v3:${c}:lulls:${id}`, JSON.stringify([{ a: `2026-10-0${epw}`, b: `2026-10-0${epw}` }])) }
    await put(a, 2); await put(b, 2); const file = await backup()
    await finish('p4'); await finish('p5'); await put(a, 5); await put(b, 5)
    const was = await his(a), other = await his(b); expect(was.every(Boolean), 'the premise: all four are stored').toBe(true)
    await del('p4'); await imp(file)
    expect(await his(a), 'the closed man').toEqual(was)
    expect(await his(b), 'a living man takes the file’s, as the question says').not.toEqual(other)
    await restart(); expect(await his(a)).toEqual(was); expect(await namesOn(c, s)).toEqual(['MAN4', 'MAN5'])
  })

  /* D4591 (26 Dec 26, built 31 Dec 26): the file is from before his delete, so it never adds him back, and he is named. It was: on the new chart too, and he stayed there */
  it('D4591 — a backup from after he finished, before his delete, comes in "Add as new": he keeps the chart he finished and is not on the new one, and is named', async () => {
    const c = await newCourse('FOUR'), s = await dup('CHART 4'); await addMember('p6'); await addMember('p7'); await finish('p6')
    const file = await backup(); await del('p6'); const said = await imp(file, '__alt__', 'CHART 4 NEW')
    expect(said.at(-1)).toContain('Not brought in, deleted since the backup was made: MAN6 (FOUR).')
    const n = C.sylIdOf('CHART 4 NEW'); expect(await namesOn(c, s)).toEqual(['MAN6', 'MAN7']); expect(await namesOn(c, n)).toEqual(['MAN7'])
    await C.switchCourse(c); await chart(s); await delChart(); await restart()
    expect(await namesOn(c, n)).toEqual(['MAN7'])
  })

  /* D4591 (26 Dec 26, built 31 Dec 26): as above. It was: on the new chart, all done by the file */
  it('D4591 — he had finished the course; a backup from before his delete has him on two charts new to him: on neither, his own place as it was', async () => {
    const c = await newCourse('FOUR B', 'p36', 'p37'), s = C.curSylId(), y = otherChart(s)
    await finish('p36'); await chart(y); await addMember('p36'); await addMember('p37'); await chart(s); const file = await backup()
    await chart(y); await remove('p36'); await chart(s); await del('p36'); expect(await namesOn(c, s)).toEqual(['MAN36', 'MAN37'])
    await imp(file, '__alt__', 'CHART 4B NEW')
    expect(await namesOn(c, C.sylIdOf('CHART 4B NEW')), 'the new chart, all done by the file').toEqual(['MAN37'])
    expect(await namesOn(c, y), 'the chart he was taken off, with events to do').toEqual(['MAN37']); expect(await namesOn(c, s)).toEqual(['MAN36', 'MAN37'])
  })

  /* D4591 (26 Dec 26, built 31 Dec 26): as above. It was: he was on it again */
  it('D4591 — his chart is deleted and made again under its name, then the backup from before his delete: he is not on it', async () => {
    const c = await newCourse('FIVE'), s = await dup('CHART 5'); await addMember('p8'); await addMember('p9'); await finish('p8')
    const file = await backup(); await del('p8'); await delChart(); expect(await dup('CHART 5')).not.toBe(s)
    await imp(file); expect(await namesOn(c, C.sylIdOf('CHART 5'))).toEqual(['MAN9'])
  })

  it('FAULT — he had finished a built-in chart that a backup put away; deleted; the chart restored: he is on it', async () => {
    const c = await newCourse('SIX'), id = await putAway(async () => { await addMember('p10'); await addMember('p11'); await finish('p10') })
    await del('p10'); await C.restoreHiddenSyl(id); await settle(); expect(await namesOn(c, id)).toEqual(['MAN10', 'MAN11'])
    await restart(); expect(await namesOn(c, id)).toEqual(['MAN10', 'MAN11'])
  })

  it('FAULT — he stays, his chart then gains an event, and the course goes by file to a Tracker that has not met it: he is on it there', async () => {
    const c = await newCourse('SEVEN', 'p12', 'p13'), s = C.curSylId(); await finish('p12'); await del('p12'); await addBall('ZZ-7')
    const { id, f } = asNewCourse(await backup(), c, 'SEVEN ON 149')
    await imp(f); expect(await namesOn(id, s)).toEqual(['MAN12', 'MAN13']); await restart(); expect(await namesOn(id, s)).toEqual(['MAN12', 'MAN13'])
  })

  /* D4591 (26 Dec 26, built 31 Dec 26): as above. It was: the newer file put him on it */
  it('D4591 — a course new here by its older file, then by its newer one, in which he had finished, both from before his delete: he is on it by neither', async () => {
    const c = await newCourse('EIGHT', 'p14', 'p15'), s = C.curSylId(), old = asNewCourse(await backup(), c, 'EIGHT ON 149')
    await finish('p14'); const newer = asNewCourse(await backup(), c, 'EIGHT ON 149', old.id); await del('p14')
    await imp(old.f); expect(await namesOn(old.id, s), 'the older file').toEqual(['MAN15'])
    await imp(newer.f); expect(await namesOn(old.id, s), 'the newer file').toEqual(['MAN15'])
  })

  /* D4900 (31 Dec 26): nobody is given a callsign with a pencil any more; he is picked on each chart, and each entry says who he is.
     It was: named by the pencil on the first chart, picked on the second, and both then named him */
  it('D4900 — a man picked on two charts of a course, both finished: he stays on both, and both name him', async () => {
    const { c: c0, s } = shipped; await C.switchCourse(c0); await settle(); await chart(s); await addMember('p38'); const id = idOf('p38'), y = otherChart(s); await chart(y); await addMember('p38')
    expect(idOf('p38'), 'one student').toBe(id)
    for (const n of [s, y]) { await chart(n); const all = allDone(); C.marks[id] = all; await C.storeRecordForTests(`v3:${c0}:${n}:m:${id}`, JSON.stringify(all)) }
    await del('p38')
    for (const n of [s, y]) expect((await listOf(c0, n)).find((r: any) => r.id === id)).toMatchObject({ name: 'MAN38', pid: 'p38', goneKept: true })
  })

  /* D4900 (31 Dec 26): the pencil that relabelled him between the backup and its return is gone; the backup's return is as it was */
  it('KEEP — a backup from before he was deleted, brought in: he stays', async () => {
    const c = await newCourse('NINE B', 'p39', 'p40'), s = C.curSylId(); await finish('p39'); const file = await backup(); await del('p39')
    expect(await namesOn(c, s)).toEqual(['MAN39', 'MAN40'])
    await imp(file); expect(await namesOn(c, s)).toEqual(['MAN39', 'MAN40']); await restart(); expect(await namesOn(c, s)).toEqual(['MAN39', 'MAN40'])
  })

  it('KEEP — a chart put away, with events to do on it, does not take him off the chart he finished', async () => {
    const c = await newCourse('NINE', 'p16', 'p17'), s = C.curSylId(); await finish('p16')
    const id = await putAway(async () => { await addMember('p16'); await addMember('p17') })
    const him = (await listOf(c, s)).find((r: any) => r.pid === 'p16').id; await C.storeRecordForTests(`v3:${c}:lastStudent`, him)
    await del('p16'); expect(await namesOn(c, s)).toEqual(['MAN16', 'MAN17'])
    expect(await raw(`v3:${c}:lastStudent`), 'the last man graded: he is still on a list of the course').toBe(him)
    await C.restoreHiddenSyl(id); await settle(); expect(await namesOn(c, id), 'the chart that came back').toEqual(['MAN17'])
    await restart(); expect(await namesOn(c, s)).toEqual(['MAN16', 'MAN17'])
  })
})

describe('a deleted man with EVENTS TO DO never stays and never comes back (D981, D299)', () => {
  it('KEEP — Import, "Add as new", a backup from before he finished: on the chart he finished, not on the new one', async () => {
    const c = await newCourse('TEN', 'p18', 'p19'), s = C.curSylId(), file = await backup(); await finish('p18'); await del('p18')
    await imp(file, '__alt__', 'INCOMING 10'); const n = C.sylIdOf('INCOMING 10')
    expect(await namesOn(c, s)).toEqual(['MAN18', 'MAN19']); expect(await namesOn(c, n)).toEqual(['MAN19'])
    await restart(); expect(await namesOn(c, n)).toEqual(['MAN19'])
  })

  it('KEEP — taken off a second chart by Remove before his delete: an older backup does not put him back on it', async () => {
    const c = await newCourse('ELEVEN', 'p20', 'p21'), s = C.curSylId(), y = otherChart(s)
    await chart(y); await addMember('p20'); await addMember('p21'); const file = await backup(); await remove('p20')
    await chart(s); await finish('p20'); await del('p20'); await imp(file)
    expect(await namesOn(c, s)).toEqual(['MAN20', 'MAN21']); expect(await namesOn(c, y)).toEqual(['MAN21'])
    await restart(); expect(await namesOn(c, y)).toEqual(['MAN21'])
  })

  it('FAULT — he had finished and stayed, and is then taken off by Remove: a backup from before he finished does not bring him back with events to do', async () => {
    const c = await newCourse('TWELVE', 'p22', 'p23'), s = C.curSylId(), file = await backup(); await finish('p22'); await del('p22')
    await remove('p22'); await imp(file); await restart(); expect(await namesOn(c, s)).toEqual(['MAN23'])
  })

  it('KEEP — a built-in chart put away by a backup, the man deleted, the chart restored: he is not on it', async () => {
    const c = await newCourse('THIRTEEN'), id = await putAway(() => addMember('p24'))
    await del('p24'); await C.restoreHiddenSyl(id); await settle(); expect(await namesOn(c, id)).toEqual([])
    await restart(); expect(await namesOn(c, id)).toEqual([])
  })

  it('FAULT — a built-in chart is put away with an event added to it: it is judged with that event, and only the man who had done it too is on it when it comes back', async () => {
    const c = await newCourse('THIRTEEN B'), id = await putAway(async () => {
      await addMember('p41'); await addMember('p42'); await finish('p41'); await addBall('ZZ-13'); await finish('p42')
    })
    await del('p41', 'p42'); await C.restoreHiddenSyl(id); await settle(); await chart(id)
    expect(C.SYL.some((e: any) => e.id === 'ZZ-13'), 'the premise: its saved edits came back with it').toBe(true)
    expect(await namesOn(c, id)).toEqual(['MAN42'])
  })

  it('KEEP — BY COURSE: on two charts of one course, one finished and one not, he leaves both', async () => {
    const c = await newCourse('FOURTEEN', 'p25', 'p26'), s = C.curSylId(), y = otherChart(s)
    await finish('p25'); await chart(y); await addMember('p25'); await addMember('p26'); await del('p25')
    expect(await namesOn(c, s)).toEqual(['MAN26']); expect(await namesOn(c, y)).toEqual(['MAN26'])
    await restart(); expect(await namesOn(c, s)).toEqual(['MAN26'])
  })

  /* D4900 (31 Dec 26): as above. It was: named by the pencil on the first chart */
  it('D4900 — a man picked on two charts of a course, with events to do: one student, and he leaves both', async () => {
    const { c: c0, s } = shipped; await C.switchCourse(c0); await settle(); await chart(s); await addMember('p27'); const id = idOf('p27'), y = otherChart(s); await chart(y); await addMember('p27')
    expect(idOf('p27'), 'one student').toBe(id)
    await del('p27'); expect(await namesOn(c0, y)).not.toContain('MAN27'); expect(await namesOn(c0, s)).not.toContain('MAN27')
  })

  /* D4591 (26 Dec 26, built 31 Dec 26): as above. It was: judged by the file's marks, so the man who had finished was on it */
  it('D4591 — a course new here, by a file from before two men’s delete, one finished: neither is on it', async () => {
    const c = await newCourse('SIXTEEN', 'p28', 'p29'), s = C.curSylId(); await finish('p28')
    const { id, f } = asNewCourse(await backup(), c, 'SIXTEEN ON 149'); await del('p28', 'p29'); await imp(f)
    expect(await namesOn(id, s)).toEqual([]); await restart(); expect(await namesOn(id, s)).toEqual([])
  })
})

/* A FILE THAT CARRIES HIS MARK, OPENED WHERE HE IS STILL ON THE ROSTER (another browser, another PC): the course is new
   there, and the deleted men told to the Tracker are without him. */
describe('a file made after his delete: its mark counts only where he is deleted (D981)', () => {
  const living = async (pid: string) => { setGonePeople(getGonePeople().filter((x: string) => x !== pid)); await settle() }
  const butThree = async (pid: string) => { const id = idOf(pid), m = allDone(); C.SYL.slice(0, 3).forEach((e: any) => { delete m[e.id] }); C.marks[id] = m; await C.storeRecordForTests(`v3:${C.course}:${C.curSylId()}:m:${id}`, JSON.stringify(m)); await tick() }
  const marked = async (name: string, a: string, b: string) => {
    const c = await newCourse(name, a, b), s = C.curSylId(); await finish(a); await del(a)
    expect((await listOf(c, s)).find((r: any) => r.pid === a).goneKept, 'the premise: finished, deleted, marked').toBe(true)
    return { s, ...asNewCourse(await backup(), c, name + ' THERE') }
  }
  const open = async (id: string, s: string) => { await C.switchCourse(id); await settle(); await chart(s) }

  it('FAULT — living there: a later import gives him the file’s marks, as the Import question says', async () => {
    const { s, id, f } = await marked('NINETEEN', 'p44', 'p45'); await living('p44'); await imp(f); await open(id, s)
    await butThree('p44'); const later = await backup(), him = idOf('p44'); await finish('p44'); await imp(later)
    expect(Object.keys(JSON.parse(await raw(`v3:${id}:${s}:m:${him}`))).length).toBe(C.SYL.length - 3)
  })

  it('FAULT — living there, then deleted there with events to do: he leaves', async () => {
    const { s, id, f } = await marked('TWENTY', 'p46', 'p47'); await living('p46'); await imp(f); await open(id, s)
    await butThree('p46'); await del('p46'); expect(await namesOn(id, s)).toEqual(['MAN47'])
    await restart(); expect(await namesOn(id, s)).toEqual(['MAN47'])
  })

  it('FAULT — deleted there too, his chart one event longer in the file: he stays', async () => {
    const c = await newCourse('TWENTY-ONE', 'p48', 'p49'), s = C.curSylId(); await finish('p48'); await del('p48'); await addBall('ZZ-21')
    const { id, f } = asNewCourse(await backup(), c, 'TWENTY-ONE THERE'); await imp(f)
    expect(await namesOn(id, s)).toEqual(['MAN48', 'MAN49']); await restart(); expect(await namesOn(id, s)).toEqual(['MAN48', 'MAN49'])
  })
})

describe('what stands on screen, and who is not touched', () => {
  it('KEEP — two men deleted together on the chart on screen, one finished and one not: only the one with events to do goes', async () => {
    const c = await newCourse('SEVENTEEN', 'p30', 'p31', 'p32'), s = C.curSylId(); await finish('p30'); const r = idOf('p30'), gone = idOf('p31'), t = idOf('p32')
    C.setActive(gone); await settle(); await del('p30', 'p31')
    expect(C.roster.map((e: any) => e.id).sort()).toEqual([r, t].sort()); expect(Object.keys(C.marks[r]).length, 'his marks still on screen').toBe(C.SYL.length)
    expect(C.marks[gone]).toBeUndefined(); expect(C.active).not.toBe(gone); expect(await namesOn(c, s)).toEqual(['MAN30', 'MAN32'])
  })

  it('FAULT — a list whose chart cannot be found is left as it is, and nobody on it is marked as finished', async () => {
    const c = await newCourse('EIGHTEEN B', 'p43'), s = C.curSylId(), lost = 'sclostchart'; await finish('p43')
    const { id, name, pid } = (await listOf(c, s))[0]; await C.storeRecordForTests(`v3:${c}:${lost}:roster`, JSON.stringify([{ id, name, pid }]))
    await del('p43'); expect((await listOf(c, s))[0].goneKept).toBe(true); expect(await listOf(c, lost)).toEqual([{ id, name, pid }])
  })

  it('FAULT — where he stays is said on his own entry, and nowhere else: no record of its own, nothing that he left', async () => {
    const c = await newCourse('EIGHTEEN', 'p33', 'p34', 'p35'), s = C.curSylId(); await finish('p33'); await del('p33', 'p34')
    expect((await listOf(c, s)).map((e: any) => [e.name, !!e.goneKept])).toEqual([['MAN33', true], ['MAN35', false]])
    expect(await raw(`v3:${c}:gone`)).toBeNull()
  })
})

/* [TRK-GONE-EMPTY-CHART], found 26 Dec 26 (chat 599): with no event on the chart he had none to do, so he counted as
   finished there and stayed on it for good. FAULT here = red before 29 Dec 26. */
describe('a chart that has no events yet: a deleted man leaves it, and no other by it (D4591)', () => {
  /* a new course on a chart that HAS events, whatever chart the case before left on screen */
  async function courseOn2026(name: string, ...on: string[]) { const c = await newCourse(name), a = C.sylIdOf('2026') as string; await chart(a); expect(C.SYL.length).toBeGreaterThan(5); for (const p of on) await addMember(p); return { c, a } }

  it('FAULT — he leaves the empty chart at the delete, the man beside him stays; its first event drawn, that undone and put again, saved, a restart: he is not on it', async () => {
    const c = await newCourse('BLANK A'), s = await blank('NO EVENTS A'); await addMember('p50'); await addMember('p51')
    const him = idOf('p50'); C.setActive(him); await settle(); await del('p50')
    expect(await namesOn(c, s), 'at the delete').toEqual(['MAN51']); expect(C.roster.map((e: any) => e.name), 'on screen').toEqual(['MAN51']); expect(C.active).toBe(idOf('p51'))
    /* drawn and not saved: a save ends the chart's Undo, so the event's own step is met only before it */
    const there = async (events: string[], when: string) => { await settle(); expect(C.SYL.map((e: any) => e.id), when).toEqual(events); expect(await namesOn(c, s), when).toEqual(['MAN51']); expect(C.roster.map((e: any) => e.name), when).toEqual(['MAN51']) }
    await draw('EV-1', false); await there(['EV-1'], 'its first event drawn')
    expect(await C.doUndo()).toBe(true); await there([], 'the event undone'); expect(await C.doRedo()).toBe(true); await there(['EV-1'], 'the event put again')
    await C.persistSyl(); await there(['EV-1'], 'its first event saved')
    await restart(); await restart(); expect(await namesOn(c, s), 'two starts').toEqual(['MAN51'])
  })

  it('FAULT — he left the empty chart, its first event saved, the man beside him graded on it: that grade undone and put again brings nobody back', async () => {
    const c = await newCourse('BLANK A2'), s = await blank('NO EVENTS A2'); await addMember('p75'); await addMember('p76'); await del('p75'); await draw('EV-1')
    const him = idOf('p76'), grade = () => C.marks[him]?.['EV-1']?.g || 0
    C.setActive(him); C.openPop('EV-1', { clientX: 1, clientY: 1 }); await C.popGrade('dco'); await settle(); expect(grade()).toBe('dco')
    expect(await C.doUndo()).toBe(true); await settle(); expect(grade(), 'the grade undone').toBe(0); expect(await namesOn(c, s)).toEqual(['MAN76'])
    expect(await C.doRedo()).toBe(true); await settle(); expect(grade(), 'the grade put again').toBe('dco'); expect(await namesOn(c, s)).toEqual(['MAN76'])
  })

  it('FAULT — he had finished one chart of the course and stood on an empty one: he keeps the first, his record with it, and leaves the second alone', async () => {
    const { c, a } = await courseOn2026('BLANK B', 'p52', 'p53'); await finish('p52'); const him = idOf('p52'), was = await raw(`v3:${c}:${a}:m:${him}`)
    const s = await blank('NO EVENTS B'); await addMember('p52'); await addMember('p53'); await C.storeRecordForTests(`v3:${c}:lastStudent`, him)
    await del('p52'); expect(await namesOn(c, s)).toEqual(['MAN53']); expect((await listOf(c, a)).find((e: any) => e.id === him).goneKept).toBe(true)
    expect(await raw(`v3:${c}:lastStudent`), 'the last man graded: he is still on a list of the course').toBe(him)
    await draw('EV-2'); await restart()
    expect(await namesOn(c, a), 'the chart he finished').toEqual(['MAN52', 'MAN53']); expect(await namesOn(c, s), 'the chart drawn since').toEqual(['MAN53'])
    expect(await raw(`v3:${c}:${a}:m:${him}`)).toBe(was)
  })

  it('FAULT — its events drawn but not saved yet when he is deleted: gone from it after Save changes', async () => {
    const c = await newCourse('BLANK C'), s = await blank('NO EVENTS C'); await addMember('p54'); await addMember('p55')
    await draw('EV-3', false); await del('p54'); await C.persistSyl(); await settle(); expect(await namesOn(c, s)).toEqual(['MAN55'])
  })

  it('FAULT — deleted while the Tracker is closed, on a course still there and on one deleted: its start takes him off both empty charts; the course restored, he is on the chart he finished alone', async () => {
    const live = await newCourse('BLANK D'), s = await blank('NO EVENTS D'); await addMember('p56'); await addMember('p57')
    const { c, a } = await courseOn2026('BLANK E', 'p56'); await finish('p56'); await chart(s); await addMember('p56'); await addMember('p57')
    await yes(() => C.delCourse()); C.resetInitForTests(); setGonePeople([...getGonePeople(), 'p56']); await C.init(); await settle()
    expect(await namesOn(live, s)).toEqual(['MAN57'])
    await C.restoreCourse(c); await settle(); expect(await namesOn(c, s)).toEqual(['MAN57']); expect(await namesOn(c, a)).toEqual(['MAN56'])
  })

  it('FAULT — a backup from before his delete, its empty chart brought in over the one here and as a new one: he is on neither', async () => {
    const c = await newCourse('BLANK F'), s = await blank('NO EVENTS F'); await addMember('p58'); await addMember('p59'); const file = await backup()
    /* this course alone: a case above leaves a list whose chart is lost, and a file naming it has its students refused */
    file.students.courses = file.students.courses.filter((x: any) => x.id === c); file.students.byCourse = { [c]: file.students.byCourse[c] }
    const came = (said: string[]) => expect(said.at(-1), 'the premise: its students came in').toMatch(/students & marks restored/i)
    await del('p58'); came(await imp(file)); expect(await namesOn(c, s), 'Replace it').toEqual(['MAN59'])
    came(await imp(file, '__alt__', 'NO EVENTS F NEW')); expect(await namesOn(c, C.sylIdOf('NO EVENTS F NEW')), 'Add as new').toEqual(['MAN59'])
    await restart(); expect(await namesOn(c, s)).toEqual(['MAN59'])
  })

  it('FAULT — a built-in chart with every event taken out, put away by a backup, then restored: he is not on it, and still on the chart he finished', async () => {
    const { c, a } = await courseOn2026('BLANK G', 'p60', 'p61'); await finish('p60')
    const id = await putAway(async () => {
      await addMember('p60'); await addMember('p61'); await takeOffAll()
    })
    await del('p60'); expect(await namesOn(c, a)).toEqual(['MAN60', 'MAN61'])
    await C.restoreHiddenSyl(id); await settle(); await chart(id); expect(C.SYL.length, 'the premise: it came back empty').toBe(0)
    expect(await namesOn(c, id)).toEqual(['MAN61']); await restart(); expect(await namesOn(c, a)).toEqual(['MAN60', 'MAN61'])
  })

  it('KEEP — with events to do on another chart of the course he leaves that one too, as before; a man who is not deleted keeps his place on both', async () => {
    const { c, a } = await courseOn2026('BLANK H', 'p62', 'p63'), s = await blank('NO EVENTS H'); await addMember('p62'); await addMember('p63')
    await del('p62'); expect(await namesOn(c, a)).toEqual(['MAN63']); expect(await namesOn(c, s)).toEqual(['MAN63'])
  })

  it('KEEP — an archived man (off the people list, never among the deleted) and a living one keep an empty chart, over an import and a restart (D4592)', async () => {
    const c = await newCourse('BLANK I'), s = await blank('NO EVENTS I'); await addMember('p64'); await addMember('p65'); await addMember('p66'); const file = await backup()
    file.students.courses = file.students.courses.filter((x: any) => x.id === c); file.students.byCourse = { [c]: file.students.byCourse[c] }
    try {
      setPeople(everyone('p64')); await del('p65'); expect(await namesOn(c, s), 'at the delete').toEqual(['MAN64', 'MAN66'])
      expect((await imp(file)).at(-1), 'the premise: its students came in').toMatch(/students & marks restored/i); expect(await namesOn(c, s), 'the import').toEqual(['MAN64', 'MAN66'])
      await restart(); expect(await namesOn(c, s), 'a restart').toEqual(['MAN64', 'MAN66'])
    } finally { setPeople(everyone()) }
  })

  /* EMPTY NOW, BUT HE HAD FINISHED IT: an import that puts an empty copy in the chart's place leaves every mark stored, out
     of sight (D132), and the old chart brought back shows them. The two KEEP cases were right before this block's fix, and
     red for some hours after it (the read of 29 Dec 26). */
  const emptied = (file: any, s: string) => { const f = structuredClone(file); f.charts.syllabi[s] = []; f.charts.layouts[s] = {}; return f }
  async function overwritten(name: string, ...on: string[]) {
    const c = await newCourse(name); await chart(C.sylIdOf('2026')); const s = await dup('FULL ' + name); for (const p of on) await addMember(p)
    const full = await backup([s]); delete full.charts.deleted; return { c, s, full }
  }
  const markAll = async (pid: string, m: any) => { const id = idOf(pid), all: any = {}; for (const e of C.SYL) all[e.id] = { ...m }; C.marks[id] = all; await C.storeRecordForTests(`v3:${C.course}:${C.curSylId()}:m:${id}`, JSON.stringify(all)); await tick() }

  it('KEEP — he had finished the chart, by done or by N.A., and an import left it empty: he keeps his place at the delete, and his marks when the full chart comes back; one with only failures on it leaves', async () => {
    const { c, s, full } = await overwritten('BLANK J', 'p67', 'p68', 'p69', 'p70'); await finish('p67'); await markAll('p68', { g: 'na', f: 0 }); await markAll('p69', { g: 0, f: 1 })
    const him = idOf('p67'), was = await raw(`v3:${c}:${s}:m:${him}`); await imp(emptied(full, s)); expect(C.SYL.length, 'the premise: it stands empty').toBe(0)
    await del('p67', 'p68', 'p69'); expect(await namesOn(c, s), 'at the delete').toEqual(['MAN67', 'MAN68', 'MAN70'])
    await imp(full); expect(C.SYL.length).toBeGreaterThan(5); expect(await namesOn(c, s), 'the full chart back').toEqual(['MAN67', 'MAN68', 'MAN70'])
    expect(await raw(`v3:${c}:${s}:m:${him}`)).toBe(was); expect(Object.keys(C.marks[him]).length, 'on screen').toBe(C.SYL.length)
  })

  it('KEEP — the same, deleted while the Tracker is closed: its start keeps him', async () => {
    const { c, s, full } = await overwritten('BLANK K', 'p71', 'p72'); await finish('p71'); await imp(emptied(full, s)); expect(C.SYL.length).toBe(0)
    C.resetInitForTests(); setGonePeople([...getGonePeople(), 'p71']); await C.init(); await settle(); expect(await namesOn(c, s)).toEqual(['MAN71', 'MAN72'])
  })

  /* TODAY'S BEHAVIOUR OF AN OPEN FAULT, not what is right: whoever cures [TRK-GONE-EMPTIED-PART] turns these two round. */
  it('TODAY, the open fault [TRK-GONE-EMPTIED-PART] — one event done and one only failed, the chart then left empty by an import: he stays', async () => {
    const { c, s, full } = await overwritten('BLANK O', 'p79', 'p80'); const id = idOf('p79'), some = JSON.stringify({ [C.SYL[0].id]: { g: 'dco', f: 0 }, [C.SYL[1].id]: { g: 0, f: 1 } })
    C.marks[id] = JSON.parse(some); await C.storeRecordForTests(`v3:${c}:${s}:m:${id}`, some); await tick(); await imp(emptied(full, s)); expect(C.SYL.length).toBe(0)
    await del('p79'); expect(await namesOn(c, s)).toEqual(['MAN79', 'MAN80'])
  })

  it('TODAY, the open fault [TRK-GONE-EMPTIED-PART] — two events drawn and never saved, one marked done, one only failed: he stays', async () => {
    const c = await newCourse('BLANK P'), s = await blank('NO EVENTS P'); await addMember('p81'); await addMember('p82')
    await draw('EV-P1', false); await draw('EV-P2', false); C.setActive(idOf('p81'))
    C.openPop('EV-P1', { clientX: 1, clientY: 1 }); await C.popGrade('dco'); C.openPop('EV-P2', { clientX: 1, clientY: 1 }); await C.popFail(1); C.closePop(); await settle()
    expect(C.sylDirty, 'the premise: not saved').toBe(true); await del('p81'); const then = await namesOn(c, s)
    /* discarded before anything is judged, or a red here leaves the question of unsaved edits up for every case after it */
    await yes(() => C.switchSyllabus(C.sylIdOf('2026'))); await chart(s); expect(C.SYL.length, 'the edits discarded').toBe(0)
    expect([then, await namesOn(c, s)]).toEqual([['MAN81', 'MAN82'], ['MAN81', 'MAN82']])
  })

  it('FAULT — he had finished it, and its events were then deleted by hand and saved: his marks went with them (D124), so he leaves', async () => {
    const c = await newCourse('BLANK L'), s = await blank('NO EVENTS L'); await addMember('p73'); await addMember('p74'); await draw('EV-L'); await finish('p73')
    await takeOffAll(); await del('p73'); expect(await namesOn(c, s)).toEqual(['MAN74'])
  })

  it('FAULT — the same on two events whose codes are all digits, one waiting for the other: his marks go with the events and he leaves', async () => {
    const c = await newCourse('BLANK M'), s = await blank('NO EVENTS M'); await addMember('p77'); await addMember('p78'); const him = idOf('p77')
    await draw('101', false); await draw('102', false); await connect('101', '102'); await C.persistSyl(); await settle()
    C.setActive(him); for (const ev of ['101', '102']) { C.openPop(ev, { clientX: 1, clientY: 1 }); await C.popGrade('dco'); await settle() }
    const codes = C.SYL.map((e: any) => [e.id, e.prereqs]), stored = async () => Object.keys(JSON.parse((await raw(`v3:${c}:${s}:m:${him}`)) || '{}'))
    expect(await stored(), 'the premise: both marked').toEqual(['101', '102'])
    await takeOffAll(); expect.soft(await stored(), 'his marks, the events deleted and saved').toEqual([])
    await del('p77'); expect.soft(await namesOn(c, s), 'at the delete').toEqual(['MAN78']); await restart(); expect.soft(await namesOn(c, s), 'a restart').toEqual(['MAN78'])
    expect(codes).toEqual([['101', []], ['102', ['101']]])
  })
})
