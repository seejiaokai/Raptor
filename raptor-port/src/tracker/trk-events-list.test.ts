// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED] THE THREE DOORS A CHART COMES IN BY, on the real engine: Edit events refuses a list that is
   no sound chart before anything changes; Import refuses what cannot be filed and takes the rest; a stored chart
   always opens, draws and can be mended in Edit events. The rule itself: trk-chart-sound.test.ts. The whole app
   (Find, the ball editor, the page opened again): trk-events-list-app.test.tsx. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import { setStorageImpl, setSaveHealth } from './storage.js'
import { setPeople } from './people.js'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import { wireRows } from '../state/persist'
import { rng } from '../test-support/undo-rng'
import { randomList } from '../test-support/trk-chart-random'
const C: any = core, F: any = FMT
let board: HTMLDivElement
const everyone = () => Array.from({ length: 90 }, (_, i) => ({ id: 'p' + i, cs: 'MAN' + i, seat: 'FCP', q: 'OCU', sxo: false })) as any
const tick = () => new Promise(r => setTimeout(r, 0))
const until = async (f: () => any) => { for (let i = 0; i < 800; i++) { if (f()) return; await tick() } throw new Error('timed out') }
const settle = async () => { await C.whenLoaded(); await tick(); await tick() }
const raw = (k: string) => C.storedRecordForTests(k)
const SYLS = 'v3:master:syls'
const storedChart = async (s: string) => JSON.parse((await raw(SYLS)) || '{}')[s]
async function addMember(pid: string) { const p = C.addStudent(); await until(() => C.dlg); C.dlgClose({ pick: pid }); await p; await settle() }
async function newCourse(name: string) { const p = C.addCourse(); await until(() => C.dlg); C.dlgClose(name); await p; await settle(); return C.course as string }
const idOf = (pid: string) => C.roster.find((r: any) => r.pid === pid).id
const restart = async () => { C.resetInitForTests(); await C.init(); await settle() }
async function yes(go: () => Promise<any>, answer: any = true) { const p = go(); await until(() => C.dlg); C.dlgClose(answer); await p; await settle() }
async function blank(name: string) { await yes(() => C.addSyl(), name); expect(C.SYL.length, 'the premise: no events').toBe(0); return C.curSylId() as string }
/* Import a file by the app's own button, answering its questions; what it said, in order */
async function imp(file: any) {
  ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(file) })
  const said: string[] = []
  try {
    let over = false; const p = C.importClick().then(() => { over = true })
    while (!over) { await until(() => C.dlg || over); if (over) break
      said.push(String(C.dlg.msg)); C.dlgClose(true); await tick() }
    await p
  } finally { delete (window as any).__pickOpenForTests }
  await settle(); return said
}
/* Export the charts (and, when asked, the people) by the app's own button; the file it wrote */
async function out(full = false) {
  await C.openCopy()
  if (full) C.setCopyOpt('students', true)
  let wrote = ''
  ;(window as any).__pickSaveForTests = async (name: string) => ({ name, createWritable: async () => ({ write: async (s: string) => { wrote += s }, close: async () => {} }) })
  try { await yes(() => C.saveCopyClick()) } finally { delete (window as any).__pickSaveForTests }
  expect(wrote).toBeTruthy()
  return JSON.parse(wrote)
}
beforeAll(async () => {
  const wb = new Whiteboard(); wireRows(wb); setStorageImpl(trackerTarget(wb))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  setPeople(everyone())
  await C.init(); await settle()
})
afterAll(() => { board.remove(); setStorageImpl(null); setSaveHealth(null) })

