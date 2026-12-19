// @vitest-environment jsdom
/* Other downloads arriving during a page's wait inflated its figure (chat 481, 19 Dec 26). */
import { afterEach, expect, it, vi } from 'vitest'
import { setFrameForTest, setTimingOnForTest, timingMark, timingSink, type TimingEvent } from './timing'

afterEach(() => {
  setTimingOnForTest(false)
  setFrameForTest(null, null)
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

it.each([
  ['tracker', 'TrackerPage', 'LeaveWarPage'],
  ['leavewar', 'LeaveWarPage', 'TrackerPage'],
])('C33: only %s files from this site count during its wait', (page, own, other) => {
  const base = location.origin + '/talon/assets/'
  const file = (name: string, transferSize = 800, startTime = 20, responseEnd = 80) =>
    ({ name, transferSize, encodedBodySize: transferSize - 300, startTime, responseEnd })
  const entries = [
    file(base + own + '-a_B.js?v=2', 5300, 5), // already on the way
    file(base + own + '-x-y.css', 700),
    file(base + own + '-early.js', 800, 1, 9),
    file(base + own + '-later.css', 800, 101, 150),
    file(base + other + '-a.js'),
    file(base + 'index-b.js'),
    file(base + 'undo-bridge-c.css'),
    file(base + 'timingwindow-x.js'),
    file(base + 'other.js?name=/' + own + '-fake.js'),
    file('https://elsewhere.example/assets/' + own + '-a.js'),
    file('https://elsewhere.example/style.css'),
    file('bad address.js'),
  ]
  vi.stubGlobal('performance', { getEntriesByType: (type: string) => type === 'resource' ? entries : [] })
  document.body.innerHTML = `<section class="on" id="page-${page}"><div id="board"><svg></svg></div></section>`
  const frames: (() => void)[] = []
  const got: TimingEvent[] = []
  setTimingOnForTest(true)
  setFrameForTest(f => frames.push(f), () => 100)
  timingSink(e => got.push(e))
  timingMark({ kind: 'page', page, t: 10 })
  for (let i = 0; i < 3; i++) frames.shift()?.()
  expect(got.flatMap(e => e.kind === 'page' ? [e.downloaded] : [])).toEqual([6000])
})
