/* [BANNER-OLD-FINDS] FULL walk (chat 271, 4 Dec 26) — the walker's shared driver, over tf-walk-B-lib.mjs / alw-lib.mjs
   (their sign-in, publish, Traffic, plans-menu and board helpers — the D3272 walk's recipe).
   Settings from the first lines (docs/walk-scripts.md §1, §6): ALW_URL (the served build, port 4272), ALW_OUT (this run's
   picture folder), TFB_LOG / TFB_RES (scratch). Every write goes through the app's own controls; reads use p.evaluate.
   PC = a Chromium STARTED at 125% (--force-device-scale-factor=1.25) with a 1536x864 window, no screen size emulated.
   PH = WebKit 402x874, touch, isMobile. */
process.env.ALW_URL ||= 'http://localhost:4272/'
const SCR = process.env.BOF_SCR || 'C:/Users/User/AppData/Local/Temp/claude/s/899989157101/scratchpad/bof271'
const RUNTAG = process.env.BOF_TAG || 'x'
process.env.TFB_LOG ||= `${SCR}/${RUNTAG}.log`
process.env.TFB_RES ||= `${SCR}/${RUNTAG}.jsonl`
const fs = await import('node:fs')
fs.mkdirSync(SCR, { recursive: true })
export const T = await import('./tf-walk-B-lib.mjs')
export const L = T.L
export const log = T.log
export const OUT = T.OUT
const path = (await import('node:path')).default
const { createRequire } = await import('node:module')
const require = createRequire(process.cwd() + '/package.json')
const { chromium, webkit } = require('@playwright/test')

export const WEEK = di => `#eWeek section.day[data-day="${di}"]`
export const BOARD = '#schedBoard'
export const MON = 0, TUE = 1, SUN = 6
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
export const wait = (p, ms) => p.waitForTimeout(ms)

/* ---- worlds ---- */
export async function world(size, { w = 1536, h = 864 } = {}) {
  let b, ctx
  if (size === 'PC') {
    b = await chromium.launch({ args: ['--force-device-scale-factor=1.25', `--window-size=${w},${h}`] })
    ctx = await b.newContext({ viewport: null })
  } else {
    b = await webkit.launch()
    ctx = await b.newContext({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 })
  }
  await ctx.clock.install({ time: new Date(L.CLOCK) })
  const p = await ctx.newPage()
  p.size = size === 'PC' ? 'D' : 'P'; p.lab = size; p.errs = []; p.phone = size !== 'PC'
  if (size === 'PC') {
    /* no viewport is emulated (the window's own size): the borrowed helpers ask for it, so answer from the window */
    p._vp = { width: w, height: h }
    const vs = p.viewportSize.bind(p), setVs = p.setViewportSize.bind(p)
    p.viewportSize = () => vs() || p._vp
    p.setViewportSize = async s => { p._vp = s; return setVs(s) }
  }
  p.on('pageerror', e => { p.errs.push('PAGE ' + e.message); log('PAGE ERROR', e.message) })
  p.on('console', m => { if (m.type() === 'error' || /ResizeObserver/.test(m.text())) { p.errs.push(m.type() + ' ' + m.text()); log('console ' + m.type(), m.text()) } })
  p.on('response', r => { if (r.status() >= 400) { p.errs.push(r.status() + ' ' + r.url()); log('HTTP', r.status(), r.url()) } })
  p.on('dialog', d => d.accept())
  const inner = await p.evaluate(() => 0).then(() => null)
  return { b, ctx, p, inner }
}

/* ---- results: PASS / FAIL / RECORDED / NOT WALKED / BLOCKED, with the value judged ---- */
export function res(p, id, verdict, what, seen, pics = []) {
  const r = { id, size: p.lab, verdict, what, seen, pics: [].concat(pics).filter(Boolean) }
  log(`[${verdict}] ${id} ${p.lab} — ${what} :: ${typeof seen === 'string' ? seen : JSON.stringify(seen)}${r.pics.length ? ' :: ' + r.pics.join(' ') : ''}`)
  try { fs.appendFileSync(process.env.TFB_RES, JSON.stringify(r) + '\n') } catch {}
  return r
}
export const step = (p, id, fn) => fn().catch(async e => { res(p, id, 'BLOCKED', 'step threw', String(e.message || e).split('\n').slice(0, 4).join(' | ')); try { await pic(p, id + '-blocked') } catch {} return null })

