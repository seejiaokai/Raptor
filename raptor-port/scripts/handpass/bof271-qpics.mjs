/* [BANNER-OLD-FINDS] chat 271 (4 Dec 26) — pictures of the real app for four questions to him (L2, L3, L4, L6).
   Brief: docs/superpowers/briefs/2026-12-04-bof271-question-pictures-brief.md. Takes pictures only: every write to the
   app goes through its own controls (tf-walk-B-lib.mjs / alw-lib.mjs, the [PLAN-BANNER-IN-USE] route recipe
   br-route.mjs); the red ring is an injected overlay (position:fixed, pointer-events:none) that touches none of the app's
   elements; an "A" picture adds one small injected style, written in the report and printed here.
   Settings: ALW_URL (the served build, default http://localhost:4273/), QPICS_OUT (the question pictures' folder),
   ALW_OUT (the shared driver's own by-product pictures — its taps — kept out of the question folder), ONLY (l2|l3|l4|l6,
   comma list), PROBE=1 (measure and log only, no pictures). Run from raptor-port/: node scripts/handpass/bof271-qpics.mjs
   v2: the driver's tap pictures go to the scratch folder, not beside the question pictures. */
process.env.ALW_URL ||= 'http://localhost:4273/'
const SCR = 'C:/Users/User/AppData/Local/Temp/claude/s/899989157101/scratchpad/bof271'
process.env.ALW_OUT ||= SCR + '/driver'
process.env.TFB_LOG ||= SCR + '/qpics.log'
process.env.TFB_RES ||= SCR + '/qpics.jsonl'
const { mkdirSync } = await import('node:fs')
const OUT = process.env.QPICS_OUT || 'docs/mock/2026-12-04-banner-old-finds/img'
mkdirSync(process.env.ALW_OUT, { recursive: true }); mkdirSync(SCR, { recursive: true }); mkdirSync(OUT, { recursive: true })
const T = await import('./tf-walk-B-lib.mjs')
const { L, log } = T
console.log('bof271-qpics v3', process.env.ALW_URL, OUT)
const ONLY = (process.env.ONLY || 'l2,l3,l4,l6').split(',')
const PROBE = !!process.env.PROBE
const PUB = 0

/* sizes: PC Chromium 1536x864 at 2x; iPhone WebKit 402x874 at 3x, touch */
L.SIZES.D.opts = { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 }
L.SIZES.P.opts = { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }

/* ---- the ring and the crop ---- */
const ring = (p, rects, pad = 3) => p.evaluate(([rects, pad]) => {
  for (const r of rects) {
    const d = document.createElement('div'); d.className = 'qpic-ring'
    d.style.cssText = `position:fixed;left:${r.x - pad - 3}px;top:${r.y - pad - 3}px;width:${r.w + 2 * pad + 6}px;height:${r.h + 2 * pad + 6}px;border:3px solid #ff1f1f;border-radius:7px;box-sizing:border-box;pointer-events:none;z-index:2147483647`
    document.body.appendChild(d)
  }
}, [rects, pad])
const unring = p => p.evaluate(() => document.querySelectorAll('.qpic-ring').forEach(e => e.remove()))
/* the box of the first VISIBLE match of a selector, in viewport coordinates */
const box = (p, sel) => p.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 })
  if (!e) return null
  const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }
}, sel)
const union = (...bs) => { bs = bs.filter(Boolean); const x0 = Math.min(...bs.map(b => b.x)), y0 = Math.min(...bs.map(b => b.y)), x1 = Math.max(...bs.map(b => b.x + b.w)), y1 = Math.max(...bs.map(b => b.y + b.h)); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } }
/* a picture of `area` (+pad), clamped to the screen and to maxW CSS px wide (centred on `area`) */
async function shot(p, name, area, { pad = 16, maxW = 600 } = {}) {
  const vw = p.viewportSize()
  let x = Math.max(0, area.x - pad), y = Math.max(0, area.y - pad)
  let w = Math.min(vw.width - x, area.w + 2 * pad), h = Math.min(vw.height - y, area.h + 2 * pad)
  if (w > maxW) { const cx = area.x + area.w / 2; x = Math.max(0, Math.min(vw.width - maxW, cx - maxW / 2)); w = maxW }
  const file = `${OUT}/${name}`
  if (!PROBE) await p.screenshot({ path: file, clip: { x, y, width: w, height: h } })
  log('shot', name, { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) })
  return name
}
const style = (p, css) => p.addStyleTag({ content: css }).then(() => p.waitForTimeout(250))

