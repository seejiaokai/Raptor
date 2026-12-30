// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED] AN EVENT'S CODE IS FREE TEXT, AND NONE OF IT IS EVER A WORD OF THE APP'S OWN. A list that
   blanked the app was closed twice by listing what a chart may not hold, and twice another name was found, because the
   fault was never the name: the app filed codes among its own words (a chart's settings), split them at marks they may
   hold (the arrow's ▸, the links box's comma) and changed the chart before it knew the chart would draw. So this holds
   the other end: any code at all, through every door, draws, is marked, moved, linked, deleted, undone, saved, exported,
   brought back and opened again as itself. A chart is put on screen by Import, or by the + buttons where a case is about
   ✓ Save changes or Undo (the window where one was typed is gone: his D4822). The rule for what a sound chart is:
   trk-chart-sound.test.ts; its two doors: trk-events-list.test.ts; the page itself: trk-events-list-app.test.tsx. */
import fs from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import { groupByCategory, findEvents } from './app/eventOrder.js'
import { setStorageImpl, setSaveHealth } from './storage.js'
import { setPeople } from './people.js'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import { wireRows } from '../state/persist'
import { rng } from '../test-support/undo-rng'
import { APP_WORDS, BROWSER_WORDS, nastyCode } from '../test-support/trk-chart-random'
import { bringIn, putEvents } from '../test-support/trk-put-events'
const C: any = core, F: any = FMT
let board: HTMLDivElement
const tick = () => new Promise(r => setTimeout(r, 0))
const until = async (f: () => any) => { for (let i = 0; i < 800; i++) { if (f()) return; await tick() } throw new Error('timed out') }
const settle = async () => { await C.whenLoaded(); await tick(); await tick() }
const raw = (k: string) => C.storedRecordForTests(k)
const SYLS = 'v3:master:syls', layKey = (s: string) => 'v3:master:lay:' + s
const storedChart = async (s: string) => JSON.parse((await raw(SYLS)) || '{}')[s]
const storedLayout = async (s: string) => JSON.parse((await raw(layKey(s))) || '{}')
async function answer(go: () => Promise<any>, a: any = true) { const p = go(); await until(() => C.dlg); C.dlgClose(a); await p; await settle() }
const restart = async () => { C.resetInitForTests(); await C.init(); await settle() }
/* Import by the app's own button; `replies` answers its questions in turn (left out: yes) */
async function imp(file: any, replies: any[] = []) {
  ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(file) })
  const said: string[] = []
  try {
    let over = false; const p = C.importClick().then(() => { over = true })
    while (!over) { await until(() => C.dlg || over); if (over) break
      said.push(String(C.dlg.msg)); C.dlgClose(replies.length ? replies.shift() : true); await tick() }
    await p
  } finally { delete (window as any).__pickOpenForTests }
  await settle(); return said
}
async function out(full = false) {
  await C.openCopy()
  if (full) C.setCopyOpt('students', true)
  let wrote = ''
  ;(window as any).__pickSaveForTests = async (name: string) => ({ name, createWritable: async () => ({ write: async (s: string) => { wrote += s }, close: async () => {} }) })
  try { await answer(() => C.saveCopyClick()) } finally { delete (window as any).__pickSaveForTests }
  expect(wrote).toBeTruthy()
  return JSON.parse(wrote)
}
beforeAll(async () => {
  const wb = new Whiteboard(); wireRows(wb); setStorageImpl(trackerTarget(wb))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  Object.defineProperty(board, 'clientWidth', { configurable: true, get: () => 800 }); Object.defineProperty(board, 'clientHeight', { configurable: true, get: () => 600 })
  setPeople(Array.from({ length: 90 }, (_, i) => ({ id: 'p' + i, cs: 'MAN' + i, seat: 'FCP', q: 'OCU', sxo: false })) as any)
  await C.init(); await settle()
})
afterAll(() => { board.remove(); setStorageImpl(null); setSaveHealth(null) })

