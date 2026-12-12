// g-probe4 v1 - walker G, G10 follow-up: the fresh practice data (no world laid). Where is Torch (seeded "posted out 13 Jan")
// on the Leave War, what does his saved posting hold (a READ of the store), and what does his posting sheet show.
import * as G from './g-lib.mjs'
const { say, sleep, TT, J } = G
say('g-probe4 v1')
const s = await G.open(null); await G.signIn(s, 'ad')
await G.lw(s)
say('torch profile', await s.page.evaluate(() => Object.keys(localStorage).filter(k => /profile:ignite$/.test(k)).map(k => k + ' ' + localStorage.getItem(k))))
say('periods', await s.page.evaluate(() => [...(document.querySelector('[data-testid="war-picker"]')?.options || [])].map(o => o.value + '=' + o.textContent)))
say('row in DOM', await s.page.evaluate(() => { const r = document.querySelector('[data-testid="person-ignite"]'); return r ? [r.textContent.trim(), r.getBoundingClientRect().width, r.getBoundingClientRect().top] : null }))
say('groups', await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="groupfold-"]')].map(e => e.textContent.replace(/\s+/g, ' ').trim()).join(' ; ')))
say('cells', await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="cell-ignite-"]')].length))
await G.shot(s, 'G10-3-seed-lw-top')
// his Users row opened
await G.users(s)
const sel = await s.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person="ignite"]')].find(r => r.getBoundingClientRect().height > 1); if (!r) return null; r.setAttribute('data-gtorch', '1'); return '.acc-row[data-gtorch="1"] .acc-tap' })
if (sel) { await G.bring(s, sel, 900); const b = await G.boxOf(s, '.acc-row[data-gtorch="1"]'); await G.shot(s, 'G10-4-seed-torch-users-row', b ? { x: 0, y: b.y - 6, w: 1536, h: Math.min(500, b.h + 12) } : null); say('torch row', await s.page.evaluate(() => document.querySelector('.acc-row[data-gtorch="1"]')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 400))) }
say('errs', s.errs)
await G.done(s); await G.closeAll()