/* ---- the fixture: a published day 0 (the Original), AL1 published, then one edit left unpublished ---- */
async function fixture(p) {
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  const out = []
  out.push(await T.setTraffic(p, PUB, 0, ['ORIG ONE']))
  out.push((await L.publishDay(p, PUB)).st)
  out.push(await T.setTraffic(p, PUB, 0, ['AL1 ONE'])); out.push((await L.publishAL(p, PUB)).st)
  out.push(await T.setTraffic(p, PUB, 0, ['DRAFT ONE']))
  out.push(await L.dayState(p, PUB))
  log('fixture', out)
  return out
}

/* ====== L2 — the board's look banner inside the Live Checks box (PC), and the phone's board ====== */
async function l2pc() {
  const { b, p } = await L.world('D'); p.size = 'D'; p._scen = 'l2'
  await fixture(p)
  await L.openBoard(p, PUB)
  log('look Original (board)', await T.lookAt(p, PUB, 'Original'))
  const ld = p.locator('#schedBoard .dprev-bar [data-restore]').filter({ visible: true }).first()
  await ld.click(); await L.wait(p, 600)
  const m = await p.evaluate(() => {
    const w = document.getElementById('sbWarn'), bar = w && w.querySelector('.dprev-bar')
    const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round) }
    return { warn: w && R(w), sh: w && w.scrollHeight, ch: w && w.clientHeight, st: w && w.scrollTop, ov: w && getComputedStyle(w).overflowY, bar: bar && R(bar), barText: bar && bar.innerText.replace(/\s+/g, ' ').slice(0, 160), lines: w ? w.querySelectorAll('.wln').length : 0, head: (w && w.querySelector('.wh') || {}).innerText }
  })
  log('l2 board', m)
  if (!(m.sh > m.ch + 40)) { log('L2 NOT REACHED: the Live Checks box does not scroll'); await b.close(); return }
  /* scroll the box down a little by the wheel over it, so the banner is half out of sight at its top */
  const wb = await box(p, '#sbWarn')
  await p.mouse.move(wb.x + wb.w / 2, wb.y + wb.h * 0.6)
  const want = Math.round(m.bar[3] / 2) + 10
  await p.mouse.wheel(0, want); await L.wait(p, 500)
  let st = await p.evaluate(() => document.getElementById('sbWarn').scrollTop)
  if (Math.abs(st - want) > 4) { await p.evaluate(v => { document.getElementById('sbWarn').scrollTop = v }, want); await L.wait(p, 300); st = await p.evaluate(() => document.getElementById('sbWarn').scrollTop) }
  log('l2 scrolled', { want, st })
  const geo = () => p.evaluate(() => {
    const w = document.getElementById('sbWarn'), bar = w.querySelector('.dprev-bar')
    const wr = w.getBoundingClientRect(), br = bar.getBoundingClientRect()
    const top = document.elementFromPoint(wr.left + wr.width / 2, wr.top + 3)
    return { warnTop: Math.round(wr.top), barTop: Math.round(br.top), barBot: Math.round(br.bottom), st: w.scrollTop, atBoxTop: top ? (top.closest('.dprev-bar') ? 'banner' : top.className || top.tagName) : null, barBg: getComputedStyle(bar).backgroundColor + ' ' + getComputedStyle(bar).backgroundImage.slice(0, 80) }
  })
  const g0 = await geo(); log('l2 today geometry', g0)
  const side = { x: wb.x, y: wb.y - 30, w: wb.w, h: wb.h + 60 }
  /* ring: the part of the banner still in sight at the box's top, where it is cut */
  const cut = { x: wb.x + 6, y: wb.y, w: wb.w - 12, h: Math.max(8, g0.barBot - wb.y) }
  await ring(p, [cut], 2)
  await shot(p, 'l2-pc-today.png', side, { pad: 14 })
  await unring(p)
  /* A: the banner held at the top of the box while the warnings scroll under it */
  /* sticky to the box's top edge (top:-10px undoes the box's 10px top padding); the bar's own see-through black laid on
     the side column's solid panel colour, so nothing shows through it; a 10px panel-coloured spread hides the warnings
     passing in the bar's 10px side margins */
  const CSS_A = '#sbWarn>.dprev-bar{position:sticky;top:-10px;z-index:3;background:linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.25)),var(--panel);box-shadow:0 0 0 10px var(--panel)}'
  const CSS = process.env.CSS_A || CSS_A
  log('L2 A style', CSS)
  await style(p, CSS)
  const g1 = await geo(); log('l2 A geometry', g1)
  const bb = await box(p, '#sbWarn>.dprev-bar')
  await ring(p, [bb], 2)
  await shot(p, 'l2-pc-a.png', side, { pad: 14 })
  await unring(p)
  await b.close()
}

