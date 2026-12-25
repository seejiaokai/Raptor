// Step 5: two presses close together; a press while the week moves; while a passing note shows; ALL AVAIL open; an edit just after landing. v1
// node s5.mjs <new|main> <board|edit> <1229|ph>
import { browser, flush } from './lib.mjs'
import { ready, hist, pressLine, measure, settle, line, stand, say, sleep, go, board, pic, tapOr } from './press.mjs'
const [build, where, size] = process.argv.slice(2), tag = [build, where, size].join('-'), ph = size === 'ph'
const b = await browser(); const page = await ready(b, build, ph ? { w: 402, h: 874, phone: true } : { w: 1229, h: 800 })
await go(page, 'editsched'); if (where === 'board') await board(page, 2); await hist(page, { day: where === 'board' ? 'Wed' : 'Week', view: 'Everything' })
const root = where === 'board' ? '#schedBoard' : '#eWeek'
const after = async (n, words) => { const ms = await settle(page), m = await measure(page); await pic(page, `s5-${tag}-${n}`); say(line(`${n}: ${words}`, { words: '', ms, ...(m || { verdict: 'NONE' }), moved: true, lit: 1 }), '| the lit box reads:', await page.evaluate(() => { const e = window.__lit; return e ? (e.value || e.innerText || '').replace(/\s+/g, ' ').slice(0, 40) : '' })) }
if (!ph) {
  for (const gap of [0, 60, 200, 500]) {
    await stand(page, 'top'); await pressLine(page, 'gr:2.1.rmks', { quick: true }); await sleep(gap); await pressLine(page, 'it:2.0', { quick: true })
    await after(`two-${gap}`, `foot line then WAVE 1's In-time ${gap} ms later`)
  }
  await stand(page, 'foot'); await pressLine(page, '2.0.1.0.p', { quick: true }); await sleep(40); await pressLine(page, '2.0.1.0.p', { quick: true }); await after('double', 'the same line pressed twice at once')
}
if (where === 'edit') {
  for (const [n, k] of [['later', 'dn:2.0'], ['earlier', 'fr:0.0.0.0'], ['sunday', 'dn:6.0']]) {
    if (ph && await page.locator('.chgwin.bar').count()) { await tapOr(page, page.locator('.chgwin .cw-barbtn')); await sleep(100) }
    await page.evaluate(() => { const nx = [...document.querySelectorAll('.hscroll.on button, .week-nav')].filter(e => e.getBoundingClientRect().width); window.__arrows = nx.map(e => e.className + (e.id ? '#' + e.id : '')); nx[nx.length - 1]?.click() })
    await sleep(70); await pressLine(page, k, { quick: true }); await after('moving-' + n, `${k} pressed 70 ms after the week's › arrow`)
  }
  say('arrows used:', await page.evaluate(() => window.__arrows))
}
/* a passing note up: an area line on the board has no place, so the note is raised by the app's own Undo and Redo */
const undo = where === 'board' ? '#sbUndo' : '#undoBtn', redo = where === 'board' ? '#sbRedo' : '#redoBtn'
const fill = async (sel, words) => { const e = page.locator(root + ' ' + sel).first(); await e.scrollIntoViewIfNeeded(); await tapOr(page, e); await sleep(100); await page.keyboard.press('Control+A'); await page.keyboard.type(words); await page.keyboard.press('Tab'); await sleep(250) }
const noted = () => page.evaluate(() => { const t = document.getElementById('toastEl'); return t && getComputedStyle(t).opacity > 0.05 ? t.textContent + ' @' + ['left', 'top', 'width', 'height'].map(k => Math.round(t.getBoundingClientRect()[k])) : 'none' })
if (ph && await page.locator('.chgwin.bar').count() === 0) await tapOr(page, page.locator('.chgwin .win-hide'))
await fill(where === 'board' ? '[data-bfld="ap:2.0.rmks"]' : '[data-txt="ap:2.0.rmks"]', 'HALL Z')
await tapOr(page, page.locator(undo)); await sleep(150); say('note up:', await noted())
{ const r = await pressLine(page, 'fr:2.0.0.1', { name: `s5-${tag}-note` }); say(line('with a note up', r), '| note:', await noted()) }
/* ALL AVAIL: put ALL AVAIL on Wednesday's programme line from the crew list, press its count */
try {
  await tapOr(page, page.locator(root + ' [data-fill="a:2.0.+"]').first()); await sleep(300)
  await tapOr(page, page.locator((where === 'board' ? '#sbRoster' : '.roster, .ros-list, #roster, [class*=ros]') + ' [data-person="allavail"]:visible').first()); await sleep(500)
  await tapOr(page, page.locator(root + ' [data-oilsent]:visible').first()); await sleep(400)
  const a = await page.evaluate(() => { const r = document.querySelector('.availwin:not([hidden])')?.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height].map(Math.round) : null }); say('ALL AVAIL window at', a)
  for (const k of ['it:2.0', 'fr:2.0.0.1', '2.0.1.0.p', 'gr:2.1.rmks', 'dn:2.0']) { const r = await pressLine(page, k, { name: `s5-${tag}-avail-${k.replace(/[:.]/g, '')}` }); say(line('ALL AVAIL open, ' + k, r)) }
  await tapOr(page, page.locator('.availwin .win-x')); await sleep(200)
} catch (e) { say('ALL AVAIL not opened:', e.message.split('\n')[0]); await pic(page, `s5-${tag}-avail-fail`) }
/* edit the pressed box straight after it lands */
{
  const k = 'fr:2.0.0.1'; await stand(page, 'foot'); const r = await pressLine(page, k); say(line('to edit ' + k, r))
  await page.evaluate(() => { window.__sx = [scrollX, scrollY, document.querySelector('.sb-boardwrap')?.scrollTop, document.querySelector('.sb-main')?.scrollTop] })
  const p = await page.evaluate(() => { const q = window.__lit.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 } })
  if (ph) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); await sleep(150)
  await page.keyboard.press('Control+A'); await page.keyboard.type('EDITED HERE'); await pic(page, `s5-${tag}-editing`); await page.keyboard.press('Tab'); await sleep(300)
  say('after the edit the box reads:', await page.evaluate(w => { const e = document.querySelector(w === 'board' ? '#schedBoard [data-bfld="fr:2.0.0.1"]' : '#eWeek [data-txt="fr:2.0.0.1"]'); const q = e.getBoundingClientRect(); return (e.value ?? e.textContent) + ' at ' + Math.round(q.left) + ',' + Math.round(q.top) }, where), 'stood', await page.evaluate(() => JSON.stringify(window.__sx) + ' now ' + JSON.stringify([scrollX, scrollY, document.querySelector('.sb-boardwrap')?.scrollTop, document.querySelector('.sb-main')?.scrollTop])))
  await pic(page, `s5-${tag}-edited`)
}
say('page errors', page.errs); flush('s5 ' + tag); await b.close()
