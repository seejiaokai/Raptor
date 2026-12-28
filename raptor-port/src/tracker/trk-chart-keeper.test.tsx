// @vitest-environment jsdom
/* [TRK-LINE-LOSES-LINK], the redesigned plan's read (28 Dec 26) — AN EDIT TAKES ONLY THE PREREQUISITES IT NAMES. On the charts the app ships
   about half the drawn lines end on an arrow, so what one press takes away must never take what merely rested on it; a line with no
   arrowhead of its own is read by which end is higher, so moving a ball must not turn a prerequisite round; and ↺ Reset layout brings the
   app's own lines back (D4672). Each case works on a shipped chart, as shipped. Its own file so the Tracker engine boots fresh. */
import { beforeEach, describe, expect, it } from 'vitest'
import { C, addBall, arrange, ballOf, between, carry, chart, deleteBall, drag, draw, editLinks, editList, endHandle, leaveAndReturn, lines, links, needs, openShipped, picture, place, press, ptr, reset, save, tap, tick, useTrackerChart, y24, y26 } from './trk-chart-testkit'

useTrackerChart()
const P = 'ACG-05', K = 'ACG-07', NEW = P + '▸' + K
const naming = (id: string) => (k: string) => k.split('▸').includes(id)
/* what the list lost and gained, the drawn P▸K aside */
const change = (was: string[]) => { const now = links(); return { lost: was.filter(k => !now.includes(k)), came: now.filter(k => !was.includes(k) && k !== NEW) } }
/* a ball pressed with the tool in hand */
const hit = (id: string) => tap(ballOf(id))
const NOTHING = { lost: [], came: [] }

describe('an edit takes only the prerequisites it names', () => {
  beforeEach(async () => { await openShipped(y26()) })
  it('one prerequisite taken out in the event\'s window: the four lines that rested on its arrow keep theirs', async () => {
    const was = links(), rest = C.byid['TR(S)-1'].prereqs.filter((p: string) => p !== 'T-04')
    expect([needs('TR(S)-1', 'T-04'), rest.length > 1], 'the premise').toEqual([true, true])
    await editLinks('TR(S)-1', rest); await draw(P, K)
    expect(change(was)).toEqual({ lost: ['T-04▸TR(S)-1'], came: [] })
  })
  it('an event deleted, then a line drawn elsewhere: the prerequisites whose lines rested on its arrow stand', async () => {
    const was = links().filter((k: string) => !naming('T-04')(k))
    await deleteBall('T-04'); await draw(P, K)
    expect(change(was)).toEqual(NOTHING)
  })
  it('an event moved below the one its line leads to, then a line drawn elsewhere: no prerequisite turns round', async () => {
    const was = links()
    await drag('AVI-02', 0, 31); await draw(P, K)
    expect(change(was)).toEqual(NOTHING)
  })
  it('the same move, then the letter size, then ✓ Save changes: no prerequisite turns round', async () => {
    const was = links()
    await drag('AVI-01', 0, 60); arrange('move'); C.setFont(12); await save()
    expect(change(was)).toEqual(NOTHING)
  })
  it('AVI-06 moved level with the event below it, the chart opened again, a line drawn elsewhere: no prerequisite turns round', async () => {
    const was = links()
    await drag('AVI-06', 0, 100); await leaveAndReturn(); await draw(P, K)
    expect(change(was)).toEqual(NOTHING)
  })
  it('ACG-01 deleted, then a line drawn elsewhere: ACG-02 still needs ST-02', async () => {
    expect([...C.byid['ACG-02'].prereqs].sort(), 'the premise').toEqual(['ACG-01', 'ST-02'])
    await deleteBall('ACG-01'); await draw(P, K)
    expect(C.byid['ACG-02'].prereqs).toEqual(['ST-02'])
  })
  it('an event taken out in Edit events, its name left in the others\' lists: no prerequisite names an event that is gone', async () => {
    await editList(l => l.filter(e => e.id !== 'ACG-06')); await save()
    expect(links().filter(naming('ACG-06'))).toEqual([])
  })
  it('the same move, then an event added: it is added, and nothing else changes', async () => {
    const was = links()
    await drag('AVI-02', 0, 31); await addBall('NEW-9')
    expect(C.byid['NEW-9']).toBeTruthy()
    expect(change(was)).toEqual(NOTHING)
  })
})