/* a course and an empty chart of its own, one student picked */
async function make(n: number) {
  if (C.arrangeMode) C.toggleArrange()
  C.closeEdit(); if (C.pop) C.closePop(); if (C.sylDirty) { await C.saveChangesClick(); await settle() }
  await answer(() => C.addCourse(), 'COURSE' + n); const c = C.course as string
  await answer(() => C.addSyl(), 'CHART' + n); const s = C.curSylId() as string
  await answer(() => C.addStudent(), { pick: 'p' + n })
  const id = C.roster.find((r: any) => r.pid === 'p' + n).id
  C.setActive(id); await settle()
  return { c, s, id, marks: async () => JSON.parse((await raw('v3:' + c + ':' + s + ':m:' + id)) || '{}') }
}
const ev = (id: any, more: any = {}) => ({ id, type: 'sim', seq: 1, phase: 'P', prereqs: [], ...more })
/* a list put on the chart by Import, whatever it holds: what the app said */
const put = async (l: any) => { const said = (await putEvents(C, F, l)).join('\n'); await settle(); return said }
const save = async () => { await C.saveChangesClick(); await settle(); expect(C.sylDirty).toBe(false) }
async function edit(l: any) { expect(await put(l), JSON.stringify(l).slice(0, 300)).toMatch(/Brought in/); expect(C.sylDirty, 'an import is stored at once').toBe(false); expect(codes()).toEqual(l.map((e: any) => e.id)) }
async function mark(code: string, grade = 'dco') { C.openPop(code, { clientX: 1, clientY: 1 }); await C.popGrade(grade); await settle() }
async function add(name: string, type = 'acad') { const p = C.addModule(type); await until(() => C.dlg); C.dlgClose(name); await tick(); const said = C.dlg ? String(C.dlg.msg) : ''; if (C.dlg) C.dlgClose(true); await p; await settle(); return said }
const balls = () => [...board.querySelectorAll('.ball')] as HTMLElement[]
const ballOf = (code: string) => balls().find(b => b.dataset.id === code)!
const at = (b: HTMLElement) => { const m = /^translate\((-?[\d.]+),(-?[\d.]+)\)$/.exec(b.getAttribute('transform') || ''); return m ? { x: +m[1]! + 29, y: +m[2]! + 29 } : null }
const codes = () => C.SYL.map((e: any) => e.id)
const bare = (l: any[]) => l.map((e: any) => { const c = { ...e }; delete c._b; return c })
/* EVERY EVENT IS DRAWN AS ITSELF: its ball, under its own code, at a real place, on a sheet of a real size, with no
   number that is none anywhere — and what the side panel, Show All and Find work out from the chart runs */
function drawn(why: string) {
  C.renderBoard()
  expect(balls().map(b => b.dataset.id), why + ': every event has its own ball').toEqual(codes())
  for (const b of balls()) expect(at(b), why + ': ' + JSON.stringify(b.dataset.id) + ' at ' + b.getAttribute('transform')).not.toBeNull()
  const svg = board.querySelector('#flowSvg')!
  for (const a of ['width', 'height']) expect(Number.isFinite(+svg.getAttribute(a)!), why + ': its ' + a).toBe(true)
  expect(/NaN|undefined|Infinity/.test([...svg.querySelectorAll('path,circle,rect,line')].map(x => ['d', 'cx', 'cy', 'x', 'y'].map(k => x.getAttribute(k) || '').join()).join()), why + ': every line has real numbers').toBe(false)
  C.availableNow(C.active); C.stats(C.active); C.nextOfCat(C.active, () => true)
  expect(groupByCategory(C.SYL).reduce((n: number, g: any) => n + g.events.length, 0), why + ': Show All lists every event').toBe(C.SYL.length)
}
const stacks = () => { const u = (window as any).__undoForTests(); return [u.undo, u.redo] }
const state = async () => ({ chart: JSON.stringify(C.SYL), store: await raw(SYLS), layout: JSON.stringify(C.layout), laid: await raw(layKey(C.curSylId())), unsaved: C.sylDirty, stacks: stacks(), editing: C.editId, balls: balls().map(b => b.dataset.id + ' ' + b.getAttribute('transform')) })
const ptr = (type: string, x: number, y: number) => { const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, buttons: 1 }); for (const [k, v] of Object.entries({ pointerType: 'mouse', pointerId: 7, isPrimary: true })) Object.defineProperty(e, k, { value: v }); return e }
/* Edit chart layout, with a tool in hand */
function canvas(tool: string) { if (!C.arrangeMode) C.toggleArrange(); C.setTool(tool) }
const press = (x: number, y: number) => { const svg = document.getElementById('flowSvg')!; svg.dispatchEvent(ptr('pointerdown', x, y)); document.getElementById('flowSvg')!.dispatchEvent(ptr('pointerup', x, y)) }
const onScreen = (p: { x: number, y: number }) => { const v = /translate\((-?[\d.]+),(-?[\d.]+)\) scale\((-?[\d.]+)\)/.exec(document.getElementById('viewport')!.getAttribute('transform')!)!; return { x: p.x * +v[3]! + +v[1]!, y: p.y * +v[3]! + +v[2]! } }
/* the Line tool: from the foot of one ball to the head of another, by two clicks */
function drawLine(a: string, b: string) {
  canvas('line')
  const p = onScreen({ x: at(ballOf(a))!.x, y: at(ballOf(a))!.y + 30 }); press(p.x, p.y)
  const q = onScreen({ x: at(ballOf(b))!.x, y: at(ballOf(b))!.y - 30 }); press(q.x, q.y)
}
const NOT_OPENED = /has an event with no name, so it has not been opened/
const fileOf = (name: string, events: any, layout?: any) => ({ format: 'ocu-tracker', version: 2, contains: { charts: true }, charts: { order: [name], syllabi: { [name]: events }, ...(layout ? { layouts: { [name]: layout } } : {}) } })

