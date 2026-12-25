import * as L from './lib.mjs'
const [w, tag = 'now'] = process.argv.slice(2)
L.begin(`s14b-${w}-${tag}`)
await L.base()
const V = '#eWeek [data-itline="0|0|0"]', H = p => p.locator('#eWeek .day[data-day="0"] .day-head').innerText().then(t => t.split(String.fromCharCode(10)).join(' '))
/* each: a list or a choice opened on Mon 20 Jul, the week swiped back, then its button pressed */
const run = (name, open, press) => L.one(name, async p => {
  await L.toDate(p, '2026-07-20'); await open(p); await p.waitForTimeout(500); await L.pic(p, 'open'); await L.swipe(p, 'back', { y: await p.evaluate(() => { for (let y = 780; y > 150; y -= 4) { const e = document.elementFromPoint(200, y); if (e && e.closest('#eWeek') && !e.closest('button,input,[contenteditable],[data-slot],[data-move],[data-txt],select') && document.elementFromPoint(90, y)?.closest('#eWeek') && ![...function* () { for (let x = e; x && x.id !== 'eWeek'; x = x.parentElement) yield x }()].some(x => x.scrollWidth > x.clientWidth + 2)) return y } return null }) ?? undefined })
  L.log('   on', await L.mon(p), 'list up', await p.locator('.stmenu').count()); await L.pic(p, 'crossed'); await press(p); await p.waitForTimeout(700); await L.pic(p, 'pressed')
  L.log('   now on', await L.mon(p)); const r = await L.both(p, 'x', { reloadToo: false }); L.check(!r['13'].length && /No changes/.test(r.h['13']), 'nothing written on the week of 13 Jul', { 13: r['13'], h13: r.h['13'], h20: r.h['20'] })
})
if (w === 'stores') await run('stores list', async p => { const c = L.at(p, '#eWeek [data-stcfg="0.0.0.0"]'); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await c.tap() }, async p => { const b = p.locator('.stmenu button', { hasText: 'TPOD' }).first(); if (await b.count()) await b.tap(); else L.log('   the list closed') })
if (w === 'plans') await run('plans list', async p => { await L.at(p, '#eWeek [data-planmenu="0"]').tap() }, async p => { const b = p.locator('[data-plandup]').first(); if (await b.count()) await b.tap(); else L.log('   the list closed') })
if (w === 'seat') await run('a seat chosen', async p => { const c = L.at(p, '#eWeek [data-fill="a:0.0.+"]'); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await c.tap(); await p.waitForTimeout(500); L.log('   chosen', await p.evaluate(() => JSON.stringify(window.ARM))); await L.at(p, '#rosTab').tap(); await p.waitForTimeout(500); L.log('   still chosen', await p.evaluate(() => JSON.stringify(window.ARM))) }, async p => { L.log('   chosen after the swipe', await p.evaluate(() => JSON.stringify(window.ARM))) ; await L.at(p, '#rosTab').tap(); await p.waitForTimeout(500); await L.pic(p, 'crew'); const m = p.locator('.eroster [data-person="slash"]').filter({ visible: true }).first(); if (await m.count()) await m.tap(); else L.log('   the crew list is not up'); await p.waitForTimeout(400); if (await p.locator('.eroster.open').count()) await L.at(p, '#rosTab').tap() })
if (w === 'wave') await L.one('+ Wave list on the board, swiped', async p => {
  await L.toDate(p, '2026-07-20'); await L.at(p, '#eWeek [data-sbday="0"]').tap(); await p.waitForTimeout(600); const day = () => p.evaluate(() => document.querySelector('#schedBoard').innerText.slice(0, 11).split(String.fromCharCode(10)).join(' '))
  const c = L.at(p, '#sbBoard [data-wvadd="0"]'); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await c.tap(); await p.waitForTimeout(500); await L.pic(p, 'open')
  await L.at(p, '#sbPrevDay').tap(); await p.waitForTimeout(900); L.log('   by the day-before button the board went to', await day(), 'list up', await p.locator('.wavemenu').count()); await L.pic(p, 'stepped')
  const f = p.locator('.wavemenu .wm-row button').first(); if (await f.count()) { await f.tap(); await p.waitForTimeout(600); L.log('   pressed Flying wave') } await L.at(p, '#sbDone').tap(); await p.waitForTimeout(500)
  const r = await L.both(p, 'x', { reloadToo: false }); L.check(!r['13'].length && /No changes/.test(r.h['13']), 'nothing written on the week of 13 Jul', { 13: r['13'].slice(0, 3), h13: r.h['13'], h20: r.h['20'] })
})
if (w === 'other') await L.one('two plans, the other one', async p => {
  await L.toDate(p, '2026-07-20'); await L.at(p, '#eWeek [data-planmenu="0"]').tap(); await p.waitForTimeout(400); await p.locator('[data-plandup]').first().tap(); await p.waitForTimeout(600)
  await L.type(p, V, 'VL IN TIME 0500'); await L.swipe(p, 'back'); await L.toDate(p, '2026-07-20'); L.log('   Plan B', (await L.lines(p))[0])
  await L.at(p, '#eWeek [data-planmenu="0"]').tap(); await p.waitForTimeout(400); await p.locator('[data-plansel]').first().tap(); await p.waitForTimeout(700); const l = await L.lines(p); L.log('   picked the other:', await H(p), l[0]); await L.pic(p, 'other'); L.check(l[0].includes('05:40H'), 'the other plan still says 05:40', l[0])
  const h = L.histOf(await L.changes(p, 'before')); await L.tapInto(p, V); L.log('   caret', await L.caret(p)); await L.swipe(p, 'back'); const d = await L.land(p, '13'); await L.toDate(p, '2026-07-20'); const l2 = await L.lines(p); L.check(!d.length && l2[0] === l[0] && L.histOf(await L.changes(p, 'after')) === h, 'held in it with nothing typed, swiped away: nothing written', [d, l2[0]])
  await L.at(p, '#eWeek [data-planmenu="0"]').tap(); await p.waitForTimeout(400); await p.locator('[data-plansel]').first().tap(); await p.waitForTimeout(700); L.log('   back to the first picked:', await H(p), (await L.lines(p))[0]); await L.reload(p); await L.toDate(p, '2026-07-20'); L.log('   after a reload', await H(p), (await L.lines(p))[0])
})
await L.closeAll()
