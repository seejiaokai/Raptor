// g3-explore2 v1 - an unknown sign-in: what does the app show
import { mk, done, closeAll, say, shot, sleep, vis, signIn } from './g3-lib.mjs'
say('g3-explore2 v1')
const s = await mk({})
await signIn(s, 'newbie', 'pw')
await shot(s, 'x2-newbie')
say(await s.page.evaluate(() => document.body.innerText.slice(0, 1500)))
say(await s.page.evaluate(() => [...document.querySelectorAll('button,input,select,a')].filter(e => e.offsetParent).map(e => e.tagName + '#' + e.id + '|' + (e.textContent || e.placeholder || e.value || '').trim().slice(0, 40)).join('\n')))
await done(s); await closeAll()
