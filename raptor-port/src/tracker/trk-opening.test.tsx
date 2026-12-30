// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED] THE TRACKER OPENS WHATEVER IS STORED, AND OPENING LOSES NOTHING, in the whole app (31 Dec 26,
   the three mends of docs/superpowers/plans/2026-12-31-trk-three-mends-plan.md, (a) and (c)). A field no rule reads, nested
   deep, stopped the Tracker at every opening; one odd value on a drawn line dropped the line, and an event then lost a
   prerequisite. And the net under it: what cannot be read makes the Tracker view-only until a reading works. */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { app, settle, goTracker, trkDo, C, TRK_WB } from '../test-support/msq-guard-testkit'
import { again, bringIn, keepClean, loose, page, spoiltFile } from '../test-support/trk-spoilt-kit'
import { addEvent, answered } from '../test-support/trk-put-events'
import * as F from './app/fileFormat.js'

/* A REASON NOBODY THOUGHT OF: a helper that throws when it is asked from the function named (the call stack says so) */
const trap = vi.hoisted(() => ({ at: '', gone: false }))
const boom = vi.hoisted(() => () => { if (trap.at && String(new Error('where').stack).includes(trap.at)) throw new Error('a reason nobody thought of') })
const guarded = vi.hoisted(() => (real: any, names: string[]) => ({ ...real, ...Object.fromEntries(names.map(n => [n, (...a: any[]) => { boom(); return real[n](...a) }])) }))
vi.mock('./app/fileFormat.js', async real => guarded(await real(), ['readMarks', 'flexFromProblem']))
vi.mock('./app/courseIds.js', async real => guarded(await real(), ['isCourseEntry']))
vi.mock('./app/eventDetails.js', async real => guarded(await real(), ['isDetailsTable']))
vi.mock('./people.js', async real => { const r: any = await real(); return { ...r, getGonePeople: () => (trap.gone ? ['nobody'] : r.getGonePeople()) } })
withThird()
spoiltFile()
beforeEach(() => { trap.at = ''; trap.gone = false })

// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a file is its JSON text
const copy = (v: any) => JSON.parse(JSON.stringify(v))
const backup = async (ids: string[] | null = null) => copy(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: await C.collectCharts(ids || [C.curSylId()]), students: await C.collectStudents() }))
const chart = async (s: string) => copy(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: await C.collectCharts([s]) }))
const start = async () => { vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0; await app('hunter'); await goTracker(); keepClean() }
const layKey = (s: string) => 'v3:master:lay:' + s
const laid = async (s: string) => JSON.parse((await C.storedRecordForTests(layKey(s))) || '{}')
const defs = async () => JSON.parse((await C.storedRecordForTests('v3:master:syls')) || '{}')
const store = () => JSON.stringify(TRK_WB.snapshot())
const deep = (n: number) => JSON.parse('['.repeat(n) + ']'.repeat(n))
/* deep enough that a copy of it fails HERE and its text does not: the fault itself. Each engine has its own depth (Chrome's is
   about 2,100, a test worker's more than 2,500), so it is found, never written down: at a depth this one copies, the test was
   green on the very fault */
const works = (go: () => unknown) => { try { go(); return true } catch { return false } }
const TOO_DEEP = (() => { let n = 1000; while (n < 60_000 && works(() => structuredClone(deep(n)))) n += 250; return n + 500 })()
const mine = async (name: string) => { await act(async () => { await answered(C, () => C.dupSyl(), () => name) }); await settle(); return C.curSylId() as string }