describe('looking at a chart changes nothing', () => {
  it('a ball moved aside and that undone: every line is drawn as it was', async () => {
    await openShipped(y26()); const was = picture()
    await drag('ST-02', 70, 115); picture(); await C.doUndo()
    expect(picture()).toBe(was)
  })
  it('the letter size changed while a line\'s end is in the other hand, the end let go, both undone: the chart as it was', async () => {
    await openShipped(y26()); await draw(P, K); await save(); const was = chart()
    const held = carry(endHandle(P, K), 60, 90, false)
    C.setFont(12); held.up(); await tick()
    for (let i = 0; i < 4 && C.canUndo(); i++) await C.doUndo()
    expect(chart()).toEqual(was)
  })
})

describe('what is picked, once it is gone', () => {
  it('Connect begun on one chart, another chart opened, an event pressed there: nothing is joined to an event it has not got', async () => {
    await openShipped(y26())
    expect(C.byid['AAM-12'], 'the premise').toBeTruthy()
    arrange('connect'); hit('AAM-12')
    await C.switchSyllabus(y24()); await C.whenLoaded()
    expect(C.byid['AAM-12'], 'the premise: not on 2024').toBeUndefined()
    if (!C.arrangeMode || C.tool !== 'connect') return   /* the tool put away with the chart: nothing half-begun is left */
    hit('ACG-07'); await tick()
    expect(links().filter(naming('AAM-12'))).toEqual([])
  })
  it('a line drawn and undone, then the Delete button: the Delete tool comes on', async () => {
    await openShipped(y26()); arrange('line'); const a = place(P), b = place(K); press(a.x + 29, a.y); press(b.x - 29, b.y)
    expect(between(P, K).length, 'the premise: drawn').toBe(1)
    await C.doUndo()
    expect(between(P, K), 'the premise: undone').toEqual([])
    C.toolButtonClick('delball')
    expect(C.tool).toBe('delball')
  })
})

describe('D4672: ↺ Reset layout on a chart the app ships', () => {
  beforeEach(async () => { await openShipped(y26()) })
  const shape = () => lines().map((l: any) => l.id).sort()
  /* an app line picked by a press on it */
  const pick = (id: string, tool = 'line') => { arrange(tool); document.querySelector('#flowSvg .linehit[data-lid="' + id + '"]')!.dispatchEvent(ptr('pointerdown', 1, 1)) }
  it('the app\'s own lines come back at once and only the added line goes; its prerequisite stays', async () => {
    const was = shape(); expect(was.length).toBe(82)
    await draw(P, K); await reset()
    expect(shape()).toEqual(was)
    expect(needs(K, P)).toBe(true)
  })
  it('an app line deleted comes back with its prerequisite', async () => {
    const L = lines().find((l: any) => l.a?.t === 'ball' && l.b?.t === 'ball' && C.byid[l.b.id].prereqs.includes(l.a.id))!
    const [p, c] = [L.a.id, L.b.id]
    pick(L.id); C.toolButtonClick('delball')
    expect(needs(c, p), 'the premise: gone with its line').toBe(false)
    await reset()
    expect([shape().includes(L.id), needs(c, p)]).toEqual([true, true])
  })
  it('an app line turned round comes back the way the app drew it, its prerequisite the right way', async () => {
    const was = links(), before = shape()
    expect(needs('T-05', 'OPS-04'), 'the premise').toBe(true)
    pick(lines().find((l: any) => l.a?.id === 'OPS-04').id); C.arrowClick()
    expect(needs('T-05', 'OPS-04'), 'the premise: turned').toBe(false)
    await reset()
    expect(shape()).toEqual(before)
    expect(links()).toEqual(was)
  })
  it('an app line deleted, its two events joined again by hand, Reset, the app line deleted: what he joined by hand stays', async () => {
    const own = () => lines().find((l: any) => l.a?.id === 'OPS-04').id
    pick(own()); C.toolButtonClick('delball')
    expect(needs('T-05', 'OPS-04'), 'the premise: gone with its line').toBe(false)
    arrange('connect'); hit('OPS-04'); hit('T-05')
    expect(needs('T-05', 'OPS-04'), 'the premise: joined by hand').toBe(true)
    await reset(); pick(own()); C.toolButtonClick('delball')
    expect(needs('T-05', 'OPS-04')).toBe(true)
  })
  it('Reset saved, the letter size changed, an event moved, Reset again and saved: opened again, the event is on the map\'s place', async () => {
    const at0 = place(K)
    await reset(); if (C.sylDirty) await save(); await leaveAndReturn()
    arrange('move'); C.setFont(12); await drag(K, 70, 172); await reset(); if (C.sylDirty) await save()
    await leaveAndReturn()
    expect(place(K)).toEqual(at0)
  })
  it('pressed on a chart nobody changed: nothing to save', async () => {
    await reset()
    expect(C.sylDirty).toBe(false)
  })
})
