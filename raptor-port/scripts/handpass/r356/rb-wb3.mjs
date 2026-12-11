// rb-wb3 v1 — WB3: Balances' place, sideways slide and pinch across a trip to Help. Pinch needs CDP touch, so the phone run is a CHROMIUM touch window 402x874 (WebKit cannot send two fingers); the WebKit phone gets the scroll/slide part only. Desktop: scrolled list.
import * as L from './rb-lib.mjs'
const { A, TT, sleep, say, press, shot, row } = L
console.log('rb-wb3 v1')
const geo = s => s.page.evaluate(() => {
  const sc = document.querySelector('[data-testid="bal-scroll"]'); const r0 = document.querySelector('[data-testid^="bal-row-"]')
  const rr = r0 ? r0.getBoundingClientRect() : null
  const names = [...document.querySelectorAll('[data-testid^="bal-name-"]')].filter(e => e.getBoundingClientRect().width > 1).slice(0, 2).map(e => Math.round(e.getBoundingClientRect().left) + ':' + Math.round(e.getBoundingClientRect().width))
  const bar = document.querySelector('.topbar, #topbar, header')
  return { listTop: sc ? Math.round(sc.scrollTop) : null, listLeft: sc ? Math.round(sc.scrollLeft) : null, listScrollW: sc ? sc.scrollWidth : null, listClientW: sc ? sc.clientWidth : null, winY: Math.round(scrollY), rowW: rr ? Math.round(rr.width) : null, rowH: rr ? Math.round(rr.height) : null, names, vvScale: window.visualViewport ? Math.round(window.visualViewport.scale * 100) / 100 : null, barBottom: bar ? Math.round(bar.getBoundingClientRect().bottom) : null }
})
async function pinchSteps(s, cx, cy, d0, d1, { end = true, steps = 10, shotName = null } = {}) {
  const c = await A.cdp(s)
  const pts = d => [{ x: cx - d / 2, y: cy, id: 1 }, { x: cx + d / 2, y: cy, id: 2 }]
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(d0) })
  for (let i = 1; i <= steps; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(d0 + (d1 - d0) * i / steps) }); await sleep(20) }
  if (shotName) await shot(s, shotName)
  if (end) { await sleep(150); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(500) }
}
const scrollList = (s, top, left) => s.page.evaluate(([t, l]) => { const sc = document.querySelector('[data-testid="bal-scroll"]'); if (sc) { sc.scrollTop = t < 0 ? sc.scrollHeight : t; if (l !== null) sc.scrollLeft = l < 0 ? sc.scrollWidth : l } }, [top, left])

const runs = [
  ['d', { ...A.DESK }, false], ['pc', { eng: 'chromium', w: 402, h: 874, scale: 3, touch: true }, true], ['p', A.PHONE, false]
]
for (const [tag, size, doPinch] of runs) {
  A.lot(`wb3-${tag}`, 'rb-wb3 v1')
  const p = await A.profile({ size, dz: size.touch || size.eng === 'webkit' ? null : 1.25 }); const s = await A.win(p)
  await A.signIn(s, 'ad'); await L.toBal(s, `${tag}-wb3-00`)
  const g00 = await geo(s)
  if (doPinch) { await pinchSteps(s, 200, 560, 260, 90, { shotName: null }); await sleep(500) }
  await shot(s, `${tag}-wb3-01-zoomed`)
  const g0 = await geo(s)
  await scrollList(s, 250, size.touch ? 80 : null); await sleep(500)
  await scrollList(s, -1, null); await sleep(600)
  await shot(s, `${tag}-wb3-02-foot`)
  const g1 = await geo(s)
  await L.goTo(s, 'help'); await sleep(500)
  await s.page.evaluate(() => scrollTo(0, 99999)); await sleep(400)
  await shot(s, `${tag}-wb3-03-help-foot`)
  await L.goTo(s, 'leavewar'); await sleep(1500)
  await shot(s, `${tag}-wb3-04-back`)
  const g2 = await geo(s)
  say('  FULL', JSON.stringify({ g00, g0, g1, g2 })); row(`${tag}-WB3 place/slide/zoom across Help`, 'RECORD', { start: g00, afterPinchOut: g0, atFootAndSlid: g1, onReturn: g2, kept: { listTop: g1.listTop === g2.listTop, listLeft: g1.listLeft === g2.listLeft, rowW: g1.rowW === g2.rowW } })
  if (doPinch) {
    await scrollList(s, 200, null); await sleep(400)
    await pinchSteps(s, 200, 500, 100, 200, { end: false, shotName: `${tag}-wb3-05-midpinch` })
    const mid = await s.page.evaluate(() => { const hs = [...document.querySelectorAll('.bp-head, .bp-table thead, [data-testid="bal-head"]')].find(e => e.getBoundingClientRect().width > 1); const bar = document.querySelector('.topbar, #topbar, header'); return { head: hs ? Math.round(hs.getBoundingClientRect().top) : null, barBottom: bar ? Math.round(bar.getBoundingClientRect().bottom) : null } })
    const c = await A.cdp(s); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(600)
    await shot(s, `${tag}-wb3-06-after-pinch`)
    row(`${tag}-WB3 pinch part-way down, mid-pinch`, 'RECORD', { mid, after: await geo(s) })
  }
}
await A.finish()