describe('a code that reads as one of the app\'s own words is only a code', () => {
  it('each of a chart\'s setting words, by Import: drawn in both modes, marked, moved, saved, exported, brought back, opened again — and the settings stay', async () => {
    const { s, marks } = await make(1)
    const names = [...APP_WORDS, '~__lines', '~~__font', '__not yet a word']
    await edit([ev('A'), ev('B', { prereqs: ['A'] })])
    drawLine('A', 'B'); C.setFont(11); await save()
    const tied = () => JSON.stringify(C.layout.__lines.map((l: any) => [l.id, l.a, l.b])), lines = tied(); expect(C.layout.__lines.length, 'the premise: a drawn line').toBe(1)
    await edit([ev('A'), ev('B', { prereqs: ['A'] }), ...names.map(w => ev(w, { prereqs: ['A'] }))])
    drawn('on the editing canvas'); C.toggleArrange(); drawn('on the chart')
    for (const w of names) await mark(w)
    expect(Object.keys(await marks()).sort()).toEqual(names.slice().sort())
    /* a ball moved keeps its place, and its own size of letters */
    canvas('move')
    const places: Record<string, any> = {}
    for (const [i, w] of names.entries()) {
      const p = onScreen(at(ballOf(w))!), to = { x: 700 + i * 90, y: 400 + i * 40 }
      const b = ballOf(w); b.dispatchEvent(ptr('pointerdown', p.x, p.y)); b.dispatchEvent(ptr('pointermove', to.x, to.y)); b.dispatchEvent(ptr('pointerup', to.x, to.y))
      places[w] = at(ballOf(w))
    }
    await settle()
    const whole = () => { expect(tied()).toBe(lines); expect(C.layout.__font.__all).toBe(11); for (const w of names) expect(at(ballOf(w)), w + ' where he left it').toEqual(places[w]) }
    C.renderBoard(); whole(); C.toggleArrange(); await save()
    await restart(); expect(C.curSylId()).toBe(s); drawn('opened again'); whole()
    const f = await out(true)
    expect(f.charts.syllabi[s].map((e: any) => e.id)).toEqual(['A', 'B', ...names])
    expect((await imp(f)).join('\n')).toMatch(/Brought in/); drawn('brought back'); whole()
    await restart(); drawn('brought back, opened again'); whole()
    for (const w of names) expect(C.gradeOf(C.active, w), w + ': its mark').toBe('dco')
    expect(JSON.stringify((await out(true)).charts), 'exported again, the same file').toBe(JSON.stringify(f.charts))
  }, 120_000)
  it('+ Sim given such a name on a shipped chart: the chart keeps its drawn lines, on screen and in the store', async () => {
    await answer(() => C.addCourse(), 'SHIPPED'); await answer(() => C.addStudent(), { pick: 'p2' })
    const s = C.orderedSylIds().find((x: string) => C.sylName(x) === '2026'); if (C.curSylId() !== s) { await C.switchSyllabus(s); await settle() }
    const before = JSON.stringify(C.layout.__lines), n = C.SYL.length; expect(C.layout.__lines.length, 'the premise').toBeGreaterThan(50)
    canvas('move')
    for (const w of APP_WORDS) { expect(await add(w, 'sim'), w).toBe(''); expect(C.layout.__lines.length, w).toBe(JSON.parse(before).length) }
    expect(C.SYL.length).toBe(n + APP_WORDS.length); drawn('the shipped chart')
    expect((await storedLayout(s)).__lines.length, 'the store holds them too').toBe(JSON.parse(before).length)
    for (const _ of APP_WORDS) await C.doUndo()
    await settle(); expect(C.SYL.length).toBe(n); expect(JSON.stringify(C.layout.__lines)).toBe(before)
    C.toggleArrange(); await save()
  }, 60_000)
  it('a chart whose only event has such a name is no copy of a shipped one: opening it writes nothing', async () => {
    const { s } = await make(18)
    /* from a file that names no places, as a chart drawn up elsewhere: only a chart with none stored is asked at its opening whose copy it is */
    const charts = structuredClone(await C.collectCharts([s])); charts.syllabi[s] = [ev('__lines'), ev('__font')]; delete charts.layouts
    expect((await bringIn(C, F.buildFile({ savedAt: '2026-12-30T00:00:00Z', charts }))).at(-1)).toMatch(/Brought in/); await settle()
    const laid = await raw(layKey(s)); expect(Object.keys(JSON.parse(laid || '{}')), 'the premise: no place is stored').toEqual([])
    await restart(); expect(C.curSylId()).toBe(s); drawn('opened again'); expect(await raw(layKey(s)), 'its stored layout as it was').toBe(laid)
  }, 30_000)
  it('the letters\' size set for one ball called __all is that ball\'s alone', async () => {
    await make(3); await edit([ev('A'), ev('__all')]); canvas('select'); C.setFont(9)
    C.selectAllClick(); C.selectAllClick(); expect(C.currentFont()).toBe(9)
    const p = onScreen(at(ballOf('__all'))!); ballOf('__all').dispatchEvent(ptr('pointerdown', p.x, p.y)); ballOf('__all').dispatchEvent(ptr('pointerup', p.x, p.y))
    C.setFont(20); C.setTool('move')
    const size = (c: string) => (ballOf(c).querySelector('text.lbl') as HTMLElement).getAttribute('style')
    expect(size('__all')).toBe('font-size:20px'); expect(size('A'), 'every other ball as it was').toBe('font-size:9px')
    C.toggleArrange(); await save()
  }, 30_000)
})

