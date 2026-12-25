// Step 3, a control: a second In-time line with no time in it, the box left by a tap elsewhere and no change of week.
import * as L from './lib.mjs'
const c = await L.open({ state: process.env.STATE }); const { p } = c
try {
  await L.park(p, 6)
  await p.locator('#eWeek .day[data-day="6"]:not(.peek) [data-itadd]').first().tap(); await p.waitForTimeout(250)
  await L.type(c, L.box(p, '[data-itline="6|0|0"]', 6), 'VL IN TIME 1015')
  await p.keyboard.press('Shift+Enter'); await p.waitForTimeout(200); await p.keyboard.type('MASKS ON')
  await L.box(p, '[data-txt="dr:6.0.0.rmks"]', 6).tap(); await p.waitForTimeout(400)
  L.say('s3-join-control', null, 'no swipe: saved ' + JSON.stringify(await p.evaluate(() => window.DAYS[6].waves[0].intimes)), await L.pic(p, 's3-join-control'))
} finally { await c.b.close() }
