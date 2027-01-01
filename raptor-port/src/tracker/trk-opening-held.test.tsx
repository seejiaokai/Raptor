// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED] THE NET UNDER THE TRACKER'S OPENING, in the whole app (31 Dec 26, split from trk-opening.test.tsx): what cannot be
   read makes the Tracker view-only until a reading works, whatever is pressed meanwhile. */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { signInAs, withThird } from '../test-support/msq-world'
import { app, doing, settle, topPick, trkDo, C, TRK_WB } from '../test-support/msq-guard-testkit'
import { again, bringIn, loose, page, spoiltFile } from '../test-support/trk-spoilt-kit'
import { addEvent, answered } from '../test-support/trk-put-events'
import { copy, backup, chart, start, layKey, defs, store, works, mine } from '../test-support/trk-opening-kit'
import { commit as cmdCommit } from '../command'
import { pickSquadron } from '../state/pick'
import { storageUnit } from './storage.js'
import { trackerCloseOpen } from './role.js'
import * as F from './app/fileFormat.js'

/* A REASON NOBODY THOUGHT OF: a helper that throws when it is asked from the function named (the call stack says so) */
const trap = vi.hoisted(() => ({ at: '', gone: false }))
const boom = vi.hoisted(() => () => { if (trap.at && trap.at.split('|').some(x => String(new Error('where').stack).includes(x))) throw new Error('a reason nobody thought of') })
const guarded = vi.hoisted(() => (real: any, names: string[]) => ({ ...real, ...Object.fromEntries(names.map(n => [n, (...a: any[]) => { boom(); return real[n](...a) }])) }))
vi.mock('./app/fileFormat.js', async real => guarded(await real(), ['readMarks', 'flexFromProblem']))
vi.mock('./app/courseIds.js', async real => guarded(await real(), ['isCourseEntry']))
vi.mock('./app/eventDetails.js', async real => guarded(await real(), ['isDetailsTable']))
vi.mock('./people.js', async real => { const r: any = await real(); return { ...r, getGonePeople: () => (trap.gone ? ['nobody'] : r.getGonePeople()), whoamiId: () => { boom(); return r.whoamiId() } } })
withThird()
spoiltFile()
beforeEach(() => { trap.at = ''; trap.gone = false })