describe('Show All groups by the part before the dash', () => {
  it.each(BROWSER_WORDS)('%s-1 is an event of its own group', w => {
    const g: any[] = groupByCategory([ev('ST-01'), ev(w + '-2'), ev(w + '-1')])
    expect(g.map(x => [x.cat, x.events.map((e: any) => e.id)])).toEqual([['ST', ['ST-01']], [w, [w + '-1', w + '-2']]])
  })
})

/* nothing on it is against any rule; it is only more than the drawing can hold */
const HEAVY = (id: string, on: string) => ev(id, { prereqs: Array(150_000).fill(on) })
describe('Import, and what no rule names', () => {
  it('a list that passes every rule and still cannot be drawn: an unsaved edit is kept on "no"; taken, it is stored as it came on an empty sheet, the app there, and the file mended draws', async () => {
    const { s, marks } = await make(5); await edit([ev('A')]); await mark('A'); canvas('move')
    expect(await add('B')).toBe(''); expect(await add('E')).toBe(''); await C.doUndo(); await settle(); expect(stacks(), 'the premise: a mark and an event to undo, an event to redo').toEqual([2, 1])
    const l =[ev('A'), ev('B'), HEAVY('C', 'A'), ev('D')], g = fileOf('CHART5', l), before = await state()
    expect((await imp(g, [false])).join('\n')).toMatch(/unsaved flow edits/); expect(await state(), 'nothing moved').toEqual(before); drawn('after the "no"')
    C.toggleArrange(); expect((await imp(g)).join('\n')).toMatch(/Brought in CHART5/)
    expect(C.ready).toBe(true); expect(C.curSylId()).toBe(s); expect(codes()).toEqual(['A', 'B', 'C', 'D']); expect(balls()).toEqual([]); expect(board.querySelector('#flowSvg'), 'an empty sheet').toBeTruthy()
    expect(await storedChart(s)).toEqual(l); expect((await out()).charts.syllabi[s], 'and its backup can be made').toEqual(l)
    canvas('move'); expect(balls()).toEqual([]); C.toggleArrange()
    await edit([ev('A'), ev('B'), ev('C', { prereqs: ['A'] }), ev('D')]); drawn('mended'); expect(Object.keys(await marks())).toEqual(['A'])
  }, 120_000)
  it('a code deleted and not saved yet is refused by its + button until ✓ Save changes, and nothing changes (D124)', async () => {
    const { marks } = await make(6); await edit([ev('A'), ev('B')]); await mark('B'); canvas('move'); C.openEdit('B'); await answer(() => C.deleteFromEditModal()); expect(codes()).toEqual(['A'])
    const before = await state()
    expect(await add('B')).toMatch(/“B” was deleted from this chart and that is not saved yet/); expect(await state()).toEqual(before)
    await save(); expect(await add('B')).toBe(''); await save(); C.toggleArrange(); drawn('added again'); expect(await marks(), 'the new one is ungraded').toEqual({})
  }, 60_000)
  it('a circle is told by its own events, though another code reads as the start of its sentence', async () => {
    const l = [ev('A'), ev('A → B', { prereqs: ['C'] }), ev('C', { prereqs: ['A → B'] })]
    expect(F.firstCycle(l)).toBe('A → B → C → A → B')
    await make(4); await edit([ev('A')]); const before = await state(); expect(await put(l)).toMatch(/runs in a circle \(A → B → C → A → B\)/); expect(await state()).toEqual(before)
  }, 30_000)
  it('a label the file gives as a number is its text on screen', async () => {
    await make(7); await edit([ev('A', { label: 1.1 })]); expect(C.SYL[0].label).toBe('1.1'); drawn('a number for a label')
  }, 30_000)
})

