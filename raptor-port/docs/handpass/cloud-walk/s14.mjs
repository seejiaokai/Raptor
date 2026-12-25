import * as L from './lib.mjs'
const w = process.argv[2]
L.begin('s14-' + w)
await L.base()
const V = '#eWeek [data-itline="0|0|0"]'
const swipeBoard = async (p, y) => { await L.finger(p, L.across(80, 230, y)); await p.waitForTimeout(900) }
if (w === 'stores') await L.one('the stores list carried over', async p => {
  await L.toDate(p, '2026-07-20'); const c = L.at(p, '#eWeek [data-stcfg="0.0.0.0"]'); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await c.tap(); await p.waitForTimeout(500); await L.pic(p, 'open')
  const m = p.locator('.stmenu').first(); L.check(await m.isVisible(), 'the list is open', (await m.innerText().catch(() => '')).slice(0, 80)); const b = await m.boundingBox(); L.log('   at', b)
  await L.swipe(p, 'back'); L.log('   on', await L.mon(p), 'list still up', await m.count()); await L.pic(p, 'crossed')
  if (await m.count()) { await m.getByText('TPOD', { exact: true }).first().tap({ force: true }).catch(e => L.log('   could not press', e.message.slice(0, 80))); await p.waitForTimeout(500); await L.pic(p, 'pressed') }
  const r = await L.both(p, 'x'); L.log('   stores 13 Jul', await p.evaluate(() => 0)); L.check(!r['13'].length && /No changes/.test(r.h['13']), 'nothing written on 13 Jul', { 13: r['13'], h13: r.h['13'], h20: r.h['20'] })
})
if (w === 'wave') await L.one('the + Wave list carried over, on the board', async p => {
  await L.toDate(p, '2026-07-20'); await L.at(p, '#eWeek [data-sbday="0"]').tap(); await p.waitForTimeout(600); const c = L.at(p, '#sbBoard [data-wvadd="0"]'); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await c.tap(); await p.waitForTimeout(500); await L.pic(p, 'open'); const m = p.locator('.wavemenu').first(); L.check(await m.isVisible(), 'the list is open', (await m.innerText()).slice(0, 80)); const b = await m.boundingBox()
  const y = b.y > 400 ? 300 : 700; await swipeBoard(p, y); L.log('   board on', await p.evaluate(() => document.querySelector('#schedBoard')?.innerText.slice(0, 14).split(String.fromCharCode(10)).join(' ')), 'list still up', await m.count()); await L.pic(p, 'swiped')
  if (!(await m.count())) L.log('   the list closed'); else { await m.locator('.wm-row button').first().tap(); await p.waitForTimeout(600); await L.pic(p, 'pressed') }
  /* and by the day-before button */
  await L.at(p, '#sbDone').tap(); await p.waitForTimeout(500); const r = await L.both(p, 'x'); L.check(!r['13'].length && /No changes/.test(r.h['13']), 'nothing written on the week of 13 Jul', { 13: r['13'].slice(0, 4), h13: r.h['13'], h20: r.h['20'] })
})
if (w === 'plans') await L.one('two plans', async p => {
  await L.toDate(p, '2026-07-20'); const menu = async () => { await L.at(p, '#eWeek [data-sbday="0"]').tap(); await p.waitForTimeout(600); await L.at(p, '#schedBoard [data-planmenu="0"]').tap(); await p.waitForTimeout(400) }
  await menu(); await L.pic(p, 'menu'); await p.locator('[data-plandup]').first().tap(); await p.waitForTimeout(600); const name = await L.at(p, '#schedBoard [data-planmenu="0"]').innerText(); await L.at(p, '#sbDone').tap(); await p.waitForTimeout(500); L.log('   plan in use', name)
  await L.type(p, V, 'VL IN TIME 0500'); await L.pic(p, 'held'); await L.swipe(p, 'back'); let d = await L.land(p, '13'); L.check(!d.length, '13 Jul on landing as it was (no plan gained)', d)
  await L.toDate(p, '2026-07-20'); L.log('   20 Jul', (await L.lines(p))[0], await L.at(p, '#eWeek [data-planmenu="0"]').innerText()); await L.pic(p, 'in-use')
  /* the other plan looked at */
  await L.at(p, '#eWeek [data-planmenu="0"]').tap(); await p.waitForTimeout(400); await L.pic(p, 'plans'); const items = await p.evaluate(() => [...document.querySelectorAll('.planmenu *, .plansel *, [data-planpick], [data-planlook]')].filter(e => e.getClientRects().length && Object.keys(e.dataset).length).map(e => JSON.stringify({ ...e.dataset }) + e.innerText.slice(0, 30))); L.log('   list', items)
  await p.locator('.planmenu, .stmenu, [role=menu]').getByText('Live working copy', { exact: false }).first().tap().catch(e => L.log('   no such row', e.message.slice(0, 90))); await p.waitForTimeout(600); L.log('   now looking at', await L.at(p, '#eWeek [data-planmenu="0"]').innerText(), await L.lines(p)); await L.pic(p, 'other')
  const ln = p.locator('#eWeek .day[data-day="0"] .itline, #eWeek .day[data-day="0"] [class*="itl"]').first(); L.log('   its first line', await ln.innerText().catch(() => '-'), 'editable', await ln.getAttribute('contenteditable').catch(() => '-')); await ln.tap().catch(() => {}); await p.waitForTimeout(300); L.log('   caret after a tap', await L.caret(p)); await L.pic(p, 'other-tapped')
  const h = L.histOf(await L.changes(p, 'before')); await L.swipe(p, 'back'); d = await L.land(p, '13'); await L.toDate(p, '2026-07-20'); L.check(!d.length && L.histOf(await L.changes(p, 'after')) === h, 'swiping away from the other plan writes nothing', d)
  await L.toDate(p, '2026-07-13'); await L.pic(p, 'mon13'); L.log('   13 Jul plans button', await L.at(p, '#eWeek [data-planmenu="0"]').innerText()); L.log('   errors', p.errs)
})
await L.closeAll()