describe('(a) a value nested deep, wherever it stands', () => {
  const AT: [string, (f: any, s: string, c: string, m: string, v: any) => void][] = [
    ['an event\'s field the app does not show', (f, s, _c, _m, v) => { f.charts.syllabi[s][1].phase = v }],
    ['an event\'s field nobody knows', (f, s, _c, _m, v) => { f.charts.syllabi[s][1].odd = v }],
    ['an event\'s label', (f, s, _c, _m, v) => { f.charts.syllabi[s][1].label = v }],
    ['a place', (f, s, _c, _m, v) => { f.charts.layouts[s][f.charts.syllabi[s][1].id].odd = v }],
    ['a drawn line', (f, s, _c, _m, v) => { f.charts.layouts[s].__lines[0].odd = v }],
    ['a setting nobody knows', (f, s, _c, _m, v) => { f.charts.layouts[s].__later = v }],
    ['a student\'s mark', (f, s, c, m, v) => { f.students.byCourse[c].bySyllabus[s].marks[m] = { [f.charts.syllabi[s][1].id]: { g: 'dco', f: 0, odd: v } } }],
    ['a student\'s days', (f, s, c, m, v) => { f.students.byCourse[c].bySyllabus[s].dates[m] = { lastSyll: null, lastCurr: null, odd: v } }],
    ['a student\'s pace', (f, _s, c, m, v) => { f.students.byCourse[c].pace[m] = { epw: 2, odd: v } }],
    ['a student\'s lull', (f, _s, c, m, v) => { f.students.byCourse[c].lulls[m] = [{ start: '2026-08-01', end: '2026-08-02', odd: v }] }],
    ['the course\'s plan', (f, _s, c, _m, v) => { f.students.byCourse[c].plan.odd = v }],
  ]
  const round = async (spoil: (f: any, s: string, c: string, m: string) => void) => {
    await start()
    const whole = page(), s = C.curSylId(), f = await backup(); expect(whole.balls, 'the premise').toBeGreaterThan(5)
    spoil(f, s, C.course, C.roster[0].id)
    expect((await bringIn(f)).at(-1)).toMatch(/It is saved/); expect(page(), 'after the import').toEqual(whole)
    await again(); expect(page(), 'opened again').toEqual(whole)
    const out = await backup(); expect(out.charts.order).toEqual([s])
    await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'NEW-9') }); await act(async () => { await C.saveChangesClick() }); await settle()
    if (C.arrangeMode) await trkDo(() => C.toggleArrange())
    expect(C.sylDirty).toBe(false); await again(); expect(page()).toEqual({ ...whole, balls: whole.balls + 1 }); expect(loose).toEqual([])
    return { s, f, out }
  }
  it('the premise: a copy of a value so deep fails, and its text does not', () => { expect(works(() => structuredClone(deep(TOO_DEEP)))).toBe(false); expect(works(() => JSON.stringify([[deep(TOO_DEEP)]]))).toBe(true) })
  it.each(AT)('too deep to copy, on %s: the page is there after the import and opened again, it exports, and ✓ Save changes saves', async (_n, put) => {
    const { s, f, out } = await round((x, y, c, m) => put(x, y, c, m, deep(TOO_DEEP)))
    const id = f.charts.syllabi[s][1].id, sent = f.charts.syllabi[s][1], kept = (await defs())[s].find((e: any) => e.id === id)
    for (const k of ['phase', 'odd', 'label']) if (Array.isArray(sent[k])) {
      expect(JSON.stringify(kept[k]) === JSON.stringify(sent[k]), 'still in the store after ✓ Save changes').toBe(true)
      expect(JSON.stringify(out.charts.syllabi[s].find((e: any) => e.id === id)[k]) === JSON.stringify(sent[k]), 'and in the file').toBe(true)
    }
  }, 60_000)
  it('500 deep on all of them at once', async () => { await round((x, y, c, m) => { for (const [, put] of AT) put(x, y, c, m, deep(500)) }) }, 60_000)

  it('two events of one code, each with a value the app cannot show: each keeps its own through ✓ Save changes', async () => {
    await start()
    const s = C.curSylId(), f = await chart(s), l = f.charts.syllabi[s], id = l[2].id
    l[2].phase = ['one']; l.splice(3, 0, { ...l[2], phase: ['two'] })
    await bringIn(f); await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'NEW-9') })
    await act(async () => { await C.saveChangesClick() }); await settle(); if (C.arrangeMode) await trkDo(() => C.toggleArrange())
    expect((await defs())[s].filter((e: any) => e.id === id).map((e: any) => e.phase)).toEqual([['one'], ['two']])
  }, 60_000)

  it('Export writes the file where the indented text cannot be made, and says so where none can', async () => {
    await start()
    const real = JSON.stringify; let wrote = '', refuse = (i: any) => !!i
    ;(window as any).__pickSaveForTests = async () => ({ name: 'out.json', createWritable: async () => ({ write: async (t: any) => { wrote = String(t) }, close: async () => {}, abort: async () => {} }) })
    const press = async () => { await act(async () => { await C.openCopy() }); await act(async () => { await answered(C, () => C.saveCopyClick()) }); await settle() }
    try {
      vi.spyOn(JSON, 'stringify').mockImplementation(((v: any, r: any, i: any) => { if (v && v.format && refuse(i)) throw new RangeError('too deep'); return real(v, r, i) }) as any)
      await press(); expect(JSON.parse(wrote).charts.order).toEqual([C.curSylId()]); expect(C.copyOpen).toBe(false)
      wrote = ''; refuse = () => true; await press(); expect(wrote).toBe(''); expect(C.saveWords().text).toMatch(/copy NOT saved/)
    } finally { delete (window as any).__pickSaveForTests }
    expect(loose).toEqual([])
  }, 60_000)
})