/* a course of its own, an empty chart of its own, one student picked — so the drawing reads marks and prerequisites */
async function make(n: number) {
  /* an unsaved chart edit left by the test before would be asked about first */
  C.closeModal(); if (C.sylDirty) { await C.saveChangesClick(); await settle() }
  const c = await newCourse('COURSE' + n), s = await blank('CHART' + n), p = 'p' + n
  await addMember(p)
  const id = idOf(p)
  C.setActive(id)
  return { c, s, id, marks: async () => JSON.parse((await raw('v3:' + c + ':' + s + ':m:' + id)) || '{}') }
}
/* Edit events → Save, then ✓ Save changes */
async function edit(text: string) {
  C.openModal()
  expect(await C.saveSylText(text)).toBeNull()
  await C.saveChangesClick(); await settle()
  expect(C.sylDirty).toBe(false)
}
async function mark(ev: string, grade = 'dco') { C.openPop(ev, { clientX: 1, clientY: 1 }); await C.popGrade(grade); await settle() }
const balls = () => [...board.querySelectorAll('.ball')] as HTMLElement[]
/* a chart without the working number the drawing writes on each event (_b), which is never part of what he typed */
const bare = (l: any[]) => l.map((e: any) => { const c = { ...e }; delete c._b; return c })
/* the chart is drawn, every event a ball, and what reads the prerequisites for the picked student runs */
function drawn(why: string) {
  C.renderBoard()
  expect(balls().length, why + ': every event has its ball').toBe(C.SYL.length)
  for (const e of C.SYL) C.isAvail(C.active, e)
  C.availableNow(C.active); C.stats(C.active); C.nextOfCat(C.active, () => true)
}
/* all a refusal must leave alone */
const stacks = () => { const u = (window as any).__undoForTests(); return [u.undo, u.redo] }
const state = async () => ({ chart: JSON.stringify(C.SYL), store: await raw(SYLS), unsaved: C.sylDirty, stacks: stacks(), window: C.sylModalOpen })
async function refused(text: string, words: string, why: string) {
  C.openModal(); const before = await state()
  expect(await C.saveSylText(text), why).toBe(words)
  await settle()
  expect(await state(), why + ': the chart, the store, ✓ Save changes, both Undo lists and the open window as they were').toEqual(before)
  drawn(why)
}
const NEED = (i: number) => 'Event ' + i + ' needs id and type'
const A = '{"id":"A","type":"sim"}', B = (more: string) => '{"id":"B","type":"sim"' + more + '}'
const INHERITED = ['constructor', 'toString', 'valueOf', '__proto__', 'hasOwnProperty']

