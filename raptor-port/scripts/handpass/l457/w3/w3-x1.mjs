// w3-x1 v1: explore Leave War as Saber
import { mk, done, closeAll, signIn, go, vis, sleep, say, J, shot, curPage } from './w3-lib.mjs'
say('w3-x1 v1')
const s = await mk({})
await signIn(s, 'ad')
await go(s, 'leavewar'); await sleep(1500)
say('page', await curPage(s))
await shot(s, 'x1-lw')
const t = await s.page.evaluate(() => document.querySelector('#page-leavewar')?.innerText.slice(0, 1500))
say(t)
const ids = await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar [data-testid]')].slice(0,60).map(e=>e.dataset.testid+'|'+e.tagName+'|'+(e.textContent||'').trim().slice(0,20)))
say(J(ids))
await done(s); await closeAll()
