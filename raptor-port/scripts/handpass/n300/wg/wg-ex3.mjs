import * as W from './wg-lib.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
const snap = async n => { await W.shot(s, 'ex3-' + n); const v = await page.evaluate(() => [...document.querySelectorAll('input,textarea,select,button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.y > 100 && r.x > 300 && r.x < 1200 }).map(b => (b.id ? '#' + b.id : b.tagName) + '|' + (b.value || b.textContent).replace(/\s+/g, ' ').trim().slice(0, 25) + '|' + (b.getBoundingClientRect().x | 0) + ',' + (b.getBoundingClientRect().y | 0)).slice(0, 40)); say(n, JSON.stringify(v)) }
await pressAt(s, '#detailsBtn', 800); await snap('details')
await page.keyboard.press('Escape'); await sleep(500)
await pressAt(s, '#flexBtn', 800); await snap('flex')
await page.keyboard.press('Escape'); await sleep(500)
await pressAt(s, '#showAllBtn', 800); await snap('showall')
await W.state(s, 'st')
await W.done(s); await W.closeAll()