/* every list Edit events must refuse, and the sentence: the window's own line, with the event's place (D1625) */
const REFUSED: [string, string, string][] = [
  ['null in the list', `[${A},null]`, NEED(1)],
  ['the brackets left off a prerequisite', `[${A},${B(',"prereqs":"A"')}]`, NEED(1)],
  ['prerequisites as a number', `[${A},${B(',"prereqs":7')}]`, NEED(1)],
  ['prerequisites as true', `[${A},${B(',"prereqs":true')}]`, NEED(1)],
  ['prerequisites as a record', `[${A},${B(',"prereqs":{"a":1}')}]`, NEED(1)],
  ['a prerequisite that is true', `[${A},${B(',"prereqs":["A",true]')}]`, NEED(1)],
  ['a prerequisite that is null', `[${A},${B(',"prereqs":[null]')}]`, NEED(1)],
  ['a prerequisite that is a record', `[${A},${B(',"prereqs":[{"toString":null}]')}]`, NEED(1)],
  ['a prerequisite that is a list', `[${A},${B(',"prereqs":[["A"]]')}]`, NEED(1)],
  ['a code the browser rounds: a long fraction', '[{"id":4503599627370496.1,"type":"sim"}]', NEED(0)],
  ['a code the browser rounds: too small', '[{"id":1e-400,"type":"sim"}]', NEED(0)],
  ['a code the browser rounds: 17 digits', '[{"id":9007199254740993,"type":"sim"}]', NEED(0)],
  ['a code the browser respells: 1.10', '[{"id":1.10,"type":"sim"}]', NEED(0)],
  ['a code the browser respells: 1.0', '[{"id":1.0,"type":"sim"}]', NEED(0)],
  ['a prerequisite the browser respells', `[{"id":"1.1","type":"sim"},${B(',"prereqs":[1.10]')}]`, NEED(1)],
  ...INHERITED.map(w => [`a prerequisite named ${w}`, `[${A},${B(`,"prereqs":["${w}"]`)}]`, NEED(1)] as [string, string, string]),
  ...INHERITED.map(w => [`an event named ${w}`, `[{"id":"${w}","type":"sim"},${A}]`, NEED(0)] as [string, string, string]),
  ['a label that is a record', `[${A},${B(',"label":{}')}]`, NEED(1)],
  ['a label that cannot be made text', `[${A},${B(',"label":{"toString":null}')}]`, NEED(1)],
  ['a label that is a list', `[${A},${B(',"label":["x"]')}]`, NEED(1)],
  ['a label that is true', `[${A},${B(',"label":true')}]`, NEED(1)],
  ['a type that is a record', `[${A},{"id":"B","type":{"a":1}}]`, NEED(1)],
  ['a number badge that is a list', `[${A},${B(',"num":[1]')}]`, NEED(1)],
  ['an order that is a record', `[${A},${B(',"seq":{"toString":null}')}]`, NEED(1)],
  ['one code twice', `[${A},{"id":"A","type":"flight"}]`, NEED(1)],
  ['one code twice, once as a number', '[{"id":"101","type":"sim"},{"id":101,"type":"flight"}]', NEED(1)],
  ['an event in its own prerequisites', `[{"id":"A","type":"sim","prereqs":["A"]}]`, NEED(0)],
  ['a circle of two', `[{"id":"A","type":"sim","prereqs":["B"]},${B(',"prereqs":["A"]')}]`, NEED(0)],
  ['a circle of three', `[{"id":"A","type":"sim","prereqs":["C"]},${B(',"prereqs":["A"]')},{"id":"C","type":"sim","prereqs":["B"]}]`, NEED(0)],
]
/* refused today too, in the same words: kept so */
const REFUSED_TODAY: [string, string, string][] = [
  ['a word in the list', '["word"]', NEED(0)],
  ['a list in the list', '[[]]', NEED(0)],
  ['no code', '[{"type":"sim"}]', NEED(0)],
  ['a code that is true', '[{"id":true,"type":"sim"}]', NEED(0)],
  ['a code that is empty', '[{"id":"","type":"sim"}]', NEED(0)],
  ['no type', `[${A},{"id":"B"}]`, NEED(1)],
  ['not a list', '{"id":"A","type":"sim"}', 'Must be a JSON array'],
]

describe('Edit events refuses what is no sound chart, before anything changes', () => {
  it('✓ Save changes unlit, nothing to undo: each list refused in its words, nothing moved', async () => {
    await make(1); await edit(`[${A},${B(',"prereqs":["A"]')}]`)
    expect(stacks()).toEqual([0, 0])
    for (const [why, text, words] of REFUSED) await refused(text, words, why)
    C.closeModal()
  }, 60_000)
  it('✓ Save changes lit, a step to undo and a step to redo: the same, and all three still there', async () => {
    await make(2); await edit(`[${A}]`)
    C.openModal(); expect(await C.saveSylText(`[${A},${B('')}]`)).toBeNull()
    C.openModal(); expect(await C.saveSylText(`[${A},${B(',"prereqs":["A"]')}]`)).toBeNull()
    await C.doUndo(); await settle()
    expect(stacks(), 'the premise: one step each way').toEqual([1, 1]); expect(C.sylDirty).toBe(true)
    for (const [why, text, words] of REFUSED) await refused(text, words, why)
    expect(stacks()).toEqual([1, 1]); expect(C.sylDirty).toBe(true)
    C.closeModal()
  }, 60_000)
  it('what it refused before, it refuses in the same words', async () => {
    await make(3); await edit(`[${A}]`)
    for (const [why, text, words] of REFUSED_TODAY) await refused(text, words, why)
    C.closeModal()
  }, 60_000)
})

