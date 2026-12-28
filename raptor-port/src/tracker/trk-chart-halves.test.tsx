// @vitest-environment jsdom
/* [TRK-LINE-LOSES-LINK], the plan's two first reads (28 Dec 26) — NO HALF OF A CHART EDIT IS EVER KEPT WITHOUT THE OTHER.
   trk-line-link.test.tsx holds the fault as it was filed; this file holds what the two readers of its plan found besides,
   each put as presses before it was believed (D4341). The "find" numbers are Astra's report's, "S" the Opus reader's; the
   check over every chart edit there is stands in trk-chart-edits.test.tsx, and find 8 (what follows a refused save, which
   nobody can meet until a man can be moved between squadrons) waits with [XFER]. Its own file so the Tracker engine boots
   fresh. */
import { beforeEach, describe, expect, it } from 'vitest'
import { BOTH, C, NEITHER, NOT_SAVED, addBall, allowSaves, arrange, at, ballOf, between, carry, chart, deleteBall, drag, draw, editLinks, editList, endHandle, freshCopy, leaveAndReturn, lines, links, needs, openShipped, ownId, pair, place, ptr, refuseSaves, reset, said, save, storedLayout, tick, until, useTrackerChart, without, y26 } from './trk-chart-testkit'

useTrackerChart()
const P = 'ACG-05', K = 'ACG-07', Z = 'ACG-06'
describe('a ball\'s own place: what a move and its Undo keep', () => {
  beforeEach(async () => { await openShipped(y26()) })
  it('find 1: the first move of a ball on a shipped chart, undone, the chart left: back where it began', async () => {
    const was = place(K)
    await drag(K, 40, 70); await C.doUndo()
    expect(place(K)).toEqual(was)
    await leaveAndReturn()
    expect(place(K)).toEqual(was)
  })
  it('S3: one ball moved, then all moved together and that undone, the chart left: only the first move is kept', async () => {
    await drag(Z, 0, 90)
    const z = place(Z), k = place(K)
    arrange('select'); C.selectAllClick()
    const b = ballOf(Z), to = (dx: number, dy: number) => at(z.x + dx, z.y + dy)
    b.dispatchEvent(ptr('pointerdown', ...to(0, 0))); b.dispatchEvent(ptr('pointermove', ...to(40, 60))); b.dispatchEvent(ptr('pointerup', ...to(40, 60))); await tick()
    expect(place(K), 'the premise: both moved').not.toEqual(k)
    await C.doUndo(); await leaveAndReturn()
    expect([place(Z), place(K)]).toEqual([z, k])
  })
  it('S3: a placed ball, ↺ Reset layout, the ball moved, one Undo, the chart left: where he had placed it', async () => {
    await freshCopy(); await drag(K, 40, 70)
    const mine = place(K)
    await reset(); await drag(K, 15, 95); await C.doUndo(); await leaveAndReturn()
    expect(place(K)).toEqual(mine)
  })
  it('S4: a ball dropped while ✓ Save changes is still reading keeps its new place', async () => {
    await freshCopy(); await deleteBall('ACG-03')
    const s = C.saveChangesClick(); await drag(K, 40, 70); const now = place(K); await s
    await leaveAndReturn()
    expect([!!C.byid['ACG-03'], place(K)]).toEqual([false, now])
  })
  it('S4: a line drawn while ✓ Save changes is still reading is saved, or still waits to be', async () => {
    await freshCopy(); await deleteBall('ACG-03')
    const s = C.saveChangesClick(); await draw(P, K); await s
    if (C.sylDirty) await save()
    await leaveAndReturn()
    expect(pair(P, K)).toEqual(BOTH)
  })
})

