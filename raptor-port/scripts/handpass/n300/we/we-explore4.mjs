import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, allText } from './we-common.mjs'
const J = JSON.stringify
const s = await K.open('base'); const { page } = s
say('login text', J(await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 400))))
say('login buttons', J(await page.evaluate(() => [...document.querySelectorAll('button,a')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + ' ' + b.textContent.trim().slice(0, 30)))))
await K.shot(s, 'we-ex4-login')
await K.signIn(s, 'ad')
await K.users(s)
await pressAt(s, '#accFilter', 600)
say('filter panel', J(await page.evaluate(() => [...document.querySelectorAll('#page-admin button, #page-admin label, #page-admin select')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().y < 400).map(b => (b.id ? '#' + b.id : '') + ' ' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 25)).slice(0, 30))))
await K.shot(s, 'we-ex4-filter')
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