async function l2phone() {
  const { b, p } = await L.world('P'); p.size = 'P'; p._scen = 'l2p'
  await fixture(p)
  await L.openBoard(p, PUB)
  log('board up (phone)', await L.boardUp(p))
  log('look Original (phone board)', await T.lookAt(p, PUB, 'Original'))
  const ld = p.locator('#schedBoard .dprev-bar [data-restore]').filter({ visible: true }).first()
  const lb = await ld.boundingBox(); await p.touchscreen.tap(lb.x + lb.width / 2, lb.y + lb.height / 2); await L.wait(p, 700)
  const st = await T.L.boardUp(p)
  const bar = await box(p, '#schedBoard .dprev-bar')
  log('phone banner', bar, await p.locator('#schedBoard .dprev-bar').filter({ visible: true }).first().innerText().catch(() => ''))
  await p.evaluate(() => { const s = document.getElementById('schedBoard'); s && (s.scrollTop = 0) }); await L.wait(p, 300)
  const bar2 = await box(p, '#schedBoard .dprev-bar')
  const top = await box(p, '#schedBoard .sb-top')
  await ring(p, [bar2], 2)
  await shot(p, 'l2-phone-today.png', union(top, bar2, { x: 0, y: bar2.y, w: 402, h: bar2.h + 120 }), { pad: 0, maxW: 402 })
  await unring(p)
  await b.close()
}

/* what has the keys now, and whether it wears :focus-visible */
const active = p => p.evaluate(() => {
  const a = document.activeElement
  if (!a || a === document.body) return { tag: 'BODY' }
  const cs = getComputedStyle(a)
  return { tag: a.tagName, text: (a.innerText || a.value || '').trim().slice(0, 50), attrs: [...a.attributes].filter(x => x.name.startsWith('data-')).map(x => x.name + '=' + x.value).join(','), fv: a.matches(':focus-visible'), outline: cs.outlineStyle + ' ' + cs.outlineColor + ' ' + cs.outlineWidth + ' off' + cs.outlineOffset }
})
/* reach `sel` by the keys: give the keys to the control just before it (Shift+Tab from it), then Tab onto it */
async function tabTo(p, sel) {
  await p.locator(sel).filter({ visible: true }).first().focus(); await L.wait(p, 150)
  await p.keyboard.press('Shift+Tab'); await L.wait(p, 200)
  const before = await active(p)
  await p.keyboard.press('Tab'); await L.wait(p, 300)
  const now = await active(p)
  const on = await p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0); return !!e && document.activeElement === e }, sel)
  log('tabTo', sel, { before, now, on })
  return on
}
/* the app's cyan keyboard ring, as the board's controls wear it (10-board-history.css, owner D1646 / D1771) */
const CYAN = 'outline:2px solid var(--accent);outline-offset:2px'

