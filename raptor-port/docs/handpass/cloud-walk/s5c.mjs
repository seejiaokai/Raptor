// Step 5, desktop: the ALL AVAIL window open beside the changes window; then an edit straight after landing. v1
// (ALL AVAIL goes on the line before History is opened: the changes window lies over the crew list.) node s5c.mjs <new|main> <board|edit>
import { browser, flush } from './lib.mjs'
import { ready, hist, pressLine, line, stand, say, sleep, go, board, pic } from './press.mjs'
const [build, where] = process.argv.slice(2), tag = [build, where].join('-')
const b = await browser(); const page = await ready(b, build, { w: 1229, h: 800 }); await go(page, 'editsched'); await board(page, 2)
await page.locator('#schedBoard [data-fill="a:2.0.+"]').click(); await sleep(200); await page.locator('#sbRoster [data-person="allavail"]').first().click(); await sleep(400)
if (where === 'edit') { await page.click('#sbDone'); await sleep(400); await page.evaluate(() => { const d = document.querySelector('#eWeek .day[data-day="2"]'), w = d.closest('.week'); w.scrollTo({ left: d.offsetLeft - w.offsetLeft - 20, behavior: 'instant' }) }); await sleep(400) }
const root = where === 'board' ? '#schedBoard' : '#eWeek .day[data-day="2"]'
await page.locator(root + ' [data-oilsent]:visible').first().click(); await sleep(400)
/* put side by side: ALL AVAIL dragged to the left, over the schedule */
const drag = async (sel, x, y) => { const q = await page.locator(sel).boundingBox(); await page.mouse.move(q.x + 14, q.y + 20); await page.mouse.down(); await page.mouse.move(x + 60, y + 60, { steps: 5 }); await page.mouse.move(x + 14, y + 20, { steps: 5 }); await page.mouse.up(); await sleep(150) }
await drag('.availwin', 30, 330); await hist(page, { day: 'Wed', view: 'Everything' })
const at = s => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join() }, s)
say('ALL AVAIL at', await at('.availwin'), 'changes at', await at('.chgwin'))
for (const k of ['it:2.0', 'fr:2.0.0.1', '2.0.1.0.p', 'gr:2.1.rmks', 'dn:2.0', 'it:2.1', 'ap:2.0.str']) { const r = await pressLine(page, k, { name: `s5c-${tag}-${k.replace(/[:.]/g, '')}` }); say(line('ALL AVAIL open, ' + k, r)) }
say('ALL AVAIL still at', await at('.availwin')); await page.click('.availwin .win-x')
for (const [k, sel, words] of [['fr:2.0.0.1', 'fr:2.0.0.1', 'EDITED HERE'], ['ff:2.0.1.to', 'ff:2.0.1.to', '1045'], ['gr:2.1.rmks', 'gr:2.1.rmks', 'ROOM 6']]) {
  await stand(page, 'foot'); const r = await pressLine(page, k); say(line('to edit ' + k, r))
  const p = await page.evaluate(() => { const q = window.__lit.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } }), s = await stand(page, '')
  await page.mouse.click(p.x, p.y); await sleep(120); await page.keyboard.press('Control+A'); await page.keyboard.type(words); await pic(page, `s5c-${tag}-typing-${k.replace(/[:.]/g, '')}`); await page.keyboard.press('Tab'); await sleep(350)
  say('  the box reads', await page.evaluate(([w, k]) => { const e = document.querySelector(w === 'board' ? `#schedBoard [data-bfld="${k}"]` : `#eWeek [data-txt="${k}"]`), q = e.getBoundingClientRect(); return (e.value ?? e.textContent) + ' at ' + Math.round(q.left) + ',' + Math.round(q.top) }, [where, sel]), 'stood', s, 'now', await stand(page, ''))
}
say('page errors', page.errs); flush('s5c ' + tag); await b.close()
