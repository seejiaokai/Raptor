// Step 4: his own hand right after a press. Whatever he does next, the page must obey him and never pull back to the change.
// usage: s4-hand <new|main> <board|edit|phone> <state>
import { launch, open, go, watch, lines, pic, sleep } from './lib.mjs'
import fs from 'node:fs'
const [, , build, pg, state] = process.argv, phone = pg === 'phone'
const b = await launch(); const p = await open(b, { build, w: phone ? 402 : 1229, h: phone ? 780 : 800, phone, state: JSON.parse(fs.readFileSync(state)) }); p.setDefaultTimeout(4000)
const openWin = async () => {
  await go(p, 'editsched')
  if (pg === 'board') { await p.evaluate(() => window.openScheduler(2)); await sleep(400); await p.click('#sbHist') } else await p.click('#histBtn')
  await sleep(350); await p.locator('.chgwin .win-tab', { hasText: 'All changes' }).click()
  await p.locator('.chgwin .cw-day', { hasText: 'Week' }).click(); await sleep(250); await watch(p)
}
await openWin()
const pos = () => p.evaluate(() => { const B = document.querySelector('#schedBoard .sb-boardwrap'), w = document.querySelector('#eWeek'); const on = B && B.getBoundingClientRect().height > 0; return { y: Math.round(on ? B.scrollTop : scrollY), x: Math.round(on ? 0 : w ? w.scrollLeft : 0) } })
const say = (name, ok, extra) => console.log([name, ok ? 'PASS' : 'FAIL', extra].join(' | '))
const cdp = phone ? await p.context().newCDPSession(p) : null
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: i + 1 })) })
const finger = async (x, y, dx, dy) => { await touch('touchStart', [[x, y]]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [[x + dx * i / 8, y + dy * i / 8]]); await sleep(16) } await sleep(90); await touch('touchEnd', []) }
const ls = (await lines(p)).filter(l => l.k && !/^gn:/.test(l.k))
const far = [ls.find(l => /^dn:4/.test(l.k)), ls.find(l => /^gr:0/.test(l.k)), ls.find(l => /^dn:0/.test(l.k)), ls.find(l => /^gr:3/.test(l.k))]
const pressLine = async l => {
  if (phone) { const bar = p.locator('.chgwin.bar .cw-barbtn'); if (await bar.count()) { await bar.click(); await sleep(150) } }
  const now = (await lines(p)).find(x => x.k === l.k), el = p.locator('.chgwin button.cw-l').nth(now.i)
  await el.scrollIntoViewIfNeeded(); await sleep(60); const q = await el.boundingBox(); await p.mouse.click(q.x + 60, q.y + q.height / 2)
}
let k = 0
// 1. scroll the other way, by wheel or finger, at four moments
for (const wait of [40, 150, 350, 800]) for (const dir of [1, -1]) {
  const l = far[k++ % 4], before = await pos(); await pressLine(l); await sleep(wait); const at = await pos()
  if (phone) await finger(200, dir > 0 ? 420 : 250, 0, dir > 0 ? -180 : 180); else { await p.mouse.move(400, 450); await p.mouse.wheel(0, 400 * dir) }
  await sleep(700); const a = await pos(); await sleep(1500); const z = await pos()
  const obeyed = dir > 0 ? a.y >= at.y - 2 : a.y <= at.y + 2
  say(`${phone ? 'finger' : 'wheel'} ${dir > 0 ? 'down' : 'up'} at ${wait}ms ${l.k.slice(0, 12)}`, Math.abs(z.y - a.y) < 3 && Math.abs(z.x - a.x) < 3 && (obeyed || wait < 100), `before ${before.y} at ${at.y} after ${a.y} later ${z.y} x ${at.x}>${a.x}>${z.x}`)
}
if (pg === 'edit') {
  // 2. the foot bar dragged
  for (const wait of [60, 300]) {
    const l = far[k++ % 4]; await pressLine(l); await sleep(wait)
    const t = await p.locator('#hsTrack').boundingBox(), h = await p.evaluate(() => { const e = document.querySelector('#hsIn')?.getBoundingClientRect(); return e && [e.left, e.top, e.width, e.height] })
    const x = h && h[2] < t.width ? h[0] + h[2] / 2 : t.x + 40, y = t.y + t.height / 2
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(t.x + t.width * 0.55, y, { steps: 8 }); await p.mouse.up()
    await sleep(500); const a = await pos(); await sleep(1500); const z = await pos()
    say(`foot bar at ${wait}ms`, a.x === z.x && a.y === z.y, `x ${a.x} > ${z.x} y ${a.y} > ${z.y}`)
  }
  // 3. a day arrow
  for (const wait of [40, 200, 600]) {
    const l = far[1 + k++ % 2]; await pressLine(l); await sleep(wait); const at = await pos(); await p.click('#weekNext'); await sleep(900); const a = await pos(); await sleep(1300); const z = await pos()
    say(`day arrow at ${wait}ms`, a.x === z.x && a.x > at.x, `x ${at.x} > ${a.x} > ${z.x}`)
  }
}
// 4. a box clicked and typed in
for (const wait of [350, 800]) {
  const l = far[k++ % 4]; await pressLine(l); await sleep(wait)
  const q = await p.evaluate(() => { for (const e of document.querySelectorAll('#sbBoard textarea[data-bfld], #sbBoard input[data-bfld], #eWeek [contenteditable=true]')) { const r = e.getBoundingClientRect(), x = r.left + Math.min(20, r.width / 2), y = r.top + r.height / 2; if (r.top > 180 && r.bottom < 700 && r.left > 30 && r.width > 20 && e.contains(document.elementFromPoint(x, y))) return [x, y] } })
  if (!q) { say('type in a box ' + wait, false, 'NOT DONE no box in reach'); continue }
  await p.mouse.click(...q); await sleep(50); const box = await p.evaluate(() => document.activeElement?.dataset?.bfld || document.activeElement?.className || document.activeElement?.tagName)
  await p.keyboard.type('zq'); await sleep(200); const a = await pos(); await sleep(1500); const z = await pos()
  const typed = await p.evaluate(() => { const e = document.activeElement; return [e.tagName, (e.value ?? e.textContent ?? '').slice(0, 40)] })
  say(`type in a box at ${wait}ms (${box})`, a.y === z.y && a.x === z.x && /zq/.test(typed[1]), `y ${a.y} > ${z.y} typed ${typed}`)
  await p.keyboard.press('Escape'); await sleep(200)
}
await pic(p, `s4-${build}-${pg}-typed`)
// 5. the window closed at once; the page changed at once
{
  const l = far[1]; await pressLine(l); await sleep(80); if (phone) await p.locator('.chgwin .win-x').click(); else await p.locator('.chgwin .win-x').click(); await sleep(900); const a = await pos(); await sleep(1300); const z = await pos()
  say('window closed at 80ms', a.y === z.y && !(await p.locator('.chgwin:not([hidden])').count()), `y ${a.y} > ${z.y}`); await pic(p, `s4-${build}-${pg}-closed`)
  if (pg === 'board') await p.click('#sbDone')
  await openWin(); await pressLine(far[0]); await sleep(80)
  if (pg === 'board') await p.click('#sbDone'); else await p.evaluate(() => window.go('inputs'))
  await sleep(700); const s1 = await p.evaluate(() => [window.CURPAGE, scrollY]); await sleep(1300); const s2 = await p.evaluate(() => [window.CURPAGE, scrollY])
  say('page changed at 80ms', s1 + '' === s2 + '', `${s1} > ${s2}`); await pic(p, `s4-${build}-${pg}-page`)
}
console.log('# errors', p.errs.join(';'))
await b.close()
