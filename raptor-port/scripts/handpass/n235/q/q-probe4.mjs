// q-probe4 v1 - walker Q: the bell's lines (Saber, cards) and Quals' add-person opener, to aim J45's roads at SE200
import { open, signIn, go, say, J, closeAll, done, sleep, tapAt, boxOf } from './q-lib.mjs'
say('q-probe4 v1')
const s = await open('cards', { P: 'SE200' }); const P = s.page
await signIn(s, 'ad')
await tapAt(s, '#notifyBell', null, 800)
say('bell', J(await P.evaluate(() => [...document.querySelectorAll('.bell-item, .notif, [data-bell], .bellpop li, .bellpop button, #bellPanel button, #bellPanel li')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.className + '|' + e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 90)).slice(0, 20))))
say('bell2', J(await P.evaluate(() => { const o = [...document.querySelectorAll('body > *, #shell > *')].filter(e => e.getBoundingClientRect().width > 1 && /bell|notif/i.test(e.id + e.className)); return o.map(e => e.id + '.' + e.className).slice(0, 6) })))
await P.keyboard.press('Escape'); await sleep(400)
await go(s, 'quals'); await sleep(800)
say('quals', J(await P.evaluate(() => [...document.querySelectorAll('#page-quals button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || '') + ':' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)).slice(0, 20))))
await done(s); await closeAll()
