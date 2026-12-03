// g-probe2 v1 - walker G: reads only. (1) the Leave War's controls for another year (Jan 27 cells); (2) 142's whole People
// list and the 142 fold from 149, to see who makes Admin -> Squadrons' "58" against Users' 57 + 3 on the old store.
import * as G from './g-lib.mjs'
const { say, sleep, J } = G
say('g-probe2 v1')
const s = await G.open('oldnone2')
const P = s.page
await G.signIn(s, 'ad')
await G.lw(s)
say('lw controls', await P.evaluate(() => [...document.querySelectorAll('button, [role="tab"], select')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.top < 260 }).map(e => (e.dataset.testid || e.id || '') + '"' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 30) + '"').join(' | ')))
say('month strip', await P.evaluate(() => document.querySelector('[data-testid="month-strip"]')?.textContent.replace(/\s+/g, ' ').trim()))
say('cells of casper', await P.evaluate(() => { const c = [...document.querySelectorAll('[data-testid^="cell-casper-"]')].map(e => e.dataset.testid.slice(12)); return [c.length, c[0], c.at(-1)] }))
await G.shot(s, '_probe2-lw-top', { x: 0, y: 0, w: 1536, h: 260 })
await G.users(s)
say('142 people rows', await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1 && !r.closest('#accOutList, #accInList, #accOtherList, #accViewList, #accArchList, [data-testid="acc-folds"]')).map(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() + ([...r.querySelectorAll('[data-testid^="po-tag-"], .od-po')].map(x => '<' + x.textContent.trim() + '>').join(''))).join(',')))
await G.pick(s, 149); await G.users(s)
const f = await G.openFold(s, 142); await sleep(600)
const fr = await G.foldRead(s, f)
say('142 fold from 149', fr.fold, J(Object.fromEntries(Object.entries(fr.parts).map(([k, v]) => [k, v.head + ' n=' + v.rows.length + ' ' + v.rows.filter(r => r.includes('<')).join(',')]))))
say('errs', s.errs)
await G.done(s); await G.closeAll()
