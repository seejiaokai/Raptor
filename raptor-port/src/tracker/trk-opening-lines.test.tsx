// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED] A DRAWN LINE WITH ONE ODD VALUE STAYS, and no prerequisite is lost, in the whole app (31 Dec 26, split from
   trk-opening.test.tsx; the plan 2026-12-31-trk-three-mends-plan.md, (c)). */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { app, settle, trkDo, C } from '../test-support/msq-guard-testkit'
import { again, bringIn, loose, spoiltFile } from '../test-support/trk-spoilt-kit'
import { copy, chart, start, layKey, laid, mine } from '../test-support/trk-opening-kit'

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
    const dup = await mine('MINE TWO'); expect(C.curSylId()).toBe(dup); await again(); await cut('two'); expect(C.byid[q].prereqs, 'and on a copy').toEqual([p]); await save(); await act(async () => { await C.switchSyllabus(s) }); await settle()
    await cut('two'); expect(C.byid[q].prereqs).toEqual([p]); await act(async () => { await C.doUndo() }); await act(async () => { await C.doRedo() }); expect(C.byid[q].prereqs).toEqual([p]); await save()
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
    const was = await laid(s), third = C.SYL[2].id; await trkDo(() => C.toggleArrange()); await act(async () => { C.setTool('connect') })
    for (const id of [a, third]) await act(async () => { [...document.querySelectorAll('#flowSvg .ball')].find(x => (x as HTMLElement).dataset.id === id)!.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
    expect(C.byid[third].prereqs, 'joined by the two presses').toEqual([a]); await save(); await again()
    expect(C.byid[third].prereqs).toEqual([a]); for (const e of C.SYL) expect((await laid(s))[e.id], e.id).toEqual(was[e.id])
  }, 60_000)
})
