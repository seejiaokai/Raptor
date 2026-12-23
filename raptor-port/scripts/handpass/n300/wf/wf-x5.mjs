import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'leavewar'); await sleep(2500)
say('sel', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('select')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.dataset.testid || e.id) + ':' + [...e.options].map(o => o.text).join('/')))))
let base = new Set(await W.btns(s))
await W.pressText(s, 'JAN - DEC', 800)
await page.keyboard.press('Home'); await page.keyboard.press('Enter'); await sleep(900)
await K.shot(s, 'x5-newperiod')
say('after', (await W.btns(s)).filter(t => !base.has(t)).join(' | ').slice(0, 1200), JSON.stringify(await W.vals(s)))
await K.done(s); await K.closeAll()
