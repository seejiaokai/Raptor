import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'inputs'); await sleep(1200)
await pressAt(s, '#inMedBtn', 1200); await K.shot(s, 'x17-medical')
say('med text', await page.evaluate(() => document.querySelector('#page-inputs')?.textContent.replace(/\s+/g, ' ').slice(0, 900)))
await K.done(s); await K.closeAll()
