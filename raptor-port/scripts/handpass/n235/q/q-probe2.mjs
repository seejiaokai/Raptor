// q-probe2 v1 - walker Q: the phone's drawer and top bar (links, the name badge, sign out), to aim J46/J47's taps
import { open, signIn, say, J, closeAll, done, sleep, tapAt, boxOf } from './q-lib.mjs'
say('q-probe2 v1')
const s = await open('jump142', { P: 'iP' })
await signIn(s, 'ad2')
const list = sel => s.page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().width > 1).map(e => `${e.tagName}${e.id ? '#' + e.id : ''}${e.className ? '.' + String(e.className).split(' ').join('.') : ''}${e.dataset.page ? '[page=' + e.dataset.page + ']' : ''}:${(e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40)}@${Math.round(e.getBoundingClientRect().top)}`), sel)
say('topbar', J(await list('.topbar button, .topbar a')))
await tapAt(s, '#burger', null, 700)
say('drawer', J(await list('#drawer button, #drawer a, #drawerNav a, #drawerNav button')))
await done(s); await closeAll()
