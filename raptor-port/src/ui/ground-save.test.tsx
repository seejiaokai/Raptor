// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { as, settle, type, useFriday } from '../test-support/waiting-doors'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { drawnGround } from '../engine/order'
import { CURWEEK } from '../engine/waves'
import { viewOfWeek } from '../engine/overlay'
import { initStore } from '../state/store'
import { HIST, histInit, histPush, undo } from '../state/history'
import { baseGroundDay, rederive } from '../state/holderbase'
import { Whiteboard } from '../storage/whiteboard'
import { wireRows, writeSeedRows } from '../state/persist'
import { setStoredRowProbe } from '../state/perms'

useMsqWorld(); useFriday()
const rows = (d: any) => drawnGround(d).map(x => String(x.row.src || x.row.rid))
beforeEach(async () => {
  for (const r of INPUTS as any[]) delete r.came
  for (const d of DAYS as any[]) for (const g of d.ground || []) delete g.arr
  initStore(); as('saber', 9); await settle(); histInit()
  expect(rows(DAYS[0]).length).toBeGreaterThan(3)
})

it('reading the week again adds nothing to it or to its saved base', () => {
  const before = JSON.stringify(DAYS)
  const days = JSON.parse(before), base = JSON.stringify([0, 1, 2, 3, 4, 5, 6].map(baseGroundDay))
  viewOfWeek(CURWEEK, days, { loaded: false, issued: () => null })
  expect(days.map(rows)).toEqual(DAYS.map(rows))
  rederive()
  expect(JSON.stringify([0, 1, 2, 3, 4, 5, 6].map(baseGroundDay))).toBe(base)
  expect(JSON.stringify(DAYS)).toBe(before)
})

it('the first save writes the lines on screen of exactly its day, in their order, and leaves one complete step', async () => {
  const wb = new Whiteboard()
  wireRows(wb); writeSeedRows(wb)
  try {
    const before = HIST.ix, was = DAYS[0].waves[0].formations[0].br, shown = rows(DAYS[0]), tuesday = JSON.stringify(baseGroundDay(1))
    await type('ff:0.0.0.br', '08:35')
    histPush()
    const key = wb.keys('weeks').find(k => k.endsWith('#0'))!
    expect(rows(JSON.parse(wb.get('weeks', key)!).d)).toEqual(shown)
    expect(rows(baseGroundDay(0))).toEqual(shown); expect(rows(DAYS[0])).toEqual(shown)
    expect(JSON.stringify(baseGroundDay(1))).toBe(tuesday)
    const steps = HIST.stack.slice(before + 1).map((s: string) => JSON.parse(s))
    expect(steps).toHaveLength(1)
    expect(rows(steps[0].d[0])).toEqual(shown)
    expect(steps.map((s: any) => s.d[0].waves[0].formations[0].br)).toEqual(['08:35'])
    undo()
    expect(DAYS[0].waves[0].formations[0].br).toBe(was)
  } finally { setStoredRowProbe(null) }
})
