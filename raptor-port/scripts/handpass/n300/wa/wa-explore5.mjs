import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, markText, pressText, state, allText } from './wa-common.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'admin'); await sleep(600)
await K.adminCat(s, 'Squadron config'); await sleep(600)
await pressAt(s, '#admDutyTpl', 900)
await K.shot(s, 'x-dutytpl')
say('inputs', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.modal input, .modal button, .modal select')].filter(b => b.getBoundingClientRect().width > 1).map((b, i) => i + ' ' + b.tagName + '#' + b.id + '.' + String(b.className).slice(0, 20) + ' [' + (b.value ?? '') + '] ' + b.textContent.trim().slice(0, 20)))))
say('state', JSON.stringify(await state(s)))
await K.done(s); await K.closeAll()
