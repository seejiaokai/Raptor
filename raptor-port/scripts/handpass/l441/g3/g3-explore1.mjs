// g3-explore1 v1 - look at the sign-in card and what a new sign-in offers
import { mk, done, closeAll, say, shot, sleep, vis } from './g3-lib.mjs'
say('g3-explore1 v1')
const s = await mk({})
await shot(s, 'x1-login')
const t = await s.page.evaluate(() => document.body.innerText.slice(0, 1500))
say(t)
say(await s.page.evaluate(() => [...document.querySelectorAll('button,input,a')].filter(e => e.offsetParent).map(e => e.tagName + '#' + e.id + '|' + (e.textContent || e.placeholder || '').trim().slice(0, 40)).join('\n')))
await done(s); await closeAll()
