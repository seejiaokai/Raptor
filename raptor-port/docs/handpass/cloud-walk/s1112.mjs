// Step 11: one box, then straight into a second of the same section, then the swipe; the second's caret read after every key.
// Step 12: the slide frame by frame, and ten quick swipes with a box held each time. WebKit: the same boxes by taps, the week by the calendar.
import * as L from './lib.mjs'
const S = process.env.STATE, SDO = '[data-txt="dr:6.0.0.str"]', END = '[data-txt="dr:6.0.0.end"]', RMK = '[data-txt="dr:6.0.0.rmks"]'
const vis = (p, s) => p.locator(s).filter({ visible: true }).first()
const go = async (p, w) => { await p.evaluate(v => window.loadWeek(v), w); await p.waitForTimeout(350); await L.park(p, 6) }
const calTo = async (p, iso, tap) => { const a = s => tap ? vis(p, s).tap() : vis(p, s).click(); await a('#page-editsched .wk-cal, #page-editsched .filt-cal'); await p.waitForTimeout(250); await a(`[data-testid="wcal-day-${iso}"]`); await p.waitForTimeout(600) }
async function typeWatched(p, words) {   // each key: same node, still on the page, still the one with the caret, the caret after the last letter
  await p.evaluate(() => { window.__el = document.activeElement; window.__out = 0; window.__el.addEventListener('blur', () => window.__out++) })
  await p.keyboard.press('ControlOrMeta+A'); const bad = []
  for (let i = 0; i < words.length; i++) {
    await p.keyboard.type(words[i]); await p.waitForTimeout(60)
    const r = await p.evaluate(() => { const e = document.activeElement, s = getSelection(); const g = document.createRange(); g.selectNodeContents(e); if (s.rangeCount) g.setEnd(s.anchorNode, s.anchorOffset); return [e === window.__el && e.isConnected, g.toString().length, e.innerText, window.__out] })
    if (!r[0] || r[1] !== i + 1 || r[2] !== words.slice(0, i + 1) || r[3]) bad.push(words[i] + ':' + r.join('/'))
  }
  return bad
}
async function two(engine, a, b) {
  const [sa, wa, na, oa] = a, [sb, wb, nb, ob] = b, id = `s11-${engine}-${na.replace(/\W/g, '')}`, c = await L.open({ state: S, engine }), { p } = c
  try {
    await L.park(p, 6); await L.type(c, L.box(p, sa, 6), wa)
    await L.box(p, sb, 6).tap(); await p.waitForTimeout(250)
    const h = await L.held(p), bad = await typeWatched(p, wb), p1 = await L.pic(p, id + '-1second')
    if (engine === 'webkit') await calTo(p, '2026-07-22', true); else await L.swipe(c, 'next')
    if (await L.week(p) !== L.WK.next) throw Error('no change of week')
    await L.park(p, 6); const n = [await L.seen(p, sa, 6), await L.seen(p, sb, 6)], p2 = await L.pic(p, id + '-2cometo')
    await go(p, L.WK.now); const l = [await L.seen(p, sa, 6), await L.seen(p, sb, 6)], p3 = await L.pic(p, id + '-3left')
    const f = v => /^[—–-]?$/.test(v || '') ? '' : v
    L.say(id, !bad.length && n.map(f).join() === [oa, ob].join() && l.map(f).join() === [na, nb].join() && !p.errs.length, `the second box ${h}, keys out of place ${bad.length ? bad.join(' ') : 'none'}; next Sunday ${n.map(f).join(' / ')}; this Sunday ${l.map(f).join(' / ')}`, [p1, p2, p3].join(' '))
  } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 260), await L.pic(p, id + '-x')) } finally { await c.b.close() }
}
async function slide(dir) {
  const id = `s12-slide-${dir}`, c = await L.open({ state: S }), { p } = c, day = dir === 'next' ? 6 : 0, KEY = dir === 'next' ? SDO : '[data-txt="dr:0.0.0.str"]', was = dir === 'next' ? '08:00' : '07:00'
  try {
    if (dir === 'prev') { await p.evaluate(v => window.loadWeek(v), L.WK.next); await p.waitForTimeout(400) }
    await L.park(p, day)
    if (dir === 'next') await L.type(c, L.box(p, KEY, day), '0900')
    else { await L.type(c, L.box(p, '[data-txt="dn:0.1"]', day), 'RANGE CLOSED') }
    await p.evaluate(() => {
      window.__f = []; const x = e => e ? Math.round(e.getBoundingClientRect().left) : null
      const t = e => { const b = e && e.querySelector('[data-txt="dr:6.0.0.str"],[data-txt="dn:0.1"]'); return b ? b.innerText : null }
      const tick = () => { const w = document.getElementById('eWeek'), cp = z => [...document.body.children].find(k => k.style.position === 'fixed' && k.style.zIndex === z); window.__f.push([window.CURWEEK.slice(0, 2), x(w.querySelector('[data-day="0"]')), x(w.querySelector('.day[data-day="6"]')), x(cp('41')?.firstElementChild), t(cp('41')), x(cp('40')?.firstElementChild), t(cp('40'))]); if (window.__f.length < 260) requestAnimationFrame(tick) }
      requestAnimationFrame(tick)
    })
    const shots = []; c.cdp.on('Page.screencastFrame', f => { shots.push(f.data); c.cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
    await c.cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 })
    await L.swipe(c, dir, 150); await p.waitForTimeout(700); await c.cdp.send('Page.stopScreencast')
    const f = await p.evaluate(() => window.__f), fs = await import('node:fs'), up = f.findIndex(r => r[3] != null), off = f.findIndex((r, i) => i > up && r[3] == null && r[5] == null)
    const live = dir === 'next' ? 1 : 2, lastIn = f.slice(up, off).map(r => r[5]).filter(v => v != null).pop(), rest = f.at(-1)[live], after = new Set(f.slice(off).map(r => r[live]))
    const words = [...new Set(f.slice(up, off).map(r => 'out ' + r[4] + ' in ' + r[6]))]
    const dirn = new URL('./pics/', import.meta.url).pathname, keep = shots.length > 12 ? Array.from({ length: 12 }, (_, i) => shots[Math.floor(i * (shots.length - 1) / 11)]) : shots
    keep.forEach((d, i) => fs.writeFileSync(`${dirn}${L.TAG}${id}-f${String(i).padStart(2, '0')}.png`, Buffer.from(d, 'base64')))
    const stood = f[up - 1]?.[dir === 'next' ? 2 : 1]
    L.say(id, up > 0 && Math.abs(f[up][3] - stood) <= 1 && Math.abs(lastIn - rest) <= 1 && after.size === 1, `the leaving day stood at ${stood}, its copy went up at ${f[up][3]}; the arriving copy ended at ${lastIn}, the day rests at ${rest}, places after: ${[...after]}; words on the copies: ${words.join(' | ')}; ${shots.length} painted frames`, `${id}-f00..11.png`)
  } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 260), await L.pic(p, id + '-x')) } finally { await c.b.close() }
}
async function ten() {   // Sunday 19 -> Monday 20 -> back, a box typed in and held at each of ten quick swipes
  const id = 's12-ten', c = await L.open({ state: S }), { p } = c, KM = '[data-txt="dr:0.0.0.str"]', bad = []; let sun, mon
  try {
    await L.park(p, 6)
    for (let i = 0; i < 10; i++) {
      const onSun = i % 2 === 0, v = onSun ? `09${10 + i}` : `06${10 + i}`, d = onSun ? 6 : 0
      const b = L.box(p, onSun ? SDO : KM, d); await b.scrollIntoViewIfNeeded(); await b.tap(); await p.waitForTimeout(60); await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.type(v)
      if (onSun) sun = v.slice(0, 2) + ':' + v.slice(2); else mon = v.slice(0, 2) + ':' + v.slice(2)
      const from = await L.week(p); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(60)
      await L.finger(p, c.cdp, onSun ? L.line(322, -220, 5, 150) : L.line(80, 220, 5, 150), 8, 40); await L.settled(p, from)
      if (await L.week(p) === from) { bad.push(`swipe ${i + 1} stayed on ${from}`); await go(p, onSun ? L.WK.next : L.WK.now) }
      const r = onSun ? [await L.saved(p, 'dr:6.0.0.str'), await L.seen(p, SDO, 6)] : [await L.saved(p, 'dr:0.0.0.str'), await L.seen(p, KM, 0)]
      if (r[1] !== (onSun ? '08:00' : '07:00')) bad.push(`after swipe ${i + 1} the week come to reads ${r}`)
      if (!onSun) { if (await L.seen(p, SDO, 6) !== sun) bad.push('Sunday 19 lost ' + sun); await L.park(p, 6) } else { if (mon && await L.seen(p, KM, 0) !== mon) bad.push('Monday 20 lost ' + mon); await L.park(p, 0) }
    }
    L.say(id, !bad.length && !p.errs.length, `ten swipes, a box held at each: ${bad.join('; ') || 'every time saved in its own week, never shown on the other'}; Sunday 19 at ${sun}, Monday 20 at ${mon}`, await L.pic(p, id))
  } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 260), await L.pic(p, id + '-x')) } finally { await c.b.close() }
}
const A = [SDO, '0900', '09:00', '08:00'], B = [END, '1930', '19:30', '18:00'], C = [RMK, 'KEYS WITH SDO', 'KEYS WITH SDO', '']
const set = { chrome: [() => two('chrome', A, B), () => two('chrome', C, A), () => slide('next'), () => slide('prev'), ten], webkit: [() => two('webkit', A, B), () => two('webkit', C, A)] }[process.env.SET || 'chrome']
await Promise.all(set.map(f => f()))
