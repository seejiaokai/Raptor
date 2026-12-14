// d-probe2 v1 - walker D: the top bar's controls and the Filter panel's words, read once (jump142, Hunter)
import { open, signIn, users, say, J, closeAll, done, pressAt, sleep } from './d-lib.mjs'
say('d-probe2 v1')
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s)
say('BAR', J(await P.evaluate(() => [...document.querySelectorAll('header button, .topbar button, header a, .topbar a')].filter(b => b.getBoundingClientRect().width > 1).map(b => `${b.id}|${b.className}|${(b.getAttribute('aria-label') || b.title || b.textContent).replace(/\s+/g, ' ').trim().slice(0, 40)}`))))
await pressAt(s, '#accFilter', 400)
say('FILTER', J(await P.evaluate(() => [...document.querySelectorAll('#accFilterPanel label, #accFilterPanel button, #accFilterPanel h5, #accFilterPanel legend')].map(e => e.tagName + ':' + e.textContent.replace(/\s+/g, ' ').trim()))))
await done(s); await closeAll()