describe('a line\'s end or bend taken hold of', () => {
  beforeEach(async () => { await freshCopy(); await draw(P, K); expect(pair(P, K), 'the premise').toEqual(BOTH); await save() })
  it('find 2: the end carried off its event, undone and saved: joined again, its prerequisite kept through the next line', async () => {
    carry(endHandle(P, K), 37, 53)
    expect(needs(K, P), 'the premise: carried off, the prerequisite goes').toBe(false)
    await C.doUndo()
    expect(pair(P, K)).toEqual(BOTH)
    await save(); await leaveAndReturn()
    expect(pair(P, K)).toEqual(BOTH)
    await draw(P, Z)
    expect(needs(K, P)).toBe(true)
  })
  it('find 3: ✓ Save changes pressed with the end still in the other hand stores no loose end', async () => {
    C.setFont(12)
    const h = carry(endHandle(P, K), 37, 53, false, 'touch')
    document.body.dispatchEvent(ptr('pointerdown', 5, 5, 'touch', 8))
    await C.saveChangesClick()
    h.cancel()
    await leaveAndReturn()
    expect(pair(P, K)).toEqual(BOTH)
  })
  it('find 3: a chart picked with the end still in the hand: its late lift changes nothing on the next chart', async () => {
    const h = carry(endHandle(P, K), 37, 53, false)
    const go = C.switchSyllabus(y26()); if (C.dlg) await said(true); await go; await C.whenLoaded()
    const was = chart(), stored = storedLayout(y26())
    h.up(); await tick()
    expect(chart()).toEqual(was)
    expect(storedLayout(y26())).toBe(stored)
    expect(C.sylDirty).toBe(false)
  })
})

describe('find 4: a drawn line and its prerequisite, changed through the two editors', () => {
  beforeEach(async () => { await freshCopy(); await draw(P, K); expect(pair(P, K), 'the premise').toEqual(BOTH); await save() })
  it('the prerequisite taken out in the event\'s own window: no line left saying it stands', async () => {
    await editLinks(K, C.byid[K].prereqs.filter((p: string) => p !== P))
    expect(pair(P, K)).toEqual(NEITHER)
    await save(); await leaveAndReturn()
    expect(pair(P, K)).toEqual(NEITHER)
  })
  it('…and the next line drawn elsewhere does not bring it back', async () => {
    await editLinks(K, C.byid[K].prereqs.filter((p: string) => p !== P))
    await draw(P, Z)
    expect(needs(K, P)).toBe(false)
  })
  it('the prerequisite taken out in Edit events: no line left saying it stands', async () => {
    await editList(without(K, P))
    expect(pair(P, K)).toEqual(NEITHER)
  })
  it('the event taken out in Edit events: nothing of the chart still points at it', async () => {
    await editList(l => l.filter(e => e.id !== K).map(e => ({ ...e, prereqs: e.prereqs.filter((x: string) => x !== K) })))
    expect(lines().filter(l => l.a?.id === K || l.b?.id === K || [l.a?.p, l.a?.c, l.b?.p, l.b?.c].includes(K))).toEqual([])
    expect((C.layout.__derived || []).filter((k: string) => k.split('▸').includes(K))).toEqual([])
    expect(C.layout[K]).toBeUndefined()
  })
  it('a line that would make a loop is not left drawn with no prerequisite behind it', async () => {
    await draw(K, P)
    const back = lines().some(l => l.a?.id === K && l.b?.id === P)
    expect({ drawn: back, link: needs(P, K) }).toEqual({ drawn: false, link: false })
  })
})

describe('find 5: a ball\'s move refused', () => {
  beforeEach(async () => { await freshCopy() })
  it('the chart is as it was before the press, to the last bend; Redo is still offered; no empty step is left', async () => {
    await draw(P, K); await draw(P, Z); await C.doUndo()
    const was = chart(), drawn = JSON.stringify(lines())
    expect(C.canRedo(), 'the premise').toBe(true)
    refuseSaves(); await drag(K, 63, 88); expect(await said()).toBe(NOT_SAVED); allowSaves()
    expect(chart()).toEqual(was)
    expect(JSON.stringify(lines())).toBe(drawn)
    expect(C.canRedo()).toBe(true)
    await C.doUndo()
    expect(pair(P, K), 'one Undo takes the line back, not an empty step').toEqual(NEITHER)
  })
  it('S5: after ↺ Reset layout, a refused move brings back none of the places the Reset took', async () => {
    await drag(Z, 30, 45); await reset()
    const was = chart()
    refuseSaves(); await drag(K, 63, 88); expect(await said()).toBe(NOT_SAVED); allowSaves()
    expect(chart()).toEqual(was)
  })
})

