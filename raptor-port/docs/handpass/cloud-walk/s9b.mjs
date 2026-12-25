// Step 9 again where the first script missed: the phone held sideways (the list shows one line at most), the CREW panel, the drag. v1
import { browser, flush } from './lib.mjs'
import { ready, hist, pressLine, line, stand, say, sleep, go, board, pic, tapOr } from './press.mjs'
const build = process.argv[2], b = await browser()
{ const p = await ready(b, build, { w: 874, h: 402, phone: true }); await go(p, 'editsched'); await board(p, 2); await hist(p, { day: 'Wed', view: 'Everything' })
  /* the window made as tall as the screen lets it, by its corner; then lines pressed */
  for (const k of ['it:2.0', 'fr:2.0.0.1', 'gr:2.1.rmks', 'dn:2.0', '2.1.1.1.w', 'it:2.1']) {
    await p.evaluate(k => { const e = [...document.querySelectorAll('.chgwin button.cw-l')].find(x => String(window.posKey(x.dataset.cwkey || '', window.DAYS)) === k), q = e.closest('.cw-body'); q.scrollTop += e.getBoundingClientRect().top - q.getBoundingClientRect().top; window.__lit = null }, k); await sleep(120)
    const pt = await p.evaluate(k => { const e = [...document.querySelectorAll('.chgwin button.cw-l')].find(x => String(window.posKey(x.dataset.cwkey || '', window.DAYS)) === k), q = e.closest('.cw-body').getBoundingClientRect(), r = e.getBoundingClientRect(); return { x: r.left + 50, y: (Math.max(q.top, r.top) + Math.min(q.bottom, r.bottom)) / 2, tall: Math.round(q.height) } }, k)
    await p.touchscreen.tap(pt.x, pt.y); const { settle, measure } = await import('./press.mjs'); const ms = await settle(p), m = await measure(p); await pic(p, `s9b-${build}-side-${k.replace(/[:.]/g, '')}`)
    say(line(`sideways, the Board, ${k} (list ${pt.tall} px tall)`, { words: '', ms, ...(m || { verdict: 'NONE' }), moved: true }))
  } await p.context().close() }
{ const p = await ready(b, build, { w: 1229, h: 800 }); await go(p, 'editsched'); await hist(p, { day: 'Week', view: 'Everything' }); await p.locator('.ros-rail:visible').first().click(); await sleep(600)
  say('CREW panel:', await p.evaluate(() => [...document.querySelectorAll('.ros-rail, .roster, .ros')].filter(e => e.getBoundingClientRect().width).map(e => e.className.slice(0, 20) + ' ' + ['left', 'top', 'width', 'height'].map(k => Math.round(e.getBoundingClientRect()[k]))).join(' | '))); await pic(p, `s9b-${build}-crew-open`)
  for (const k of ['it:2.0', 'fr:1.0.0.0', 'dn:6.0', 'ap:4.0.rmks', 'fr:2.1.0.1']) say(line('CREW pressed, ' + k, await pressLine(p, k, { name: `s9b-${build}-crew-${k.replace(/[:.]/g, '')}` }))); await p.context().close() }
{ const p = await ready(b, build, { w: 1229, h: 800 }); await go(p, 'editsched'); await board(p, 2); await hist(p, { day: 'Wed', view: 'Everything' }); await stand(p, 'foot'); say(line('to drag', await pressLine(p, '2.0.1.0.p')))
  const q = await p.locator('#schedBoard [data-slot="2.0.1.0.p"]').boundingBox(), d = await p.locator('#schedBoard [data-slot="2.0.0.0.p"]').boundingBox(); await p.mouse.move(q.x + 20, q.y + 7); await p.mouse.down(); await p.mouse.move(q.x + 30, q.y - 10, { steps: 4 }); await p.mouse.move(d.x + 30, d.y + 7, { steps: 8 }); await sleep(100); await p.mouse.up(); await sleep(400)
  say('seats after the drag:', (await p.locator('#schedBoard [data-slot="2.0.0.0.p"]').innerText()).replace(/\s+/g, ' '), '/', (await p.locator('#schedBoard [data-slot="2.0.1.0.p"]').innerText()).replace(/\s+/g, ' ')); await pic(p, `s9b-${build}-dragged`) }
flush('s9b ' + build); await b.close()