/* ---- pictures: whole screen, or the union of the named elements' boxes (the first VISIBLE match of each) ---- */
let n = 0
export async function pic(p, name, sels = [], pad = 16) {
  const file = path.join(OUT, `${p.lab}-${String(++n).padStart(3, '0')}-${name}.png`)
  sels = [].concat(sels).filter(Boolean)
  if (sels.length) {
    const box = await p.evaluate(sels => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false
      for (const s of sels) {
        const e = [...document.querySelectorAll(s)].find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight })
        if (!e) continue
        const r = e.getBoundingClientRect(); any = true
        x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom)
      }
      return any ? { x0, y0, x1, y1, vw: innerWidth, vh: innerHeight } : null
    }, sels)
    if (box) {
      const x = Math.max(0, box.x0 - pad), y = Math.max(0, box.y0 - pad)
      const w = Math.min(box.vw - x, box.x1 - box.x0 + pad * 2), h = Math.min(box.vh - y, box.y1 - box.y0 + pad * 2)
      if (w > 4 && h > 4) { await p.screenshot({ path: file, clip: { x, y, width: w, height: h } }); return path.basename(file) }
    }
  }
  await p.screenshot({ path: file }); return path.basename(file)
}

/* ---- reads ---- */
/* what holds the keys: which banner button (or else), on which surface and day, whether a ring is painted, whether it
   is what lies on top at its own centre (a hidden twin behind the board is not) */
