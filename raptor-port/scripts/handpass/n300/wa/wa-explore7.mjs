import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, allText } from './wa-common.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'editsched'); await sleep(900)
await pressText(s, 'Live working copy▾', 0, 600)
await pressText(s, '+ Alt Plan', 0, 1000)
await sleep(500)
await pressAt(s, '.planselbtn', 700)
await pressText(s, 'Manage plans', 0, 900)
await K.shot(s, 'x-plans3')
say('modal', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.modal input,.modal button,.modal textarea,.modal select')].filter(b => b.getBoundingClientRect().width > 1).map((b, i) => i + ' ' + b.tagName + '#' + b.id + '.' + String(b.className).slice(0, 20) + ' [' + (b.value ?? '') + '] ' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))))
say('st', JSON.stringify(await state(s)))
await K.done(s); await K.closeAll()
