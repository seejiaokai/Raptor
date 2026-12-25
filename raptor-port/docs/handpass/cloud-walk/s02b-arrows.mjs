// v1 — brief step 2: an item behind the window; how far the week moves; then the arrows, the bar at the foot and a drag of it still work. And step 6: the ring's life.
import { open, saber, nav, pic, say, SCR } from './lib.mjs'
import { openList, lines, press } from './land.mjs'
const [on = 'viewsched'] = process.argv.slice(2), id = on === 'viewsched' ? '#vWeek' : '#eWeek'
const { browser, page } = await open({ state: SCR + '/state4.json' }); page.setDefaultTimeout(6000)
const at = () => page.evaluate(async id => { const w = document.querySelector(id); let l = -1; for (let i = 0; i < 60; i++) { if (w.scrollLeft === l) break; l = w.scrollLeft; await new Promise(r => setTimeout(r, 90)) } const d = [...w.querySelectorAll('.day:not(.peek)')].map(d => [d.dataset.day, Math.round(d.getBoundingClientRect().left - w.getBoundingClientRect().left)]).filter(x => x[1] > -100 && x[1] < 900); return { pan: Math.round(l), days: d.join(' '), foot: document.querySelector('.hscroll.on')?.innerText.trim().split(String.fromCharCode(10)).pop() } }, id)
try {
  await saber(page); await nav(page, on); await openList(page, on)
  const all = await lines(page), find = (d, w) => all.find(l => l.day === d && l.words.includes(w))
  // the first item of Tuesday that lies wholly behind the window from the week's start
  const cur = find('Tue', 'ROOM 4') || find('Tue', 'LAST JET')
  say('from the start', await at())
  const r = await press(page, cur.i); say('pressed', cur.words, JSON.stringify(r)); say('rests', await at()); await page.screenshot({ path: pic(`02b-${on}-panned`) })
  const next = page.locator(`.week-nav:visible, #weekNext:visible`), nx = page.locator('#weekNext:visible, .week-nav.next:visible').first(), pv = page.locator('#weekPrev:visible, .week-nav.prev:visible').first()
  say('arrows on the page:', await next.count())
  const right = async () => { const q = await nx.boundingBox(); await page.mouse.click(q.x + q.width - 4, q.y + q.height / 2) }   // where the arrow shows beside the window
  await right(); say('› once', await at()); await right(); say('› twice', await at()); await pv.click(); say('‹ once', await at())
  const fb = page.locator('.hscroll.on button'); say('foot buttons', await fb.count()); await fb.last().click(); say('foot ›', await at()); await fb.first().click(); say('foot ‹', await at())
  // the bar itself, dragged
  const th = await page.evaluate(() => { const b = document.querySelector('.hscroll.on'); return [...b.querySelectorAll('*')].map(e => [e.className || e.id || e.tagName, ...['left', 'top', 'width', 'height'].map(k => Math.round(e.getBoundingClientRect()[k]))].join(' ')) }); say('foot bar', th)
  const t = page.locator('.hscroll.on .hs-thumb, .hscroll.on .thumb').first()
  if (await t.count()) { const b = await t.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + 200, b.y + b.height / 2, { steps: 8 }); await page.mouse.up(); say('foot bar dragged 200', await at()) }
  // press the same item again after all that
  const r2 = await press(page, cur.i); say('pressed again', JSON.stringify(r2.over), r2.seen, await at())
  // the ring's life, timed in the page by its own frames; every box of the day before, during and after
  const life = await page.evaluate(async i => {
    await new Promise(r => setTimeout(r, 2000))
    const read = () => [...document.querySelectorAll('.page:not([hidden]) .day *')].map(e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map(v => Math.round(v * 4)).join() })
    const before = read(), b = document.querySelectorAll('.chgwin .cw-l')[i]; const t0 = performance.now(); b.click(); let on = null, off = null, during = null, last = null
    for (let k = 0; k < 400; k++) { await new Promise(r => requestAnimationFrame(r)); const e = document.querySelector('.chgflash'), t = performance.now() - t0; if (e && on == null) on = t; if (e && t > 700 && !during) during = read(); if (e) last = getComputedStyle(e).outlineColor; if (!e && on != null) { off = t; break } }
    const after = read(); const diff = (a, b) => a.length !== b.length ? 'another count ' + a.length + '/' + b.length : a.filter((v, i) => v !== b[i]).length
    return { on: Math.round(on), off: Math.round(off), boxes: before.length, movedDuring: diff(before, during), movedAfter: diff(before, after), left: document.querySelectorAll('.chgflash,.chgroom').length, last }
  }, cur.i); say('the ring', life)
  // a second press ends the first ring
  const o = find('Tue', 'LAST JET') || find('Tue', 'NOTE NINE')
  const two = await page.evaluate(async ([a, b]) => { const L = document.querySelectorAll('.chgwin .cw-l'), w = ms => new Promise(r => setTimeout(r, ms)), out = []; L[a].click(); await w(300); out.push([...document.querySelectorAll('.chgflash')].map(e => e.innerText.slice(0, 20))); L[b].click(); const t0 = performance.now(); await w(60); out.push([...document.querySelectorAll('.chgflash')].map(e => e.innerText.slice(0, 20))); let off = 0; while (document.querySelector('.chgflash')) { await w(20); off = Math.round(performance.now() - t0) } out.push('the second went at ' + off); return out }, [cur.i, o.i]); say('two presses', two)
  say('errors', page.errs)
} catch (e) { say('STOPPED', String(e).slice(0, 400)) } finally { await browser.close() }