describe('Edit events still takes', () => {
  it('each shipped chart, saved untouched: the same list, and nothing stored for it', async () => {
    await newCourse('SHIPPED'); await addMember('p9')
    for (const s of C.orderedSylIds().filter((x: string) => C.builtinOf(x))) {
      await C.switchSyllabus(s); await settle()
      const list = JSON.stringify(C.SYL), store = await raw(SYLS)
      C.openModal(); expect(await C.saveSylText(JSON.stringify(C.SYL, null, 1)), s).toBeNull()
      expect(JSON.stringify(C.SYL), s).toBe(list)
      await C.saveChangesClick(); await settle()
      expect(await raw(SYLS), s + ': a shipped chart saved untouched stores nothing').toBe(store)
      drawn(s)
    }
  }, 60_000)
  it('numbers for codes and prerequisites (made text), prerequisites left out, one naming no event, a number for a label', async () => {
    const { s } = await make(4)
    await edit('[{"id":101,"type":"sim"},{"id":"B","type":"sim","prereqs":[101,"NOT-HERE"]},{"id":2.5,"type":"sim","prereqs":null},{"id":"D","type":"sim","prereqs":"","label":12},{"id":"E","type":"sim","prereqs":false},{"id":"F","type":"sim","prereqs":0}]')
    expect(C.SYL.map((e: any) => [e.id, e.prereqs])).toEqual([['101', []], ['B', ['101', 'NOT-HERE']], ['2.5', []], ['D', []], ['E', []], ['F', []]])
    expect(C.SYL[3].label, 'a number for a label is its text, as for a code').toBe('12')
    drawn('taken')
    expect(F.chartFault(await storedChart(s)), 'what it stored is sound').toBeNull()
    /* and what it took, Import takes back */
    const f = await out()
    const said = await imp(f)
    expect(said.join('\n')).toMatch(/Brought in/)
    expect(C.SYL.map((e: any) => e.id)).toEqual(['101', 'B', '2.5', 'D', 'E', 'F'])
    drawn('after the import')
  }, 60_000)
})

describe('the readers\' cases', () => {
  it('the quotes taken off a code the browser would respell: refused, and the event keeps its marks', async () => {
    for (const [n, code] of [[11, '4503599627370496.1'], [12, '1e-400'], [13, '9007199254740993'], [14, '1.10']] as [number, string][]) {
      const { marks } = await make(n); await edit(`[{"id":"${code}","type":"sim"}]`); await mark(code)
      expect(Object.keys(await marks()), code).toEqual([code])
      await refused(`[{"id":${code},"type":"sim"}]`, NEED(0), code)
      C.closeModal(); await C.saveChangesClick(); await settle()
      expect(C.SYL.map((e: any) => e.id), code).toEqual([code])
      expect(Object.keys(await marks()), code + ': its marks are where they were').toEqual([code])
    }
  }, 60_000)
  it('the quotes taken off a code the browser keeps: the same event, the same marks (D124)', async () => {
    const { marks } = await make(15); await edit('[{"id":"101","type":"sim"},{"id":"2.5","type":"sim"}]'); await mark('101'); await mark('2.5')
    await edit('[{"id":101,"type":"sim"},{"id":2.5,"type":"sim"}]')
    expect(C.SYL.map((e: any) => e.id)).toEqual(['101', '2.5'])
    expect(Object.keys(await marks()).sort()).toEqual(['101', '2.5'])
  }, 60_000)
  it('a number typed for a label: the ball editor\'s Save works, and adds one Undo step, not one each press', async () => {
    await make(16); await edit('[{"id":"A","type":"sim","label":12}]')
    expect(C.SYL[0].label).toBe('12')
    C.openEdit('A')
    expect(await C.saveEdit({ text: C.SYL[0].label, type: 'sim', num: '', crew: '', pre: '', links: '' })).toBeNull()
    expect(C.editId, 'the window closed').toBeNull()
    expect(stacks()[0]).toBe(1)
  }, 60_000)
  it('two codes a line break apart: each ball carries its own code, and a press on each opens its own event', async () => {
    const { marks } = await make(17); await edit('[{"id":"A\\rB","type":"sim"},{"id":"A\\nB","type":"sim"},{"id":"A\\r\\nB","type":"sim"}]')
    drawn('three codes')
    expect(balls().map(b => b.dataset.id)).toEqual(['A\rB', 'A\nB', 'A\r\nB'])
    for (const [i, code] of [[0, 'A\rB'], [1, 'A\nB'], [2, 'A\r\nB']] as [number, string][]) {
      balls()[i]!.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 1, clientY: 1 }))
      expect(C.pop && C.pop.id, 'the press on ball ' + i).toBe(code)
      await C.popGrade(i === 1 ? 'marg' : 'dco'); await settle()
      expect(Object.keys(await marks()).length, 'one more mark, its own').toBe(i + 1)
    }
    const m = await marks()
    expect([m['A\rB'].g, m['A\nB'].g, m['A\r\nB'].g]).toEqual(['dco', 'marg', 'dco'])
  }, 60_000)
})

