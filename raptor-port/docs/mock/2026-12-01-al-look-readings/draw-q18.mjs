/* [AL-LOOK] question 18 (2 Dec 26, chat 233) — the Scheduler Board's request box under the mouse, drawn on the real app.
   A leave filed after Monday went out, sent as AL2 (orange, the newest): the box with the mouse away, with the mouse on
   it as built (the whole box brightened — its orange line turns a lighter shade, near AL1's lemon), and with the mouse
   on it as proposed (only the box's own ground lightens; its words and line keep their colours). Three times the size.
   Settings: ALW_URL (the served build), ALW_OUT (the picture folder). Run from raptor-port/. */
import * as L from '../../../scripts/handpass/alw-lib.mjs'
import * as A from '../../../scripts/handpass/alw-r3a-lib.mjs'
import { createRequire } from 'node:module'
const require = createRequire(process.cwd() + '/package.json')
const { chromium } = require('@playwright/test')
console.log('draw-q18 v3')
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 1536, height: 864 }, deviceScaleFactor: 3 })
await ctx.clock.install({ time: new Date(L.CLOCK) })
const p = await ctx.newPage(); p.size = 'D'; p.errs = []; p.on('dialog', d => d.accept())
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
L.log('publish', await L.publishDay(p, 0))
/* AL1: a remark erased */
const rk = p.locator('#eWeek .day[data-day="0"] .txed[data-txt^="fr:0."]').filter({ hasText: /\S/ }).filter({ visible: true }).first()
await rk.click(); await p.keyboard.press('Control+A'); await p.keyboard.press('Backspace'); await p.mouse.click(1500, 840); await L.wait(p, 800)
L.log('AL1', await L.publishAL(p, 0))
/* AL2: a leave filed for Monday after it went out */
L.log('file', await A.fileOn(p, '2026-07-13', 'OL'))
await L.go(p, 'editsched'); await p.mouse.click(1500, 840); await L.wait(p, 600)
L.log('AL2', await L.publishAL(p, 0))
await L.openBoard(p, 0)
const pill = p.locator('#schedBoard button.sbi-ty.inpedit[data-alc]').filter({ visible: true }).first()
L.log('pill', await pill.count(), await pill.evaluate(e => [e.textContent.trim(), e.getAttribute('data-alc'), e.getAttribute('data-alo')]))
await pill.scrollIntoViewIfNeeded()
const shot = async name => { const r = await pill.boundingBox(); await p.screenshot({ path: `${L.OUT}/q18-${name}.png`, clip: { x: r.x - 70, y: r.y - 14, width: r.width + 230, height: r.height + 28 } }) }
await p.mouse.move(5, 500); await L.wait(p, 300); await shot('away')
const r = await pill.boundingBox()
await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await L.wait(p, 300); await shot('on-today')
await p.addStyleTag({ content: 'button.sbi-ty.inpedit:hover{filter:none !important;background-image:linear-gradient(rgba(255,255,255,.07),rgba(255,255,255,.07)) !important}' })
await p.mouse.move(5, 500); await L.wait(p, 200)
await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await L.wait(p, 300); await shot('on-proposed')
L.log('errors', p.errs)
await b.close()
