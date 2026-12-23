// rr-c-probe v11 (walker C) — discovery: Inputs page, a new input on a day, several people
import * as C from './rr-c-lib.mjs'
const { sleep, say, press, shot } = C
console.log('rr-c-probe v11')
C.lot('probe-d', 'rr-c-probe v11')
const s = await C.newRun(C.DESK)
await C.signIn(s, 'ad')
await C.goTo(s, 'inputs'); await sleep(1200)
const vis = () => s.page.evaluate(() => [...document.querySelectorAll('button, input, select, textarea, [role=button]')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.top >= 0 && r.top < innerHeight && !b.closest('#topnav,.topbar') }).map(b => (b.dataset.testid || b.id || b.placeholder || b.getAttribute('aria-label') || '') + '|' + (b.textContent || b.value || '').trim().replace(/\s+/g, ' ').slice(0, 18)).slice(0, 70).join(' ; '))
say('inputs page:', await vis())
await C.pressText(s, /^List$/, 'i-list', 900)
say('list view:', await vis())
await C.finish()