describe('Import', () => {
  it('an event with no prerequisites written, or null: taken as before, and now the chart draws, and draws when opened again', async () => {
    const { s } = await make(21); await edit(`[${A},${B(',"prereqs":["A"]')}]`); await mark('A'); const f = await out()
    for (const [why, v] of [['left out', undefined], ['null', null]] as [string, any][]) {
      const g = structuredClone(f); g.charts.syllabi[s][0].prereqs = v; if (v === undefined) delete g.charts.syllabi[s][0].prereqs
      const said = await imp(g)
      expect(said.join('\n'), why).toMatch(/Brought in/)
      expect(C.SYL[0].prereqs, why + ': none').toEqual([])
      drawn(why)
      expect('prereqs' in (await storedChart(s))[0] ? (await storedChart(s))[0].prereqs : undefined, why + ': stored as it came').toEqual(v)
      await restart(); expect(C.curSylId()).toBe(s)
      expect(C.SYL.map((e: any) => [e.id, e.prereqs]), why + ': opened again').toEqual([['A', []], ['B', ['A']]])
      drawn(why + ', opened again')
      /* Edit events opens on it and its Save is taken */
      C.openModal(); expect(await C.saveSylText(JSON.stringify(C.SYL, null, 1)), why).toBeNull()
      await C.saveChangesClick(); await settle()
      expect((await storedChart(s))[0].prereqs, why + ': saved, the list is written').toEqual([])
      expect(C.gradeOf(C.active, 'A'), why + ': the mark is still there').toBe('dco')
    }
  }, 60_000)
  it('refuses, as before, prerequisites that are no list of codes, a circle, an event with no code — and now a word of the browser\'s own', async () => {
    const { s } = await make(22); await edit(`[${A},${B(',"prereqs":["A"]')}]`); const f = await out(); const before = await state()
    const tryIt = async (change: (l: any[]) => void) => { const g = structuredClone(f); change(g.charts.syllabi[s]); const said = (await imp(g)).join('\n'); expect(await state(), said).toEqual(before); return said }
    expect(await tryIt(l => { l[1].prereqs = 'A' })).toMatch(/lists a bad prerequisite on B, so it has not been opened/)
    expect(await tryIt(l => { l[1].prereqs = ['A', true] })).toMatch(/lists a bad prerequisite on B/)
    expect(await tryIt(l => { l[0].prereqs = ['B'] })).toMatch(/runs in a circle \(A → B → A\)/)
    expect(await tryIt(l => { l[0].prereqs = ['A'] })).toMatch(/runs in a circle \(A → A\)/)
    expect(await tryIt(l => { l[0].id = 7 })).toMatch(/has an event with no name/)
    expect(await tryIt(l => { l.push(null) })).toMatch(/has an event with no name/)
    for (const w of INHERITED) {
      expect(await tryIt(l => { l[1].prereqs = [w] }), w).toMatch(/lists a bad prerequisite on B/)
      expect(await tryIt(l => { l[0].id = w; l[1].prereqs = [] }), w).toMatch(/has an event with no name/)
    }
    drawn('after the refusals')
  }, 60_000)
  it('still takes a backup holding one code twice (refusing it would lose him the backup); Edit events then asks for it to be mended', async () => {
    const { s } = await make(23); await edit(`[${A}]`); const f = await out()
    f.charts.syllabi[s].push({ id: 'A', type: 'flight', prereqs: [], seq: 2, phase: 'P' })
    expect((await imp(f)).join('\n')).toMatch(/Brought in/)
    expect(C.SYL.map((e: any) => e.id + ' ' + e.type)).toEqual(['A sim', 'A flight'])
    drawn('one code twice')
    await restart(); drawn('one code twice, opened again')
    C.openModal(); expect(await C.saveSylText(JSON.stringify(C.SYL))).toBe(NEED(1))
    const mended = C.SYL.map((e: any, i: number) => i ? { ...e, id: 'A2' } : e)
    expect(await C.saveSylText(JSON.stringify(mended))).toBeNull()
    await C.saveChangesClick(); await settle()
    expect((await storedChart(s)).map((e: any) => e.id)).toEqual(['A', 'A2'])
  }, 60_000)
  it('still takes a label or a number badge that is a record (a file made by hand): the chart opens with it left off', async () => {
    const { s } = await make(24); await edit(`[${A},${B('')}]`); const f = await out()
    Object.assign(f.charts.syllabi[s][1], { label: { a: 1 }, num: ['x'], seq: { toString: null } })
    expect((await imp(f)).join('\n')).toMatch(/Brought in/)
    expect(C.SYL[1]).toEqual({ id: 'B', type: 'sim', phase: 'Unphased', prereqs: [] })
    drawn('left off')
    expect((await storedChart(s))[1].label, 'stored as it came').toEqual({ a: 1 })
  }, 60_000)
})

