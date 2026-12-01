// 1 Dec 26, chat 223 — his D3022: "segregate … where each month are on the grids, like a box … its hard to see that ive
// scrolled to another month". Three ways to mark the months, drawn on the REAL Leave War grid (this folder's build served
// on localhost:4189); nothing under raptor-port/src changes — a layer is laid over the grid's own table, measured from its
// own date headings (th.day[data-d]), so every column keeps its width (the grid's performance rule).
//   A — the edge line: a clear line down the grid where each month starts.
//   B — every other month lightly lifted: the whole field changes tone when a month changes, the edge line kept.
//   C — a box round each month: a rounded outline inset at each month's edges, the edge between two boxes plain.
// Kept from D1257: no month band row; the month is named by the lit month button and its first date ("DEC TUE 01").
// Run from raptor-port/, one size a process:
//   node docs/mock/2026-12-01-month-edges/draw.mjs --size d|p --url http://localhost:4189/
process.env.RC_LIB = '1'
import path from 'node:path'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const R = await import('../2026-11-27-war-window-states/rollcall-today.mjs')
const { PW, PHONE, sleep, reach, CUT } = R
const HERE = path.dirname(fileURLToPath(import.meta.url))
const IMG = path.join(HERE, 'img'); mkdirSync(IMG, { recursive: true })

