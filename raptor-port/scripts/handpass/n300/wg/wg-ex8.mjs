import * as W from './wg-lib2.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
await pressAt(s, '#sylMenuBtn', 500); await pressAt(s, '#arrangeBtn', 1200)
await W.pressText(s, /^\+ Test$/, 'button', 900)
await W.shot(s, 'ex8-1-addtest')
say('fields', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('input,textarea,button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.x > 300 && r.x < 1180 && r.y > 200 }).map(b => b.tagName + '#' + b.id + '|' + (b.value || b.textContent).trim().slice(0, 25) + '|' + (b.getBoundingClientRect().x | 0) + ',' + (b.getBoundingClientRect().y | 0)).slice(0, 25))))
await page.keyboard.type('WGT1', { delay: 30 }); await W.pressText(s, /^OK$/, '#dlgModal button', 1200)
await W.shot(s, 'ex8-2-added')
say('bar', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#page-tracker button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (r.y < 240) }).map(b => (b.id ? '#' + b.id : '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))))
await W.state(s, 'st')
await W.pick(s, 149); await sleep(1200)
await W.shot(s, 'ex8-3-pick')
say('question', JSON.stringify(await W.qBox(s)))
await W.state(s, 'after pick')
await W.done(s); await W.closeAll()
