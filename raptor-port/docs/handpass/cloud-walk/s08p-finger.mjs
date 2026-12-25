// v1 — steps 5 and 8 on a phone in Chrome, by real touches: where a swipe leaves a day, against where a landing leaves it; a frame wider than the phone scrolled sideways first; the Board's desktop layout pinched; two fast taps; a tap and a scroll at once
import { open, saber, nav, pic, say, SCR } from './lib.mjs'
import { openList, lines, press } from './land.mjs'
const [on = 'editsched', part = 'swipe'] = process.argv.slice(2), id = on === 'viewsched' ? '#vWeek' : '#eWeek'
const { browser, context, page } = await open({ phone: true, state: SCR + '/state4.json' }); page.setDefaultTimeout(6000)
const cdp = await context.newCDPSession(page), T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts })
const swipe = async (x0, y0, x1, y1, n = 8) => { await T('touchStart', [{ x: x0, y: y0 }]); for (let i = 1; i <= n; i++) { await T('touchMove', [{ x: x0 + (x1 - x0) * i / n, y: y0 + (y1 - y0) * i / n }]); await page.waitForTimeout(16) } await page.waitForTimeout(90); await T('touchEnd', []); await page.waitForTimeout(900) }
const pinch = async (cx, cy, a, b) => { const p = d => [{ x: cx - d / 2, y: cy, id: 1 }, { x: cx + d / 2, y: cy, id: 2 }]; await T('touchStart', p(a)); for (let i = 1; i <= 10; i++) { await T('touchMove', p(a + (b - a) * i / 10)); await page.waitForTimeout(16) } await page.waitForTimeout(120); await T('touchEnd', []); await page.waitForTimeout(500) }
const S = r => JSON.stringify({ t: r.text, over: r.over, seen: r.seen, best: r.best, box: r.box, moved: r.moved, none: r.none, note: r.note || undefined })
const days = () => page.evaluate(id => { const w = document.querySelector(id); return { pan: Math.round(w.scrollLeft), days: [...w.querySelectorAll('.day')].map(d => [d.dataset.day + (d.classList.contains('peek') ? 'p' : ''), Math.round(d.getBoundingClientRect().left)]).filter(x => Math.abs(x[1]) < 460).join(' ') } }, id)
try {
  await saber(page); await nav(page, on === 'viewsched' ? on : 'editsched')
  if (part === 'swipe') {
    const swiped = {}; await page.evaluate(id => { const w = document.querySelector(id); w.scrollTo({ left: 0, behavior: 'instant' }) }, id); await page.waitForTimeout(400)
    for (let d = 0; d < 7; d++) { swiped[d] = await days(); await swipe(330, 600, 60, 600) } say('a swipe leaves the days at', swiped)
    await page.evaluate(id => document.querySelector(id).scrollTo({ left: 0, behavior: 'instant' }), id); await page.waitForTimeout(500)
    await openList(page, on); const all = await lines(page)
    for (const [d, n] of [['Tue', 1], ['Wed', 2], ['Fri', 4], ['Sun', 6], ['Mon', 0]]) { const l = all.find(x => x.day === d && x.words.includes('KEYS WITH')) || all.find(x => x.day === d); const r = await press(page, l.i, { tap: true }), at = await days(); say(d, at.days === swiped[n].days ? 'the same as a swipe' : 'DIFFERS', at, S(r)) }
    await page.waitForTimeout(1700); const b = await days(); await swipe(330, 500, 60, 500); say('a swipe after a landing', b, '→', await days())
  }
  if (part === 'fast') {
    await openList(page, on); const all = await lines(page), f = (d, w) => all.find(l => l.day === d && l.words.includes(w))
    for (const [a, b] of [[f('Wed', 'LAST JET'), f('Sun', 'KEYS WITH')], [f('Mon', 'KEYS WITH'), f('Wed', 'Wave · WAVE 1')]]) {
      const s = page.locator('.chgwin.bar .cw-barbtn'); if (await s.count()) { await s.tap(); await page.waitForTimeout(200) } const la = page.locator('.chgwin .cw-l').nth(a.i); await la.scrollIntoViewIfNeeded(); const q = await la.boundingBox()
      await page.evaluate(() => { window.__lit = null; if (!window.__h2) { window.__h2 = 1; document.addEventListener('animationstart', e => { if (e.animationName === 'chgflash') window.__lit = e.target }, true) } })
      for (let k = 0; k < 2; k++) { await T('touchStart', [{ x: q.x + 80, y: q.y + 12 }]); await T('touchEnd', []); await page.waitForTimeout(70) } await page.waitForTimeout(1000)
      say('two taps 70 ms apart on', a.words.slice(0, 34), await page.evaluate(() => { const e = window.__lit, r = e?.getBoundingClientRect(); return { rings: document.querySelectorAll('.chgflash').length, box: r && [r.left, r.top].map(Math.round), bar: !!document.querySelector('.chgwin.bar'), open: [...document.querySelectorAll('.inpwin,.modal:not([hidden]),.floatwin:not([hidden])')].map(e => e.className) } }))
      const r = await press(page, b.i, { tap: true }); say('then', b.words.slice(0, 30), S(r))
      await s.tap(); await page.waitForTimeout(200); const lb = page.locator('.chgwin .cw-l').nth(a.i); await lb.scrollIntoViewIfNeeded(); await lb.tap(); await swipe(200, 650, 200, 450, 5); say('a tap, and a scroll at once: rests', await days(), await page.evaluate(() => Math.round(scrollY)))
    }
  }
  if (part === 'wave') {
    // the frames that a finger can scroll sideways inside a day, as they are here, and on a narrower phone
    for (const w of [402, 340]) { await page.setViewportSize({ width: w, height: 874 }); await page.waitForTimeout(400)
      say(w, 'wide, scrolls sideways inside a day:', await page.evaluate(id => [...document.querySelectorAll(id + ' .day:not(.peek), ' + id + ' .day:not(.peek) *')].filter(e => e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)).map(e => e.className.slice(0, 26) + ' ' + e.closest('.day').dataset.day + ' ' + e.clientWidth + '/' + e.scrollWidth).slice(0, 12), id)) }
    await openList(page, on); const all = await lines(page)
    for (const [d, w] of [['Wed', 'LAST JET'], ['Wed', 'KITE'], ['Mon', 'Take-off'], ['Wed', 'Wave · WAVE 1']]) {
      const l = all.find(x => x.day === d && x.words.includes(w)); await press(page, l.i, { tap: true }); await page.waitForTimeout(1700)
      const was = await page.evaluate(() => { let p = window.__lit; while (p && !(p.scrollWidth > p.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(p).overflowX))) p = p.parentElement; if (!p || /week/i.test(p.className)) return null; const m = p.scrollWidth - p.clientWidth; p.scrollLeft = p.scrollLeft > m / 2 ? 0 : m; window.__sc = p; return p.className.slice(0, 20) + ' ' + p.scrollLeft + ' of ' + m })
      const r = await press(page, l.i, { tap: true }); say(d, w, 'frame put at', was, '→', await page.evaluate(() => window.__sc && Math.round(window.__sc.scrollLeft)), S(r)); await page.screenshot({ path: pic(`08p-${on}-wave-${d}-${w.replace(/\W/g, '')}`) })
    }
  }
  if (part === 'zoom') {
    await page.locator('#eWeek [data-sbday="2"]').first().tap(); await page.waitForSelector('#sbBoard'); await page.waitForTimeout(300)
    await page.locator('#schedBoard [title^="Sort all"]').first().tap(); await page.waitForTimeout(250); await page.getByText('Desktop layout').first().tap(); await page.waitForTimeout(600); await page.screenshot({ path: pic('08p-board-desktop-layout') })
    await page.locator('#sbHist').tap(); await page.waitForSelector('.chgwin:not([hidden])'); await page.locator('.chgwin .win-tab', { hasText: 'All changes' }).tap(); await page.locator('.chgwin .cw-view button', { hasText: 'Everything' }).tap(); await page.waitForTimeout(200)
    const all = (await lines(page)), some = all.filter(l => l.key !== 'x').slice(0, 14)
    const zoomed = () => page.evaluate(() => { const b = document.querySelector('#sbBoard'), r = b.getBoundingClientRect(); return [Math.round(r.width), +(b.currentCSSZoom || 1).toFixed(2), Math.round(r.left)] })
    for (const [name, a, b] of [['as it opens', 0, 0], ['pinched larger', 70, 230], ['pinched smaller', 260, 60]]) {
      if (a) { const h = page.locator('.chgwin .win-hide'); if (await h.count()) await h.tap(); await page.waitForTimeout(200); await pinch(200, 500, a, b) } say(name, 'board width, zoom, left', await zoomed()); let bad = 0
      for (const l of some) { const r = await press(page, l.i, { tap: true }); if (r.none || r.seen < Math.min(.99, r.best - .02) || r.over?.some(o => !/ [0-3]x| \d+x[0-3]$/.test(o))) { bad++; if (bad < 5) { say('  ?', l.words.slice(0, 40), S(r), r.hit); await page.screenshot({ path: pic(`08p-zoom-${name.split(' ')[1]}-odd${bad}`) }) } } } say(name, some.length, 'presses', bad, 'odd'); await page.screenshot({ path: pic(`08p-zoom-${name.split(' ')[1]}`) })
    }
  }
  say('errors', page.errs.slice(0, 3))
} catch (e) { say('STOPPED', String(e).slice(0, 400)); await page.screenshot({ path: SCR + '/stop8p.png' }) } finally { await browser.close() }
