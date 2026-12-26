// w2-p1 v1 - phone Inputs page as a member: what does the phone offer instead of the filter select (F12/A34 phone half)
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, J, vis, hit, press } from './w2-lib.mjs'
import { PHONE, P } from './w2-h.mjs'
say('w2-p1 v1 ' + P)
const s = await mk({ phone: true })
await signIn(s, 'us')
await go(s, 'inputs'); await sleep(1200)
await shot(s, 'p-in-0-land')
const ctls = () => s.page.evaluate(() => [...document.querySelectorAll('#page-inputs button, #page-inputs select, #page-inputs input, #page-inputs [role=tab]')].map(e => { const r = e.getBoundingClientRect(); return { t: e.tagName[0] + '#' + (e.id || '') + '|' + (e.textContent || e.value || e.placeholder || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40), vis: r.width > 1 && r.height > 1, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width) } }))
say('CTLS', J((await ctls()).filter(c => c.vis)))
say('HIDDEN', J((await ctls()).filter(c => !c.vis).map(c => c.t)))
say('TEXT', await s.page.evaluate(() => document.querySelector('#page-inputs').innerText.replace(/\s+/g, ' ').slice(0, 900)))
say('TOPBAR', await s.page.evaluate(() => [...document.querySelectorAll('#page-inputs .toolbar *, #page-inputs [class*=bar] *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1).slice(0, 30).map(e => e.tagName + '#' + e.id + '.' + (e.className+'').slice(0,20) + '|' + e.textContent.trim().slice(0, 30)).join(' ; ')))
await done(s); await closeAll()
