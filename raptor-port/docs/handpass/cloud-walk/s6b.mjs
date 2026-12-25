// Step 6b: a hidden issue's own line: the issues list that scrolls inside itself must move, the board must stay usable. v1
// node s6b.mjs <new|main> <1229|ph|phwide|wkwide>
import { browser, flush } from './lib.mjs'
import { ready, hist, pressLine, line, say, sleep, go, board, pic, tapOr } from './press.mjs'
const [build, size] = process.argv.slice(2), tag = [build, size].join('-'), ph = size !== '1229', wide = size.endsWith('wide')
const b = await browser(size.startsWith('wk') ? 'webkit' : 'chrome'); const page = await ready(b, build, ph ? { w: 402, h: 874, phone: true } : { w: 1229, h: 800 })
await go(page, 'editsched'); await board(page, 2)
if (wide) { await tapOr(page, page.locator('#sbMore')); await sleep(250); await page.locator('button:visible', { hasText: 'Desktop layout' }).first().tap(); await sleep(3300) }
const where = () => page.evaluate(() => { const o = {}; for (const s of ['#schedBoard', '.sb-main', '.sb-boardwrap', '.sb-warn', '.sb-side']) { const e = document.querySelector(s); if (e && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) o[s] = [e.scrollLeft, e.scrollTop].map(Math.round).join() } return JSON.stringify(o) })
const bars = () => page.evaluate(() => JSON.stringify(['#schedBoard .sb-top', '#schedBoard'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round).join() })))
if (size === 'ph') { await tapOr(page, page.locator('#schedBoard [data-sbwtog]').first()); await sleep(300) }
if (wide) await page.evaluate(() => document.getElementById('schedBoard').scrollTo({ left: 1e6, behavior: 'instant' }))
await page.evaluate(() => { document.querySelector('.sb-warn').scrollTop = 1e6 }); await sleep(150)
await tapOr(page, page.locator('#schedBoard .sb-warn [data-woff]').last()); await sleep(3300)
await hist(page, { day: 'Wed', view: 'Everything' })
const found = await page.evaluate(() => [...document.querySelectorAll('.chgwin .cw-l')].map((e, i) => ({ i: [...document.querySelectorAll('.chgwin button.cw-l')].indexOf(e), tag: e.tagName, key: e.dataset.cwkey || '', words: e.innerText.replace(/\s+/g, ' ') })).filter(x => /warning|hidden/i.test(x.words)))
say('step 6b', tag, 'its line:', JSON.stringify(found).slice(0, 300))
const go1 = found.find(f => f.tag === 'BUTTON')
if (go1) for (const from of ['board at its top, the issues list at its top', 'board and issues list scrolled down']) {
  const down = from.includes('down'); await page.evaluate(d => { for (const s of ['.sb-warn', '.sb-boardwrap', '.sb-main']) { const e = document.querySelector(s); if (e) e.scrollTop = d ? 900 : 0 } const B = document.getElementById('schedBoard'); B.scrollLeft = 0 }, down); await sleep(100)
  const s0 = await where(), r = await pressLine(page, go1.i, { name: `s6b-${tag}-${down ? 'down' : 'top'}` }); say(line(from, r)); say('   scrolls', s0, '→', await where(), 'bars', await bars())
}
/* afterwards: an ordinary line, the arrows, a drag, the foot bar */
{ const r = await pressLine(page, 'fr:2.0.0.1', { name: `s6b-${tag}-after` }); say(line('then a remark', r)); say('   scrolls', await where(), 'bars', await bars()) }
if (!size.startsWith('wk')) {
  const s0 = await where()
  if (ph) { const c = await page.context().newCDPSession(page), t = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await t('touchStart', 200, 600); for (let i = 1; i <= 14; i++) { await t('touchMove', 200, 600 - i * 22); await sleep(16) } await sleep(100); await t('touchEnd'); await sleep(500) }
  else { await page.mouse.move(300, 450); await page.mouse.wheel(0, 300); await sleep(500) }
  say('dragged up 300:', s0, '→', await where())
}
if (ph) { await page.locator('.chgwin .cw-barbtn').tap(); await sleep(250); say('Show brings the list back:', await page.locator('.chgwin.bar').count() === 0); await page.locator('.chgwin .win-hide').tap(); await sleep(200); await page.locator('#sbNextDay').tap() } else await page.locator('#schedBoard [data-sbtab="3"]').first().click()
await sleep(500); say('next day:', (await page.locator('#schedBoard .sb-top').innerText()).replace(/\s+/g, ' ').slice(0, 45), await where(), 'bars', await bars()); await pic(page, `s6b-${tag}-end`)
say('page errors', page.errs); flush('s6b ' + tag); await b.close()
