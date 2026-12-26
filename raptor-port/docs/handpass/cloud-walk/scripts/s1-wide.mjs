// Step 1: a phone's Board in Desktop layout, scrolled left / middle / right and top / middle / foot, pinched; seven kinds of line at each.
// usage: s1-wide <new|main> <chrome|webkit> <zoom small|normal|large> <state> <x left|mid|right|-> (- : the ordinary phone layout)
import { launch, open, go, watch, press, lines, rank, brief, pic, sleep } from './lib.mjs'
import fs from 'node:fs'
const [, , build, engine, zoom, state, xpos] = process.argv, narrow = xpos === '-'
const b = await launch(engine); const p = await open(b, { build, w: 402, h: 780, phone: true, state: JSON.parse(fs.readFileSync(state)) })
p.setDefaultTimeout(5000)
const tag = `s1-${build}-${engine}-${narrow ? 'narrow' : zoom + '-' + xpos}`
await go(p, 'editsched'); await p.evaluate(() => window.openScheduler(2)); await sleep(500)
if (!narrow) { await p.locator('#sbMore').tap(); await sleep(150); await p.locator('#sbMoreWide').tap(); await sleep(500) }
if (zoom !== 'normal' && !narrow) {
  const cdp = await p.context().newCDPSession(p)
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: i + 1 })) })
  const [d0, d1] = zoom === 'small' ? [240, 130] : [120, 200]
  const at = i => { const d = d0 + (d1 - d0) * i / 10; return [[200 - d / 2, 450], [200 + d / 2, 450]] }
  await touch('touchStart', [at(0)[0]]); await sleep(30); await touch('touchStart', at(0)); await sleep(30)
  for (let i = 1; i <= 10; i++) { await touch('touchMove', at(i)); await sleep(16) }
  await sleep(90); await touch('touchEnd', []); await sleep(500)
}
const dims = () => p.evaluate(() => {
  const B = document.getElementById('schedBoard')
  return [B, ...B.querySelectorAll('*')].filter(e => { const s = getComputedStyle(e); return (e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(s.overflowY)) || (e.scrollWidth > e.clientWidth + 40 && /auto|scroll/.test(s.overflowX)) })
    .map(e => [(e.id || e.className).toString().slice(0, 30), e.scrollLeft, e.scrollWidth, e.clientWidth, Math.round(e.scrollTop), e.scrollHeight, e.clientHeight].join(','))
})
console.log('#', tag, 'zoom', await p.evaluate(() => getComputedStyle(document.querySelector('#schedBoard .sb-main')).zoom), 'scrollers', await dims())
await p.locator('#sbHist').tap(); await sleep(400)
await p.locator('.chgwin .win-tab', { hasText: 'All changes' }).tap()
await p.locator('.chgwin .cw-day', { hasText: 'Wed' }).tap(); await sleep(250); await watch(p)
const want = { remark: /^fr:/, seat: /^2.*[.]p$/, takeoff: /^ff:.*to$/, intime: /^it:/, ground: /^gr:.*rmks/, note: /^dn:/, duty: /^dr:.*rmks/ }
const ls = await lines(p), pick = Object.entries(want).map(([n, re]) => [n, ls.find(l => re.test(l.k))]); console.log('# kinds', pick.map(([n, l]) => n + ':' + l?.k).join(' '))
// the place he left the board in: set directly, then read back
const put = (fx, fy) => p.evaluate(([fx, fy]) => {
  const B = document.getElementById('schedBoard')
  const all = [B, ...B.querySelectorAll('*')], sc = (ax) => all.find(e => { const s = getComputedStyle(e); return ax === 'x' ? e.scrollWidth > e.clientWidth + 40 && /auto|scroll/.test(s.overflowX) : e.scrollHeight > e.clientHeight + 200 && /auto|scroll/.test(s.overflowY) })
  const X = sc('x'), Y = sc('y')
  if (X) X.scrollTo({ left: (X.scrollWidth - X.clientWidth) * fx, behavior: 'instant' }); if (Y) Y.scrollTo({ top: (Y.scrollHeight - Y.clientHeight) * fy, behavior: 'instant' })
  return [X && Math.round(X.scrollLeft), Y && Math.round(Y.scrollTop)]
}, [fx, fy])
let bad = 0, n = 0; const tally = {}
for (const [xn, fx] of [[xpos, { left: 0, mid: 0.5, right: 1, '-': 0 }[xpos]]]) for (const [yn, fy] of [['top', 0], ['mid', 0.5], ['foot', 1]]) {
  for (const [kind, l] of pick) {
    if (!l) continue
    const bar = p.locator('.chgwin.bar .cw-barbtn'); if (await bar.count()) { await bar.tap(); await sleep(100) }
    const from = await put(fx, fy); await sleep(60)
    let r; try { r = await press(p, l.i, 1200) } catch (e) { console.log(kind, 'PRESS FAILED', String(e).slice(0, 120)); continue }
    n++; const v = rank(r); tally[v >= 2 ? v : v < 0 ? 'none' : 'cut'] = (tally[v >= 2 ? v : v < 0 ? 'none' : 'cut'] || 0) + 1
    console.log([xn, yn, 'at ' + from, kind, v, brief(r)].join(' | '))
    if (v < 2 && bad++ < 6) await pic(p, `${tag}-${xn}-${yn}-${kind}`); else if (yn === 'foot' && (kind === 'remark' || kind === 'intime' || kind === 'note')) await pic(p, `${tag}-ok-${kind}`)
  }
}
console.log('# tally', n, JSON.stringify(tally), 'errors', p.errs.join(';'))
await b.close()