export const foc = p => p.evaluate(() => {
  const a = document.activeElement
  if (!a || a === document.body || a === document.documentElement) return { t: '(the page)', attr: 'page', inBar: false }
  const cs = getComputedStyle(a), r = a.getBoundingClientRect()
  const at = r.width > 0 ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null
  return {
    t: ((a.value != null && a.tagName === 'INPUT') ? a.value : (a.innerText || a.getAttribute('aria-label') || '')).trim().replace(/\s+/g, ' ').slice(0, 50),
    attr: a.hasAttribute('data-restore') ? 'load' : a.hasAttribute('data-restcancel') ? 'keep' : a.hasAttribute('data-golive') ? 'back' : a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + (a.className && typeof a.className === 'string' ? '.' + a.className.split(' ')[0] : ''),
    inBar: !!a.closest('.dprev-bar'), onBoard: !!a.closest('#schedBoard'), day: a.closest('section.day') ? a.closest('section.day').getAttribute('data-day') : null,
    fv: a.matches(':focus-visible'), ring: (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none',
    outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor,
    onTop: !!at && (at === a || a.contains(at)), box: [r.left, r.top, r.width, r.height].map(Math.round),
  }
})
/* the banner on a surface: its words, its buttons with boxes, whether each is what a finger at its centre lands on */
export const bar = (p, root) => p.evaluate(root => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
  const B = [...document.querySelectorAll(root + ' .dprev-bar')].find(vis)
  if (!B) return { shown: false }
  const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(v => Math.round(v)) }
  const btns = [...B.querySelectorAll('button')].filter(vis).map(b => {
    const r = b.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    return { t: b.textContent.trim(), attr: b.hasAttribute('data-golive') ? 'back' : b.hasAttribute('data-restcancel') ? 'keep' : b.hasAttribute('data-restore') ? 'load' : '?', box: R(b), reach: !!at && (at === b || b.contains(at)), under: at && !(at === b || b.contains(at)) ? (at.closest('.availwin') ? 'ALL AVAIL window' : at.closest('.chgwin') ? 'changes window' : at.tagName + '.' + String(at.className).split(' ')[0]) : null }
  })
  const txt = B.querySelector('.dprev-txt')
  const r = B.getBoundingClientRect()
  return { shown: true, text: B.innerText.replace(/\s+/g, ' ').trim(), box: R(B), top: r.top, bottom: r.bottom, h: Math.round(r.height), words: txt ? R(txt) : null, btns }
}, root)
export const armed = async (p, root) => { const m = await bar(p, root); if (!m.shown) return 'none'; return m.btns.some(b => b.attr === 'keep') ? 'armed' : m.btns.some(b => b.attr === 'load') ? 'plain' : 'nobuttons' }
/* the working copy of a day: its first wave's Traffic line and the version log */
export const wc = (p, di) => p.evaluate(di => {
  const d = window.DAYS[di], S = window.SCHED || {}
  return { t0: ((d.waves || [])[0] || {}).traffic ? d.waves[0].traffic.join(' / ') : null, als: (S.als || []).filter(a => +a.di === di).map(a => +a.seq), pend: typeof window.pendCount === 'function' ? window.pendCount() : null }
}, di)
export const hist = p => p.evaluate(() => ({ ix: window.HIST ? window.HIST.ix : null, n: window.HIST ? window.HIST.stack.length : null }))
export const note = p => L.note(p)
export const scrolls = p => p.evaluate(() => {
  const sb = document.querySelector('#schedBoard')
  const box = [...document.querySelectorAll('#schedBoard .dprev-bar')].find(e => e.getBoundingClientRect().width > 0)
  let warn = null; if (box) for (let a = box.parentElement; a; a = a.parentElement) { const oy = getComputedStyle(a).overflowY; if (oy === 'auto' || oy === 'scroll') { warn = Math.round(a.scrollTop); break } if (a.id === 'schedBoard') break }
  return { y: Math.round(scrollY), x: Math.round(scrollX), board: sb ? Math.round(sb.scrollTop) : null, warn }
})
/* a floating window's box (ALL AVAIL .availwin / changes .chgwin), shown or not */
export const win = (p, sel) => p.evaluate(sel => {
  const w = [...document.querySelectorAll(sel)].find(x => !x.hidden && x.getBoundingClientRect().width > 0 && getComputedStyle(x).display !== 'none')
  if (!w) return { open: false }
  const r = w.getBoundingClientRect()
  return { open: true, top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom), right: Math.round(r.right), title: (w.querySelector('.win-ttl') || {}).textContent?.trim().slice(0, 60) || '', maxH: w.style.maxHeight || '', z: getComputedStyle(w).zIndex }
}, sel)
export const sideW = p => p.evaluate(() => { const g = document.querySelector('#schedBoard [data-sidegrip]'); return g ? Math.round(g.parentElement.getBoundingClientRect().width) : null })
/* a window against the board's banner: clear = its top at or below the banner's foot (or no banner), every button reachable */
export async function clearOf(p, sel) {
  const m = await bar(p, BOARD), w = await win(p, sel)
  if (!w.open) return { ok: null, why: 'window not open', w, m }
  if (!m.shown) return { ok: true, why: 'no banner', w }
  const overlap = w.top < m.bottom - 0.5 && w.bottom > m.top + 0.5 && w.left < m.box[0] + m.box[2] && w.right > m.box[0]
  const covered = m.btns.filter(b => !b.reach).map(b => b.attr + ' under ' + b.under)
  return { ok: !overlap && !covered.length, gap: Math.round(w.top - m.bottom), overlap, covered, barH: m.h, barBottom: Math.round(m.bottom), w }
}