describe('what a file brought is stored as it came, exported as it came, and not lost by a later save', () => {
  it('a label, a badge or an order the app cannot show; prerequisites left out or null', async () => {
    const { s } = await make(8); await edit([ev('A'), ev('B'), ev('D')]); const f = await out()
    const odd = [ev('A', { label: { en: 'Alpha' }, num: [3], seq: { a: 1 } }), { id: 'B', type: 'sim', seq: 2, prereqs: null }, { id: 'D', type: 'sim', seq: 3 }]
    f.charts.syllabi[s] = odd; expect((await imp(f)).join('\n')).toMatch(/Brought in/)
    expect(await storedChart(s)).toEqual(odd); drawn('brought in')
    expect((await out()).charts.syllabi[s], 'exported as it came').toEqual(odd)
    /* he changes something else, and saves: what the app could not show is still there */
    canvas('move'); expect(await add('E')).toBe(''); C.toggleArrange(); await save()
    const kept = await storedChart(s)
    expect([kept[0].label, kept[0].num, kept[0].seq]).toEqual([{ en: 'Alpha' }, [3], { a: 1 }]); expect(kept.map((e: any) => e.id)).toEqual(['A', 'B', 'D', 'E'])
    expect((await out()).charts.syllabi[s][0].label).toEqual({ en: 'Alpha' })
    /* …and what he types himself wins */
    C.openEdit('A'); expect(await C.saveEdit({ text: 'Mine', type: 'sim', num: '7', crew: '', pre: '', links: '' })).toBeNull(); await save()
    expect([(await storedChart(s))[0].label, (await storedChart(s))[0].num, (await storedChart(s))[0].seq], 'the order, which no box of his shows, is still the file\'s').toEqual(['Mine', '7', { a: 1 }])
  }, 60_000)
  it('brought in as new, and in a full backup: the same', async () => {
    const { s, marks } = await make(9); await edit([ev('A'), ev('__merges')]); await mark('A'); await mark('__merges')
    const f = await out(true); f.charts.syllabi[s][0].label = { en: 'Alpha' }
    expect((await imp(f)).join('\n')).toMatch(/Brought in[\s\S]*It is saved/); drawn('a full backup')
    expect(Object.keys(await marks()).sort()).toEqual(['A', '__merges'])
    const one = structuredClone(f); one.contains.students = false; delete one.students; one.charts.order = [s]; one.charts.syllabi = { [s]: f.charts.syllabi[s] }; one.charts.layouts = { [s]: f.charts.layouts[s] }
    expect((await imp(one, ['__alt__', 'AS NEW'])).join('\n')).toMatch(/Brought in AS NEW/)
    const n = C.orderedSylIds().find((x: string) => C.sylName(x) === 'AS NEW'); expect(n).toBeTruthy(); expect(n).not.toBe(s)
    expect(await storedChart(n)).toEqual(f.charts.syllabi[s]); await C.switchSyllabus(n); await settle(); drawn('the new one')
    await C.switchSyllabus(s); await settle()
  }, 60_000)
})

describe('the links box of Edit poke-ball', () => {
  const vals = (links: string) => ({ text: C.byid[C.editId].label || C.editId, type: 'sim', num: '', crew: '', pre: '', links })
  const shown = (c: string) => (C.byid[c].prereqs || []).join(', ')
  it('left as it opened, it changes no link: codes with commas, blanks and a line break in them', async () => {
    await make(10)
    const names = ['A', 'B', 'A,B', 'A, B', ' A', 'B ', 'x\ny', ',', 'a|b', 'p▸q']
    await edit([...names.map(n => ev(n)), ...names.map((n, i) => ev('needs' + i, { prereqs: [n] })), ev('all', { prereqs: names })])
    for (const c of [...names.map((_, i) => 'needs' + i), 'all']) {
      const was = C.byid[c].prereqs.slice(); C.openEdit(c)
      expect(await C.saveEdit(vals(shown(c))), c).toBeNull(); expect(C.byid[c].prereqs, c).toEqual(was)
    }
    await save()
  }, 60_000)
  it('one more link typed after those shown: the ones it had are never read again', async () => {
    await make(88); await edit([ev('A'), ev('B'), ev('A, B'), ev('A,B'), ev('C'), ev('D', { prereqs: ['A', 'B'] }), ev('E', { prereqs: ['A, B'] })])
    for (const [c, now] of [['D', ['A', 'B', 'C']], ['E', ['A, B', 'C']]] as const) {
      C.openEdit(c); expect(await C.saveEdit(vals(shown(c) + ', C')), c).toBeNull(); expect(C.byid[c].prereqs, c).toEqual(now)
      C.openEdit(c); expect(await C.saveEdit(vals(shown(c) + ',')), c).toBeNull(); expect(C.byid[c].prereqs, c).toEqual(now)
    }
    C.openEdit('D'); expect(await C.saveEdit(vals('C'))).toBeNull(); expect(C.byid.D.prereqs, 'the rest taken off').toEqual(['C'])
    await save()
  }, 60_000)
  it('typed in, each code is read as the chart has it; a word of the browser\'s own is no event, and nothing changes', async () => {
    await make(11); await edit([ev('A'), ev('B'), ev('A,B'), ev('C'), ev('D', { prereqs: ['C'] })])
    const typeLinks = async (t: string) => { C.openEdit('D'); expect(await C.saveEdit(vals(t)), t).toBeNull(); return C.byid.D.prereqs }
    expect(await typeLinks('A,B')).toEqual(['A,B']); expect(await typeLinks('A, B')).toEqual(['A', 'B'])
    expect(await typeLinks('A,B, C')).toEqual(['A,B', 'C']); expect(await typeLinks(' C ,,A')).toEqual(['C', 'A']); expect(await typeLinks('')).toEqual([])
    await save(); C.openEdit('D')
    for (const w of [...BROWSER_WORDS, 'nobody']) { const before = await state(); expect(await C.saveEdit(vals('A, ' + w)), w).toBe('No such event: ' + w); expect(await state(), w).toEqual(before) }
    expect(await C.saveEdit(vals('D'))).toBe('An event cannot be its own prerequisite.'); C.closeEdit()
  }, 60_000)
  it('+ Acad given a word of the browser\'s own: refused as today, nothing changes', async () => {
    await make(12); await edit([ev('A')]); canvas('move')
    for (const w of [...BROWSER_WORDS, 'A']) { const before = await state(); expect(await add(w), w).toBe('An event with that name already exists.'); expect(await state(), w).toEqual(before) }
    C.toggleArrange()
  }, 60_000)
})

