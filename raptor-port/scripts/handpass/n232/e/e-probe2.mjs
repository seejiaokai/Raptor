// e-probe2 - does the test browser report the page hidden and shown again (walker E, U5)? Tries: another tab in front;
// the window minimised and restored (CDP Browser.setWindowBounds). Reads document.visibilityState and counts the
// visibilitychange / focus events the page hears. Writes nothing to the app.
import { world, signIn, sleep, say, close, closeAll } from './e-lib.mjs'
import { st } from './e-more.mjs'
say('e-probe2 v1')
const w = await world({ phone: false, state: st('world') })
const p = w.page
try {
  await signIn(w, 'ad9')
  await p.evaluate(() => { window.__ev = []; document.addEventListener('visibilitychange', () => window.__ev.push('vis:' + document.visibilityState)); window.addEventListener('focus', () => window.__ev.push('focus')); window.addEventListener('pageshow', () => window.__ev.push('pageshow')) })
  const o = await w.ctx.newPage(); await o.goto('about:blank'); await o.bringToFront(); await sleep(300)
  const a = await p.evaluate(() => document.visibilityState); await p.bringToFront(); await sleep(300); await o.close()
  say('tab dance', a, JSON.stringify(await p.evaluate(() => window.__ev)))
  const s = await w.ctx.newCDPSession(p)
  const { windowId } = await s.send('Browser.getWindowForTarget')
  await s.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'minimized' } }); await sleep(400)
  const b = await p.evaluate(() => document.visibilityState)
  await s.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal' } }); await sleep(400)
  say('minimise', b, JSON.stringify(await p.evaluate(() => window.__ev)))
  await s.send('Emulation.setFocusEmulationEnabled', { enabled: false }).catch(e => say('focusemu', String(e)))
  await s.send('Page.setWebLifecycleState', { state: 'frozen' }).catch(e => say('freeze', String(e))); await sleep(300)
  await s.send('Page.setWebLifecycleState', { state: 'active' }).catch(e => say('active', String(e))); await sleep(300)
  say('lifecycle', JSON.stringify(await p.evaluate(() => window.__ev)))
} finally { await close(w); await closeAll() }
