// v2 — brief step 6: the ring goes by itself in under two seconds; a second press ends the first; nothing is left a different size or place. Also the foot bar dragged.
// args: page  calm|motion  phone|desk
import { open, saber, nav, pic, say, SCR } from './lib.mjs'
import { openList, lines, press } from './land.mjs'
const [on = 'viewsched', calm = 'motion', dev = 'desk'] = process.argv.slice(2), phone = dev === 'phone'
const root = on === 'board' ? '#sbBoard' : on === 'viewsched' ? '#vWeek' : '#eWeek'
const { browser, page } = await open({ state: SCR + '/state4.json', calm: calm === 'calm', phone, engine: phone ? 'webkit' : 'chrome', scale: 2 }); page.setDefaultTimeout(6000)
try {
  await saber(page); await nav(page, on === 'viewsched' ? on : 'editsched'); await openList(page, on, 1); await page.waitForTimeout(2500)
  const all = (await lines(page)).filter(l => l.day === 'Tue')
  for (const w of ['HALL B', 'KEYS WITH OPS', 'LAST JET', '05:55', 'Take-off', 'taken off', 'GROUND NAME', 'Input']) {
    const l = all.find(x => x.words.includes(w)); if (!l) { say('no line', w); continue }
    await press(page, l.i, { tap: phone }); await page.waitForTimeout(1900)               // already there, so only the ring can change anything
    const show = page.locator('.chgwin.bar .cw-barbtn'); if (await show.count()) { await show.tap(); await page.waitForTimeout(250) }
    const r = await page.evaluate(async ([i, root]) => {
      const els = () => [...document.querySelectorAll(root + ' *')].filter(e => !e.closest('.chgwin')), read = () => els().map(e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map(v => Math.round(v * 4)).join() })
      const before = read(), t0 = performance.now(); document.querySelectorAll('.chgwin .cw-l')[i].click(); let on = null, off = null, mid = null, seen = [], same = true, op = null
      for (let k = 0; k < 500; k++) { await new Promise(r => requestAnimationFrame(r)); const e = document.querySelector('.chgflash'), t = performance.now() - t0
        if (e && on == null) on = t; if (e) { const c = getComputedStyle(e).outlineColor + ' ' + getComputedStyle(e).outlineWidth; if (seen.at(-1) !== c) seen.push(c); op = 1; for (let p = e; p; p = p.parentElement) op *= +getComputedStyle(p).opacity }
        if (e && t - on > 500 && !mid) mid = read(); if (!e && on != null) { off = t; break } }
      const after = read(), diff = (a, b) => a && b ? (a.length !== b.length ? 'count ' + a.length + '→' + b.length : a.filter((v, i) => v !== b[i]).length) : 'none'
      return { up: Math.round(off - on) + 'ms', boxes: before.length, during: diff(before, mid), after: diff(before, after), left: document.querySelectorAll('.chgflash,.chgroom').length, looks: seen.length, first: seen[0], opacity: +(op ?? 0).toFixed(2) }
    }, [l.i, root]); say(l.words.slice(0, 50), JSON.stringify(r))
    // the painted ring, held up close
    await press(page, l.i, { tap: phone }); const b = await page.evaluate(() => { const q = window.__lit?.getBoundingClientRect(); return q && [q.left, q.top, q.width, q.height] })
    if (b) { const x = Math.max(0, b[0] - 12), y = Math.max(0, b[1] - 12); await page.screenshot({ path: pic(`06-${on}-${dev}-${calm}-${w.replace(/\W/g, '')}`), clip: { x, y, width: Math.min(b[2] + 24, page.viewportSize().width - x), height: Math.min(b[3] + 24, page.viewportSize().height - y) } }) }
  }
  const [a, b] = ['HALL B', 'KEYS WITH OPS'].map(w => all.find(l => l.words.includes(w)).i)
  const two = await page.evaluate(async ([a, b]) => { const L = document.querySelectorAll('.chgwin .cw-l'), w = ms => new Promise(r => setTimeout(r, ms)), out = [], now = () => [...document.querySelectorAll('.chgflash')].map(e => (e.value ?? e.innerText).slice(0, 20)).join('+'); while (now()) await w(20)
    L[a].click(); await w(600); out.push(now()); L[b].click(); const t0 = performance.now(); let last = ''; while (performance.now() - t0 < 2600) { await w(16); const n = now(); if (n !== last) { out.push(Math.round(performance.now() - t0) + ':' + (n || 'gone')); last = n } } return out }, [a, b]); say('a second press 0.6 s after the first', two)
  if (dev === 'desk' && on !== 'board') {
    const t = await page.locator('.hs-track').boundingBox(), p = () => page.evaluate(r => document.querySelector(r).scrollLeft, root), was = await p()
    const thumb = await page.evaluate(() => { const e = document.querySelector('.hs-track'); return [e.scrollLeft, e.scrollWidth, e.clientWidth] })
    const x = t.x + t.width * (thumb[0] + thumb[2] / 2) / thumb[1]; await page.mouse.move(x, t.y + t.height / 2); await page.mouse.down(); await page.mouse.move(x + 150, t.y + t.height / 2, { steps: 10 }); await page.mouse.up(); await page.waitForTimeout(500); say('the foot bar dragged: the week went', was, '→', await p())
  }
  say('errors', page.errs)
} catch (e) { say('STOPPED', String(e).slice(0, 400)) } finally { await browser.close() }
