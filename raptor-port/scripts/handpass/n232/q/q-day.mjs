// q-day - the day passing for walker Q (the scenario list's rule: the test browser's clock moved to 00:00:01 of T+1 and
// the page brought to the front - a stand-in for a day passing, never a person's road). The context's clock is installed
// at the world's start (running from the real time). The clock is FAST-FORWARDED to 00:00:01 of T+1 (Playwright's
// clock.fastForward: the jump fires each timer that fell due, once - so the app's own midnight timer runs as on a device
// left open), with a second tab in front during the jump and the app's page brought back to the front after it. In
// headless WebKit a second tab does not hide the first (its visibility stays "visible", logged), so the wake the walk
// exercises is the app's midnight timer, not its "shown again" look.
import { sleep, say, TODAY, addDays } from './q-lib.mjs'
export const T1 = addDays(TODAY, 1)
export async function midnight(w, { hideFirst = true } = {}) {
  let other = null
  if (hideFirst) { other = await w.ctx.newPage(); await other.goto('about:blank'); await other.bringToFront(); await sleep(400) }
  const before = await w.page.evaluate(() => [document.visibilityState, new Date().toString()])
  const now = await w.page.evaluate(() => Date.now())
  const target = new Date(T1 + 'T00:00:01+08:00').getTime()
  await w.ctx.clock.fastForward(Math.max(1000, target - now))
  await w.ctx.clock.runFor(1500)
  if (other) { await w.page.bringToFront(); await sleep(300); await other.close() }
  await w.ctx.clock.runFor(2500)
  await sleep(800)
  const after = await w.page.evaluate(() => [document.visibilityState, new Date().toString()])
  say('  MIDNIGHT', JSON.stringify({ before, after }))
  return { before, after }
}
