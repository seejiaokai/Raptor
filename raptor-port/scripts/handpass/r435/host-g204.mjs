// host-g204 v1 (chat 435) — the host's reproduction of walker G2's FAIL G2-04: a second click about 31 px away at
// 650-950 ms decided a second line. The walker's clicks were single clicks (Playwright's mouse.click sends detail 1).
// This run sends the SAME click both ways: once as a single click (detail 1) and once as the browser counts a double
// (mouse down/up with clickCount 2 -> detail 2), to see which the guard refuses (plan §8: "a click the browser counts
// as a double is refused only within 32 px and one second").
import * as G from './g2-lib.mjs'
import * as L from '../r375/rr-lib.mjs'
const { sleep, say, row } = L
console.log('host-g204 v1')
L.lot('host-g204', 'host-g204 v1')
const s = await G.mk('d')
await G.openAppr(s)
await sleep(800)
for (const [count, gap] of [[1, 800], [2, 800], [2, 950], [1, 650], [2, 650]]) {
  const before = (await G.lines(s)).length
  const b = await G.lineBox(s, 0, 'approve')
  const [x, y] = G.center(b)
  await s.page.mouse.click(x, y)
  await sleep(gap)
  await s.page.mouse.move(x + 31, y)
  await s.page.mouse.down({ clickCount: count }); await s.page.mouse.up({ clickCount: count })
  await sleep(1300)
  const after = (await G.lines(s)).length
  row(`second click 31 px at ${gap} ms as detail ${count}`, 'RECORD', { before, after, decided: before - after })
}
await L.finish()
