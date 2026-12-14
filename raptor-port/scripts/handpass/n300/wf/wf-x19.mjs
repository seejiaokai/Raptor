import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
const T = id => `[data-testid="${id}"]`
await K.go(s, 'inputs'); await sleep(1200); await W.pressText(s, '^List$', 900); await pressAt(s, '#inNew', 900)
await pressAt(s, '#inpEditPerson', 300); await page.keyboard.type('Grit'); await page.keyboard.press('Enter'); await sleep(400)
await pressAt(s, '#inpEditType', 300); await page.keyboard.type('Tra'); await page.keyboard.press('Enter'); await sleep(500)
await pressAt(s, T('inpEdCal-day-2026-07-15'), 400); await pressAt(s, '#inpEditSave', 1200)
say('filed', await page.evaluate(() => document.querySelector('#page-inputs')?.textContent.includes('Grit')))
await K.go(s, 'leavewar'); await sleep(2300); await pressAt(s, T('settings-open'), 900); await W.pressText(s, '^Calendar', 900)
await W.pressText(s, '^\\+ Add', 900); await pressAt(s, T('hol-name'), 200); await page.keyboard.type('W30 hol', { delay: 20 })
for (let i = 0; i < 5; i++) await pressAt(s, T('holcal-prev'), 120)
say('holcal', await page.evaluate(() => document.querySelector('[data-testid="holcal-title"]')?.textContent))
await pressAt(s, T('holcal-day-2026-07-15'), 500); await K.shot(s, 'x19-holiday-form')
let base = new Set(await W.btns(s))
await pressAt(s, T('hol-save'), 1500); await K.shot(s, 'x19-after-save')
say('after save', (await W.btns(s)).filter(t => !base.has(t)).join(' | ').slice(0, 900))
await K.done(s); await K.closeAll()
