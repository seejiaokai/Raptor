// Step 3: quick presses. Pairs of lines 60 to 500 ms apart, and a line at once after a day arrow, a wheel turn, a swipe of the foot bar, a change of week.
// usage: s3-quick <new|main> <board|edit|view> <state> <pairs|after>
import { launch, open, go, watch, lines, rank, brief, pic, sleep } from './lib.mjs'
import fs from 'node:fs'
const [, , build, pg, state, part] = process.argv
const b = await launch(); const p = await open(b, { build, w: 1229, h: 800, state: JSON.parse(fs.readFileSync(state)) }); p.setDefaultTimeout(4000)
await go(p, pg === 'view' ? 'viewsched' : 'editsched')
if (pg === 'board') { await p.evaluate(() => window.openScheduler(2)); await sleep(400); await p.click('#sbHist') }
else if (pg === 'edit') await p.click('#histBtn')
else await p.locator('#vWeek .day-head [data-chgtab], #vWeek .day-head [data-pendlist], #vWeek .day-head .dpend, #vWeek .day-head .dhist').first().click()
await sleep(350)
await p.locator('.chgwin .win-tab', { hasText: 'All changes' }).click()
await p.locator('.chgwin .cw-day', { hasText: 'Week' }).click(); await sleep(250); await watch(p)
const ls = (await lines(p)).filter(l => l.k && !/^gn:/.test(l.k))
// brings a line into the window's list and gives the point to press
const at = i => p.evaluate(i => { const e = document.querySelectorAll('.chgwin button.cw-l')[i], l = document.querySelector('.chgwin .cw-body'); const q = e.getBoundingClientRect(), r = l.getBoundingClientRect(); if (q.top < r.top + 4 || q.bottom > r.bottom - 4) l.scrollTop += q.top - r.top - 60; const n = e.getBoundingClientRect(); return [n.left + 60, n.top + n.height / 2] }, i)
const reset = () => p.evaluate(() => window.__w.reset())
let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n
let bad = 0, n = 0; const tally = {}
const end = async (name, l, expectKey) => {
  await sleep(1700); const r = await p.evaluate(() => window.__w.read()); await sleep(500); const r2 = await p.evaluate(() => window.__w.read())
  const v = rank(r2), still = r.none || r2.none || (r.box + '' === r2.box + ''); n++
  const t = v >= 2 ? v : v < 0 ? 'none' : 'cut'; tally[t] = (tally[t] || 0) + 1
  console.log([name, l.k, v, still ? '' : 'MOVED LATER ' + r.box + ' > ' + r2.box, brief(r2)].join(' | '))
  if (v < 2 && bad++ < 6) await pic(p, `s3-${build}-${pg}-${part}-${n}`)
}
if (part === 'pairs') {
  const cdp = await p.context().newCDPSession(p)
  await p.evaluate(() => { window.__c = []; window.addEventListener('click', e => window.__c.push([performance.now(), e.target.closest('.cw-l')?.dataset.cwkey]), true) })
  const click = ([x, y]) => { for (const type of ['mousePressed', 'mouseReleased']) cdp.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }).catch(() => {}) }
  for (const gap of [60, 120, 200, 300, 400, 500, 60, 120, 200, 300, 60, 250, 500, 90]) {
    // both lines wholly in the list at once, as a hand would press them; the gap is read off the page's own clicks
    const a = rnd(ls.length - 6), A = ls[a]
    await at(A.i); await sleep(80); const pa = await at(A.i)
    const see = await p.evaluate(() => { const r = document.querySelector('.chgwin .cw-body').getBoundingClientRect(); return [...document.querySelectorAll('.chgwin button.cw-l')].map((e, i) => { const q = e.getBoundingClientRect(); return [i, q.left + 60, q.top + q.height / 2, q.top >= r.top && q.bottom <= r.bottom] }).filter(x => x[3]) })
    const cand = see.filter(x => x[0] !== A.i && ls.some(l => l.i === x[0])), c = cand[rnd(cand.length)], B = ls.find(l => l.i === c[0])
    await reset(); await p.evaluate(() => { window.__c = [] }); click(pa); await sleep(gap); click([c[1], c[2]])
    await sleep(100); const cl = await p.evaluate(() => window.__c), ok = cl.length === 2 && cl[1][1] === B.k
    if (!ok) { console.log('pair ' + gap, 'NOT PRESSED', JSON.stringify(cl)); continue }
    await end(`pair ${gap} (${Math.round(cl[1][0] - cl[0][0])}ms) ${A.k.slice(0, 14)} >`, B)
  }
} else {
  const nextSel = pg === 'board' ? '#schedBoard [data-sbtab="4"]' : '#weekNext', prevSel = pg === 'board' ? '#schedBoard [data-sbtab="0"]' : '#weekPrev'
  const pick = [3, 12, 22, 34, 47, 60].map(i => ls[i % ls.length])
  for (const [i, l] of pick.entries()) for (const how of ['arrow', 'wheel', ...(part === 'week' && i < 2 ? ['week'] : [])]) {
    const q = await at(l.i); await sleep(80); await reset()
    if (how === 'arrow') { await p.locator(i % 2 ? prevSel : nextSel).first().click(); if (pg === 'board') await sleep(120); else await sleep(60) }
    if (how === 'wheel') { await p.mouse.move(400, 500); await p.mouse.wheel(0, i % 2 ? -900 : 900); await sleep(40) }
    if (how === 'week') {
      const chip = t => pg === 'board' ? p.locator(`#schedBoard [data-sbweek]`).nth(t === 'on' ? 1 : 0) : p.locator('.topweeks button, button, .wk', { hasText: t === 'on' ? 'Jul 20' : 'Jul 13' }).first()
      try { await chip('on').click(); await sleep(500); await chip('back').click(); await sleep(250) } catch (e) { console.log('week NOT DONE', String(e).slice(0, 80)); continue }
      const now = await lines(p), m = now.find(x => x.k === l.k); if (!m) { console.log('after week: the line is not listed', l.k, now.length); continue }
      const q2 = await at(m.i); await reset(); await p.mouse.click(...q2); await end('after week', m); continue
    }
    // the list may have been redrawn by a change of day: press where the line now is
    const now = await lines(p), m = now.find(x => x.k === l.k); if (!m) { console.log(how, 'line gone from list', l.k); continue }
    const q3 = m.i === l.i ? q : await at(m.i)
    await p.mouse.click(...q3); await end('after ' + how, l)
  }
}
console.log('# tally', n, JSON.stringify(tally), 'errors', p.errs.join(';'))
await b.close()
