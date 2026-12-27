import * as W from './wg-lib2.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
await pressAt(s, '#roleBadge', 1000)
say('badge', await page.evaluate(() => document.getElementById('roleBadge')?.textContent.trim()))
await pressAt(s, '#sylMenuBtn', 700)
await W.shot(s, 'ex9-member-pencil')
say('menu', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#page-tracker button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.y > 95 && r.y < 340 && r.x < 700 }).map(b => (b.id ? '#' + b.id : '') + '|' + b.textContent.trim().slice(0, 30)))))
await W.done(s); await W.closeAll()
