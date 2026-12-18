import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f7 v1')
L.SIZES.D.opts.deviceScaleFactor = 3
const { b, p } = await L.world('D')
await A.stage(p, 0)
await L.openBoard(p, 0); await L.wait(p, 500)
const areas = await p.evaluate(() => [...document.querySelectorAll('#schedBoard [data-area]')].filter(e => e.getBoundingClientRect().width > 0).slice(0, 8).map(e => ({ tag: e.tagName, cls: String(e.className).slice(0, 30), area: e.getAttribute('data-area'), t: (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.textContent).trim().slice(0, 20), box: [e.getBoundingClientRect().x, e.getBoundingClientRect().y, e.getBoundingClientRect().width, e.getBoundingClientRect().height].map(Math.round) })))
R.out('board areas', areas)
const A1 = `#schedBoard [data-area="${areas[0].area}"]`
const A2 = `#schedBoard [data-area="${areas[1].area}"]`
const rd = sel => p.locator(sel).filter({ visible: true }).first().evaluate(e => { const s = getComputedStyle(e), a = getComputedStyle(e, '::after'); return { val: e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.textContent, aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), line: s.textDecorationLine, style: s.textDecorationStyle, thick: s.textDecorationThickness, dcol: s.textDecorationColor, bgi: s.backgroundImage.slice(0, 160), bgs: s.backgroundSize, shadow: s.boxShadow.slice(0, 80), after: a.content === 'none' ? '' : a.content } })
R.out('A1 before', await rd(A1)); R.out('A2 before', await rd(A2))
// clear area 1 by its keys
const el1 = p.locator(A1).filter({ visible: true }).first(); await el1.scrollIntoViewIfNeeded(); await el1.click(); await L.wait(p, 200)
await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); await L.wait(p, 200)
// change (not empty) area 2
const el2 = p.locator(A2).filter({ visible: true }).first(); await el2.click(); await L.wait(p, 200)
await p.keyboard.press('Control+A'); await p.keyboard.type('NEWAREA'); await L.wait(p, 200)
await p.mouse.click(2, 400); await L.wait(p, 900)
R.out('A1 waiting (emptied)', await rd(A1)); R.out('A2 waiting (changed)', await rd(A2))
const wrap = `#schedBoard :is(.sb-line, .sb-wave, .sb-form):has(${A1.replace('#schedBoard ', '')})`
R.out('pic', await R.zoom(p, 'f7-waiting-A1', A1, 12, 60)); R.out('pic', await R.zoom(p, 'f7-waiting-A2', A2, 12, 60))
await L.closeBoard(p); await A.away(p)
R.out('AL1', await L.publishAL(p, 0)); await A.away(p)
await L.openBoard(p, 0); await L.wait(p, 500)
R.out('A1 newest (emptied)', await rd(A1)); R.out('A2 newest (changed)', await rd(A2))
R.out('pic', await R.zoom(p, 'f7-newest-A1', A1, 12, 60)); R.out('pic', await R.zoom(p, 'f7-newest-A2', A2, 12, 60))
await L.closeBoard(p)
R.out('errors', p.errs)
await b.close()
