// g2-probe3 v1 (walker G2) — approve one line and look at the note, counts, timing
import * as G from './g2-lib.mjs'
const { sleep, say, shot } = G
console.log('g2-probe3 v1')
G.lot('probe3', 'g2-probe3 v1')
const phone = process.argv.includes('--phone')
const s = await G.start(phone ? G.PHONE : G.DESK14)
say('counts0', await G.counts(s)); say('anchors0', await G.anchors(s)); say('scroll0', await G.scrollState(s))
const l0 = await G.lines(s); say('lines', l0.map(l => `${l.id}|${l.dates}|${l.top}|${l.h}`))
await shot(s, 'before')
const t0 = Date.now()
await G.tap(s, l0[1].a, 'dec1', 0)
for (const ms of [60, 150, 250, 400, 700]) { await sleep(ms - (Date.now() - t0 > ms ? 0 : 0)); }
say('note', await G.apprNote(s)); say('counts1', await G.counts(s)); say('anchors1', await G.anchors(s))
say('allTestids', await s.page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid).filter(t => !/^(cell|row|person|head|month|count-sets)/.test(t) && !/appr-(line|box|dates|approve|refuse|m-)/.test(t))))
say('noteText', await s.page.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.childElementCount === 0 && /^(Approved|Refused|Undid)/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 1).map(e => e.parentElement.outerHTML.slice(0, 300))))
await shot(s, 'after')
await G.finish()