describe('a chart stored before the guard rail always opens, and can be mended', () => {
  /* written straight into the store, as an older build's Edit events left it */
  async function store(s: string, list: any) { const defs = JSON.parse((await raw(SYLS)) || '{}'); defs[s] = list; await C.storeRecordForTests(SYLS, JSON.stringify(defs)); await settle() }
  it('the brackets left off (the blank app): it opens, draws, Edit events shows the list, the mend saves, the marks are kept', async () => {
    const { s, marks } = await make(31); await edit(`[${A},${B(',"prereqs":["A"]')},{"id":"C","type":"sim"}]`); await mark('A'); await mark('C')
    const broken = [{ id: 'A', type: 'sim', phase: 'Unphased', seq: 0, prereqs: [] }, { id: 'B', type: 'sim', phase: 'Unphased', seq: 1, prereqs: 'A' }, { id: 'C', type: 'sim', phase: 'Unphased', seq: 2, prereqs: [] }]
    await store(s, broken)
    await restart()
    expect(C.curSylId(), 'the same chart').toBe(s)
    expect(C.SYL.map((e: any) => [e.id, e.prereqs]), 'B waits for A, as he meant').toEqual([['A', []], ['B', ['A']], ['C', []]])
    drawn('opened')
    expect(C.isAvail(C.active, C.byid.B), 'A is done, so B is next').toBe(true)
    expect(await storedChart(s), 'opening writes nothing').toEqual(broken)
    expect(C.sylDirty).toBe(false)
    /* the backup can be made, and comes back */
    const f = await out(true)
    expect(f.charts.syllabi[s][1].prereqs).toEqual(['A'])
    expect(() => F.readFile(f)).not.toThrow()
    /* Edit events: the list as the app holds it; Save and ✓ Save changes store the mended chart */
    C.openModal(); const text = JSON.stringify(C.SYL, null, 1)
    expect(await C.saveSylText(text)).toBeNull()
    await C.saveChangesClick(); await settle()
    expect((await storedChart(s)).map((e: any) => e.prereqs)).toEqual([[], ['A'], []])
    await restart(); drawn('opened after the mend')
    expect(Object.keys(await marks()).sort(), 'no mark lost').toEqual(['A', 'C'])
  }, 60_000)
  it('a circle, an own prerequisite, one code twice: it opens and draws as stored; any Save in Edit events is refused until it is mended', async () => {
    const { s, marks } = await make(32); await edit(`[${A},${B('')},{"id":"C","type":"sim"}]`); await mark('C')
    const ev = (id: string, prereqs: string[] = [], type = 'sim') => ({ id, type, phase: 'Unphased', seq: 0, prereqs })
    for (const [why, list, words] of [
      ['a circle', [ev('A', ['B']), ev('B', ['A']), ev('C')], NEED(0)],
      ['an own prerequisite', [ev('A', ['A']), ev('B'), ev('C')], NEED(0)],
      ['one code twice', [ev('A'), ev('A', [], 'flight'), ev('B'), ev('C')], NEED(1)],
    ] as [string, any[], string][]) {
      await store(s, list); await restart()
      expect(bare(C.SYL), why + ': as stored').toEqual(list)
      drawn(why)
      /* an edit that has nothing to do with the fault is refused too: the way out is to mend it */
      const other = structuredClone(list); other[other.length - 1].label = 'Charlie'
      await refused(JSON.stringify(other), words, why)
      expect(await C.saveSylText(`[${A},${B('')},{"id":"C","type":"sim"}]`), why + ': mended').toBeNull()
      await C.saveChangesClick(); await settle()
      await restart(); drawn(why + ', mended and opened again')
      expect(Object.keys(await marks()), why + ': the mark on the event nobody touched').toEqual(['C'])
    }
  }, 60_000)
  it('anything else no door stores today — no list at all, a record with no code, a prerequisite that is no code, a word of the browser\'s own: it still opens', async () => {
    const { s } = await make(33); await edit(`[${A}]`)
    for (const list of ['x', null, 7, { a: 1 }, [null, 'word', 7, [], {}, { id: '' }, { id: 7, type: 'sim' }, { id: 'A', type: 'sim' }],
      [{ id: 'A', type: 'sim', prereqs: ['constructor', true, null, { toString: null }, 'B'] }, { id: 'B', type: 'sim', prereqs: 7 }, { id: 'toString', type: 'sim' }, { id: '__proto__', type: 'sim' }],
      [{ id: 'A', type: { a: 1 }, label: { toString: null }, num: [1], seq: { valueOf: null, toString: null }, prereqs: { a: 1 } }]] as any[]) {
      await store(s, list)
      if (list == null) continue   /* nothing stored for the chart: not this door */
      await restart()
      expect(C.curSylId()).toBe(s)
      expect(bare(C.SYL), JSON.stringify(list)).toEqual(bare(F.openable(list)))
      drawn(JSON.stringify(list))
      const shown = JSON.stringify(C.SYL, null, 1); C.openModal(); expect(() => JSON.parse(shown)).not.toThrow(); C.closeModal()
    }
  }, 60_000)
})

