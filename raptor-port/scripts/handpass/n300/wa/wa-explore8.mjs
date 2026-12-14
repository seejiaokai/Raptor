import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, allText } from './wa-common.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'inputs'); await sleep(1000)
await page.evaluate(() => { const d = [...document.querySelectorAll('.ib-day')].filter(b => b.getBoundingClientRect().width > 1)[10]; d.setAttribute('data-wd', '1') })
await pressAt(s, '[data-wd="1"]', 900)
await pressAt(s, '#icAddPuck', 900)
await K.shot(s, 'x-note')
say('win', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.inputsday button,.inputsday input,.inputsday textarea,.inputsday select')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + (b.id ? '#' + b.id : '') + '.' + String(b.className).slice(0, 20) + ' [' + (b.value ?? '') + ']' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 24)))))
say('st', JSON.stringify(await state(s)))
await K.done(s); await K.closeAll()