describe('a link is two codes, whatever is in them', () => {
  it('a line drawn between two events links those two, and its delete takes that link and no other', async () => {
    const pairs = [['A▸B', 'C'], ['A', 'B▸C'], ['▸', '▸▸'], ['a|b', 'c|d'], ['\u0001a', '\u0001'], ['A,B', '__lines']]
    await make(13); await edit([...new Set(pairs.flat())].map(n => ev(n)).concat([ev('B'), ev('b')]))
    for (const [a, b] of pairs as [string, string][]) {
      canvas('line'); C.renderBoard()
      /* the two put one under the other, clear of the rest */
      C.setTool('move'); for (const [c, y] of [[a, 900], [b, 1200]] as [string, number][]) { const p = onScreen(at(ballOf(c))!), to = onScreen({ x: 1500, y }); const g = ballOf(c); g.dispatchEvent(ptr('pointerdown', p.x, p.y)); g.dispatchEvent(ptr('pointermove', to.x, to.y)); g.dispatchEvent(ptr('pointerup', to.x, to.y)) }
      const before = C.SYL.map((e: any) => [e.id, e.prereqs.slice()])
      drawLine(a, b)
      expect(C.SYL.map((e: any) => [e.id, e.prereqs]), a + ' → ' + b).toEqual(before.map(([id, p]: any) => [id, id === b ? [...p, a] : p]))
      drawn('linked ' + a + ' → ' + b)
      await C.toolButtonClick('delball'); await settle()
      expect(C.SYL.map((e: any) => [e.id, e.prereqs]), 'the line deleted: ' + a + ' → ' + b).toEqual(before)
      for (const c of [a, b]) { C.setTool('move'); const p = onScreen(at(ballOf(c))!), to = onScreen({ x: 100 + 97 * codes().indexOf(c), y: 60 }); const g = ballOf(c); g.dispatchEvent(ptr('pointerdown', p.x, p.y)); g.dispatchEvent(ptr('pointermove', to.x, to.y)); g.dispatchEvent(ptr('pointerup', to.x, to.y)) }
    }
    C.toggleArrange(); await save()
  }, 60_000)
  it('deleting one event leaves the shape and the crossings of the others\' arrows', async () => {
    const { s } = await make(14); await edit([ev('A▸B'), ev('C', { prereqs: ['A▸B'] }), ev('B'), ev('x|B'), ev('D', { prereqs: ['x|B'] })])
    /* as they are stored: a ▸ or a | inside a code is written apart from the joins */
    const k1 = 'A\u0001aB▸C', k2 = 'x|B▸D', both = 'A\u0001\u0001aB▸C|x\u0001bB▸D'
    /* the two arrows merged by the Merge tool, and each given a head of its own */
    canvas('merge'); const hit = (p: string) => [...document.querySelectorAll('#flowSvg .edgehit')].find(x => (x as HTMLElement).dataset.p === p)!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    hit('A▸B'); await tick(); hit('x|B'); await tick()
    C.setTool('editlines'); hit('A▸B'); await tick(); C.arrowClick(); hit('x|B'); await tick(); C.arrowClick(); C.arrowClick(); await save(); await restart(); drawn('styled')
    expect((await storedLayout(s)).__merges, 'as they are stored').toEqual([both])
    canvas('move'); C.openEdit('B'); await answer(() => C.deleteFromEditModal())
    expect(codes()).not.toContain('B')
    expect(C.layout.__edgeMeta).toEqual({ [k1]: { arrow: 1 }, [k2]: { arrow: 2 } }); expect(C.layout.__merges).toEqual([both])
    C.openEdit('A▸B'); await answer(() => C.deleteFromEditModal())
    expect(C.layout.__edgeMeta).toEqual({ [k2]: { arrow: 2 } }); expect(C.layout.__merges).toEqual([])
    C.toggleArrange(); await save()
  }, 30_000)
  it('a selected group drags whatever its codes hold: a line break, a quote, a backslash', async () => {
    const names = ['x\ny', 'q"r', 's\\t', ']', '\'']; await make(15); await edit(names.map(n => ev(n))); canvas('select'); C.selectAllClick()
    const was = names.map(n => at(ballOf(n))!), p = onScreen(was[0]!), g = ballOf(names[0]!)
    g.dispatchEvent(ptr('pointerdown', p.x, p.y)); g.dispatchEvent(ptr('pointermove', p.x + 50, p.y + 40))
    expect(names.map(n => at(ballOf(n))), 'under the finger').toEqual(was.map(q => ({ x: q.x + 50, y: q.y + 40 })))
    g.dispatchEvent(ptr('pointerup', p.x + 50, p.y + 40)); await settle()
    expect(names.map(n => at(ballOf(n))), 'where they were let go').toEqual(was.map(q => ({ x: q.x + 50, y: q.y + 40 })))
    C.toggleArrange(); await save()
  }, 30_000)
})

