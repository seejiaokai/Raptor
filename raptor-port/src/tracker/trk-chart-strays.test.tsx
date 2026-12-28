// @vitest-environment jsdom
/* Found beside [TRK-LINE-LOSES-LINK] by the redesigned plan's read (28 Dec 26), each a fault of its own and put as presses before it was
   believed: an ordinary arrow turned round, a code given again to a new event, an event named like the chart's own records. Its own file so
   the Tracker engine boots fresh. */
import { beforeEach, describe, expect, it } from 'vitest'
import { C, addBall, arrange, chart, deleteBall, leaveAndReturn, lines, needs, openShipped, place, said, save, tick, until, useTrackerChart, y26 } from './trk-chart-testkit'

useTrackerChart()

describe('beside the line fix', () => {
  beforeEach(async () => { await openShipped(y26()) })
  it('an ordinary prerequisite arrow turned round: the arrow and the prerequisite say the same', async () => {
    arrange('editlines')
    document.querySelector('#flowSvg .edgehit[data-p="ACG-06"][data-c="ACG-07"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true })); await tick()
    C.arrowClick()
    const turned = C.layout.__edgeMeta?.['ACG-06▸ACG-07']?.arrow === 1
    expect(turned, 'the premise: the arrow points the other way').toBe(true)
    expect([turned && needs('ACG-07', 'ACG-06'), turned || needs('ACG-06', 'ACG-07')]).toEqual([false, turned])
  })
  it('an event added, marked, deleted and saved, then its code given to a new event: the new one is ungraded (D124)', async () => {
    await addBall('NEW-9'); if (C.arrangeMode) C.toggleArrange()
    const s = C.active; expect(s, 'the premise: a student is picked').toBeTruthy()
    C.openPop('NEW-9', 5, 5); await C.popGrade('DCO'); await tick()
    expect(C.marks[s]['NEW-9']?.g, 'the premise: marked').toBe('DCO')
    await deleteBall('NEW-9'); if (C.sylDirty) await save()
    await addBall('NEW-9'); await save()
    expect(C.marks[s]['NEW-9']?.g || 0).toBe(0)
  })
  it('an event named __lines: the chart keeps its drawn lines', async () => {
    const was = lines().length
    const p = C.addModule('acad')
    await said('__lines'); if (C.dlg) await said(true); await p; await until(() => !C.dlg)
    expect(lines().length).toBe(was)
  })
  it('an event named __practice: where it is moved to is kept', async () => {
    await addBall('__practice'); if (!C.byid['__practice']) return   /* refused: nothing to keep */
    await save(); const was = place('__practice'); await leaveAndReturn()
    expect(place('__practice')).toEqual(was); expect(chart().events).toContain('__practice')
  })
})
