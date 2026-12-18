/* [AL-LOOK] round 3 (2 Dec 26, chat 233) — the host's look at walker A's C9 fix: a cancelled item keeps its red strike
   beside its amendment line. Publish Monday, cancel its first Common Programme item by the board's CX button, read and
   picture it on Edit Schedule and View-only Sched, waiting and once out — at three times the size, so the 1px strike
   and the line under the words can both be seen. Settings: ALW_URL, ALW_OUT, ALW_TAG. */
import * as L from './alw-lib.mjs'
import { createRequire } from 'node:module'
const require = createRequire(process.cwd() + '/package.json')
const { chromium } = require('@playwright/test')
console.log('alw-r3-host-c9 v3')
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 1536, height: 864 }, deviceScaleFactor: 3 })
await ctx.clock.install({ time: new Date(L.CLOCK) })
const p = await ctx.newPage(); p.size = 'D'; p.errs = []
p.on('pageerror', e => p.errs.push('PAGE ' + e.message))
p.on('dialog', d => d.accept())
const zoom = async (name, sel) => {
  const r = await p.locator(sel).first().boundingBox()
  if (r) await p.screenshot({ path: `${L.OUT}/h9-zoom-${name}.png`, clip: { x: r.x - 40, y: r.y - 10, width: r.width + 260, height: r.height + 20 } })
}
const read = sel => p.locator(sel).first().evaluate(e => { const s = getComputedStyle(e); return { text: e.textContent, line: s.textDecorationLine, style: s.textDecorationStyle, strike: s.backgroundImage } })
await L.signIn(p, 'ad', 'a')
await L.go(p, 'editsched')
L.log('publish', await L.publishDay(p, 0))
await L.openBoard(p, 0)
await p.locator('#schedBoard [data-pcx="0.0"]').first().click(); await L.wait(p, 400)
await p.locator('#cxSave').click(); await L.wait(p, 600)
await L.closeBoard(p)
const sel = '#eWeek .day[data-day="0"] [data-txt="ap:0.0.prog"]'
await p.locator(sel).scrollIntoViewIfNeeded()
L.log('waiting', await read(sel)); await zoom('week-waiting', sel)
L.log('AL1', await L.publishAL(p, 0))
await p.locator(sel).scrollIntoViewIfNeeded()
L.log('newest', await read(sel)); await zoom('week-newest', sel)
await L.go(p, 'viewsched')
const vsel = '#vWeek .day[data-day="0"] .cx'
L.log('view', await p.locator(vsel).count()); await zoom('view-newest', vsel)
L.log('errors', p.errs)
await b.close()