/* ====== L3 — the banner's buttons under the keys (PC, Edit Schedule's week) ====== */
async function l3() {
  const { b, p } = await L.world('D'); p.size = 'D'; p._scen = 'l3'
  await fixture(p)
  log('look Original (week)', await T.lookAt(p, PUB, 'Original'))
  const bar = `#eWeek section.day[data-day="${PUB}"] .dprev-bar`
  const load = `${bar} [data-restore]`
  log('week banner', await p.locator(bar).filter({ visible: true }).first().innerText())
  await p.locator(bar).filter({ visible: true }).first().evaluate(e => e.scrollIntoView({ block: 'center' })); await L.wait(p, 300)
  if (!(await tabTo(p, load))) { log('L3 NOT REACHED: Tab did not land on Load'); await b.close(); return }
  const lb = await box(p, load), bb = await box(p, bar)
  const area = { x: lb.x - 150, y: bb.y, w: lb.w + 190, h: bb.h }
  await ring(p, [lb], 7)
  await shot(p, 'l3-pc-today.png', area, { pad: 14 })
  await unring(p)
  const CSS = `.dprev-bar button:focus-visible{${CYAN}}`
  log('L3 A style', CSS)
  await style(p, CSS)
  log('L3 A on Load', await active(p))
  await ring(p, [await box(p, load)], 7)
  await shot(p, 'l3-pc-a.png', area, { pad: 14 })
  await unring(p)
  await b.close()
}

/* ====== L4 (v3, the host's second ask) — SUNDAY, the week's last day, which the phone stops flush against the right
   edge: the parked AIRCREW tab over its rows' right ends and its look banner's button (iPhone) ====== */