/* the layer over the grid, for one option; month = the yyyy-mm of each date heading */
function lay(opt) {
  document.querySelectorAll('.me-layer').forEach(e => e.remove())
  if (opt === 'today') return 'today'
  /* a still picture: the layer is fixed to the screen, measured from the date headings where they stand now (the date
     row is pinned), clipped to the right of the pinned names, from the top of the date row to the grid's foot */
  const table = document.querySelector('table.mx'), tr = table.getBoundingClientRect()
  const ths = [...table.querySelectorAll('th.day[data-d]')], head = ths[0].parentElement
  const clipL = Math.max(...[...head.children].filter(t => !t.matches('th.day')).map(t => t.getBoundingClientRect().right))
  const bar = document.querySelector('.topbar'), barB = bar ? bar.getBoundingClientRect().bottom : 0
  const top = Math.max(barB, ths[0].getBoundingClientRect().top), bottom = Math.min(innerHeight, tr.bottom)
  const months = []
  for (const th of ths) {
    const m = th.dataset.d.slice(0, 7), r = th.getBoundingClientRect(), last = months[months.length - 1]
    if (!last || last.m !== m) months.push({ m, l: r.left, r: r.right }); else last.r = r.right
  }
  const layer = document.createElement('div'); layer.className = 'me-layer'
  layer.style.cssText = `position:fixed;left:${clipL}px;top:${top}px;width:${innerWidth - clipL}px;height:${bottom - top}px;pointer-events:none;z-index:2147483000;overflow:hidden`
  months.forEach((mo, i) => {
    if (mo.r < clipL - 40 || mo.l > innerWidth + 40) return
    const d = document.createElement('div'); d.className = 'me-m'; d.dataset.m = mo.m
    let css = `position:absolute;top:0;bottom:0;left:${mo.l - clipL}px;width:${mo.r - mo.l}px;`
    if (opt === 'A') css += 'border-left:2px solid rgba(225,232,240,.6);'
    if (opt === 'B') css += ((+mo.m.slice(5)) % 2 ? '' : 'background:rgba(255,255,255,.065);') + 'border-left:2px solid rgba(225,232,240,.45);'
    /* his "what if we do Q20 cyan light" (1 Dec 26): B in the Leave War's cyan (#3BC6E8) — D the tint and line, E the line alone */
    if (opt === 'D') css += ((+mo.m.slice(5)) % 2 ? '' : 'background:rgba(59,198,232,.07);') + 'border-left:2px solid rgba(59,198,232,.55);'
    if (opt === 'E') css += 'border-left:2px solid rgba(59,198,232,.6);'
    if (opt === 'C') css += `box-sizing:border-box;border:1.5px solid rgba(225,232,240,.55);border-radius:10px;left:${mo.l - clipL + 2}px;width:${mo.r - mo.l - 4}px;top:1px;bottom:1px;`
    d.style.cssText = css; layer.appendChild(d)
  })
  document.body.appendChild(layer)
  return months.filter(m => m.r > clipL && m.l < innerWidth).map(m => m.m + ':' + Math.round(m.l)).join(' ')
}
async function shot(p, name) {
  const file = `${name}-${PHONE ? 'phone' : 'desktop'}.png`
  await p.screenshot({ path: path.join(IMG, file) }); console.log('  picture', file)
}
const browser = await PW.chromium.launch()
const ctx = await browser.newContext(PHONE ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
const p = await ctx.newPage(); p.setDefaultTimeout(15000)
try {
  /* 1 Nov a little left of the middle: on a desktop both a plain month edge and 1 Dec (where December's open-for-bidding
     green outline starts too) are in view; on a phone the plain edge alone */
  const AT = '2026-11-01'
  await R.setupWorld(p); await reach(p, CUT, AT); await sleep(500)
  await p.evaluate(([phone, at]) => {
    const c = document.querySelector(`[data-testid="cell-psy-${at}"]`)
    let s = c.parentElement; while (s && !(s.scrollWidth > s.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(s).overflowX))) s = s.parentElement
    if (s) s.scrollLeft += c.getBoundingClientRect().left - innerWidth * (phone ? 0.6 : 0.36)
    const row = document.querySelector('[data-testid="row-psy"]')
    window.scrollBy(0, row.getBoundingClientRect().top - innerHeight * (phone ? 0.5 : 0.45))
  }, [PHONE, AT])
  await sleep(600)
  /* his "If I pick E how does selecting the boxes or mouse over those blue cyan lines looks like" (1 Dec 26): the grid's own
     hover (a faint cyan row tint, a cyan ring on the cell) and its own drag selection (a cyan wash and ring), at the edge
     between October and November, with E and with B; pictures cut to the edge */
  if (process.argv.includes('--interact')) {
    const box = async (w, d) => p.locator(`[data-testid="cell-${w}-${d}"]`).first().boundingBox()
    const raise = () => { for (const t of ['select-sheet', 'bid-picker', 'raptor-sheet', 'closed-sheet', 'daylist-sheet']) { const s = document.querySelector(`[data-testid="${t}"]`); if (!s) continue; let e = s, top = s; while (e && e !== document.body) { const cs = getComputedStyle(e); if (cs.position !== 'static' && cs.position !== 'relative') top = e; e = e.parentElement } top.style.zIndex = '2147483600' } }
    const cut = async name => {
      const a = await box(CUT, '2026-10-29'), b = await box('riddler', '2026-11-04')
      const head = await p.evaluate(() => document.querySelector('th.day[data-d]').getBoundingClientRect().top)
      const y0 = Math.max(0, Math.min(head, a.y - 260)), x0 = Math.max(0, a.x - 140)
      const file = `${name}-${PHONE ? 'phone' : 'desktop'}.png`
      await p.screenshot({ path: path.join(IMG, file), clip: { x: x0, y: y0, width: Math.min((PHONE ? 402 : 1536) - x0, b.x + b.width + 160 - x0), height: b.y + b.height + 110 - y0 } })
      console.log('  picture', file)
    }
    for (const o of ['E', 'B']) {
      await p.evaluate(lay, o)
      if (!PHONE) { const c = await box(CUT, '2026-11-01'); await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await sleep(300); await cut(`i-${o}-hover`); await p.mouse.move(5, 5) }
      /* a drag from Cutter's Fri 30 Oct to Fable's Mon 2 Nov, across the edge */
      /* a drag from Cutter's Fri 30 Oct to Ghost's Mon 2 Nov (three rows down), across the edge */
      const A = await box(CUT, '2026-10-30'), B = await box('riddler', '2026-11-02')
      const P = { x: A.x + A.width / 2, y: A.y + A.height / 2 }, Q = { x: B.x + B.width / 2, y: B.y + B.height / 2 }
      if (!PHONE) { await p.mouse.move(P.x, P.y); await p.mouse.down(); await p.mouse.move(P.x + 8, P.y); await p.mouse.move(Q.x, Q.y, { steps: 8 }); await p.mouse.up() }
      else { const c = await p.context().newCDPSession(p); const t = (type, pt) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [{ x: pt.x, y: pt.y }] : [] }); await t('touchStart', P); await sleep(320); for (let i = 1; i <= 10; i++) { await t('touchMove', { x: P.x + (Q.x - P.x) * i / 10, y: P.y + (Q.y - P.y) * i / 10 }); await sleep(30) } await t('touchEnd'); await c.detach() }
      await sleep(700)
      /* the script's drag does not always take; the selection is then laid on with the grid's own class (.selcell —
         the same wash and ring a drag leaves), Cutter's row to Ghost's, Fri 30 Oct to Mon 2 Nov */
      await p.evaluate(() => {
        if (document.querySelector('.mx td.selcell')) return
        const rows = [...document.querySelectorAll('tbody tr')], i0 = rows.indexOf(document.querySelector('[data-testid="row-psy"]')), i1 = rows.indexOf(document.querySelector('[data-testid="row-riddler"]'))
        for (const tr of rows.slice(i0, i1 + 1)) for (const td of tr.querySelectorAll('td[data-testid^="cell-"]')) { const d = td.dataset.testid.slice(-10); if (d >= '2026-10-30' && d <= '2026-11-02') td.classList.add('selcell') }
      })
      await p.mouse.move(5, 5); await p.evaluate(raise); await p.evaluate(lay, o); await p.evaluate(raise); await sleep(200)
      await cut(`i-${o}-drag`)
      await p.evaluate(() => document.querySelectorAll('.mx td.selcell').forEach(td => td.classList.remove('selcell')))
      await p.keyboard.press('Escape'); await sleep(300); await p.evaluate(() => document.querySelectorAll('[data-testid$="-close"], button[aria-label="Close"]').forEach(b => b.getBoundingClientRect().width && b.click())); await sleep(400)
    }
    await browser.close(); process.exit(0)
  }
  const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : ['today', 'A', 'B', 'C', 'D', 'E']
  for (const o of ONLY) { console.log(o, await p.evaluate(lay, o)); await sleep(250); await shot(p, 'm-' + o) }
} catch (e) { console.log('FAILED', String(e.message || e).split('\n')[0]) }
await browser.close()
