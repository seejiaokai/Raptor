// Step 6c: Wednesday published, an issue hidden, its line on "To go out" pressed: it stands in the issues list, which scrolls inside itself. v1
// node s6c.mjs <new|main> <1229|ph|phwide|wkwide>
import { browser, flush } from './lib.mjs'
import { ready, hist, measure, settle, pressLine, line, say, sleep, go, board, pic, tapOr } from './press.mjs'
const [build, size] = process.argv.slice(2), tag = [build, size].join('-'), ph = size !== '1229', wide = size.endsWith('wide')
const b = await browser(size.startsWith('wk') ? 'webkit' : 'chrome'); const page = await ready(b, build, ph ? { w: 402, h: 874, phone: true } : { w: 1229, h: 800 })
await go(page, 'editsched'); await board(page, 2)
for (const s of ['cur', 'sked', 'plan', 'appr']) { const sel = page.locator(`#schedBoard [data-sign="${s}"]`), v = await sel.evaluate(e => [...e.options].filter(o => o.value && !o.disabled)[1]?.value); await sel.selectOption(v); await sleep(250) }
await tapOr(page, page.locator('#schedBoard [data-beak="2"]')); await sleep(600); say('step 6c', tag, 'Wednesday reads', await page.locator('#schedBoard .verchip').first().innerText())
if (wide) { await tapOr(page, page.locator('#sbMore')); await sleep(250); await page.locator('button:visible', { hasText: 'Desktop layout' }).first().tap(); await sleep(600); await page.evaluate(() => document.getElementById('schedBoard').scrollTo({ left: 1e6, behavior: 'instant' })) }
if (size === 'ph') { await tapOr(page, page.locator('#schedBoard [data-sbwtog]').first()); await sleep(300) }
const st = () => page.evaluate(() => { const o = {}; for (const s of ['#schedBoard', '.sb-main', '.sb-boardwrap', '.sb-warn', '.sb-side']) { const e = document.querySelector(s); if (e && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) o[s] = [e.scrollLeft, e.scrollTop].map(Math.round).join() } const r = document.querySelector('#schedBoard .sb-top').getBoundingClientRect(); o.bar = [r.left, r.top, r.right, r.bottom].map(Math.round).join(); return JSON.stringify(o) })
await page.evaluate(() => { document.querySelector('.sb-warn').scrollTop = 1e6 }); await sleep(100)
await tapOr(page, page.locator('#schedBoard .sb-warn [data-woff]').last()); await sleep(3300)
await hist(page, { day: 'Wed' }); await tapOr(page, page.locator('.chgwin .win-tab', { hasText: 'To go out' })); await sleep(300)
say('waiting:', await page.evaluate(() => [...document.querySelectorAll('.chgwin .pl-item')].map(e => e.tagName + ' ' + e.innerText.replace(/\s+/g, ' ').slice(0, 90)).join(' || ')))
for (const from of ['top', 'down']) {
  if (ph && await page.locator('.chgwin.bar').count()) { await tapOr(page, page.locator('.chgwin .cw-barbtn')); await sleep(200) }
  await page.evaluate(d => { for (const s of ['.sb-warn', '.sb-boardwrap', '.sb-main']) { const e = document.querySelector(s); if (e) e.scrollTop = d === 'down' ? 1200 : 0 } document.querySelector('.sb-warn').scrollTop = 0; document.getElementById('schedBoard').scrollLeft = 0; window.__lit = null }, from); await sleep(100)
  const it = page.locator('.chgwin button.pl-item').first(); if (!await it.count()) { say('no line to press'); break }
  const s0 = await st(); await tapOr(page, it); const ms = await settle(page), m = await measure(page); await pic(page, `s6c-${tag}-${from}`)
  say(line('the hidden issue, board ' + from, { words: '', ms, ...(m || { verdict: 'NONE' }), moved: true }), m ? '| lit: ' + m.cls : ''); say('   scrolls', s0, '→', await st())
}
await hist(page, { day: 'Wed', view: 'Everything' }); { const r = await pressLine(page, 'fr:2.0.0.1', { name: `s6c-${tag}-after` }); say(line('then a remark', r)); say('   scrolls', await st()) }
if (size !== 'wkwide') {
  const s0 = await st()
  if (ph) { const c = await page.context().newCDPSession(page), t = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await t('touchStart', 200, 600); for (let i = 1; i <= 14; i++) { await t('touchMove', 200, 600 - i * 22); await sleep(16) } await sleep(100); await t('touchEnd'); await sleep(500) }
  else { await page.mouse.move(300, 450); await page.mouse.wheel(0, 300); await sleep(500) }
  say('dragged up 300:', s0, '→', await st())
}
if (ph) { await page.locator('.chgwin .cw-barbtn').tap(); await sleep(250); say('Show brings the list back:', await page.locator('.chgwin.bar').count() === 0); await page.locator('.chgwin .win-hide').tap(); await sleep(200); await page.locator('#sbNextDay').tap() } else await page.locator('#schedBoard [data-sbtab="3"]').first().click()
await sleep(500); say('next day:', (await page.locator('#schedBoard .sb-top').innerText()).replace(/\s+/g, ' ').slice(0, 45), await st()); await pic(page, `s6c-${tag}-end`)
say('page errors', page.errs); flush('s6c ' + tag); await b.close()
