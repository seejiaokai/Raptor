// d-probe3 v1 - the Tracker's Edit chart layout: which element is a ball, and does a drag leave "unsaved flow edits"
import * as L from './d-lib.mjs'
import * as H from './d-help.mjs'
const { say, J } = L
say('d-probe3 v1')
const s = await H.fresh('hunter'); const P = s.page
await L.pick(s, '149'); await L.go(s, 'tracker'); await P.waitForTimeout(1500)
await P.locator('#sylMenuBtn').click(); await P.waitForTimeout(400)
await P.locator('#arrangeBtn').click(); await P.waitForTimeout(900)
const els = await P.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim() === 'ACG-02').map(e => { let p = e; const chain = []; for (let i = 0; i < 5 && p; i++) { chain.push(p.tagName + '.' + String(p.className?.baseVal ?? p.className).slice(0, 25) + (p.dataset?.id ? '[' + p.dataset.id + ']' : '')); p = p.parentElement } const r = e.getBoundingClientRect(); return { chain, box: [r.left, r.top, r.width, r.height] } }))
say('ACG-02 elements', J(els))
const b = els[0]?.box
if (b) {
  const x = b[0] + b[2] / 2, y = b[1] + b[3] / 2 - 18
  await P.mouse.move(x, y); await P.mouse.down(); for (let i = 1; i <= 10; i++) { await P.mouse.move(x + i * 9, y + i * 3); await P.waitForTimeout(20) } await P.waitForTimeout(90); await P.mouse.up(); await P.waitForTimeout(700)
}
const status = await P.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /saved|unsaved|Save changes/i.test(e.textContent) && e.getBoundingClientRect().height > 0).map(e => e.textContent.trim().slice(0, 80)))
say('status words', J(status))
await L.shot(s, 'x-probe3-after-drag', { x: 0, y: 0, w: 1536, h: 500 })
await s.ctx.close(); await L.closeAll()
