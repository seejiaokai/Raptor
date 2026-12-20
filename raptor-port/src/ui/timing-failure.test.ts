// @vitest-environment jsdom
/* A failed readout download must stop the stopwatch (chat 481, 20 Dec 26). */
import { expect, it, vi } from 'vitest'
import { setFrameForTest, setTimingOnForTest, timingMark, timingOn, timingSink } from './timing'

vi.mock('../boot', () => ({ bootApp: () => new Promise(() => {}) }))
vi.mock('./timingwindow', () => { throw new Error('download failed') })

it('a failed download discards earlier results and stops collecting', async () => {
  setTimingOnForTest(true)
  const frames: (() => void)[] = []
  setFrameForTest(f => frames.push(f), () => 100)
  document.body.innerHTML = '<section class="on" id="page-inputs"></section>'
  timingMark({ kind: 'page', page: 'inputs', t: 0 })
  await import('../main')
  await vi.dynamicImportSettled()
  for (let i = 0; i < 100; i++) {
    timingMark({ kind: 'page', page: 'inputs', t: 0 })
    while (frames.length) frames.shift()!()
  }
  const receive = vi.fn()
  timingSink(receive)
  expect(receive.mock.calls.length).toBe(0)
  expect(timingOn()).toBe(false)
})
