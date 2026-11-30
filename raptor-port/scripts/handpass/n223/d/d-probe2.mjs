// d-probe2 v1 - read the Tracker's chart-layout controls (U24) and Saber's bell (U30) as drawn
import * as L from './d-lib.mjs'
import * as H from './d-help.mjs'
const { say, J } = L
say('d-probe2 v1')
const s = await H.fresh('hunter')
const P = s.page
await L.pick(s, '149')
await L.go(s, 'tracker'); await P.waitForTimeout(1500)
const btns = await P.evaluate(() => [...document.querySelectorAll('button, [role="button"], select, input')].filter(b => b.getBoundingClientRect().height > 0).map(b => `${b.tagName}#${b.id}.${String(b.className).slice(0, 30)} "${(b.textContent || b.value || b.placeholder || '').trim().slice(0, 30)}" t=${b.title || ''}`).slice(0, 80))
say('tracker controls', J(btns))
await L.shot(s, 'x-probe-tracker')
await L.as(s, 'saber')
await L.hit(s, '#bellBtn, button[aria-label*="ell"], .bell', 700).catch(e => say('no bell button ' + e))
const bell = await P.evaluate(() => [...document.querySelectorAll('button, [role="button"], label, input')].filter(b => b.getBoundingClientRect().height > 0 && b.closest('[class*="bell"], #bellPanel, [id*="bell"]')).map(b => `${b.tagName}#${b.id}.${String(b.className).slice(0, 30)} "${(b.textContent || '').trim().slice(0, 60)}"`))
say('bell', J(bell))
await L.shot(s, 'x-probe-bell')
await s.ctx.close(); await L.closeAll()
