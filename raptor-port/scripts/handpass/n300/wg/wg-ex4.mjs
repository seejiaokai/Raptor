import * as W from './wg-lib.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
await pressAt(s, '#detailsBtn', 600)
await pressAt(s, '.chip.evchip, #page-tracker .flow-node', 10).catch(() => {})
// press the ST-01 ball on the chart (middle of ball at about 516,212 in details mode)
await page.mouse.click(516, 212); await sleep(900)
await W.shot(s, 'ex4-details-ball')
const v = await page.evaluate(() => [...document.querySelectorAll('input,textarea,select')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.y > 60 && r.y < 900 }).map(b => (b.id ? '#' + b.id : b.tagName) + '|' + b.type + '|' + (b.value || '').slice(0, 20)))
say('fields', JSON.stringify(v))
await W.state(s, 'st')
await W.done(s); await W.closeAll()
