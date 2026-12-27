import * as W from './wg-lib.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
await pressAt(s, '#sylMenuBtn', 500)
await pressAt(s, '#arrangeBtn', 1200)
await W.shot(s, 'ex5-arrange')
const v = await page.evaluate(() => [...document.querySelectorAll('#page-tracker button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.y < 160 }).map(b => (b.id ? '#' + b.id : '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30) + '|' + (b.getBoundingClientRect().x | 0) + ',' + (b.getBoundingClientRect().y | 0)))
say('bar', JSON.stringify(v))
await W.state(s, 'st')
await W.done(s); await W.closeAll()
