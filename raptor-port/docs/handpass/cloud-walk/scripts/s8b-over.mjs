// Step 8 again: the ALL AVAIL window dragged over the schedule, and the stores list open beside the lines (a line pressed where it shows).
// usage: s8b-over <new|main> <edit|board> <state>
import { start, show, hist, row, pic, sleep, lines } from './kit.mjs'
const [, , build, pg, state] = process.argv, T = `s8b-${build}-${pg}`
const p = await start({ build, w: 1229, h: 800, state }); await show(p, 'board', 2)
const m = r => [r.x + r.width / 2, r.y + r.height / 2]
{ const [x, y] = m(await p.locator('#sbRoster [data-person="allavail"]:visible').first().boundingBox()), [u, v] = m(await p.locator('#sbBoard [data-fill^="a:2.0"]').first().boundingBox())
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 20, y + 5, { steps: 3 }); await p.mouse.move(u, v, { steps: 8 }); await sleep(80); await p.mouse.up(); await sleep(400) }
if (pg === 'edit') { await p.click('#sbDone'); await sleep(400); p.pg = 'edit' }
const R = pg === 'board' ? '#schedBoard' : '#eWeek'
// a press where the line really shows, or none
const press = async re => {
  const all = await lines(p), l = all.find(x => re.test(x.k)); if (!l) { console.log('   not listed', String(re), all.length, await p.locator('.chgwin').innerText().then(t => t.slice(0, 160).split(String.fromCharCode(10)).join(' '))); await pic(p, T + '-notlisted'); return { missing: String(re) } } const el = p.locator('.chgwin button.cw-l').nth(l.i); let at = null
  for (const block of ['center', 'start', 'end']) { await el.evaluate((e, b) => e.scrollIntoView({ block: b, behavior: 'instant' }), block); at = await el.evaluate(e => { const q = e.getBoundingClientRect(); for (let x = q.left + 20; x < q.right - 10; x += 20) for (let y = q.top + 5; y < q.bottom; y += 6) if (e.contains(document.elementFromPoint(x, y))) return [x, y] }); if (at) break }
  if (!at) return { k: l.k, none: true, covered: 'all of it' }
  await p.evaluate(() => window.__w.reset()); await p.mouse.click(...at); await sleep(1500); return { ...await p.evaluate(() => window.__w.read()), k: l.k }
}
const RE = [/^gr:2.*rmks/, /^dn:2/, /^fr:2/, /^ap:0.*rmks/, /^it:1/, /^gn:3/]
await p.locator(`${R} [data-oilsent]:visible`).first().click(); await sleep(350)
for (const [name, to] of [['over the left', [120, 330]], ['at the middle', [440, 480]]]) {
  const b = await p.locator('.availwin .win-bar').boundingBox(); await p.mouse.move(b.x + 50, b.y + 8); await p.mouse.down(); await p.mouse.move(to[0] + 50, to[1] + 8, { steps: 8 }); await p.mouse.up(); await sleep(150)
  await hist(p, 'Week'); const a = await p.locator('.availwin').boundingBox(); console.log('ALL AVAIL at', Object.values(a).map(Math.round) + '')
  for (const [i, re] of RE.entries()) { const r = await press(re); await row(p, `ALL AVAIL ${name}`, r, `${T}-avail-${name.replaceAll(' ', '-')}-${i}`, i < 2) }
}
await p.locator('.availwin .win-x').click(); await sleep(150)
if (pg === 'board') await p.evaluate(() => window.openScheduler(2))
await sleep(300); await hist(p, 'Week')
for (const [i, re] of RE.slice(0, 4).entries()) {
  await press(/^fr:2/); await p.locator('.chgwin .win-x').click(); await sleep(100)
  await p.locator(`${R} [data-stcfg]`).evaluateAll(es => { const e = es.find(e => { const q = e.getBoundingClientRect(); return q.width && q.top > 200 && q.bottom < 600 && q.left > 0 && q.right < innerWidth }); e && (window.__s = [e.getBoundingClientRect().left + 5, e.getBoundingClientRect().top + 5]) })
  await hist(p, 'Week'); const s = await p.evaluate(() => { const [x, y] = window.__s; return document.elementFromPoint(x, y)?.closest('[data-stcfg]') ? [x, y] : null }); if (!s) { console.log('stores button under the window'); continue }
  await p.mouse.click(...s); await sleep(300); const up = await p.locator('.stmenu:visible').count(); if (!i) await pic(p, `${T}-stores-open`)
  const r = await press(re); await row(p, `stores list up=${up} then up=${await p.locator('.stmenu:visible').count()}`, r, `${T}-stores-${i}`, i === 0); await p.keyboard.press('Escape'); await sleep(100); await hist(p, 'Week')
}
console.log('# errors', p.errs.join(';')); await p.b.close()
