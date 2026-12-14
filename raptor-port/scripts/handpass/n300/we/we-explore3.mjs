import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, allText } from './we-common.mjs'
const J = JSON.stringify
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.users(s)
const btns = () => page.evaluate(() => [...document.querySelectorAll('#page-admin button, #page-admin summary, #page-admin [role=button]')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().height > 1).map(b => (b.id ? '#' + b.id : '') + ' ' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 26) + '@' + Math.round(b.getBoundingClientRect().y)).slice(0, 70))
say('USERS buttons', J(await btns()))
say('headings', J(await page.evaluate(() => [...document.querySelectorAll('#page-admin h2,#page-admin h3,#page-admin .acc-grp,#page-admin [id^=acc]')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || b.className.toString().slice(0, 20)) + ':' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)).slice(0, 40))))
await K.shot(s, 'we-ex3-users')
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