const SUN = 6
/* reach a day as a person does on the phone: the top bar's calendar ("Jump to a date"), then the day */
async function calJump(p, iso) {
  const c = p.locator('button.filt-cal').filter({ visible: true }).first()
  const cb = await c.boundingBox(); await p.touchscreen.tap(cb.x + cb.width / 2, cb.y + cb.height / 2); await L.wait(p, 700)
  const d = p.locator(`#weekCal [data-iso="${iso}"]`).filter({ visible: true }).first()
  if (!(await d.count())) return 'FAILED no ' + iso + ' in the calendar'
  const db = await d.boundingBox(); await p.touchscreen.tap(db.x + db.width / 2, db.y + db.height / 2); await L.wait(p, 1200)
  return p.evaluate(() => { const w = document.getElementById('eWeek'); return { scrollLeft: Math.round(w.scrollLeft), max: w.scrollWidth - w.clientWidth, cal: !!document.querySelector('#weekCal:not([hidden])') } })
}
const dayBox = (p, di) => p.evaluate(di => { const r = document.querySelector(`#eWeek section.day[data-day="${di}"]`).getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) } }, di)
/* what of day `di` runs under the tab: the day's own boxes, its sections, its words and controls (by their right ends) */
const underTab = (p, di, tx) => p.evaluate(([di, tx]) => {
  const d = document.querySelector(`#eWeek section.day[data-day="${di}"]`)
  const inView = r => r.width > 0 && r.bottom > 0 && r.top < innerHeight
  const secs = [...d.querySelectorAll('.dsec, .allhands, .go, .dprev-bar, .daywarn')].filter(e => inView(e.getBoundingClientRect()))
  const ctl = [...d.querySelectorAll('input, textarea, select, button, .txed, .seat, .ah-row > *, th, td')].filter(e => inView(e.getBoundingClientRect()))
  const R = e => { const r = e.getBoundingClientRect(); return e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + (e.textContent ? ' "' + e.textContent.trim().slice(0, 24) + '"' : '') + ' ' + Math.round(r.left) + '-' + Math.round(r.right) + ' @' + Math.round(r.top) }
  return {
    sectionsUnder: secs.filter(e => e.getBoundingClientRect().right > tx + 0.5).length, sections: secs.length,
    sectionRights: [...new Set(secs.map(e => Math.round(e.getBoundingClientRect().right)))],
    controlsUnder: ctl.filter(e => e.getBoundingClientRect().right > tx + 0.5).map(R).slice(0, 12), controls: ctl.length,
    contentRightMax: Math.round(Math.max(...ctl.map(e => e.getBoundingClientRect().right))),
  }
}, [di, tx])
const secWidths = (p, di) => p.evaluate(di => [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] .dsec, #eWeek section.day[data-day="${di}"] .allhands, #eWeek section.day[data-day="${di}"] .go, #eWeek section.day[data-day="${di}"] .dprev-bar`)].filter(e => e.getBoundingClientRect().width > 0).map(e => Math.round(e.getBoundingClientRect().width)), di)

async function l4() {
  const { b, p } = await L.world('P'); p.size = 'P'; p._scen = 'l4s'
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  /* the fixture, through the app's own controls: Sunday published as it stands (the Original), then one change left
     unpublished — a flying wave added on the Scheduler Board (+ Wave -> Flying wave; the demo Sunday has no flying wave,
     so no Traffic line to change) */
  const fx = []
  fx.push(await L.publishDay(p, SUN))
  fx.push(await T.addWave(p, SUN)); await L.closeBoard(p)
  fx.push(await L.dayState(p, SUN))
  log('l4 Sunday fixture', fx)
  /* to Monday and back to Sunday the way a person does: the calendar */
  log('l4 calendar -> Mon 13 Jul', await calJump(p, '2026-07-13'), 'Monday', await dayBox(p, 0))
  log('l4 calendar -> Sun 19 Jul', await calJump(p, '2026-07-19'), 'Sunday', await dayBox(p, SUN))
  log('look Original (Sunday)', await T.lookAt(p, SUN, 'Original'))
  const bar = `#eWeek section.day[data-day="${SUN}"] .dprev-bar`
  const ld = p.locator(`${bar} [data-restore]`).filter({ visible: true }).first()
  if (await ld.count()) { const lb = await ld.boundingBox(); await p.touchscreen.tap(lb.x + lb.width / 2, lb.y + lb.height / 2); await L.wait(p, 800) }
  log('l4 Sunday banner', await p.locator(bar).filter({ visible: true }).first().innerText().catch(() => '(none)'))
  await p.evaluate(() => window.scrollTo(0, 0)); await L.wait(p, 400)
  const tab = await box(p, '#rosTab'), sun0 = await dayBox(p, SUN)
  const u0 = await underTab(p, SUN, tab.x)
  const acts0 = await box(p, `${bar} .dprev-acts`)
  log('l4 today: tab', tab, 'Sunday', sun0, 'under the tab', u0, 'banner buttons', acts0, acts0 ? 'right end ' + Math.round(acts0.x + acts0.w) + ' vs tab ' + Math.round(tab.x) : '')
  const area = { x: 0, y: 112, w: 402, h: Math.round(tab.y + tab.h + 20 - 112) }
  const rings = [{ x: tab.x - 1, y: tab.y, w: tab.w + 1, h: tab.h }]
  if (acts0 && acts0.x + acts0.w > tab.x) rings.push({ x: tab.x - 70, y: acts0.y, w: 70 + tab.w, h: acts0.h })
  await ring(p, rings, 2)
  await shot(p, 'l4-phone-today.png', area, { pad: 0, maxW: 402 })
  await unring(p)
  const w0 = await secWidths(p, SUN)
  /* A: room at the end of the week's sideways scroll, phone only, so Sunday can stop where Monday does (its left edge at
     the screen's left) instead of flush against the right edge. A generated last flex item, as the desktop's own
     .week::after spacer is (09-week-responsive.css); its width is what the week lacks: Sunday's left offset less the
     12px gap the item brings. */
  const N = Math.max(0, sun0.l - 12)
  const CSS = process.env.CSS_L4 || `@media (max-width:820px){#eWeek::after{content:'';flex:0 0 ${N}px;pointer-events:none}}`
  log('L4 A style', CSS)
  await style(p, CSS)
  log('l4 A calendar -> Mon 13 Jul', await calJump(p, '2026-07-13'), 'Monday', await dayBox(p, 0))
  log('l4 A calendar -> Sun 19 Jul', await calJump(p, '2026-07-19'), 'Sunday', await dayBox(p, SUN))
  /* the calendar's jump reloads the week, which ends the look: look at the Original again and arm Load, as before */
  log('l4 A look Original (Sunday)', await T.lookAt(p, SUN, 'Original'))
  { const l2 = p.locator(`${bar} [data-restore]`).filter({ visible: true }).first(); if (await l2.count()) { const lb = await l2.boundingBox(); await p.touchscreen.tap(lb.x + lb.width / 2, lb.y + lb.height / 2); await L.wait(p, 800) } }
  log('l4 A Sunday banner', await p.locator(bar).filter({ visible: true }).first().innerText().catch(() => '(none)'), 'Sunday', await dayBox(p, SUN))
  await p.evaluate(() => window.scrollTo(0, 0)); await L.wait(p, 400)
  const sun1 = await dayBox(p, SUN), tab1 = await box(p, '#rosTab')
  const u1 = await underTab(p, SUN, tab1.x)
  const acts1 = await box(p, `${bar} .dprev-acts`)
  const w1 = await secWidths(p, SUN)
  log('l4 A: Sunday', sun1, 'under the tab', u1, 'banner buttons', acts1, 'section widths before/after', w0, w1, 'loss', [...new Set(w0.map((v, i) => v - (w1[i] ?? v)))])
  /* rings: the banner's two buttons, now whole; and the clear strip between the day's contents and the tab */
  const keep = await box(p, `${bar} [data-restcancel]`)
  const rs = [{ x: u1.contentRightMax + 4, y: tab1.y, w: Math.max(6, tab1.x - u1.contentRightMax - 8), h: tab1.h }]
  if (keep) rs.push(keep)
  await ring(p, rs, 0)
  await shot(p, 'l4-phone-a.png', area, { pad: 0, maxW: 402 })
  await unring(p)
  /* Monday as it was: its box with the style, reached by the calendar again */
  log('l4 A Monday check', await calJump(p, '2026-07-13'), 'Monday', await dayBox(p, 0), 'section widths', (await secWidths(p, 0)).slice(0, 6))
  if (PROBE) await p.screenshot({ path: SCR + '/l4s-probe-monday-A.png' })
  await b.close()
}

/* ====== L4 v1 — MONDAY (the first ask; kept, writes l4mon-*.png, run with ONLY=l4mon) ====== */
async function l4mon() {
  const { b, p } = await L.world('P'); p.size = 'P'; p._scen = 'l4'
  await fixture(p)
  log('look Original (phone week)', await T.lookAt(p, PUB, 'Original'))
  const bar = `#eWeek section.day[data-day="${PUB}"] .dprev-bar`
  const ld = p.locator(`${bar} [data-restore]`).filter({ visible: true }).first()
  { const lb = await ld.boundingBox(); await p.touchscreen.tap(lb.x + lb.width / 2, lb.y + lb.height / 2); await L.wait(p, 700) }
  log('armed', await p.locator(bar).filter({ visible: true }).first().innerText())
  /* the armed button under the tab: bring the banner to the tab's height (the tab is centred on the screen) */
  const tab = await box(p, '#rosTab')
  const geo = () => p.evaluate(([bar, tab]) => {
    const day = document.querySelector('#eWeek section.day[data-day="0"]')
    const dr = day.getBoundingClientRect(), cs = getComputedStyle(day)
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }
    /* every drawn box inside the day whose right end runs under the tab, and is in the tab's height */
    const under = []
    for (const e of day.querySelectorAll('input, textarea, select, button, .seat, .txed, [data-txt], .wv-row, tr')) {
      if (!vis(e)) continue
      const r = e.getBoundingClientRect()
      if (r.right > tab.x + 0.5 && r.left < tab.x && r.bottom > tab.y && r.top < tab.y + tab.h) under.push({ e: e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + (e.getAttribute('data-txt') ? '[' + e.getAttribute('data-txt') + ']' : ''), l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width) })
    }
    const acts = document.querySelector(bar + ' .dprev-acts')
    return { day: [dr.left, dr.top, dr.width, dr.height].map(Math.round), pad: cs.paddingLeft + ' ' + cs.paddingRight, sizing: cs.boxSizing, week: (r => [r.left, r.width].map(Math.round))(document.getElementById('eWeek').getBoundingClientRect()), acts: acts && (r => [r.left, r.top, r.width, r.height].map(Math.round))(acts.getBoundingClientRect()), under: under.slice(0, 40), nUnder: under.length, sw: document.scrollingElement.scrollWidth }
  }, [bar, tab])
  log('tab', tab)
  /* the banner already stands inside the tab's height at the top of the day (the tab is centred, 226-644 on 874) */
  const g0 = await geo(); log('l4 today', g0)
  /* what runs under the tab: every drawn box of the day whose right end passes the tab's left edge */
  const edge = () => p.evaluate(tx => {
    const d = document.querySelector('#eWeek section.day[data-day="0"]'), out = {}
    for (const e of d.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.right > tx + 0.5 && r.bottom > 0 && r.top < innerHeight) { const k = e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]; out[k] = (out[k] || 0) + 1 } }
    const dr = d.getBoundingClientRect()
    const secs = [...d.querySelectorAll('.dsec, .allhands')].filter(e => e.getBoundingClientRect().width > 0).map(e => Math.round(e.getBoundingClientRect().right))
    const words = [...d.querySelectorAll('input, textarea, .txed, .seat, button, .ah-row > *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight })
    return { dayRight: Math.round(dr.right), under: out, secRights: [...new Set(secs)], contentRightMax: Math.round(Math.max(...words.map(e => e.getBoundingClientRect().right))) }
  }, tab.x)
  const e0 = await edge(); log('l4 today: under the tab', e0)
  if (PROBE) {
    await p.screenshot({ path: SCR + '/l4-probe-full.png' })
    log('l4 probe: day children', await p.evaluate(() => { const d = document.querySelector('#eWeek section.day[data-day="0"]'); const R = e => (r => [r.left, r.top, r.width, r.height].map(Math.round))(e.getBoundingClientRect()); return { scrollY, se: document.scrollingElement.scrollTop, kids: [...d.children].map(e => e.tagName.toLowerCase() + '.' + String(e.className).split(' ').slice(0, 2).join('.') + '@' + R(e).join(',')), wide: [...d.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > 360 && r.top > 0 && r.top < 874 }).slice(0, 30).map(e => e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + '@' + R(e).join(',')) } }))
  }
  const tab0 = await box(p, '#rosTab')
  const acts0 = await box(p, `${bar} .dprev-acts`)
  log('l4 banner buttons', acts0, 'gap to the tab', acts0 ? Math.round(tab0.x - (acts0.x + acts0.w)) : null)
  /* the picture: the top of the day down through the tab's height; ring the tab where it lies over the day's right end */
  const area = { x: 0, y: 112, w: 402, h: Math.round(tab0.y + tab0.h + 20 - 112) }
  await ring(p, [{ x: tab0.x - 1, y: tab0.y, w: tab0.w + 1, h: tab0.h }], 1)
  await shot(p, 'l4mon-phone-today.png', area, { pad: 0, maxW: 402 })
  await unring(p)
  /* A: the day leaves room on its right for the tab, phone only. A right padding on the day (the brief's example) shrinks
     the rows but leaves the day's own frame under the tab; so the day itself is drawn narrower by the tab's width + 6px
     (378 -> 342), the tab then standing over the gap and the next day's peek. Measured below. */
  const NARROW = Math.round(tab0.w) + 6
  const CSS = process.env.CSS_L4 || `@media (max-width:820px){#eWeek section.day{flex-basis:calc(100vw - 24px - ${NARROW}px)}}`
  log('L4 A style', CSS)
  const widths = () => p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] .ah-row, #eWeek section.day[data-day="0"] .dsec, #eWeek section.day[data-day="0"] input, #eWeek section.day[data-day="0"] textarea')].filter(e => e.getBoundingClientRect().width > 0).map(e => Math.round(e.getBoundingClientRect().width)))
  const w0 = await widths()
  await style(p, CSS)
  await p.evaluate(() => { const d = document.querySelector('#eWeek section.day[data-day="0"]'); d.scrollIntoView({ block: 'nearest', inline: 'start' }); window.scrollTo(0, 0) }); await L.wait(p, 700)
  const w1 = await widths()
  const loss = w0.map((v, i) => v - (w1[i] ?? v))
  log('l4 widths before/after (first 12)', w0.slice(0, 12), w1.slice(0, 12), 'loss', [...new Set(loss)].sort((a, b) => a - b))
  const e1 = await edge(); log('l4 A: under the tab', e1)
  const tab1 = await box(p, '#rosTab'), day1 = await box(p, '#eWeek section.day[data-day="0"]')
  log('l4 A day right edge vs tab', { dayLeft: Math.round(day1.x), dayRight: Math.round(day1.x + day1.w), tabLeft: Math.round(tab1.x), acts: await box(p, `${bar} .dprev-acts`) })
  /* ring: the room left between the day's right edge and the tab */
  await ring(p, [{ x: day1.x + day1.w - 2, y: tab1.y, w: tab1.x - (day1.x + day1.w) + 4, h: tab1.h }], 1)
  await shot(p, 'l4mon-phone-a.png', area, { pad: 0, maxW: 402 })
  await unring(p)
  await b.close()
}

