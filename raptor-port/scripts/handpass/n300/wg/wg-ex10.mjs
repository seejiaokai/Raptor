import * as W from './wg-lib2.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
say('edit', await W.makeChartEdit(s, 'WGT53'))
await W.go(s, 'inputs'); await sleep(900)
const g = await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.y < 130 && r.x > 1000 }).map(b => (b.id ? '#' + b.id : '') + '|' + (b.title || '') + '|' + b.textContent.trim().slice(0, 20) + '|' + (b.getBoundingClientRect().x | 0) + ',' + (b.getBoundingClientRect().y | 0)))
say('right buttons', JSON.stringify(g))
await W.shot(s, 'ex10-inputs')
await W.done(s); await W.closeAll()
