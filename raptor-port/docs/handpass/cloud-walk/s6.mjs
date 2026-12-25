// Step 6: lists that scroll inside themselves (the issues list, open and scrolled), then the board used again. v1
// node s6.mjs <new|main> <ph|wk|1229>
import { browser, flush } from './lib.mjs'
import { ready, hist, list, pressLine, line, stand, say, sleep, go, board, pic, tapOr } from './press.mjs'
const [build, size] = process.argv.slice(2), tag = [build, size].join('-'), ph = size !== '1229'
const b = await browser(size === 'wk' ? 'webkit' : 'chrome'); const page = await ready(b, build, ph ? { w: 402, h: 874, phone: true } : { w: 1229, h: 800 })
await go(page, 'editsched'); await board(page, 2)
const where = () => page.evaluate(() => { const o = {}; for (const s of ['#schedBoard', '.sb-main', '.sb-boardwrap', '.sb-warn', '.sb-board', '.sb-side', '.sb-roster']) { const e = document.querySelector(s); if (e && e.scrollHeight > e.clientHeight + 1) o[s] = Math.round(e.scrollTop) + '/' + (e.scrollHeight - e.clientHeight) } return JSON.stringify(o) })
/* the board's bars must stay where they were: the top bar at the top, nothing scrolled that a person cannot scroll back */
const frame = () => page.evaluate(() => { const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round).join() }; return JSON.stringify({ bar: q('#schedBoard .sb-top'), board: q('#schedBoard'), main: q('.sb-main'), page: [scrollX, scrollY] }) })
say('step 6', tag, 'scrolls:', await where(), 'frame', await frame())
if (ph && await page.locator('#schedBoard [data-sbwtog]').count()) { await tapOr(page, page.locator('#schedBoard [data-sbwtog]').first()); await sleep(300) }
const n = await page.locator('#schedBoard .sb-warn [data-woff]').count(); say('issues listed', n)
await page.evaluate(() => { const w = document.querySelector('.sb-warn'); w.scrollTop = 1e6 }); await sleep(100); say('the issues list at its foot:', await where()); await pic(page, `s6-${tag}-issues`)
await tapOr(page, page.locator('#schedBoard .sb-warn [data-woff]').last()); await sleep(400); say('one issue hidden')
await hist(page, { day: 'Wed', view: 'Everything' })
say('newest lines:', await page.evaluate(() => [...document.querySelectorAll('.chgwin .cw-l')].slice(0, 3).map(e => e.tagName + ' ' + (e.dataset.cwkey || '-') + ' ' + e.innerText.replace(/[ \n]+/g, ' ').slice(0, 80)))); const L = await list(page); const hid = L.find(l => /hid/i.test(l.words)); say('its line:', hid || 'none that can be pressed')
await page.evaluate(() => { const w = document.querySelector('.sb-warn'); w.scrollTop = 0 })
if (hid) for (const f of ['top', 'foot']) { say(await stand(page, f)); const r = await pressLine(page, hid.i, { name: `s6-${tag}-hidden-${f}` }); say(line('the hidden issue from ' + f, r)); say('scrolls', await where(), await frame()) }
for (const k of ['it:2.0', 'gr:2.1.rmks', 'dn:2.0', '2.1.1.1.w', 'fr:2.1.0.0']) { const r = await pressLine(page, k, { name: `s6-${tag}-${k.replace(/[:.]/g, '')}` }); say(line('issues open, ' + k, r)); say('   scrolls', await where(), await frame()) }
/* the board used again */
if (ph && await page.locator('.chgwin.bar').count() === 0) await tapOr(page, page.locator('.chgwin .win-hide'))
const s0 = await where()
if (size === 'ph') {
  const c = await page.context().newCDPSession(page), t = (type, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y }] })
  await t('touchStart', 300); for (let y = 300; y <= 700; y += 25) { await t('touchMove', y); await sleep(16) } await sleep(100); await t('touchEnd'); await sleep(500); say('a finger drag down 400 px:', s0, '→', await where())
} else { await page.mouse.move(300, 450); if (!ph) { await page.mouse.wheel(0, -400); await sleep(400); say('the wheel up 400:', s0, '→', await where()) } }
await page.evaluate(() => { window.__arr = [...document.querySelectorAll('#schedBoard [data-sbweek], #schedBoard [aria-label*="ext day"], #schedBoard [title*="ext day"]')].filter(e => e.getBoundingClientRect().width).map(e => e.outerHTML.slice(0, 90)) }); say('arrows', await page.evaluate(() => window.__arr))
const next = ph ? page.locator('#sbNextDay') : page.locator('#schedBoard [data-sbtab]:visible', { hasText: /Thu/ }).first(); const h0 = await page.locator('#schedBoard .sb-top').innerText()
await tapOr(page, next); await sleep(500); const h1 = await page.locator('#schedBoard .sb-top').innerText(); say('next day pressed: bar', h0.replace(/\s+/g, ' ').slice(0, 40), '→', h1.replace(/\s+/g, ' ').slice(0, 40)); await pic(page, `s6-${tag}-nextday`)
if (ph) { await tapOr(page, page.locator('.chgwin .cw-barbtn')); await sleep(200); say('Show works:', await page.locator('.chgwin.bar').count() === 0) }
say('frame at the end', await frame(), 'page errors', page.errs); flush('s6 ' + tag); await b.close()
