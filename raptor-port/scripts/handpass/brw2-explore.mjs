/* [PLAN-BANNER-IN-USE] D3272 walk, walker W2 — exploration: the banner's markup and the board's floating windows, read only. */
process.env.ALW_URL ||= 'http://localhost:4197/'
process.env.ALW_OUT ||= 'docs/img/handpass/2026-12-04-banner-row/W2/explore'
const SCR = 'C:/Users/User/AppData/Local/Temp/claude/s/698995723786/scratchpad/w2'
process.env.TFB_LOG = SCR + '/explore.log'
process.env.TFB_RES = SCR + '/explore.jsonl'
const { mkdirSync, writeFileSync } = await import('node:fs')
mkdirSync(SCR, { recursive: true }); mkdirSync(process.env.ALW_OUT, { recursive: true })
const T = await import('./tf-walk-B-lib.mjs')
const { L, log } = T
console.log('brw2-explore v2')
const { b, p } = await L.world('D')
p._scen = 'ex'; p.size = 'D'
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
log('fixture', await T.fixtureAL2(p, 0))
log('look', await T.lookAt(p, 0, 'AL2'))
log('keyline', await L.keyLine(p, '#eWeek section.day[data-day="0"]'))
await p.screenshot({ path: process.env.ALW_OUT + '/week-full.png' })
log('back', await T.backLive(p, 0))
log('board', await L.openBoard(p, 0))
log('look board', await T.lookAt(p, 0, 'AL2'))
log('keyline board', await L.keyLine(p, '#schedBoard'))
const bh = await p.evaluate(() => { const e = document.querySelector('#schedBoard'); return e ? e.outerHTML : 'none' })
writeFileSync(SCR + '/board.html', bh)
const fl = await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { const cs = getComputedStyle(e); return (cs.position === 'fixed' || cs.position === 'absolute') && e.id }).map(e => { const r = e.getBoundingClientRect(); return e.id + ' ' + getComputedStyle(e).position + ' ' + [r.x, r.y, r.width, r.height].map(Math.round).join(',') + ' hidden=' + e.hidden }))
log('positioned', fl)
await p.screenshot({ path: process.env.ALW_OUT + '/board-full.png' })
await b.close()
