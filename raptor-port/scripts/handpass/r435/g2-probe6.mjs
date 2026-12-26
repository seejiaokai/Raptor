// g2-probe6 v1 (walker G2) — outline after Undo, a blocking cause, the grid view reached by the dates
import * as G from './g2-lib.mjs'
const { sleep, say, shot, press } = G
console.log('g2-probe6 v1')
G.lot('probe6', 'g2-probe6 v1')
const phone = process.argv.includes('--phone')
const s = await G.start(phone ? G.PHONE : G.DESK14)
/* a) outline */
const ls = await G.lines(s)
await G.tap(s, ls[0].a, null, 0); await sleep(900)
const u = (await G.apprNote(s)).find(n => n.id === 'appr-note-undo'); await G.tap(s, u, 'undo', 120)
say('restored line', await s.page.evaluate(() => { const e = document.querySelector('[data-testid^="appr-line-"]'); const cs = getComputedStyle(e); return { cls: e.className, outline: cs.outline, shadow: cs.boxShadow, bg: cs.backgroundColor, kids: [...e.children].map(c => c.className + '|' + getComputedStyle(c).outline + '|' + getComputedStyle(c).boxShadow) } }))
await sleep(1500)
say('restored line later', await s.page.evaluate(() => { const e = document.querySelector('[data-testid^="appr-line-"]'); const cs = getComputedStyle(e); return { cls: e.className, outline: cs.outline, shadow: cs.boxShadow } }))
/* c) dates -> grid */
await sleep(500)
const l2 = await G.lines(s)
await G.tap(s, l2[2].d, 'dates', 1200)
say('grid view buttons', await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar button, #page-leavewar [data-testid]')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim().slice(0, 20)).filter(t => !/^(cell|row|person|head|month|count-sets|grid-|counter)/.test(t) && t.length > 2).slice(0, 40)))
say('slim', await s.page.evaluate(() => [...document.querySelectorAll('[class*="slim"], [data-testid*="slim"], [data-testid*="back"], [data-testid*="bar"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.dataset.testid || e.className) + '|' + e.textContent.trim().slice(0, 60))))
await shot(s, 'grid')
await G.finish()
