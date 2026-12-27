import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'inputs'); await sleep(1200); await W.pressText(s, '^List$', 900); await pressAt(s, '#inNew', 900)
await pressAt(s, '#inpEditPerson', 300); await page.keyboard.type('Grit'); await page.keyboard.press('Enter'); await sleep(400)
await pressAt(s, '#inpEditType', 300); await page.keyboard.type('Tra'); await page.keyboard.press('Enter'); await sleep(500)
await pressAt(s, '[data-testid="inpEdCal-day-2026-07-15"]', 400)
say('person', await page.evaluate(() => { const e = document.querySelector('#inpEditPerson'); return e.options[e.selectedIndex].text }))
let base = new Set(await W.btns(s))
await pressAt(s, '#inpEditSave', 1200); await K.shot(s, 'x18-after-add')
say('after add', (await W.btns(s)).filter(t => !base.has(t)).join(' | ').slice(0, 800), JSON.stringify(await W.state(s)))
await K.done(s); await K.closeAll()
