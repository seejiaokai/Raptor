import * as W from './wg-lib.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
await pressAt(s, '#sylMenuBtn', 500); await pressAt(s, '#arrangeBtn', 1200)
await W.shot(s, 'ex6-0')
// drag ball ACG-03 from its middle by a short distance
const p0 = await page.evaluate(() => { const els = [...document.querySelectorAll('#board *')].filter(e => e.children.length === 0 && /^ACG-03$/.test(e.textContent.trim())); const e = els[0]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })
say('ACG-03 at', JSON.stringify(p0))
const x = p0 ? p0.x : 376, y = p0 ? p0.y : 455
await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 20, y + 10, { steps: 5 }); await page.mouse.move(x + 60, y + 20, { steps: 8 }); await page.mouse.up(); await sleep(800)
await W.shot(s, 'ex6-1-moved')
const v = await page.evaluate(() => [...document.querySelectorAll('#page-tracker button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (r.y < 180 || r.y > 880) }).map(b => (b.id ? '#' + b.id : '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30) + '|' + (b.getBoundingClientRect().x | 0) + ',' + (b.getBoundingClientRect().y | 0)))
say('bar', JSON.stringify(v))
await W.done(s); await W.closeAll()