describe('find 6, S2: a copy made after a Reset is the chart on screen', () => {
  it('the copy draws what the screen drew, and the chart it came from is as it was saved', async () => {
    await freshCopy(); await drag(Z, 30, 45); C.setFont(12); await draw(P, K); await save()
    await leaveAndReturn(); const before = chart()
    await reset()
    const now = chart(), from = ownId()
    const d = C.dupSyl(); await until(() => C.dlg); if (C.sylDirty) await said('__alt__'); await said('RESET COPY'); await d; await C.whenLoaded()
    expect(C.curSylName()).toBe('RESET COPY')
    expect(chart()).toEqual(now)
    await C.switchSyllabus(from); await C.whenLoaded()
    expect(chart()).toEqual(before)
  })
  it('Export after a Reset not saved: the file holds the chart as it was saved', async () => {
    await freshCopy(); await drag(Z, 30, 45); C.setFont(12); await draw(P, K); await save()
    const file = async () => JSON.stringify((await C.collectCharts([ownId()])).layouts[ownId()])
    const was = await file()
    await reset()
    expect(await file()).toBe(was)
  })
})

describe('find 7, S1: ↺ Reset layout on a chart the app ships', () => {
  beforeEach(async () => { await openShipped(y26()) })
  it('undone: exactly as it was', async () => {
    const was = chart(); await reset(); await C.doUndo()
    expect(chart()).toEqual(was)
    if (C.sylDirty) await save(); await leaveAndReturn()
    expect(chart()).toEqual(was)
  })
  it('saved: opened again it is what the Reset showed, letters, bends and arrows too; the next line drawn takes no other prerequisite', async () => {
    const had = links()
    await reset()
    const now = chart(); expect(links(), 'the Reset itself takes no prerequisite').toEqual(had)
    if (C.sylDirty) await save(); else { await drag(K, 1, 0); await C.doUndo(); await save() }
    await leaveAndReturn()
    expect(chart()).toEqual(now)
    await draw(P, K)
    expect(had.filter(k => !links().includes(k)), 'prerequisites lost').toEqual([])
  })
})

describe('what is never written: a chart nobody changed', () => {
  it('find 9: the letter size changed on an untouched shipped chart, undone, then ✓ Save changes: no stored layout nobody made', async () => {
    await openShipped(y26()); arrange('move')
    C.setFont(12); await C.doUndo(); if (C.sylDirty) await save()
    expect(storedLayout()).toBeNull()
  })
})

describe('find 11: "Revert edits only" and an event he had added', () => {
  it('the event\'s place goes with it: a later event given its code does not take that place', async () => {
    await openShipped(y26()); await addBall('NEW-9'); await save()
    await drag('NEW-9', 210, 330); const old = place('NEW-9')
    const d = C.delSyl(); await said('__alt__'); await d; await C.whenLoaded()
    expect(C.byid['NEW-9'], 'the premise: reverted').toBeUndefined()
    arrange('move'); await editList(l => [...l, { id: 'NEW-9', type: 'acad', phase: 'Custom', seq: 999, prereqs: [] }])
    expect(place('NEW-9')).not.toEqual(old)
  })
  it('the balls he moved stay where he put them; the shipped lines, bends and letters come back', async () => {
    await openShipped(y26()); const shipped = JSON.stringify(lines())
    await drag(K, 40, 70); const mine = place(K)
    C.setFont(12); await draw(P, Z); await save()
    const d = C.delSyl(); await said('__alt__'); await d; await C.whenLoaded()
    expect(place(K)).toEqual(mine)
    expect(C.currentFont()).toBe(8.5)
    expect(lines().map(l => l.id)).toEqual(JSON.parse(shipped).map((l: any) => l.id))
    expect(between(P, Z)).toEqual([])
  })
})
