// Step 8: warnings and pending lines land as on main: the same presses, the places the page comes to rest. v1
// node s8.mjs <new|main> <1229|ph>
import fs from 'node:fs'
import { browser, flush } from './lib.mjs'
import { ready, measure, settle, line, say, sleep, go, board, pic, tapOr } from './press.mjs'
const [build, size] = process.argv.slice(2), tag = [build, size].join('-'), ph = size === 'ph'
const b = await browser(); const page = await ready(b, build, ph ? { w: 402, h: 874, phone: true } : { w: 1229, h: 800 })
const out = []
const rest = async () => { await sleep(1100); return page.evaluate(() => { const q = s => { const e = document.querySelector(s); return e ? [Math.round(e.scrollLeft), Math.round(e.scrollTop)] : null }; const on = [...document.querySelectorAll('.puck.wsel, .puck.warnfoc, .puck.wfoc, .puck.on, .puck.sel')].filter(e => e.getBoundingClientRect().height).map(e => e.dataset.person); return JSON.stringify({ page: [Math.round(scrollX), Math.round(scrollY)], week: q('#eWeek'), wrap: q('.sb-boardwrap'), main: q('.sb-main') }) }) }
const top = () => page.evaluate(() => { scrollTo({ top: 0, behavior: 'instant' }); for (const s of ['.sb-boardwrap', '.sb-main']) document.querySelector(s)?.scrollTo({ top: 0, behavior: 'instant' }) })
/* warnings on Edit Schedule, Wednesday and Monday */
await go(page, 'editsched')
for (const d of [0, 2]) {
  const day = `#eWeek .day[data-day="${d}"]`
  await page.locator(day).first().evaluate(e => { const w = e.closest('.week'); w.scrollTo({ left: e.offsetLeft - w.offsetLeft - 20, behavior: 'instant' }) }); await sleep(500)
  const open = async () => { if (!await page.locator(`${day} [data-dwbox="${d}"].open`).count()) { await tapOr(page, page.locator(`${day} [data-daywarn="${d}"]`).first()); await sleep(300) } }
  await open(); const n = await page.locator(`${day} .witem[data-wix]`).count()
  for (let i = 0; i < Math.min(n, 7); i++) {
    await top(); await sleep(150); await open(); const it = page.locator(`${day} .witem[data-wix]`).nth(i), words = (await it.innerText()).replace(/\s+/g, ' ').slice(0, 40)
    const q = await it.boundingBox(); if (!q) { say('not drawn', i); continue } await it.scrollIntoViewIfNeeded()
    if (ph) await it.tap({ position: { x: 30, y: 8 } }); else await it.click({ position: { x: 30, y: 8 } })
    out.push(['week', d, words, await rest()]); if (i < 2) await pic(page, `s8-${tag}-warn-${d}-${i}`)
  }
}
/* the same on the Board */
await board(page, 2); if (ph) { await tapOr(page, page.locator('#schedBoard [data-sbwtog]').first()); await sleep(300) }
const nb = await page.locator('#schedBoard .sb-warn .witem[data-wix]').count()
for (let i = 0; i < Math.min(nb, 7); i++) {
  await top(); await sleep(120); if (ph && !await page.locator('#schedBoard .sb-warn .witem[data-wix]').nth(i).isVisible()) { await tapOr(page, page.locator('#schedBoard [data-sbwtog]').first()); await sleep(300) }
  const it = page.locator('#schedBoard .sb-warn .witem[data-wix]').nth(i), words = (await it.innerText()).replace(/\s+/g, ' ').slice(0, 40)
  if (ph) await it.tap({ position: { x: 30, y: 8 } }); else await it.click({ position: { x: 30, y: 8 } })
  out.push(['board', 2, words, await rest()]); if (i < 2) await pic(page, `s8-${tag}-bwarn-${i}`)
}
await tapOr(page, page.locator('#sbDone')); await sleep(400)
/* Friday's "2 pending": its To go out list */
await page.locator('#eWeek .day[data-day="4"]').first().evaluate(e => { const w = e.closest('.week'); w.scrollTo({ left: e.offsetLeft - w.offsetLeft - 20, behavior: 'instant' }) }); await top(); await sleep(500)
await tapOr(page, page.locator('#eWeek .day[data-day="4"] .day-head .dpend').first()); await sleep(400); await tapOr(page, page.locator('.chgwin .win-tab', { hasText: 'To go out' })); await sleep(300); await pic(page, `s8-${tag}-togo`)
const np = await page.locator('.chgwin button.pl-item').count(); say('pending lines', np)
for (let i = 0; i < np; i++) for (const from of ['front', 'monday']) {
  if (ph && await page.locator('.chgwin.bar').count()) { await tapOr(page, page.locator('.chgwin .cw-barbtn')); await sleep(200) }
  if (from === 'monday') { await page.evaluate(() => document.getElementById('eWeek').scrollTo({ left: 0, behavior: 'instant' })); await sleep(400) }
  await page.evaluate(() => { window.__lit = null }); const it = page.locator('.chgwin button.pl-item').nth(i), words = (await it.innerText()).replace(/\s+/g, ' ').slice(0, 40)
  await tapOr(page, it); const ms = await settle(page), m = await measure(page); await pic(page, `s8-${tag}-pend-${i}-${from}`)
  say(line(`pending ${i} from ${from}`, { words, ms, ...(m || { verdict: 'NONE' }), moved: true })); out.push(['pend', from, words, m ? m.verdict : 'NONE'])
}
for (const o of out) say(o.join(' | ')); fs.writeFileSync('/tmp/s8-' + tag + '.json', JSON.stringify(out))
say('page errors', page.errs); flush('s8 ' + tag); await b.close()
