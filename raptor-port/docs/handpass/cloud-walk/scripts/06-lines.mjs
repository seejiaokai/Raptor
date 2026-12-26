// Every line of the window pressed once, in order or in reverse, on one page, at one size. Writes a row a line, a picture of each poor landing.
// usage: 06-lines <build> <page view|edit|board2> <w> <h> <phone 0|1|w (webkit)> <fwd|rev> <tag> <state> [who] [from] [to] [win x,y,w,h] [layout wide]
import { launch, open, go, watch, press, lines, verdict, rank, brief, pic, sleep, winBox } from './lib.mjs'
import fs from 'node:fs'
const [, , build, pageName, w, h, ph, dir, tag, state, who = 'ad', from = '0', to = '999', win = '', layout = ''] = process.argv
const phone = ph !== '0'
const b = await launch(ph === 'w' ? 'webkit' : 'chrome')
const p = await open(b, { build, w: +w, h: +h, phone, who, state: JSON.parse(fs.readFileSync(state).toString().replaceAll('localhost:4610', build === 'new' ? 'localhost:4610' : 'localhost:4611')) })
p.setDefaultTimeout(5000)
await go(p, pageName === 'view' ? 'viewsched' : 'editsched')
if (pageName.startsWith('board')) { await p.evaluate(d => window.openScheduler(d), +pageName.slice(5) || 0); await sleep(500) }
if (layout === 'wide') { await p.click('#sbMore').catch(() => {}); await p.getByText('Desktop layout').click(); await sleep(500) }
const openWin = async () => {
  if (pageName.startsWith('board')) await p.click('#sbHist'); else if (await p.locator('#histBtn:visible').count()) await p.click('#histBtn'); else await p.locator('#vWeek .day-head [data-chgtab], #vWeek .day-head [data-pendlist], #vWeek .day-head .dpend, #vWeek .day-head .dhist').first().click()
  await sleep(400)
  await p.locator('.chgwin .win-tab', { hasText: 'All changes' }).click()
  if (!pageName.startsWith('board')) await p.locator('.chgwin .cw-day', { hasText: 'Week' }).click()
  else await p.locator('.chgwin .cw-day', { hasText: 'Week' }).click()
  if (await p.locator('.chgwin .fchip', { hasText: 'Everything' }).count()) await p.locator('.chgwin .fchip', { hasText: 'Everything' }).click()
  await sleep(250)
}
await openWin(); await watch(p)
if (win) {
  const [x, y, ww, hh] = win.split(',').map(Number)
  const drag = async (a, b2, c, d) => { await p.mouse.move(a, b2); await p.mouse.down(); await p.mouse.move(c, d, { steps: 8 }); await p.mouse.up(); await sleep(120) }
  let r = await winBox(p); await drag(r[0] + 60, r[1] + 8, x + 60, y + 8)
  r = await winBox(p); if (ww) await drag(r[0] + r[2] - 4, r[1] + r[3] - 4, r[0] + ww - 4, r[1] + hh - 4)
  r = await winBox(p); if (Math.abs(r[0] - x) + Math.abs(r[1] - y) > 6) await drag(r[0] + 60, r[1] + 8, x + 60, y + 8)
}
console.log('# window', await winBox(p), 'lines', (await lines(p)).length, 'errors', p.errs.length)
await pic(p, `${tag}-window`)
let ls = await lines(p); ls = process.env.TEN ? [/^dn:/, /^it:/, /^gn:/, /^gr:.*rmks/, /^fr:/].flatMap((re, i) => ls.filter(l => re.test(l.k)).slice(0, [4, 2, 2, 1, 1][i])) : ls.slice(+from, +to); if (dir === 'rev') ls.reverse()
const wb0 = JSON.stringify(await winBox(p)); let bad = 0
for (const l of ls) {
  if (phone) { const bar = p.locator('.chgwin.bar .cw-barbtn'); if (await bar.count()) { await bar.click(); await sleep(150) } }
  let r; try { r = await press(p, l.i, 1250) } catch (e) { console.log(l.i, 'PRESS FAILED', String(e).slice(0, 100)); continue }
  const poor = rank(r) < 2
  console.log([l.i, l.k || 'input', rank(r), brief(r), l.t.slice(0, 40)].join(' | '))
  if (poor && bad++ < 8) await pic(p, `${tag}-${dir}-line${l.i}`)
}
const wb1 = JSON.stringify(await winBox(p)); console.log('# window moved?', phone ? 'phone' : wb0 !== wb1, 'errors', p.errs.join(';'))
await b.close()