/* ---- doors ---- */
export const boardUp = p => L.boardUp(p)
export async function openBoard(p, di) {
  if (!(await L.boardUp(p))) {
    await L.weekDay(p, di)
    /* the day's own board button (Templates), or — while that day shows a look, its head carries the look's selector
       and no board button (met on the first run) — the next day's, then the day chip */
    const own = p.locator(`#eWeek [data-sbday="${di}"]`).filter({ visible: true }).first()
    const any = p.locator('#eWeek [data-sbday]').filter({ visible: true }).first()
    p._boardDoor = (await own.count()) ? 'own day' : (await any.count()) ? 'another day\'s board button, then the day chip' : 'none'
    if (await own.count()) await own.click(); else if (await any.count()) await any.click()
    await wait(p, 900)
  }
  /* the board can come up on the day it last showed: its own day chip puts it on the one asked for */
  const on = await p.evaluate(di => { const b = document.querySelector('#sbDay'); return b ? b.textContent.trim().slice(0, 3) === window.DAYS[di].dow.slice(0, 3) : false }, di)
  if (!on) { const c = p.locator(`#schedBoard [data-sbtab="${di}"]`).filter({ visible: true }).first(); if (await c.count()) { await c.click(); await wait(p, 600) } }
  return L.boardUp(p)
}
export async function closeBoard(p) { const d = p.locator('#sbDone').filter({ visible: true }).first(); if (await d.count()) { await d.click(); await wait(p, 700) } return !(await L.boardUp(p)) }
export const lookAt = (p, di, v) => T.lookAt(p, di, v)
export const backLive = (p, di) => T.backLive(p, di)
export const undo = p => T.undo(p)
export const redo = p => T.redo(p)
export async function openAvail(p) {
  const l = p.locator('#schedBoard .pv-frozen [data-oilsent]').filter({ visible: true }).first()
  const l2 = p.locator('#schedBoard [data-oilsent]').filter({ visible: true }).first()
  const t = (await l.count()) ? l : l2
  if (!(await t.count())) return 'no ALL AVAIL count on the board'
  await t.scrollIntoViewIfNeeded().catch(() => {}); await t.click(); await wait(p, 500)
  return (await win(p, '.availwin')).open ? 'ok' : 'did not open'
}
export async function openChg(p) {
  const h = p.locator('#sbHist').filter({ visible: true }).first()
  if (!(await h.count())) return 'no History button'
  await h.click(); await wait(p, 500)
  return (await win(p, '.chgwin')).open ? 'ok' : 'did not open'
}
export async function closeWin(p, sel) { const x = p.locator(sel + ' .win-x').filter({ visible: true }).first(); if (await x.count()) { await x.click(); await wait(p, 400) } return !(await win(p, sel)).open }
export async function grip(p, key) { await p.focus('#schedBoard [data-sidegrip]'); await p.keyboard.press(key); await wait(p, 350) }
/* drag the side grip by dx over `ms`, in steps (a hand's pace or a flick); returns the mid-drag window/banner read if asked */
export async function gripDrag(p, dx, ms = 1000, mid = null) {
  const g = await p.locator('#schedBoard [data-sidegrip]').boundingBox()
  const x = g.x + g.width / 2, y = g.y + g.height / 2, steps = Math.max(3, Math.round(ms / 50))
  await p.mouse.move(x, y); await p.mouse.down()
  let midRead = null
  for (let i = 1; i <= steps; i++) { await p.mouse.move(x + dx * i / steps, y); await wait(p, ms / steps); if (mid && i === Math.round(steps / 2)) midRead = await mid() }
  await wait(p, 90); await p.mouse.up(); await wait(p, 400)
  return midRead
}
/* the window's bar dragged by (dx, dy), from its title */
export async function dragWin(p, sel, dx, dy) {
  const b = await p.locator(sel + ' .win-ttl').filter({ visible: true }).first().boundingBox()
  const x = b.x + 10, y = b.y + b.height / 2
  await p.mouse.move(x, y); await p.mouse.down()
  for (let i = 1; i <= 8; i++) { await p.mouse.move(x + dx * i / 8, y + dy * i / 8); await wait(p, 25) }
  await wait(p, 90); await p.mouse.up(); await wait(p, 400)
}
/* the window resized by its corner (the stylesheet's resize: both), never moved */
export async function resizeWin(p, sel, dw, dh) {
  const r = await p.locator(sel).filter({ visible: true }).first().boundingBox()
  const x = r.x + r.width - 4, y = r.y + r.height - 4
  await p.mouse.move(x, y); await p.mouse.down()
  for (let i = 1; i <= 8; i++) { await p.mouse.move(x + dw * i / 8, y + dh * i / 8); await wait(p, 25) }
  await wait(p, 90); await p.mouse.up(); await wait(p, 400)
}
/* a press the way the size makes it: a mouse click (PC) or a finger tap (phone), at a measured point */
export async function press(p, x, y) { if (p.phone) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y) }
export async function pressSel(p, sel, { dy = 0 } = {}) {
  const l = p.locator(sel).filter({ visible: true }).first()
  if (!(await l.count())) return 'no ' + sel
  await l.scrollIntoViewIfNeeded().catch(() => {})
  const b = await l.boundingBox(); await press(p, b.x + b.width / 2, b.y + b.height / 2 + dy); return 'ok'
}
/* a phone press with its picture ~80ms after the lift and the settled one (D1281) */
export async function tapPics(p, sel, name, around = []) {
  const r = await pressSel(p, sel)
  if (r !== 'ok') return { r, pics: [] }
  await wait(p, 80); const a = await pic(p, name + '-tap', around)
  await wait(p, 700); const s = await pic(p, name + '-settled', around)
  return { r, pics: [a, s] }
}

