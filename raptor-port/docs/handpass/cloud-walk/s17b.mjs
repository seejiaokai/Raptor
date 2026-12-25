import * as L from './lib.mjs'
const w = process.argv[2]
L.begin('s17b-' + w)
await L.base()
const V = '#eWeek [data-itline="0|0|0"]'
if (w === 'side') await L.one('sideways inside a wave, narrow phone', async p => {
  await L.toDate(p, '2026-07-20'); await L.type(p, V, 'VL IN TIME 0500'); L.log('   caret', await L.caret(p))
  const find = () => p.evaluate(() => { for (const x of document.querySelectorAll('#eWeek .day[data-day="0"] *')) if (x.scrollWidth > x.clientWidth + 6 && /auto|scroll/.test(getComputedStyle(x).overflowX) && x.getClientRects().length && x.clientHeight > 40) { const r = x.getBoundingClientRect(); return { c: x.className, x: r.left, y: Math.round(r.top), h: Math.round(r.height), sl: Math.round(x.scrollLeft), max: x.scrollWidth - x.clientWidth } } return null })
  const a = await find(); L.log('   block', a); if (!a) { L.check(false, 'NOT WALKED: nothing scrolls sideways inside a wave here'); return } const y = Math.min(780, a.y + 70)
  await L.finger(p, L.across(240, -90, y, 9), { rest: 150 }); await p.waitForTimeout(700); const b = await find(); L.log('   after', b, await L.mon(p)); await L.pic(p, 'side'); L.check(b.sl > a.sl && await L.caret(p) === '0|0|0=VL IN TIME 0500' && await L.at(p, '#undoBtn').isDisabled() && /Jul 20/.test(await L.mon(p)), 'the block moved, the caret and words stayed, nothing saved', [a.sl, b.sl, await L.caret(p)])
}, { w: 320, h: 700 })
if (w === 'webkit') for (const n of ['cal', 'undo', 'logout', 'held']) await L.one('iPhone engine: ' + n, async p => {
  await L.toDate(p, '2026-07-20'); if (n === 'held') await L.tapInto(p, V); else await L.type(p, V, 'VL IN TIME 0500').catch(e => L.log(e.message)); L.log('   caret', await L.caret(p)); await L.pic(p, n + '-held')
  if (n === 'cal' || n === 'held') { await L.at(p, '#page-editsched .filt-cal, #page-editsched .wk-cal').tap(); await p.waitForTimeout(500); await L.at(p, '[data-testid="wcal-day-2026-07-13"]').tap(); await p.waitForTimeout(700); const d = await L.land(p, '13'); L.check(!d.length, 'one press each: 13 Jul as it was', d) }
  if (n === 'undo') { await L.at(p, '#undoBtn').tap({ force: true }); await p.waitForTimeout(500); L.log('   after Undo', (await L.lines(p))[0]) }
  if (n === 'logout') { await L.at(p, '#burger').tap(); await p.waitForTimeout(400); await L.at(p, '#drawerLogout').tap(); await p.waitForTimeout(600); L.check(await p.locator('#luser').isVisible(), 'one press signs out'); await L.login(p); await L.go(p, 'editsched') }
  await L.pic(p, n + '-pressed'); const r = await L.both(p, n, { reloadToo: n === 'cal' }); L.check(!r['13'].length && (n === 'held' ? !r['20'].length : n === 'undo' || r['20'][0].includes('VL IN TIME 05:00')), 'the right week alone', { 20: L.itOnly(r['20']), 13: r['13'] })
}, { engine: 'webkit' })
await L.closeAll()
