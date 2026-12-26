// Step 9: warnings pressed in the day's list, a warning hidden, then every line of "To go out" (the hidden warning's own among them).
// usage: s9-pend <new|main> <edit|board|wide> <w> <h> <engine> <state>
import { start, show, hist, unbar, row, pic, sleep, watch } from './kit.mjs'
const [, , build, pg, w, h, engine, state] = process.argv, phone = +w < 700, board = pg !== 'edit'
const p = await start({ build, engine, w: +w, h: +h, phone, state }), T = `s9-${build}-${pg}-${w}-${engine}`
await show(p, board ? 'board' : 'edit', 1)
if (pg === 'wide') { await p.click('#sbMore'); await p.click('#sbMoreWide'); await sleep(500) }
await watch(p)
const list = board ? '#sbWarn .wln[data-wdi="1"]' : '#eWeek .day[data-day="1"] .witem[data-wdi="1"]'
const openList = async () => { if (!board) { if (!await p.locator(list + ':visible').count()) { await p.locator('#eWeek [data-daywarn="1"]').click(); await sleep(300) } } else if (phone && !await p.locator(list + ':visible').count()) { await p.locator('#sbWarn .wh').first().click(); await sleep(300) } }
await openList(); console.log('warnings on Tuesday', await p.locator(list).count()); await pic(p, `${T}-list`)
// pressed with the changes window open: does the man's puck come in sight?
await hist(p, 'Tue')
if (board && !phone) { // the window out of the warnings list's way, by its bar
  const q = await p.locator('.chgwin .win-bar').boundingBox(); await p.mouse.move(q.x + 60, q.y + 8); await p.mouse.down(); await p.mouse.move(70, 300, { steps: 8 }); await p.mouse.up(); await sleep(150)
}
for (let i = 0; i < Math.min(4, await p.locator(list).count()); i++) {
  if (phone) { const hide = p.locator('.chgwin .win-hide'); if (await hide.count()) await hide.click(); await sleep(100) }
  await openList(); const el = p.locator(list).nth(i); await el.scrollIntoViewIfNeeded().catch(() => {}); await sleep(100)
  const q = await el.boundingBox(); if (!q) { console.log('warning', i, 'not on screen'); continue }
  const top = await p.evaluate(([x, y]) => (document.elementFromPoint(x, y)?.closest('.witem,.wln') ? 'line' : document.elementFromPoint(x, y)?.className), [q.x + 40, q.y + q.height / 2])
  await p.mouse.click(q.x + 40, q.y + q.height / 2); await sleep(1400)
  const lit = await p.evaluate(b => {
    const root = document.querySelector(b ? '#sbBoard' : '#eWeek .day[data-day="1"]'), c = [...root.querySelectorAll('.puck')].filter(e => e.classList.contains('wfoc'))
    return c.map(e => { const j = window.__w.judge(e); return [e.dataset.person, j.whole.share, ...j.box.slice(0, 2)].join(':') })
  }, board)
  console.log(['warning ' + i, 'press on ' + top, 'lit pucks ' + JSON.stringify(lit)].join(' | ')); await pic(p, `${T}-warn${i}`)
}
// every warning hidden by its own cross: those the published day went out with now wait to go out
if (!phone && await p.locator('.chgwin:not([hidden])').count()) { await p.locator('.chgwin .win-x').click(); await sleep(100) }
if (phone) { const hide = p.locator('.chgwin .win-hide'); if (await hide.count()) await hide.click(); await sleep(100) }
await openList(); const zone = board ? '#sbWarn ' : '#eWeek .day[data-day="1"] ', un = zone + (board ? '.wln' : '.witem') + ':not(.hid) [data-woff]'
for (let i = 0; i < 14 && await p.locator(un).count(); i++) { await p.locator(un).first().click().catch(e => console.log('hide FAILED', String(e).slice(0, 100))); await sleep(120) }
console.log('hidden lines', await p.locator(zone + '.hid').count()); await pic(p, `${T}-hidden`)
await hist(p, 'Tue', 'To go out')
const outs = await p.$$eval('.chgwin .pl-item[data-plix], .chgwin .pl-sub', es => es.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 60))); console.log('to go out', outs.length)
for (let i = 0; i < outs.length; i++) {
  await unbar(p); const el = p.locator('.chgwin .pl-item[data-plix], .chgwin .pl-sub').nth(i)
  await p.evaluate(() => window.__w.reset()); await el.click().catch(e => console.log('press FAILED', String(e).slice(0, 100))); await sleep(1500)
  const r = await p.evaluate(() => window.__w.read()); const W = /[Ww]arning/.test(outs[i]); await row(p, 'out ' + outs[i], r, `${T}-out${i}${W ? '-warning' : ''}`, W)
}
console.log('# errors', p.errs.join(';')); await p.b.close()