/* ---- the plans rename window ---- */
export const DM = '#draftsModal'
export const drafts = (p, di = SUN) => p.evaluate(di => window.dayDrafts(di).map(t => ({ id: t.id, name: t.name, live: t.id === window.curDraftId(di) })), di)
export const dmState = p => p.evaluate(() => {
  const m = document.querySelector('#draftsModal .modal-box')
  if (!m || m.getBoundingClientRect().width === 0) return { open: false }
  const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(v => Math.round(v)) }
  const btn = t => [...m.querySelectorAll('.modal-foot button')].find(b => b.textContent.trim() === t)
  return { open: true, box: R(m), tabs: R(m.querySelector('.tpl-tabs')), on: (m.querySelector('.tpl-tab.on') || {}).textContent || null, name: (m.querySelector('.tpl-name') || {}).value ?? null, note: (m.querySelector('.wm-note') || {}).textContent?.trim() || '', noteBox: R(m.querySelector('.wm-note')), done: R(btn('Done')), select: R(btn('Select')), del: R(btn('Delete plan')), x: R(m.querySelector('#draftsClose')), active: document.activeElement ? (document.activeElement.className || document.activeElement.tagName) : null, empty: !!m.querySelector('.sb-empty') }
})
/* open the window by a plan's pencil (or Manage plans) on the week's day head or the board's plans selector */
export async function openRename(p, di, id, where = 'week') {
  if (where === 'board') { if (!(await L.boardUp(p))) await openBoard(p, di) } else { if (await L.boardUp(p)) await closeBoard(p); await L.weekDay(p, di, 'editsched') }
  const root = where === 'board' ? '#schedBoard' : '#eWeek'
  const sel = p.locator(`${root} [data-planmenu="${di}"]`).filter({ visible: true }).first()
  if (!(await sel.count())) return 'no plans selector on ' + where
  await sel.scrollIntoViewIfNeeded().catch(() => {}); await sel.click(); await wait(p, 450)
  const pen = id ? p.locator(`.wavemenu [data-planedit="${id}"]`) : p.locator('.wavemenu [data-planmanage]')
  const pl = pen.filter({ visible: true }).first()
  if (!(await pl.count())) { await p.keyboard.press('Escape'); return 'no pencil ' + (id || 'Manage plans') }
  await pl.click(); await wait(p, 600)
  return (await dmState(p)).open ? 'ok' : 'window did not open'
}
/* type into the name box (a click to focus it, select all, type) */
export async function typeName(p, name) {
  const box = p.locator(DM + ' .tpl-name').first()
  if (p.phone) { const b = await box.boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2) } else await box.click()
  await wait(p, 150)
  await box.fill('')
  await p.keyboard.type(name, { delay: 3 }); await wait(p, 200)
}
/* inside-the-page watch of one press: the pressed control's box and the window's height at the pointer's down and up,
   and what the click landed on (capture listeners on the window — docs/walk-scripts.md §4) */
export const armWatch = (p, sel) => p.evaluate(sel => {
  window.__bw = { downs: [], ups: [], clicks: [] }
  const rd = () => { const e = document.querySelector(sel); const m = document.querySelector('#draftsModal .modal-box'); const r = e ? e.getBoundingClientRect() : null; return { box: r ? [r.left, r.top, r.width, r.height].map(v => Math.round(v)) : null, h: m ? Math.round(m.getBoundingClientRect().height) : null } }
  const on = k => e => { if (k === 'clicks') window.__bw.clicks.push((e.target.textContent || e.target.className || e.target.tagName).toString().trim().slice(0, 30)); else window.__bw[k].push({ ...rd(), at: [Math.round(e.clientX), Math.round(e.clientY)], type: e.type }) }
  const d = on('downs'), u = on('ups'), c = on('clicks')
  for (const t of ['pointerdown', 'mousedown', 'touchstart']) window.addEventListener(t, d, { capture: true, once: true })
  for (const t of ['pointerup', 'mouseup', 'touchend']) window.addEventListener(t, u, { capture: true, once: true })
  window.addEventListener('click', c, { capture: true, once: true })
}, sel)
export const readWatch = p => p.evaluate(() => window.__bw || null)

