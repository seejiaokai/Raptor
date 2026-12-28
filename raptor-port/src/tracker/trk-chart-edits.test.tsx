// @vitest-environment jsdom
/* [TRK-LINE-LOSES-LINK] — EVERY CHART EDIT THERE IS, HELD TO ONE RULE (docs/ui-contracts.md, "The STORE is the record"):
   left without ✓ Save changes the chart comes back exactly as it was; saved, exactly as it looked; undone and saved,
   exactly as it was. The whole chart is compared — its events, its prerequisites and the drawing itself — so a half that
   is kept or dropped alone shows, whichever half it is. A new kind of chart edit gets a row here. On a small chart, so the
   file stays quick; the shipped charts' own cases are in trk-chart-halves.test.tsx. */
import { beforeEach, describe, expect, it } from 'vitest'
import { BOTH, C, addBall, arrange, ballOf, carry, chart, deleteBall, drag, draw, editLinks, editList, endHandle, leaveAndReturn, pair, pickLine, reset, said, save, smallChart, tap, tick, useTrackerChart, without } from './trk-chart-testkit'

useTrackerChart()
const P = 'ACG-05', K = 'ACG-07', Z = 'ACG-06'
/* an arrow the chart draws by itself from a prerequisite, no line drawn for it */
const arrow = () => document.querySelector('#flowSvg .edgehit')!

/* each starts from a chart holding one saved line P → K and one ball he has placed */
const EDITS: [string, () => Promise<unknown> | unknown][] = [
  ['a line drawn', () => draw(P, Z)],
  ['a line deleted', async () => { pickLine(P, K); await C.toolButtonClick('delball') }],
  ['a line\'s arrowhead turned', () => { pickLine(P, K); C.arrowClick() }],
  ['a line\'s end carried off its event', () => { carry(endHandle(P, K), 37, 53) }],
  ['a line bent', () => { pickLine(P, K, 'editlines'); const h = document.querySelector('#flowSvg .lvert'); expect(h, 'a corner to take hold of').toBeTruthy(); carry(h!, 21, 33) }],
  ['two crossing arrows merged', () => { arrange('merge'); const [a, b] = [...document.querySelectorAll('#flowSvg .edgehit')].map(e => (e as HTMLElement).dataset.k!); for (const k of [a, b]) tap([...document.querySelectorAll('#flowSvg .edgehit')].find(e => (e as HTMLElement).dataset.k === k)!) }],
  ['two events connected', () => { arrange('connect'); tap(ballOf(P)); tap(ballOf(Z)) }],
  ['an arrow deleted', async () => { arrange('delball'); tap(arrow()); await said(true) }],
  ['an arrow\'s head turned', () => { arrange('editlines'); tap(arrow()); C.arrowClick() }],
  ['an arrow bent', () => { arrange('editlines'); tap(arrow()); carry(document.querySelector('#flowSvg .linehandle')!, 31, 47) }],
  ['the letter size of every event', () => { arrange('move'); C.setFont(12) }],
  ['an event added', () => addBall('NEW-1')],
  ['an event deleted', () => deleteBall(K)],
  ['an event\'s prerequisites typed over', () => editLinks(K, [Z])],
  ['the events list edited', () => editList(without(K, P))],
  ['↺ Reset layout', reset],
]
describe('every chart edit waits whole for ✓ Save changes, and is kept whole by it', () => {
  beforeEach(async () => { await smallChart(); await drag(Z, 30, 45); await draw(P, K); expect(pair(P, K), 'the premise').toEqual(BOTH); await save() })
  it.each(EDITS)('%s, then the chart left without saving: exactly as it was', async (_n, edit) => {
    await leaveAndReturn()
    const was = chart()
    await edit(); await tick()
    expect(C.sylDirty, '✓ Save changes is offered').toBe(true)
    expect(chart(), 'the premise: the edit shows').not.toEqual(was)
    await leaveAndReturn()
    expect(chart()).toEqual(was)
  })
  it.each(EDITS)('%s and saved: exactly as it looked', async (_n, edit) => {
    await edit(); await tick()
    const now = chart()
    await save(); await leaveAndReturn()
    expect(chart()).toEqual(now)
  })
  it.each(EDITS)('%s, undone and saved: exactly as it was', async (_n, edit) => {
    await leaveAndReturn()
    const was = chart()
    await edit(); await tick()
    await C.doUndo()
    expect(chart(), 'on screen').toEqual(was)
    if (C.sylDirty) await save()
    await leaveAndReturn()
    expect(chart(), 'opened again').toEqual(was)
  })
})