/* ---- RANDOM, FIXED SEEDS, THROUGH ALL THREE DOORS ---- */
describe('random lists, fixed seeds, through the three doors', () => {
  const importSays = (events: any): string | null => { try { F.readFile({ format: 'ocu-tracker', version: 2, contains: { charts: true }, charts: { order: ['X'], syllabi: { X: events } } }); return null } catch (e: any) { return String(e.message) } }
  it('what Edit events takes draws, and Import takes; what it refuses changes nothing', async () => {
    await make(41); await edit('[]')
    let taken = 0, turned = 0
    for (let seed = 1; seed <= 400; seed++) {
      const list = randomList(rng(seed), seed % 3 !== 0), text = JSON.stringify(list)
      C.openModal(); const before = await state(); const said = await C.saveSylText(text)
      if (said) {
        turned++
        expect(said, 'seed ' + seed + ': a sentence the app has').toMatch(/^Event \d+ needs id and type$/)
        expect(await state(), 'seed ' + seed + ' ' + text).toEqual(before)
      } else {
        taken++
        drawn('seed ' + seed + ' ' + text)
        const asInFile = JSON.stringify(C.SYL)
        expect(importSays(JSON.parse(asInFile)), 'seed ' + seed + ': Import takes what Edit events took').toBeNull()
        expect(F.chartFault(C.SYL, (e: any) => e.type ? null : 'type'), 'seed ' + seed + ' ' + text).toBeNull()
      }
      C.closeModal()
    }
    expect(taken).toBeGreaterThan(100); expect(turned).toBeGreaterThan(150)
  }, 170_000)
  it('whatever a file holds: Import refuses it and changes nothing, or takes it and the chart draws, now and opened again', async () => {
    const { s } = await make(42); await edit(`[${A}]`); const f = await out()
    let taken = 0, turned = 0
    for (let seed = 1001; seed <= 1090; seed++) {
      const list = randomList(rng(seed), seed % 4 !== 0), g = structuredClone(f); g.charts.syllabi[s] = list
      const before = await state(); const said = (await imp(g)).join('\n')
      if (/has not been opened/.test(said)) { turned++; expect(await state(), 'seed ' + seed).toEqual(before); expect(importSays(list), 'seed ' + seed).not.toBeNull(); continue }
      taken++
      expect(said, 'seed ' + seed + ' ' + JSON.stringify(list)).toMatch(/Brought in/)
      expect(JSON.stringify(await storedChart(s)), 'seed ' + seed + ': stored as it came').toBe(JSON.stringify(list))
      expect(bare(C.SYL), 'seed ' + seed).toEqual(bare(F.openable(list)))
      drawn('seed ' + seed + ' ' + JSON.stringify(list))
      await restart(); expect(C.curSylId()).toBe(s)
      drawn('seed ' + seed + ', opened again')
    }
    expect(taken).toBeGreaterThan(25); expect(turned).toBeGreaterThan(25)
  }, 170_000)
  it('whatever is stored: the app opens, draws, and Edit events opens and says only what is still to be mended', async () => {
    const { s } = await make(43); await edit(`[${A}]`)
    let mended = 0, asked = 0
    for (let seed = 2001; seed <= 2120; seed++) {
      const list = randomList(rng(seed), seed % 5 !== 0)
      const defs = JSON.parse((await raw(SYLS)) || '{}'); defs[s] = list; await C.storeRecordForTests(SYLS, JSON.stringify(defs)); await settle()
      await restart()
      expect(C.curSylId(), 'seed ' + seed).toBe(s)
      drawn('seed ' + seed + ' ' + JSON.stringify(list))
      expect(bare(C.SYL), 'seed ' + seed + ' ' + JSON.stringify(list)).toEqual(bare(F.openable(list)))
      if (JSON.stringify(bare(C.SYL)) !== JSON.stringify(bare(Array.isArray(list) ? list : []))) mended++
      expect(JSON.stringify(await storedChart(s)), 'seed ' + seed + ': opening writes nothing').toBe(JSON.stringify(list))
      C.openModal(); const text = JSON.stringify(C.SYL, null, 1); const said = await C.saveSylText(text)
      if (said) { asked++; expect(said, 'seed ' + seed + ' ' + text).toMatch(/^Event \d+ needs id and type$/) }
      else { drawn('seed ' + seed + ', saved in Edit events'); await C.saveChangesClick(); await settle(); expect(C.sylDirty).toBe(false) }
      C.closeModal()
    }
    expect(mended).toBeGreaterThan(30); expect(asked).toBeGreaterThan(10)
  }, 170_000)
})
