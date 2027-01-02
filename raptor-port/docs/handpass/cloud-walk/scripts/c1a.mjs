import { run } from './ev-lib.mjs'
import * as c from './c-lib.mjs'
await run([['c1a', 'P', async k => {
  await c.pub(k); await k.war(); await c.oil(k, 'oil-start')
  await c.campPH(k)
  await c.list(k, 'list')
  await k.press('odl-later', 800, 'later'); await c.state(k, 'after Later')
  await c.bell(k, 'bell-after-later'); await c.shutBell(k); await c.state(k, 'bell shut')
  await k.press('event-0-2026-07-24', 800, 'day-24'); await c.state(k, '24 tapped')
  await k.press('event-move-confirm', 1000, 'confirmed'); await c.state(k, '24 confirmed')
  await c.bell(k, 'bell-after-move'); await c.shutBell(k)
  await c.oil(k, 'oil-after-move')
  await c.undos(k, 7, 'a')
  await k.reload(); await k.war(); await k.pic('after-reload'); await c.state(k, 'reloaded'); await c.oil(k, 'oil-reload')
}], ['c1b', 'D', async k => {
  await c.pub(k); await c.campPH(k); await c.list(k, 'list')
  await k.press('[data-testid^="odl-row-"]:has-text("Cinder") [data-testid^="odl-yes-"]', 500, 'yes-cinder')
  await c.list(k); await k.press('odl-save', 900, 'answered'); await c.state(k, 'after Save')
  await c.bell(k, 'bell-part'); await c.shutBell(k); await c.state(k, 'bell shut')
  await k.press('event-0-2026-07-24', 1000, 'landed'); await c.state(k, '24 tapped'); await c.bell(k, 'bell-moved'); await c.shutBell(k)
  await c.oil(k, 'oil-moved')
  await c.undos(k, 4, 'b'); await c.undos(k, 4, 'b', 'redo'); await c.bell(k, 'bell-redone')
}], ['c1e1', 'D', async k => {
  await c.pub(k); await c.campPH(k, 'event-quick-1'); await k.pic('off-day'); await c.list(k); await c.bell(k, 'bell'); await c.shutBell(k)
  await k.press('event-0-2026-07-24', 1000, 'landed'); await c.state(k, 'landed'); await c.oil(k, 'oil')
}], ['c1e2', 'D', async k => {
  await c.pub(k); await c.campPH(k, 'event-quick-0', 18); await k.pic('ph-sat'); await c.list(k); await c.bell(k, 'bell'); await c.shutBell(k); await c.state(k, 'then')
}]])
