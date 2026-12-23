import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await pressAt(s, '#sqnMenuBtn', 700)
say('saber rows', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.sqm-row')].map(r => r.textContent.replace(/\s+/g, ' ').trim()))))
await K.shot(s, 'x6-saber-picker')
await page.keyboard.press('Escape')
await K.signOut(s); await K.signIn(s, 'ad2')
await pressAt(s, '#sqnMenuBtn', 700)
say('hunter rows', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.sqm-row')].map(r => r.textContent.replace(/\s+/g, ' ').trim()))))
await K.done(s); await K.closeAll()
