import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, allText } from './we-common.mjs'
const J = JSON.stringify
const s = await K.open('base'); const { page } = s
await page.fill('#luser', 'mako'); await page.fill('#lpass', 'x')
await pressAt(s, '#loginForm button[type=submit]', 1500)
say('after mako', J(await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 500))), J(await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + ' ' + b.textContent.trim().slice(0, 30)))))
await K.shot(s, 'we-ex5-mako')
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