describe('a chart already stored always opens, and Import mends it', () => {
  it('a layout made by hand with settings or places that are none: the chart draws, the sound rest of it kept', async () => {
    /* (ST-01 is on the shipped charts too: a chart that shares one has its places filled in as it opens, from the store) */
    const { s } = await make(16); await edit([ev('A'), ev('B', { prereqs: ['A'] }), ev('ST-01')]); const f = await out()
    const good = { id: 'L1', pts: [{ x: 10, y: 10 }, { x: 10, y: 90 }], a: null, b: null }
    for (const [why, lay] of Object.entries({
      'null among the lines': { __lines: [null, good] }, 'a line with no points': { __lines: [{ id: 'x' }, good] }, 'a line whose points are none': { __lines: [{ id: 'x', pts: [null, { x: 'a', y: 1 }] }, good] },
      'a line hung on nothing': { __lines: [{ ...good, id: 'x', a: 5, b: { t: 'edge', p: {}, c: { toString: null } } }, { ...good, id: 'y', a: { t: 'ball', id: 'constructor' } }, good] },
      'merges a number': { __merges: 5, __unmerges: { a: 1 }, __derived: 'x', __lines: [good] }, 'settings that are words': { __edgeMeta: 'x', __font: 7, __lines: [good] },
      'a bend that is none': { __edgeMeta: { 'A▸B': { mid: { x: 'q' } } }, __font: { A: 'big', __all: null }, __lines: [good] },
      'a letter size that writes on the page': { __font: { A: '8px"><img class="wrote">' }, __lines: [good] },
      'places that are none': { A: { x: '12', y: 3 }, B: { x: null, y: 1 }, __lines: [good] }, 'more that are none': { A: [1, 2], B: 'here', __lines: [good] },
    }) as [string, any][]) {
      const g = structuredClone(f); g.charts.layouts[s] = lay
      expect((await imp(g)).join('\n'), why).toMatch(/Brought in/); drawn(why); canvas('editlines'); drawn(why + ', on the editing canvas'); C.toggleArrange()
      expect(F.openLayout(C.layout), why + ': nothing unsound left in hand').toBe(C.layout)
      expect(C.layout.__lines.some((l: any) => l.id === 'L1'), why + ': the sound line').toBe(true); expect(board.querySelector('.wrote'), why).toBeNull()
      await restart(); expect(C.curSylId()).toBe(s); drawn(why + ', opened again'); expect(() => JSON.stringify(C.layout)).not.toThrow(); await out()
    }
    const g = structuredClone(f); g.charts.layouts[s] = 'x'; expect((await imp(g)).join('\n')).toMatch(/Brought in/); await restart(); drawn('no layout at all')
  }, 120_000)
  it('one that passes every reading and still cannot be drawn: the app opens on an empty sheet, says nothing untrue, and the mend draws', async () => {
    const { s, marks } = await make(17); await edit([ev('A'), ev('B', { prereqs: ['A'] })]); await mark('A')
    const defs = JSON.parse((await raw(SYLS)) || '{}'); defs[s] = [ev('A'), HEAVY('B', 'A')]
    await C.storeRecordForTests(SYLS, JSON.stringify(defs)); await settle(); await restart()
    expect(C.ready).toBe(true); expect(C.curSylId()).toBe(s); expect(balls()).toEqual([]); expect(board.querySelector('#flowSvg')).toBeTruthy()
    C.toggleArrange(); expect(balls()).toEqual([]); C.toggleArrange()
    await edit(C.SYL.map((e: any) => ({ ...e, prereqs: [...new Set(e.prereqs)] }))); drawn('mended'); expect((await storedChart(s))[1].prereqs).toEqual(['A'])
    await restart(); drawn('opened after the mend'); expect(Object.keys(await marks())).toEqual(['A'])
  }, 120_000)
})

/* THE CLASS, NOT THE LIST: a code is filed among the app's own words, or taken apart, in ONE place each. A line that does
   it by hand anywhere else is where the next name would be found, so it fails here. */
describe('the source files a code by its one road', () => {
  const src = fs.readFileSync('src/tracker/app/core.js', 'utf8').replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).split('\n')
  const lines = (re: RegExp) => src.map((t, i) => [i + 1, t.trim()] as [number, string]).filter(([, t]) => re.test(t))
  it('no place or letter size is read or written under a bare code', () => {
    /* ([k]: the two walks over a layout's own keys, which are keys already) */
    expect(lines(/\b(layout|lay|dl|live|own|__font)\[(?!FMT\.placeKey\(|k\])|\b(saved|map)\[e\.id\]|\bf\[id\]/).map(([, t]) => t)).toEqual([])
  })
  it('an arrow\'s key and a crossing\'s are joined and taken apart by their own functions alone (the old layouts\' one-time conversion aside)', () => {
    expect(lines(/split\('[▸|]'\)|join\('[▸|]'\)|\+ '[▸|]' \+/).map(([, t]) => t.slice(0, 20))).toEqual(['function ekey(p, c) ', 'function ends(k) { r', 'function mkey(a, b) ', 'function halves(mk) ', 'for (const ek in em)'])
  })
})

