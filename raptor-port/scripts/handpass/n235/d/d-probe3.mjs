// d-probe3 v1 - walker D: the bell panel's markup read once (jump142, Hunter - he has two lines), so the landing walk can find its lines
import { open, signIn, users, say, J, closeAll, done, pressAt, sleep } from './d-lib.mjs'
say('d-probe3 v1')
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s)
await pressAt(s, '#notifyBell', 700)
say('BELL', await P.evaluate(() => { const items = [...document.querySelectorAll('*')].filter(e => /Given View of 150/.test(e.textContent) && e.children.length < 6 && e.getBoundingClientRect().height > 1); const e = items.at(-1); let p = e; const chain = []; for (let i = 0; i < 6 && p; i++, p = p.parentElement) chain.push(p.tagName + '#' + p.id + '.' + String(p.className).replace(/\s+/g, '.') + (p.dataset && Object.keys(p.dataset).length ? JSON.stringify(p.dataset) : '')); return chain.join(' < ') }))
await done(s); await closeAll()