describe('the net: what cannot be read makes the Tracker view-only until a reading works', () => {
  /* two charts of his own beside the shipped ones, a student on both, marked on each; then the one named HELD cannot be read */
  const real = globalThis.structuredClone
  let bad = false
  const cannot = () => { bad = true; vi.stubGlobal('structuredClone', (v: any, o: any) => { if (bad && Array.isArray(v) && v.some(e => e && e.id === 'ONLY-HERE')) throw new Error('a reason nobody thought of'); return real(v, o) }) }
  const grade = async (g: string) => { const id = C.SYL[0].id; await act(async () => { C.openPop(id, { clientX: 1, clientY: 1 }); await C.popGrade(g) }); await settle(); return id }
  const add = async (i: number) => { await act(async () => { await answered(C, () => C.addStudent(), () => { const l = C.dlg.listFn ? C.dlg.listFn() : C.dlg.list; return { pick: l[i].key } }) }); await settle() }
  async function world() {
    await start()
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

describe('(c) a drawn line with one odd value: the line stays, and no prerequisite is lost', () => {
  /* a chart of his own, two drawn lines; the first makes a prerequisite, the second is deleted */
  async function lines(spoil: (l: any, ids: string[]) => void, more: (l: any, evs: any[], ids: string[]) => void = () => {}) {
    await start(); const s = await mine('MINE'), f = await chart(s), l = f.charts.syllabi[s], ids = l.map((e: any) => e.id), [a, b, c, d] = ids
    for (const e of l) e.prereqs = e.id === b ? [a] : []
    const L = f.charts.layouts[s], at = (id: string) => ({ x: L[id].x, y: L[id].y })
    L[a] = { x: 100, y: 100 }; L[b] = { x: 100, y: 400 }
    L.__lines = [{ id: 'one', pts: [at(a), at(b)], a: { t: 'ball', id: a, side: 'S' }, b: { t: 'ball', id: b, side: 'N' } }, { id: 'two', pts: [at(c), at(d)], a: { t: 'ball', id: c, side: 'S' }, b: null }]
    L.__derived = [a + '▸' + b]
    more(L, l, ids); spoil(L, ids); await bringIn(f); return { s, a, b, sent: L }
  }
  const cut = async (lid: string) => {
    if (!C.arrangeMode) await trkDo(() => C.toggleArrange()); await act(async () => { C.setTool('delball') })
    const hit = [...document.querySelectorAll('#flowSvg .linehit')].find(x => (x as HTMLElement).dataset.lid === lid); expect(hit, 'the line ' + lid + ' is drawn').toBeTruthy()
    await act(async () => { hit!.dispatchEvent(new (window as any).MouseEvent('pointerdown', { bubbles: true, clientX: 5, clientY: 5, button: 0 })) }); await settle()
    expect(C.layout.__lines.some((x: any) => x.id === lid)).toBe(false)
  }
  const save = async () => { await act(async () => { await C.saveChangesClick() }); await settle(); if (C.arrangeMode) await trkDo(() => C.toggleArrange()) }
  const CASES: [string, (l: any) => void, boolean?][] = [
    ['nothing odd', () => {}], ['a stray i on a ball end', l => { l.__lines[0].a.i = '0' }], ['a stray u on a ball end', l => { l.__lines[0].b.u = 'x' }],
    ['a stray p on a ball end', l => { l.__lines[0].b.p = 7 }], ['a side that is a number', l => { l.__lines[0].b.side = 3 }], ['the line\'s id a number', l => { l.__lines[0].id = 1 }],
    ['a point as text', l => { l.__lines[0].pts[0].x = String(l.__lines[0].pts[0].x) }], ['one point nothing', l => { l.__lines[0].pts.splice(1, 0, null) }],
    ['an end of no known kind', l => { l.__lines[0].b = { t: 'later', id: 'x' } }, true], ['no points at all', l => { l.__lines[0].pts = 'x' }, true],
  ]
  it.each(CASES.flatMap(([n, f, loose2]) => [[n, true, f, loose2], [n, false, f, loose2]] as const))('%s, one ball without a place %s: opened twice, another line deleted, saved, opened: the prerequisite is there', async (n, noPlace, spoil, loosed) => {
    const { s, a, b, sent } = await lines(spoil, (l, _e, ids) => { if (noPlace) delete l[ids[6]!] })
    await again(); await again()
    if (n !== 'no points at all') expect(C.layout.__lines, 'both lines in hand').toHaveLength(2)
    const now = await laid(s), gone = Object.keys(sent).filter(k => k !== '__derived' && JSON.stringify(now[k]) !== JSON.stringify(sent[k]))
    expect(gone, 'every setting and line stored as it came').toEqual([]); expect(Object.keys(now).filter(k => !(k in sent)).length, 'and the place that was missing').toBe(noPlace ? 1 : 0)
    expect(now.__derived).toEqual(noPlace && loosed ? [] : sent.__derived)
    await cut('two'); expect(C.byid[b].prereqs).toEqual([a])
    await act(async () => { await C.doUndo() }); await act(async () => { await C.doRedo() }); expect(C.byid[b].prereqs, 'through Undo and Redo').toEqual([a])
    await save(); await again(); expect(C.byid[b].prereqs, 'and stored').toEqual([a])
    if (!loosed) { await cut(String(sent.__lines[0].id)); expect(C.byid[b].prereqs, 'its own line deleted takes it').toEqual([]); await save() }
    expect(loose).toEqual([])
  }, 60_000)

  it.each([['missing', undefined, 1], ['odd', { x: 'here' }, 1], ['missing', undefined, 2], ['odd', { x: 'here' }, 2]])('a ball\'s place %s (%j), its line with no arrowhead now runs the other way, opened %i time(s): the prerequisite it made stays', async (_n, place, times) => {
    let p = '', q = ''
    const { s } = await lines(() => {}, (l, evs, ids) => {
      /* q is the lower ball by the file; without its place the borrowed map puts it above p */
      ;[p, q] = [ids[0]!, ids[1]!]; const map = l[ids[2]!]; l[p] = { x: map.x, y: 90_000 }; if (place) l[q] = place; else delete l[q]
      l.__lines[0].arrow = 2; for (const e of evs) e.prereqs = e.id === q ? [p] : []; l.__derived = [p + '▸' + q]
    })
    for (let i = 0; i < times; i++) await again()
    expect(C.byid[q].prereqs, 'the premise').toEqual([p]); expect((await laid(s))[q].y, 'the premise: placed above').toBeLessThan(90_000)
    await cut('two'); expect(C.byid[q].prereqs).toEqual([p]); await act(async () => { await C.doUndo() }); await act(async () => { await C.doRedo() }); expect(C.byid[q].prereqs).toEqual([p]); await save()
    const dup = await mine('MINE TWO'); expect(C.curSylId()).toBe(dup); await again(); await cut('two').catch(() => {}); expect(C.byid[q].prereqs, 'and on a copy').toEqual([p]); if (C.arrangeMode) await trkDo(() => C.toggleArrange())
  }, 60_000)

  it('a chart that comes with no places: a line with no arrowhead keeps its own link, which goes when he deletes it', async () => {
    let p = '', q = ''
    await lines(() => {}, (l, evs, ids) => {
      const top = ids.filter(id => l[id]).sort((x, y) => l[x].y - l[y].y); p = top[0]!; q = top.at(-1)!
      l.__lines[0] = { id: 'one', arrow: 2, pts: [{ ...l[p] }, { ...l[q] }], a: { t: 'ball', id: p, side: 'S' }, b: { t: 'ball', id: q, side: 'N' } }
      for (const e of evs) e.prereqs = e.id === q ? [p] : []; l.__derived = [p + '▸' + q]; for (const id of ids) delete l[id]
    })
    await again(); expect(C.layout.__derived).toEqual([p + '▸' + q]); await cut('one'); expect(C.byid[q].prereqs).toEqual([]); await save()
  }, 60_000)

  it('a shipped chart whose own list of links cannot be read: it owns no link its lines do not make', async () => {
    await start(); const s = C.curSylId(), were = C.layout.__derived.length; expect(were, 'the premise').toBeGreaterThan(20)
    const l = await laid(s); await act(async () => { await C.storeRecordForTests(layKey(s), JSON.stringify({ ...l, __lines: [], __derived: 5 })) }); await settle(); await again()
    expect(C.layout.__lines).toEqual([]); expect(C.layout.__derived).toEqual([])
  }, 60_000)

  it('Connect, ✓ Save changes, opened again: every ball where it was', async () => {
    const { s, a } = await lines(() => {}, (l, _e, ids) => { delete l[ids[6]!] }); await again()
    const was = await laid(s), third = C.SYL[2].id; await trkDo(() => C.toggleArrange()); await trkDo(() => C.openEdit(third))
    await act(async () => { await C.saveEdit({ text: '', type: C.byid[third].type, num: '', crew: '', pre: '', links: a }) }); await save(); await again()
    expect(C.byid[third].prereqs).toEqual([a]); for (const e of C.SYL) expect((await laid(s))[e.id], e.id).toEqual(was[e.id])
  }, 60_000)
})