/* ---- RANDOM, FIXED SEEDS: the worst codes there are, through every door ---- */
const SEEDS = 40
describe('random codes, fixed seeds, through every door and every press', () => {
  it('whatever the codes: refused with nothing moved, or drawn, listed, found, marked, linked, deleted, undone, saved, exported, brought back and opened again as themselves', async () => {
    let taken = 0, turned = 0, added = 0
    for (let seed = 1; seed <= SEEDS; seed++) {
      const r = rng(seed), { s, marks } = await make(20 + (seed % 60)), why = 'seed ' + seed
      const names = [...new Set(Array.from({ length: 3 + r.n(6) }, () => nastyCode(r)))]
      const list = names.map((n, i) => ev(n, { type: r.of(['sim', 'flight', 'acad', 'test', 'device']), seq: i, prereqs: names.slice(0, i).filter(() => r.n(3) === 0) }))
      await edit([ev('A')]); const before = await state(), barred = names.some(n => !F.isCode(n)), said = await put(list)
      if (barred) { turned++; expect(said, why).toMatch(NOT_OPENED); expect(await state(), why).toEqual(before); continue }
      taken++; expect(said, why).toMatch(/Brought in/); drawn(why); expect(codes(), why).toEqual(names)
      for (const n of names) if (n.trim()) expect(findEvents(C.SYL, n).length, why + ': found').toBeGreaterThan(0)
      await save()
      /* + Acad: the name as the box gives it back */
      canvas('move'); const extra = nastyCode(r).trim()
      if (extra && !names.includes(extra)) { const no = await add(extra); if (F.isCode(extra)) { expect(no, why).toBe(''); names.push(extra); added++ } else expect(no, why).toBe('An event with that name already exists.') }
      drawn(why + ', added to'); expect(codes(), why).toEqual(names)
      /* a line between two that wait for nothing of each other, then its Undo and Redo */
      const from = names[0]!, to = names[names.length - 1]!, had = C.byid[to].prereqs.includes(from)
      if (from !== to && !had) {
        const links = JSON.stringify(C.SYL.map((e: any) => e.prereqs)); drawLine(from, to)
        const now = JSON.stringify(C.SYL.map((e: any) => e.prereqs)); drawn(why + ', a line drawn')
        await C.doUndo(); expect(JSON.stringify(C.SYL.map((e: any) => e.prereqs)), why).toBe(links); await C.doRedo(); expect(JSON.stringify(C.SYL.map((e: any) => e.prereqs)), why).toBe(now); drawn(why + ', redone')
      }
      C.toggleArrange(); await save()
      /* each ball pressed opens its own event, and its mark is its own */
      for (const n of names) { ballOf(n).dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 1, clientY: 1 })); expect(C.pop && C.pop.id, why).toBe(n); await C.popGrade('dco'); await settle() }
      expect(Object.keys(await marks()).sort(), why + ': a mark each').toEqual(names.slice().sort())
      await C.saveInfoFor(names[0], { name: 'typed on ' + seed }); await settle()
      /* the ball editor's Save with nothing touched changes no link */
      for (const n of names) { const b = JSON.stringify(C.byid[n].prereqs); C.openEdit(n); const no = await C.saveEdit({ text: C.byid[n].label || n, type: C.byid[n].type, num: '', crew: '', pre: '', links: C.byid[n].prereqs.join(', ') }); expect(no, why).toBeNull(); expect(JSON.stringify(C.byid[n].prereqs), why).toBe(b) }
      await save()
      /* one deleted, undone, redone, undone */
      const gone = r.of(names); canvas('move'); const all = JSON.stringify(bare(C.SYL)); C.openEdit(gone); await answer(() => C.deleteFromEditModal())
      expect(codes(), why).toEqual(names.filter(n => n !== gone)); drawn(why + ', one deleted'); await C.doUndo(); expect(JSON.stringify(bare(C.SYL)), why).toBe(all); drawn(why + ', back'); await C.doRedo(); drawn(why + ', gone again'); await C.doUndo(); C.toggleArrange(); await save()
      /* out, back in, opened again: the same chart, the same marks */
      await restart(); expect(C.curSylId(), why).toBe(s); drawn(why + ', opened again'); const places = balls().map(b => b.getAttribute('transform'))
      const f = await out(true); expect((await imp(f)).join('\n'), why).toMatch(/Brought in/); await restart(); drawn(why + ', brought back')
      expect(codes(), why).toEqual(names); expect(balls().map(b => b.getAttribute('transform')), why + ': each where it was').toEqual(places)
      for (const n of names) expect(C.gradeOf(C.active, n), why).toBe('dco')
      expect(C.infoFor(names[0]).name, why).toBe('typed on ' + seed)
    }
    expect(taken).toBeGreaterThan(SEEDS / 2); expect(turned).toBeGreaterThan(SEEDS / 12); expect(added).toBeGreaterThan(SEEDS / 3)
  }, 220_000)
})
