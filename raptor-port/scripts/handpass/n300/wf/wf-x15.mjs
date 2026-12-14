import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'inputs'); await sleep(1200)
await W.pressText(s, '^List$', 900)
await pressAt(s, '#inNew', 900)
say('type opts', JSON.stringify(await page.evaluate(() => [...document.querySelector('#inpEditType').options].map(o => o.text))))
await pressAt(s, '#inpEditType', 300); await page.keyboard.type('Tra'); await page.keyboard.press('Enter'); await sleep(500)
say('type now', await page.evaluate(() => { const e = document.querySelector('#inpEditType'); return e.options[e.selectedIndex].text }))
await pressAt(s, '[data-testid="inpEdCal-next"]', 150)
say('cal', await page.evaluate(() => document.querySelector('[data-testid="inpEdCal-title"]').textContent))
await K.shot(s, 'x15-training')
await K.done(s); await K.closeAll()