/* ====== L6 — View-only Sched's day drop-down under the keys (PC) ====== */
async function l6() {
  const { b, p } = await L.world('D'); p.size = 'D'; p._scen = 'l6'
  await fixture(p)
  await L.go(p, 'viewsched')
  const sel = `#vWeek select[data-vwork="${PUB}"]`
  const opts = await p.locator(sel).first().evaluate(s => [...s.options].map(o => o.value + '=' + o.textContent))
  log('view drop-down', opts)
  await p.locator(sel).filter({ visible: true }).first().evaluate(e => e.scrollIntoView({ block: 'center' })); await L.wait(p, 300)
  if (!(await tabTo(p, sel))) { log('L6 NOT REACHED'); await b.close(); return }
  const sb = await box(p, sel)
  const head = await box(p, `#vWeek section.day[data-day="${PUB}"] .day-head`)
  const area = head ? { x: head.x, y: head.y, w: sb.x + sb.w + 40 - head.x, h: Math.max(head.h, sb.y + sb.h - head.y) } : { x: sb.x - 160, y: sb.y - 40, w: sb.w + 320, h: sb.h + 80 }
  await ring(p, [sb], 7)
  await shot(p, 'l6-pc-today.png', area, { pad: 14 })
  await unring(p)
  /* the keys: Down picks the next choice; is the drop-down still the one holding the keys after the day redraws? */
  const val = () => p.evaluate(sel => { const s = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0); return s ? s.value : null }, sel)
  const k = { start: await val(), startActive: await active(p) }
  await p.keyboard.press('ArrowDown'); await L.wait(p, 700)
  k.afterDown = await val(); k.activeAfterDown = await active(p)
  await p.keyboard.press('ArrowDown'); await L.wait(p, 700)
  k.afterDown2 = await val(); k.activeAfterDown2 = await active(p)
  await p.keyboard.press('ArrowUp'); await L.wait(p, 700)
  k.afterUp = await val(); k.activeAfterUp = await active(p)
  k.face = await p.evaluate(di => { const b = document.querySelector(`#vWeek section.day[data-day="${di}"] .dprev-bar`); return b ? b.innerText.replace(/\s+/g, ' ').slice(0, 90) : '(no banner: the issued face)' }, PUB)
  log('L6 keys', k)
  /* back to the issued face by the mouse, then the A picture */
  if (k.afterUp !== 'issued' && k.afterDown !== k.start) { await p.locator(sel).filter({ visible: true }).first().selectOption('issued'); await L.wait(p, 600) }
  const CSS = `#vWeek select.dver:focus-visible{${CYAN}}`
  log('L6 A style', CSS)
  await style(p, CSS)
  if (!(await tabTo(p, sel))) { log('L6 A NOT REACHED'); await b.close(); return }
  log('L6 A on the drop-down', await active(p))
  await ring(p, [await box(p, sel)], 7)
  await shot(p, 'l6-pc-a.png', area, { pad: 14 })
  await unring(p)
  await b.close()
}

for (const k of ONLY) {
  if (k === 'l2') { await l2pc(); await l2phone() }
  if (k === 'l3') await l3()
  if (k === 'l4') await l4()
  if (k === 'l4mon') await l4mon()
  if (k === 'l6') await l6()
}
console.log('done')
