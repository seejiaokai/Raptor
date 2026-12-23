import * as P from '../kr-p-lib.mjs'
import { say, sleep, tapAt, state, tapText } from './wa-pcommon.mjs'
const s = await P.open('base'); const { page } = s
await P.signIn(s, 'ad2')
await P.go(s, 'inputs'); await sleep(1000)
await P.shot(s, 'x10-inputs')
say('btns', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#page-inputs button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + '.' + String(b.className).slice(0, 14) + ':' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 14)).slice(0, 30))))
await page.evaluate(() => { const d = [...document.querySelectorAll('.ib-day')].filter(b => b.getBoundingClientRect().width > 1); window.__nd = d.length; d[10]?.setAttribute('data-wd', '1') })
say('days', await page.evaluate(() => window.__nd))
await tapAt(s, '[data-wd="1"]', 'x10-day', 900)
say('win', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.inputsday button,.inputsday input')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + '.' + String(b.className).slice(0, 14) + ':' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 14)))))
await P.done(s); await P.closeAll()