/* ---- the fixture, through the app's own controls ----
   Tuesday: Original + AL1, nothing waiting. Monday: Original → AL1 → AL2 (ALL AVAIL on a programme row from AL2) + one
   unpublished edit DRAFT ONE. Sunday (never published): three plans by "+ Alt Plan". */
export async function fixture(p, { allavail = true, plans = true, monday = true } = {}) {
  const out = []
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  if (monday) {
    out.push(await T.setTraffic(p, TUE, 0, ['TUE ORIG'])); out.push((await L.publishDay(p, TUE)).st)
    out.push(await T.setTraffic(p, TUE, 0, ['TUE AL1'])); out.push((await L.publishAL(p, TUE)).st)
    out.push(await T.setTraffic(p, MON, 0, ['ORIG ONE'])); out.push(await T.setTraffic(p, MON, 1, ['ORIG TWO'])); out.push((await L.publishDay(p, MON)).st)
    out.push(await T.setTraffic(p, MON, 0, ['AL1 ONE'])); out.push((await L.publishAL(p, MON)).st)
    out.push(await T.setTraffic(p, MON, 0, ['AL2 ONE']))
    if (allavail) {
      await L.openBoard(p, MON)
      const k = await p.evaluate(() => { const vis = e => e.getBoundingClientRect().width > 0; const e = [...document.querySelectorAll('#schedBoard [data-fill]')].find(e => vis(e) && /^a:0\.\d+\.\+$/.test(e.getAttribute('data-fill'))); return e ? e.getAttribute('data-fill') : null })
      out.push('allavail on ' + k + ': ' + (k ? await L.put(p, `[data-fill="${k}"]`, ['allavail']) : 'no + on the programme'))
      await closeBoard(p)
    }
    out.push((await L.publishAL(p, MON)).st)
    out.push(await T.setTraffic(p, MON, 0, ['DRAFT ONE']))
  }
  if (plans) {
    await L.openBoard(p, SUN); const g1 = await T.addWave(p, SUN); out.push('wave ' + g1); out.push(await T.setTraffic(p, SUN, g1, ['PLAN ONE'])); await closeBoard(p)
    for (const nm of ['PLAN TWO', 'PLAN THREE']) {
      await L.weekDay(p, SUN, 'editsched'); await T.planMenu(p, SUN)
      await p.locator('.wavemenu [data-plandup]').filter({ visible: true }).first().click(); await wait(p, 700)
      out.push(await T.setTraffic(p, SUN, g1, [nm]))
    }
  }
  log('fixture', out)
  const mon = monday ? await wc(p, MON) : null, tue = monday ? await wc(p, TUE) : null, pl = plans ? await drafts(p, SUN) : null
  const ok = (!monday || (same(mon.als, [1, 2]) && mon.t0 === 'DRAFT ONE' && same(tue.als, [1]))) && (!plans || pl.length === 3)
  res(p, 'fixture', ok ? 'PASS' : 'BLOCKED', 'fixture landed through the app (Mon AL1+AL2 + DRAFT ONE; Tue AL1, nothing waiting; Sun three plans)', { mon, tue, plans: pl, allavail: out.find(x => typeof x === 'string' && x.startsWith('allavail')) || null })
  return ok
}
/* keyboard helpers */
export async function keyOn(p, sel) { const l = p.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.focus(); await wait(p, 150) }
export const raf2 = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
export function finish(p, label) { res(p, 'errors-' + label, p.errs.length ? 'RECORDED' : 'PASS', 'page and console errors over the run (incl. ResizeObserver loop)', p.errs.slice(0, 30)) }