describe('the net: what cannot be read makes the Tracker view-only until a reading works', () => {
  /* two charts of his own beside the shipped ones, a student on both, marked on each; then the one named HELD cannot be read */
  const real = globalThis.structuredClone
  let bad = false
  const cannot = () => { bad = true; vi.stubGlobal('structuredClone', (v: any, o: any) => { if (bad && Array.isArray(v) && v.some(e => e && e.id === 'ONLY-HERE')) throw new Error('a reason nobody thought of'); return real(v, o) }) }
  const grade = async (g: string) => { const id = C.SYL[0].id; await act(async () => { C.openPop(id, { clientX: 1, clientY: 1 }); await C.popGrade(g) }); await settle(); return id }
  const add = async (i: number) => { await act(async () => { await answered(C, () => C.addStudent(), () => { const l = C.dlg.listFn ? C.dlg.listFn() : C.dlg.list; return { pick: l[i].key } }) }); await settle() }
  async function world(by: 'hunter' | 'saber' = 'hunter') {
    await start(by)
    const other = await mine('OTHER ONE'); await add(0); const who = C.active; await grade('marg')
    const held = await mine('HELD'); await add(0); expect(C.active, 'the same enrolment').toBe(who); await grade('dpco')
    await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'ONLY-HERE') }); await act(async () => { await C.saveChangesClick() }); await settle(); if (C.arrangeMode) await trkDo(() => C.toggleArrange())
    const good = await chart(held); good.charts.syllabi[held] = good.charts.syllabi[held].filter((e: any) => e.id !== 'ONLY-HERE')
    return { other, held, who, good }
  }
  const empty = () => { expect(page(), 'the bar and an empty sheet').toEqual({ bar: true, balls: 0, panel: true }); expect(C.roster).toEqual([]); expect(document.querySelector('#sylSel, #hSyl, #page-tracker select')).toBeTruthy() }
  /* every command the Tracker's own module gives the page; what is left out leads out of the hold, or is a test's own */
  const OUT = /^(switchSyllabus|switchCourse|importClick|loadCourse|resumeForPerson|init|migrate\w*|apply(Charts|Students|Bundle)|\w*ForTests|setTrackerSeedDemo|clearBootError|when\w+|normalizeImport|trkStore|collect\w+|layoutSnapshotFor|saveCopyClick)$/
  const soon = () => new Promise(r => setImmediate(r))
  async function every(why: string) {
    const names = Object.keys(C).filter(n => typeof C[n] === 'function' && !OUT.test(n) && !/^class /.test(String(C[n]))), before = store(), touched: string[] = []
    expect(names.length, 'the program\'s own list').toBeGreaterThan(150)
    for (const n of names) for (const args of [[], [C.SYLS[0]?.id, 'x', 1], ['ONLY-HERE', { clientX: 1, clientY: 1, target: document.body, preventDefault() {}, key: 'z', ctrlKey: true }], [1, 2]]) {
      let over = false
      await act(async () => {
        void (async () => C[n](...args))().catch(() => {}).then(() => { over = true })
        for (let i = 0; i < 400 && !over; i++) { if (C.dlg) C.dlgClose(C.dlg.list?.length ? { pick: C.dlg.list[0].key } : C.dlg.input ? 'NAMED ' + n : true); await soon() }
        while (C.dlg) { C.dlgClose(true); await soon() }
      })
      if (store() !== before) { touched.push(n); TRK_WB.fill(JSON.parse(before)); await C.rehydrateForTests() }
    }
    expect(touched, why + ': the store as it was, whatever was pressed').toEqual([])
    await act(async () => { if (C.arrangeMode) C.toggleArrange(); C.closeShowAll(); C.closeEdit(); C.closeInfo(); C.closeOrd(); C.closeCopy(); C.closeFlexWin(); C.closePop() }); await C.whenLoaded(); await settle()
  }
  const changed = (was: string) => { const x = JSON.parse(was).tracker, y = JSON.parse(store()).tracker; return [...new Set([...Object.keys(x), ...Object.keys(y)])].filter(k => JSON.stringify(x[k]) !== JSON.stringify(y[k])) }

  it('a chart that cannot be read: an empty sheet, no command saves anything; another chart picked is the whole Tracker again; Import from there mends the first', async () => {
    const { other, held, who, good } = await world(); cannot(); await again()
    expect(C.curSylId()).toBe(held); empty(); await every('held')
    expect(C.COURSES.some((c: any) => /NAMED/.test(c.name)), 'no name refused stays on screen').toBe(false)
    await act(async () => { await answered(C, () => C.switchSyllabus(other)) }); await settle()
    expect(C.curSylId()).toBe(other); expect(page().balls).toBe(C.SYL.length); expect(C.roster.map((r: any) => r.id)).toEqual([who]); expect(C.gradeOf(who, C.SYL[0].id)).toBe('marg')
    const was = store(); await act(async () => { C.setActive(who) }); await grade('dco')
    expect(C.gradeOf(who, C.SYL[0].id)).toBe('dco'); expect(changed(was).filter(k => !k.includes(who) && !/lastStudent/.test(k)), 'that change alone').toEqual([]); expect(store()).not.toBe(was); expect(store()).not.toMatch(/NAMED/)
    await bringIn(good); await act(async () => { await C.switchSyllabus(held) }); await settle()
    expect(page().balls, 'mended').toBe(good.charts.syllabi[held].length); expect(C.gradeOf(who, C.SYL[0].id), 'his marks there').toBe('dpco')
    await again(); expect(C.curSylId()).toBe(held); expect(page().balls).toBe(C.SYL.length); expect(Object.keys(await defs()).sort()).toEqual([other, held].sort()); expect(loose).toEqual([])
  }, 170_000)

  it('Import on the held sheet: that chart is mended and the others are still there', async () => {
    const { other, held, who, good } = await world(), was = JSON.stringify((await defs())[other]); cannot(); await again(); empty()
    expect((await bringIn(good)).at(-1)).toMatch(/It is saved/); await settle()
    expect(page().balls).toBe(good.charts.syllabi[held].length); expect(JSON.stringify((await defs())[other]), 'the other chart as it was').toBe(was)
    expect(C.gradeOf(who, C.SYL[0].id)).toBe('dpco'); await act(async () => { await C.switchSyllabus(other) }); await settle(); expect(C.gradeOf(who, C.SYL[0].id)).toBe('marg')
  }, 60_000)

  it('a course that cannot be read even before its charts are: Import on it keeps every other chart', async () => {
    const { other, held, good } = await world('saber'), was = JSON.stringify((await defs())[other]); trap.at = 'readCourse '
    for (const u of ['u149', 'u142']) { await topPick(u); await settle(); await C.whenUnitSettled(); await settle() } expect(storageUnit()).toBe('u142'); empty(); trap.at = ''
    expect((await bringIn(good)).at(-1)).toMatch(/It is saved/); await settle(); expect(Object.keys(await defs()).sort()).toEqual([other, held].sort()); expect(JSON.stringify((await defs())[other])).toBe(was); expect(page().balls).toBeGreaterThan(5)
  }, 60_000)

  it('Export and ⧉ Duplicate on a held sheet: refused, with nothing asked and nothing written', async () => {
    await world(); cannot(); await again(); const was = store()
    for (const press of [() => C.openCopy(), () => C.dupSyl()]) expect(await act(async () => await answered(C, press)), 'said, and nothing asked').toEqual([C.NOT_SAVED])
    expect(C.copyOpen).toBe(false); expect(store()).toBe(was)
  }, 60_000)

  it('the students\' records that cannot be read: the same', async () => {
    const { other, who } = await world(); trap.at = 'loadStudent'; await again(); empty(); await every('students held')
    trap.at = ''; await act(async () => { await answered(C, () => C.switchSyllabus(other)) }); await settle(); expect(C.gradeOf(who, C.SYL[0].id)).toBe('marg')
  }, 170_000)

  it('his typed details that cannot be read: the charts are seen, nothing is saved, Import asks for no file, and another chart does not lift it', async () => {
    const { other, held } = await world(), id = C.SYL[0].id
    await act(async () => { await answered(C, () => C.saveInfoFor(id, { ...C.infoFor(id), name: 'TYPED BY HIM' })) }); await settle()
    trap.at = 'loadEventInfo'; await again(); trap.at = ''
    expect(page().balls, 'the chart is seen').toBe(C.SYL.length); await every('details held')
    let asked = 0; (window as any).__pickOpenForTests = async () => { asked++; return null }
    const was = store(); expect(await act(async () => await answered(C, () => C.importClick()))).toEqual([C.NOT_SAVED]); expect(asked).toBe(0); delete (window as any).__pickOpenForTests
    await act(async () => { await answered(C, () => C.switchSyllabus(other)) }); await settle(); expect(C.curSylId()).toBe(other); await grade('dco'); while (C.dlg) await act(async () => { C.dlgClose(true) })
    expect(store(), 'still held').toBe(was)
    await again(); await act(async () => { await C.switchSyllabus(held) }); await settle(); expect(C.infoFor(id).name, 'read, and all there').toBe('TYPED BY HIM')
  }, 170_000)

  /* THE ROLL BACK UNDER A HOLD (two readers, 31 Dec 26): still unreadable as he presses, it threw, so nothing was said, and
     what he pressed stayed in hand, ✓ Save changes lit over it */
  const DETAILS = 'loadEventInfo|trkReloadGlobalsFromMem', undos = () => (window as any).__undoForTests().undo as number
  const ballOf = (id: string) => [...document.querySelectorAll('#flowSvg .ball')].find(x => (x as HTMLElement).dataset.id === id)!
  const connect = async (from: string, to: string) => { C.setTool('connect'); for (const id of [from, to]) { ballOf(id).dispatchEvent(new MouseEvent('click', { bubbles: true })); await soon() } await C.whenLoaded() }
  /* everything said by a press, the box that comes as its job ends too */
  const saidBy = async (job: () => Promise<unknown>, answer?: (m: string) => any) => { let said: string[] = []; await act(async () => { said = await answered(C, async () => { await job(); await soon(); for (let i = 0; i < 2000 && C.dlg; i++) await soon() }, answer) }); await settle(); return said }
  const typed = async () => { const id = C.SYL[0].id; await act(async () => { await answered(C, () => C.saveInfoFor(id, { ...C.infoFor(id), name: 'TYPED BY HIM' })) }); await settle() }
  it.each<[string, () => Promise<unknown>]>([
    ['a grade', async () => { C.openPop(C.SYL[0].id, { clientX: 1, clientY: 1 }); await C.popGrade('dco') }], ['+ Sim', () => addEvent(C, 'NEW-9')], ['the pace', async () => { await C.setEpw(C.active, '7') }],
    ['the font box', async () => { await C.setFont(12) }], ['Connect', () => connect(C.SYL[0].id, C.SYL.at(-1).id)], ['✓ Save changes', async () => { await C.persistSyl() }],
  ])('his typed details still unreadable as he presses %s: refused and said, nothing of it in hand', async (_n, press) => {
    await start(); await typed(); trap.at = DETAILS; await again(); await trkDo(() => C.toggleArrange())
    const seen = () => JSON.stringify([C.SYL, C.layout, C.marks, C.pace, page()]), was = seen(), kept = store(); expect(page().balls, 'the premise: the chart is seen').toBeGreaterThan(5)
    const said = await saidBy(press)
    expect(said.filter(x => x === C.NOT_SAVED).length, 'said').toBeGreaterThan(0); expect(C.saveWords().text).toContain(C.NOT_SAVED); expect(loose).toEqual([])
    expect(seen(), 'the chart as it is stored').toBe(was); expect([undos(), C.sylDirty], 'no Undo step, ✓ Save changes unlit').toEqual([0, false]); expect(store()).toBe(kept)
  }, 60_000)

  it('unsaved edits in hand, and a roll back is the first to meet the typed details unreadable: the edits stay until the next refused press; students unreadable, an empty sheet', async () => {
    await start(); await typed(); await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'NEW-9') }); await settle(); const kept = store(), was = undos()
    trap.at = DETAILS; await act(async () => { C.trkStore.restore(C.trkStore.capture()) }); await settle()
    expect(C.byid['NEW-9'], 'on screen').toBeTruthy(); expect([undos(), C.sylDirty]).toEqual([was, true])
    expect(await saidBy(() => C.persistSyl())).toContain(C.NOT_SAVED); expect(C.byid['NEW-9']).toBeUndefined(); expect([undos(), C.sylDirty]).toEqual([0, false]); expect(store()).toBe(kept)
    trap.at = ''; await again(); expect(C.byid['NEW-9']).toBeUndefined(); expect(page().balls).toBeGreaterThan(5)
    trap.at = 'trkLoadStudentsFromMem'; await act(async () => { C.trkStore.restore(C.trkStore.capture()) }); await settle(); empty(); expect(store()).toBe(kept); expect(loose).toEqual([])
  }, 60_000)

  it('the roll back meets something nobody thought of, or cannot be drawn: never thrown on', async () => {
    await start(); await act(async () => { await answered(C, () => C.addCourse(), () => 'SECOND') }); await settle(); await act(async () => { await answered(C, () => C.delCourse()) }); await settle(); expect(C.deletedCourses().length, 'the premise').toBe(1); const kept = store()
    const real = document.querySelectorAll.bind(document); let on = false, asked = 0; vi.spyOn(document, 'querySelectorAll').mockImplementation(((s: string) => { if (on && s === '#flowSvg .ball') { asked++; throw new Error('not to be drawn') } return real(s) }) as any)
    await act(async () => { on = true; try { C.trkStore.restore(C.trkStore.capture()) } finally { on = false } }); await settle(); expect(asked, 'the premise: the drawing was tried').toBeGreaterThan(0); expect(page().balls).toBe(C.SYL.length)
    trap.at = 'putBack'; await act(async () => { C.trkStore.restore(C.trkStore.capture()) }); await settle(); trap.at = ''; empty(); expect(await saidBy(() => C.addCourse(), () => 'NEVER')).toContain(C.NOT_SAVED); expect(store()).toBe(kept)
  }, 60_000)

  it('Connect refused with the first ball already picked: the pick is dropped', async () => {
    await start(); await typed(); await trkDo(() => C.toggleArrange()); const [a, z] = [C.SYL[0].id, C.SYL.at(-1).id], tap = async (id: string) => { ballOf(id).dispatchEvent(new MouseEvent('click', { bubbles: true })) }
    await act(async () => { C.setTool('connect') }); await settle(); const plain = ballOf(a).innerHTML; await act(async () => { await tap(a) }); await settle(); expect(ballOf(a).innerHTML, 'the premise: ringed as picked').not.toBe(plain)
    trap.at = DETAILS; await act(async () => { C.trkStore.restore(C.trkStore.capture()) }); await settle(); expect(await saidBy(() => tap(z))).toEqual([C.NOT_SAVED]); expect(ballOf(a).innerHTML, 'picked no longer').toBe(plain)
  }, 60_000)

  it('the flex settings that cannot be read again as a Save of theirs is refused: said, never thrown', async () => {
    await start('saber'); await typed(); trap.at = DETAILS; await act(async () => { C.trkStore.restore(C.trkStore.capture()) }); await settle(); const kept = store(); trap.at = 'flexFromMem'; let r: any
    await saidBy(async () => { r = await C.setFlexSetting({ on: false, from: [8, 14, 21, 31, 60, 120] }) }); trap.at = ''; expect(r).toEqual({ ok: false, message: 'The flex settings could not be saved. Try again.' }); expect(store()).toBe(kept)
  }, 60_000)

  it('Undo under a hold: refused and said, his step not taken back', async () => {
    await start(); await typed(); const id = await grade('dco'), who = C.active, kept = store()
    trap.at = DETAILS; await act(async () => { C.trkStore.restore(C.trkStore.capture()) }); await settle(); expect(undos(), 'the premise: a step to take back').toBeGreaterThan(0)
    expect(await saidBy(() => C.doUndo())).toEqual([C.NOT_SAVED]); expect(C.gradeOf(who, id)).toBe('dco'); expect(store()).toBe(kept)
  }, 60_000)

  it('a record of no command (the crew member picked last), and records put back from memory: held as the rest', async () => {
    const { who } = await world(); await add(1); const second = C.active; expect(second).not.toBe(who); await typed()
    trap.at = DETAILS; await again(); const kept = store(), k = 'v3:' + C.course + ':pace:' + who
    await act(async () => { C.setActive(C.active === who ? second : who); void C.storeRecordForTests('v3:' + C.course + ':lastStudent', 'x') }); await settle(); while (C.dlg) await act(async () => { C.dlgClose(true) }); expect(store(), 'the pick is not stored').toBe(kept)
    expect(() => C.trkStore.write([{ collection: 'trk.pace', id: k, op: 'put', value: '{"epw":9}' }])).toThrow(C.NOT_SAVED); expect(C.trkStore.records().get('trk.pace/' + k)?.value).not.toBe('{"epw":9}')
  }, 60_000)

  it('records put back from memory leave a course that cannot be read: an empty sheet, held, never an error', async () => {
    await start(); const first = C.course; await act(async () => { await answered(C, () => C.addCourse(), () => 'SECOND') }); await settle(); const second = C.course; expect(second).not.toBe(first)
    const row = [...C.trkStore.records().values()].find((r: any) => r.collection === 'trk.courses' && r.id.includes(second)) as any; expect(row, 'the premise: a row of its own').toBeTruthy()
    trap.at = 'trkLoadStudentsFromMem'; await act(async () => { cmdCommit({ type: 'trk.gesture', scope: { module: 'trk', courseId: second, sylId: C.curSylId() }, apply: (txn: any) => { txn.enlist(C.trkStore); C.trkStore.write([{ collection: row.collection, id: row.id, op: 'delete' }]) } } as any) }); await settle()
    trap.at = ''; expect(C.course).toBe(first); empty(); const kept = store(); expect(await saidBy(() => C.addCourse(), () => 'NEVER')).toContain(C.NOT_SAVED); expect(store()).toBe(kept); expect(loose).toEqual([])
  }, 60_000)

  it('Delete course on a held sheet: refused, and he stays on it', async () => {
    await world(); await act(async () => { await answered(C, () => C.addCourse(), () => 'SECOND') }); await settle(); const c = C.COURSES.at(-1).id; await act(async () => { await C.switchCourse(C.COURSES[0].id) }); await settle(); expect(C.course, 'the premise: not the first of the list').not.toBe(c)
    trap.at = 'loadStudent'; await act(async () => { await C.switchCourse(c) }); await settle(); trap.at = ''; expect(C.course).toBe(c); empty(); const kept = store(); expect(await saidBy(() => C.delCourse())).toContain(C.NOT_SAVED); await settle()
    expect(C.course).toBe(c); expect(C.COURSES.some((x: any) => x.id === c)).toBe(true); empty(); expect(store()).toBe(kept)
  }, 60_000)

  it.each(['hunter', 'ranger'] as const)('another chart picked on a held sheet, by %s: read whole, his own place alone stored', async who => {
    const { other, held } = await world(); if (who === 'ranger') { signInAs('ranger'); await doing(() => {}) } cannot(); await again(); if (C.curSylId() !== held) await act(async () => { await C.switchSyllabus(held) }); await settle(); empty()
    const kept = store(); await act(async () => { await C.switchSyllabus(other) }); await settle(); expect(C.curSylId()).toBe(other); expect(page().balls).toBe(C.SYL.length); expect(page().balls).toBeGreaterThan(5)
    expect(C.dlg).toBeNull(); expect(store()).toBe(kept); await again(); expect(C.curSylId(), 'opened there').toBe(other)
  }, 60_000)

  /* one job by hand, a press while each question is up */
  const asked = async (file: any, at: (msg: string, n: number) => Promise<any>) => {
    ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(file) }); let over = false, n = 0; const msgs: string[] = []
    try { await act(async () => {
      const p = C.importClick().catch((e: any) => { loose.push(String(e?.message || e)) }).then(() => { over = true })
      for (let i = 0; i < 2000 && !over; i++) { if (C.dlg) { const d = C.dlg, m = String(d.msg); msgs.push(m); const v = await at(m, n++); if (C.dlg === d) C.dlgClose(v) } await soon() } await p
    }) } finally { delete (window as any).__pickOpenForTests } await settle(); return msgs
  }
  it('Import on a held sheet, its Replace question up, and the font box pressed: nothing of the press is stored, and the Import still mends the chart', async () => {
    const { held, good } = await world(); cannot(); await again(); empty(); const was = await C.storedRecordForTests(layKey(held)); let mid: unknown = 'never asked'
    await asked(good, async m => { if (/already exists/.test(m)) { void C.setFont(12); for (let i = 0; i < 5; i++) await soon(); mid = await C.storedRecordForTests(layKey(held)) } return true })
    expect(mid).toBe(was); bad = false; expect(page().balls).toBe(good.charts.syllabi[held].length); expect(loose).toEqual([])
  }, 60_000)
  it('Import on a held sheet, answered No at each question: nothing changed, and the sheet as held after it as before', async () => {
    const { good } = await world(), all = { ...good, students: copy(await C.collectStudents()) }; cannot(); await again(); empty(); const was = store()
    const said = await asked(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: good.charts, students: all.students }), async () => false); expect(said.length, 'the premise: two questions').toBeGreaterThan(1); expect(store()).toBe(was)
    expect(await saidBy(() => C.addCourse(), () => 'NEVER')).toContain(C.NOT_SAVED); expect(store()).toBe(was)
  }, 60_000)
  /* the app shuts Import's last question itself (a door that closes what is open; a squadron picked): it is over, and writes no more */
  it.each<[string, () => unknown, string]>([
    ['its last question shut by the app, as a bell message pressed does', async () => { trackerCloseOpen('dlg') }, 'u142'], ['another squadron picked at the last question', () => pickSquadron('u149'), 'u149'],
  ])('Import of two charts in another order, both skipped, %s: no record of either squadron changes', async (_n, shut, on) => {
    await start('saber'); const [x, y] = C.orderedSylIds(), f = copy(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: await C.collectCharts([x, y]) })); f.charts.order = [y, x]
    await topPick('u149'); await settle(); await C.whenUnitSettled(); await topPick('u142'); await settle(); await C.whenUnitSettled(); expect(storageUnit()).toBe('u142'); const was = store()
    const said = await asked(f, async (_m, i) => { if (i === 1) { await shut(); for (let n = 0; n < 20; n++) await soon() } return false }); expect(said.length, 'nothing asked after it').toBe(2)
    await C.whenUnitSettled(); await settle(); expect(storageUnit(), 'the premise').toBe(on); const now = JSON.parse(store()).tracker, then = JSON.parse(was).tracker
    expect(Object.keys({ ...now, ...then }).filter(q => JSON.stringify(now[q]) !== JSON.stringify(then[q]))).toEqual([])
  }, 90_000)

  it.each(['leaveRunningCoursesNow', 'migrateAllCourses', 'loadFlex'])('%s that throws, at the opening and after an Import: the Tracker is there', async at => {
    await start(); const whole = page(), f = await backup(); trap.gone = at === 'leaveRunningCoursesNow'; trap.at = at; await again(); expect(page()).toEqual(whole)
    expect((await bringIn(f)).at(-1)).toMatch(/It is saved/); expect(page()).toEqual(whole); expect(loose).toEqual([])
  }, 60_000)
  it('any other step of the opening that throws: the reload panel, never "Loading…" for good', async () => {
    await start(); trap.at = 'lastCoursePref'; await again(); await settle()
    expect(C.bootError).toBeTruthy(); expect(document.querySelector('#page-tracker')!.textContent).toMatch(/Reload to try again/); expect(loose).toEqual([])
  }, 60_000)
  it('a refused rename of the course: its old name is back, and the next save does not carry it', async () => {
    const { other } = await world(); cannot(); await again(); const was = C.curCourseName()
    await act(async () => { await answered(C, () => C.renCourse(), () => 'RENAMED') }); await settle(); expect(C.curCourseName()).toBe(was)
    const list = C.COURSES.length; await act(async () => { await answered(C, () => C.addCourse(), () => 'NEVER') }); await settle(); expect(C.COURSES.length).toBe(list); expect(page().balls, 'still held').toBe(0)
    await act(async () => { await C.switchSyllabus(other) }); await settle(); await act(async () => { await answered(C, () => C.addCourse(), () => 'A NEW ONE') }); await settle()
    expect(JSON.parse(await C.storedRecordForTests('v3:courses')).map((c: any) => c.name).sort()).toEqual([was, 'A NEW ONE'].sort())
  }, 60_000)
})
