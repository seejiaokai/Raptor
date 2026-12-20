/* The switch and the browser's records as the stopwatch first loads (chat 481, 19 Dec 26). */
import { afterEach, expect, it, vi } from 'vitest'
import type { TimingEvent } from './timing'

afterEach(() => { vi.unstubAllGlobals() })

async function load(search: string, records: Partial<Performance> = {}) {
  vi.resetModules()
  vi.stubGlobal('location', { search })
  vi.stubGlobal('performance', { now: () => 500, ...records })
  return import('./timing')
}

it('C8: only a parameter named timing switches it on', async () => {
  const { timingSwitch } = await load('')
  for (const s of ['', '?timings', '?Timing', '?x=timing', '?return=/help?timing', '?return=/help?timing=1&x=2']) {
    expect(timingSwitch(s), s).toBe(false)
  }
  for (const s of ['?timing', '?timing=1', '?x=1&timing', '?timing&timing=0', '?timing=false', '?timing=0', '?timing=', '?%74iming']) {
    expect(timingSwitch(s), s).toBe(true)
  }
})

function startup(t: typeof import('./timing')) {
  const got: TimingEvent[] = []
  t.timingSink(e => got.push(e))
  t.timingMark({ kind: 'boot', t: 500 })
  t.timingMark({ kind: 'first', t: 600, screen: 'signin' })
  return got
}

it('C20: brought forward before the app arrived, on load and on reset', async () => {
  const hidden = { name: 'hidden', startTime: 0 } as PerformanceEntry
  const visible = { name: 'visible', startTime: 400 } as PerformanceEntry
  const entries = [hidden, visible]
  const t = await load('?timing', { getEntriesByType: type => type === 'visibility-state' ? entries : [] })
  const behind = () => startup(t).map(e => 'behind' in e && e.behind)
  expect(behind()).toEqual([true, true])
  entries.shift()
  t.setTimingOnForTest(true)
  expect(behind()).toEqual([false, false])
  entries.unshift(hidden)
  t.setTimingOnForTest(true)
  expect(behind()).toEqual([true, true])
})

it('X3: only a switched-on load asks for 5000 download records', async () => {
  const setResourceTimingBufferSize = vi.fn()
  const getEntriesByType = vi.fn(() => [])
  await load('', { setResourceTimingBufferSize, getEntriesByType })
  expect(setResourceTimingBufferSize).not.toHaveBeenCalled()
  expect(getEntriesByType).not.toHaveBeenCalled()
  await load('?timing=0', { setResourceTimingBufferSize, getEntriesByType })
  expect(setResourceTimingBufferSize.mock.calls).toEqual([[5000]])
})

it('C20 and X3: absent or refused browser records do not stop a visible start', async () => {
  const refused = () => { throw new Error('unavailable') }
  for (const records of [{}, { getEntriesByType: refused, setResourceTimingBufferSize: refused }]) {
    const t = await load('?timing', records)
    expect(startup(t)).toEqual([{ kind: 'boot', t: 500 }, { kind: 'first', t: 600, screen: 'signin' }])
  }
})
