// Step 8: something else open over the schedule, then a line pressed.
// usage: s8-over <new|main> <edit|board> <w> <h> <phone 0|1> <state>
import { start, show, hist, unbar, go1, row, pic, sleep } from './kit.mjs'
const [, , build, pg, w, h, ph, state] = process.argv, phone = ph === '1'
const p = await start({ build, w: +w, h: +h, phone, state }), T = `s8-${build}-${pg}-${w}`
await show(p, pg, 2)
const R = pg === 'board' ? '#schedBoard' : '#eWeek'
const has = s => p.locator(s).count(), vis = s => p.evaluate(s => [...document.querySelectorAll(s)].some(e => e.offsetHeight > 20 && getComputedStyle(e).visibility !== 'hidden'), s)
// ALL AVAIL put on Wednesday's programme line by dragging it from the crew list (desktop); its count opens the window
const allAvail = async () => {
  if (!phone) {
    await p.evaluate(() => window.openScheduler(2)); await sleep(400)
    const m = r => [r.x + r.width / 2, r.y + r.height / 2], c = p.locator('#sbRoster [data-person="allavail"]:visible').first(), s = p.locator('#sbBoard [data-fill^="a:2.0"]').first()
    const [x, y] = m(await c.boundingBox()), [u, v] = m(await s.boundingBox())
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 20, y + 5, { steps: 3 }); await p.mouse.move(u, v, { steps: 8 }); await sleep(80); await p.mouse.up(); await sleep(400)
  } else {
    await p.evaluate(() => window.openScheduler(2)); await sleep(400)
    await p.locator('#sbBoard [data-fill^="a:2.0"]').first().tap(); await sleep(400); await p.locator('#sbRoster [data-person="allavail"]:visible').first().tap(); await sleep(400)
    await p.evaluate(() => document.body.classList.remove('ros-open'))
  }
  if (pg !== 'board') { await p.click('#sbDone'); await sleep(400) }
}
await allAvail()
const doors = {
  allavail: async () => { await p.locator(`${R} [data-oilsent]:visible`).first().click(); await sleep(350); return vis('.availwin') },
  traffic: async () => { await p.locator(`${R} [data-air="2|0"]:visible, ${R} [data-air]:visible`).first().click(); await sleep(350); return vis('.airpop, #airPop, .airmodal') },
  details: async () => { await p.locator(`${R} [data-dayinfo]:visible, #schedBoard [data-dayinfo]:visible`).first().click(); await sleep(350); return vis('.daypop, #dayPop, .dpop') },
  stores: async () => { await p.locator(`${R} [data-stcfg]:visible`).first().click(); await sleep(300); return vis('.wmenu, .storemenu, [data-cfg]') },
  bell: async () => { await p.locator(pg === 'board' ? '#schedBoard .bellbtn, #schedBoard [aria-label*="otification"]' : '.topbar .bellbtn, .topbar [aria-label*="otification"]').first().click(); await sleep(300); return true },
}
for (const [name, openIt] of Object.entries(doors)) {
  try {
    if (phone) { const x = p.locator('.chgwin .win-x'); if (await x.count()) await x.first().click(); await sleep(100) }
    if (!phone) await hist(p, 'Week')
    const up = await openIt(); if (phone) await hist(p, 'Week')
    await pic(p, `${T}-${name}-open`); let i = 0
    for (const re of [/^gr:2.*rmks/, /^dn:2/, /^fr:2/, /^ap:0.*rmks/]) { const r = await go1(p, re); await row(p, `${name} up=${up}`, r, `${T}-${name}-${i}`, i === 0); i++ }
  } catch (e) { console.log(name, 'NOT DONE', String(e).split('\n')[0].slice(0, 160)); await pic(p, `${T}-${name}-notdone`) }
  await p.keyboard.press('Escape'); await sleep(150); await p.evaluate(() => document.querySelectorAll('.availwin:not([hidden]) .win-x').forEach(b => b.click())); await sleep(150)
  if (!await p.locator(R + ':visible').count()) await show(p, pg, 2)
}
// a passing note while a line is pressed: a note the app raises itself, from a line this page does not draw or a refused time
try {
  await hist(p, 'Week')
  if (pg === 'board') { await go1(p, /^gr:2.*rmks/, 900); const box = p.locator('#sbBoard [data-bfld="gr:2.0.str"]'); await box.fill('99:99'); await box.press('Tab'); await sleep(200) } else { await p.evaluate(() => window.HOOKS?.toast?.('A passing note', 'warn')) }
  const note = await p.evaluate(() => { const n = document.getElementById('toastEl'); return n && n.style.opacity !== '0' ? n.innerText.slice(0, 80) : 'none' })
  for (const re of [/^gr:0.*rmks/, /^gn:2/, /^dn:2/]) { const r = await go1(p, re, 900); await row(p, `note "${note}"`, r, `${T}-note-${String(re).slice(2, 4)}`, true) }
} catch (e) { console.log('note NOT DONE', String(e).slice(0, 120)) }
console.log('# errors', p.errs.join(';')); await p.b.close()
