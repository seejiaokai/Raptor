/* [BANNER-OLD-FINDS] re-walk of the fixes (chat 271, 4 Dec 26) — D3295 (the cyan ring on the look banner), D3296 (the
   phone's week clear of the AIRCREW tab), D3297 (View-only's day drop-down keeps the keys) and the rename window's refusal
   note. Brief: docs/superpowers/briefs/2026-12-04-bof271-rewalk-brief.md. Over bof271-lib.mjs (sign-in, fixture, look,
   board, foc).
   One run = one group: SC=R1 (phone week, Chromium by CDP fingers, headed) | R1W (phone week, WebKit: calendar + stand-in)
   | R2 (WebKit on its side) | R34 (PC: R3 banner ring, R4 View-only drop-down, the PC plain-user step) | R5PC | R5PH
   (R5 by touch, then the phone plain-user steps). Pictures: docs/img/handpass/2026-12-04-banner-old-finds/rewalk/<SC>/.
   Run from raptor-port/, the build served on 4272:  SC=R34 node scripts/handpass/bof271-rewalk.mjs */
const SC = process.env.SC || 'R34'
const SCR = 'C:/Users/User/AppData/Local/Temp/claude/s/899989157101/scratchpad/bof271rw'
const BASE = `docs/img/handpass/2026-12-04-banner-old-finds/rewalk/${SC}`
process.env.ALW_OUT ||= `${SCR}/_lib-${SC}`
process.env.BOF_SCR ||= SCR
process.env.BOF_TAG ||= `rewalk-${SC}`
process.env.TFB_LOG ||= `${SCR}/rewalk-${SC}.log`
process.env.TFB_RES ||= `${SCR}/rewalk-${SC}.jsonl`
const fs = await import('node:fs')
const path = (await import('node:path')).default
fs.mkdirSync(SCR, { recursive: true })
fs.rmSync(BASE, { recursive: true, force: true }); fs.mkdirSync(BASE, { recursive: true })
for (const f of [process.env.TFB_LOG, process.env.TFB_RES]) fs.rmSync(f, { force: true })
const W = await import('./bof271-lib.mjs')
const { L, T, log, res, foc, bar, armed, wc, hist, note, WEEK, BOARD, MON, TUE, SUN, same, wait } = W
const { createRequire } = await import('node:module')
const require = createRequire(process.cwd() + '/package.json')
const { chromium, webkit } = require('@playwright/test')
const VERSION = 'bof271-rewalk v1'
console.log(VERSION, SC); log(VERSION, SC)
const t0 = Date.now()

/* ---- pictures into this group's folder ---- */
let n = 0
async function pic(p, name, sels = [], pad = 16) {
  const file = path.join(BASE, `${String(++n).padStart(3, '0')}-${name}.png`)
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
const step = (p, id, fn) => fn().catch(async e => { res(p, id, 'BLOCKED', 'step threw', String(e.message || e).split('\n').slice(0, 4).join(' | ')); try { await pic(p, id + '-blocked') } catch {} return null })

/* the keys' holder with its ring, against the app's own accent (--accent) as a colour */
const ring = p => p.evaluate(() => {
  const a = document.activeElement
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
  const probe = document.createElement('i'); probe.style.color = acc; document.body.appendChild(probe)
  const accRgb = getComputedStyle(probe).color; probe.remove()
  if (!a || a === document.body) return { el: '(the page)', accent: accRgb }
  const cs = getComputedStyle(a)
  return {
    el: a.tagName.toLowerCase() + (a.hasAttribute('data-golive') ? '[back]' : a.hasAttribute('data-restore') ? '[load]' : a.hasAttribute('data-restcancel') ? '[keep]' : a.getAttribute('data-vwork') != null ? `[vwork=${a.getAttribute('data-vwork')}]` : ''),
    text: (a.tagName === 'SELECT' ? a.value : (a.innerText || '')).trim().replace(/\s+/g, ' ').slice(0, 50),
    fv: a.matches(':focus-visible'), outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, offset: cs.outlineOffset,
    cyan: cs.outlineColor === accRgb && cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0, accent: accRgb,
    inBar: !!a.closest('.dprev-bar'), onBoard: !!a.closest('#schedBoard'),
  }
})
const fmtR = r => r ? `${r.el} "${r.text || ''}" fv=${r.fv} outline=${r.outline} cyan=${r.cyan}` : 'none'
/* any ring painted on a banner button now (a mouse press must leave none) */
const barRings = (p, root) => p.evaluate(root => [...document.querySelectorAll(root + ' .dprev-bar button')].filter(b => b.getBoundingClientRect().width > 0).map(b => { const cs = getComputedStyle(b); return { t: b.textContent.trim().slice(0, 30), focused: document.activeElement === b, fv: b.matches(':focus-visible'), outline: cs.outlineStyle + ' ' + cs.outlineWidth } }).filter(x => x.focused || x.fv || x.outline.startsWith('solid')), root)

/* ================================ R1 — the phone week by real fingers (Chromium, CDP) ================================ */
async function phoneWeekMeasure(p) {
  return p.evaluate(() => {
    const w = document.getElementById('eWeek')
    const ds = [...w.querySelectorAll('section.day:not(.peek)')]
    const leaves = [...document.querySelectorAll('body *')].filter(e => e.childElementCount === 0 && e.textContent.trim() === 'AIRCREW' && e.getBoundingClientRect().width > 0)
    const leaf = leaves.sort((a, b) => b.getBoundingClientRect().left - a.getBoundingClientRect().left)[0]
    const tabEl = leaf ? (leaf.closest('button, [role="button"], .ros-tab') || leaf) : null
    const tr = tabEl ? tabEl.getBoundingClientRect() : null
    const R = r => [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10)
    const inView = ds.map(d => ({ di: d.getAttribute('data-day'), r: d.getBoundingClientRect() })).filter(x => x.r.right > 1 && x.r.left < innerWidth - 1)
    const sun = w.querySelector('section.day[data-day="6"]')
    const ctl = sun ? [...sun.querySelectorAll('input, textarea, select, button, .txed, .seat, [data-air], [role="button"]')].map(e => ({ e, r: e.getBoundingClientRect() })).filter(x => x.r.width > 0 && x.r.bottom > 0 && x.r.top < innerHeight && x.r.right > 0 && x.r.left < innerWidth) : []
    const maxR = ctl.length ? Math.max(...ctl.map(x => x.r.right)) : null
    const under = tr ? ctl.filter(x => x.r.right > tr.left + 0.5).map(x => ({ what: x.e.tagName.toLowerCase() + '.' + String(x.e.className).split(' ')[0] + ' "' + (x.e.textContent || x.e.value || '').trim().slice(0, 20) + '"', box: R(x.r), vOverlap: x.r.bottom > tr.top && x.r.top < tr.bottom })) : []
    const sunBox = sun ? sun.getBoundingClientRect() : null
    return {
      week: window.CURWEEK, scrollLeft: Math.round(w.scrollLeft), max: w.scrollWidth - w.clientWidth, clientW: w.clientWidth, vw: innerWidth,
      atLeft: inView.length ? inView.sort((a, b) => Math.abs(a.r.left) - Math.abs(b.r.left))[0].di : null,
      inView: inView.map(x => `${x.di}@${Math.round(x.r.left)}..${Math.round(x.r.right)}`),
      widths: ds.map(d => Math.round(d.getBoundingClientRect().width * 10) / 10),
      tab: tr ? { box: R(tr), left: Math.round(tr.left * 10) / 10, tag: tabEl.tagName.toLowerCase() + '.' + String(tabEl.className).split(' ')[0] } : null,
      sun: sunBox ? { left: Math.round(sunBox.left * 10) / 10, right: Math.round(sunBox.right * 10) / 10 } : null,
      sunCtls: ctl.length, sunCtlMaxRight: maxR == null ? null : Math.round(maxR * 10) / 10, underTab: under,
    }
  })
}
const restWeek = p => p.evaluate(async () => {
  const el = document.getElementById('eWeek'); let last = NaN, same = 0
  for (let i = 0; i < 240; i++) { await new Promise(r => requestAnimationFrame(r)); const now = Math.round(el.scrollLeft) + '|' + window.CURWEEK; same = now === last ? same + 1 : 0; last = now; if (same >= 10) break }
  /* the cross's frozen copies gone */
  for (let i = 0; i < 120; i++) { if (![...document.body.children].some(c => c.style && c.style.position === 'fixed' && c.classList.contains('week'))) break; await new Promise(r => requestAnimationFrame(r)) }
  return Math.round(el.scrollLeft)
})
const judgeSun = (m, label) => {
  const ok = m.atLeft === '6' && m.tab && m.tab.left > 300 && m.sunCtls > 0 && m.sunCtlMaxRight <= m.tab.left && m.widths.every(x => x === m.widths[0])
  return { label, ok, atLeft: m.atLeft, week: m.week, tabLeft: m.tab && m.tab.left, sunCtlMaxRight: m.sunCtlMaxRight, gap: m.tab && m.sunCtlMaxRight != null ? Math.round((m.tab.left - m.sunCtlMaxRight) * 10) / 10 : null, sunCtls: m.sunCtls, sunBox: m.sun, monW: m.widths[0], sunW: m.widths[6], allWidths: m.widths, scroll: [m.scrollLeft, m.max], underTab: m.underTab }
}

if (SC === 'R1') {
  /* headed, so the browser itself settles a finger's scroll as a phone does (walk-scripts §4) */
  const b = await chromium.launch({ headless: false })
  const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 })
  await ctx.clock.install({ time: new Date(L.CLOCK) })
  const p = await ctx.newPage(); p.lab = 'PH-chromium'; p.errs = []
  p.on('pageerror', e => p.errs.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push('console ' + m.text()) })
  const cdp = await ctx.newCDPSession(p)
  await p.goto(process.env.ALW_URL)
  await p.waitForSelector('#luser, #eWeek .day', { state: 'attached', timeout: 30000 })
  if (await p.locator('#luser').count()) { await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]') }
  await p.waitForSelector('#vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 }); await wait(p, 600)
  await L.go(p, 'editsched'); await wait(p, 600)
  log('inner', await p.evaluate(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio, ua: navigator.userAgent.slice(0, 60) })))
  log('bundle', await p.evaluate(() => [...document.scripts].map(s => s.src).filter(s => /index-/.test(s)).join(' ')))
  const finger = async (_p, x0, dx, { y = 430, steps = 10, stepMs = 16, rest = 90 } = {}) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y, id: 1 }] })
    for (let i = 1; i <= steps; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + dx * i / steps, y, id: 1 }] }); await wait(p, stepMs) }
    await wait(p, rest)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  await step(p, 'R1', async () => {
    const rows = [], pics = []
    let m = await phoneWeekMeasure(p)
    rows.push({ label: 'opened', atLeft: m.atLeft, week: m.week, scroll: m.scrollLeft })
    /* Monday → Sunday, one finger swipe a day, right to left */
    const trail = []
    for (let i = 0; i < 9 && m.atLeft !== '6'; i++) {
      const s0 = m.scrollLeft
      await finger(p, 330, -260); await restWeek(p); await wait(p, 250)
      m = await phoneWeekMeasure(p); trail.push(`${m.week} day ${m.atLeft} scroll ${s0}→${m.scrollLeft}`)
    }
    rows.push({ label: 'swiped day by day', trail })
    pics.push(await pic(p, 'R1-sunday-by-swipes'))
    const j1 = judgeSun(m, 'Sunday reached by swipes'); rows.push(j1)
    /* the tab's corner, cropped */
    if (m.tab) { const c = path.join(BASE, `${String(++n).padStart(3, '0')}-R1-sunday-by-swipes-tab-edge.png`); await p.screenshot({ path: c, clip: { x: Math.max(0, m.tab.left - 90), y: 120, width: Math.min(402 - Math.max(0, m.tab.left - 90), 130), height: 700 } }); pics.push(path.basename(c)) }
    /* on past Sunday, then back */
    const wk0 = m.week
    await finger(p, 330, -260); await restWeek(p); await wait(p, 400)
    const past = await phoneWeekMeasure(p)
    rows.push({ label: 'swiped on past Sunday', week: past.week, atLeft: past.atLeft, crossed: past.week !== wk0 })
    pics.push(await pic(p, 'R1-past-sunday'))
    await finger(p, 70, 260); await restWeek(p); await wait(p, 400)
    let back = await phoneWeekMeasure(p)
    rows.push({ label: 'swiped back', week: back.week, atLeft: back.atLeft })
    /* if the back swipe landed elsewhere than Sunday of the first week, record and swipe on toward it (logged) */
    const extra = []
    for (let i = 0; i < 7 && !(back.week === wk0 && back.atLeft === '6'); i++) {
      const dir = back.week === wk0 ? (+back.atLeft < 6 ? -1 : 1) : 1
      await finger(p, dir < 0 ? 330 : 70, dir * 260); await restWeek(p); await wait(p, 400)
      back = await phoneWeekMeasure(p); extra.push(`${back.week} day ${back.atLeft}`)
    }
    if (extra.length) rows.push({ label: 'more swipes to reach Sunday again', extra })
    pics.push(await pic(p, 'R1-sunday-after-past-and-back'))
    const j2 = judgeSun(back, 'Sunday after past-and-back'); rows.push(j2)
    /* by the calendar: to Monday first, then Sunday 19 Jul */
    const cal = async iso => {
      await p.locator('button.filt-cal').filter({ visible: true }).first().tap(); await wait(p, 500)
      await p.locator(`#weekCal [data-iso="${iso}"]`).filter({ visible: true }).first().tap(); await wait(p, 300)
      await restWeek(p); await wait(p, 400)
    }
    await cal('2026-07-13'); const monCal = await phoneWeekMeasure(p); rows.push({ label: 'calendar to Mon 13 Jul', week: monCal.week, atLeft: monCal.atLeft })
    await cal('2026-07-19'); const sunCal = await phoneWeekMeasure(p)
    pics.push(await pic(p, 'R1-sunday-by-calendar'))
    const j3 = judgeSun(sunCal, 'Sunday reached by the calendar'); rows.push(j3)
    res(p, 'R1', j1.ok && j2.ok && j3.ok ? 'PASS' : 'FAIL', "phone week (Chromium 402x874 touch, headed, CDP fingers): Sunday at rest — every Sunday box/button's right edge at or left of the AIRCREW tab's left edge; all seven days one width — by swipes, after past-and-back, by the calendar", rows, pics)
    res(p, 'errors-R1', p.errs.length ? 'RECORDED' : 'PASS', 'page and console errors', p.errs.slice(0, 20))
  })
  await b.close()
}

/* ================================ R1W / R2 — WebKit: the calendar (and a stand-in rest at the end) ================================ */
if (SC === 'R1W' || SC === 'R2') {
  const [vw, vh] = SC === 'R2' ? [874, 402] : [402, 874]
  const b = await webkit.launch()
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 })
  await ctx.clock.install({ time: new Date(L.CLOCK) })
  const p = await ctx.newPage(); p.lab = `PH-webkit-${vw}x${vh}`; p.errs = []
  p.on('pageerror', e => p.errs.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push('console ' + m.text()) })
  await p.goto(process.env.ALW_URL)
  await p.waitForSelector('#luser, #eWeek .day', { state: 'attached', timeout: 30000 })
  if (await p.locator('#luser').count()) { await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.locator('#loginForm button[type=submit]').tap() }
  await p.waitForSelector('#vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 }); await wait(p, 600)
  await L.go(p, 'editsched'); await wait(p, 600)
  log('inner', await p.evaluate(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio })))
  await step(p, SC, async () => {
    const rows = [], pics = []
    const calBtn = p.locator('button.filt-cal').filter({ visible: true }).first()
    const hasCal = await calBtn.count()
    if (hasCal) {
      await calBtn.tap(); await wait(p, 500)
      const d = p.locator('#weekCal [data-iso="2026-07-19"]').filter({ visible: true }).first()
      if (await d.count()) { await d.tap(); await wait(p, 300); await restWeek(p); await wait(p, 500) }
      else rows.push({ label: 'calendar opened but no 19 Jul' })
    } else {
      rows.push({ label: 'no calendar button (button.filt-cal) in view — the bottom bar\'s › pressed instead, by taps' })
      for (let i = 0; i < 8; i++) {
        const nx = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top > innerHeight - 90 && /^[›>]$/.test(e.textContent.trim()) }).sort((a, b) => b.getBoundingClientRect().left - a.getBoundingClientRect().left)[0]; if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })
        if (!nx) { rows.push({ label: 'no › in the bottom bar' }); break }
        await p.touchscreen.tap(nx[0], nx[1]); await wait(p, 600); await restWeek(p)
        const dn = await p.evaluate(() => { const t = [...document.querySelectorAll('body *')].find(e => e.childElementCount === 0 && /^DAY \d/i.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0); return t ? t.textContent.trim() : null })
        rows.push({ label: '› ' + (i + 1), dayCounter: dn })
        if (/7 OF 7/i.test(dn || '')) break
      }
      await wait(p, 500)
      rows.push({ label: 'on its side: Sunday against the docked AIRCREW panel', ...(await p.evaluate(() => {
        const sun = document.querySelector('#eWeek section.day[data-day="6"]').getBoundingClientRect()
        const ac = [...document.querySelectorAll('body *')].filter(e => e.childElementCount === 0 && /^AIRCREW/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0)[0]
        const panel = ac ? (ac.closest('aside, [class*="ros"], [class*="roster"]') || ac.parentElement) : null
        const pr = panel ? panel.getBoundingClientRect() : null
        const ctl = [...document.querySelectorAll('#eWeek section.day[data-day="6"] input, #eWeek section.day[data-day="6"] select, #eWeek section.day[data-day="6"] button, #eWeek section.day[data-day="6"] .txed')].map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && r.top < innerHeight && r.bottom > 0 && r.right > 0 && r.left < innerWidth)
        return { sunday: [Math.round(sun.left), Math.round(sun.right)], panelLeft: pr ? Math.round(pr.left) : null, panelTag: panel ? panel.tagName + '.' + String(panel.className).split(' ')[0] : null, sunCtlMaxRight: ctl.length ? Math.round(Math.max(...ctl.map(r => r.right))) : null, weekScroll: Math.round(document.getElementById('eWeek').scrollLeft) }
      })) })
    }
    const m = await phoneWeekMeasure(p)
    pics.push(await pic(p, `${SC}-sunday-by-calendar`))
    const j = judgeSun(m, 'Sunday by the calendar (WebKit)'); rows.push({ ...j, inView: m.inView })
    let j2 = null
    if (SC === 'R1W') {
      /* stand-in for a rest at the strip's end (WebKit's driver makes no finger scroll — walk-scripts §4): the scroll put at its end */
      await p.evaluate(() => { const w = document.getElementById('eWeek'); w.style.scrollBehavior = 'auto'; w.scrollLeft = w.scrollWidth; w.style.scrollBehavior = '' })
      await restWeek(p); await wait(p, 400)
      const m2 = await phoneWeekMeasure(p); pics.push(await pic(p, 'R1W-strip-end-standin'))
      j2 = judgeSun(m2, 'the strip at its end (stand-in: scroll set)'); rows.push(j2)
    }
    if (SC === 'R2') res(p, 'R2', 'RECORDED', 'WebKit on its side (874x402): Sunday at rest by the calendar — record only', rows, pics)
    else res(p, 'R1W', j.ok && (!j2 || j2.ok) ? 'PASS' : 'FAIL', 'WebKit 402x874: Sunday by the calendar (real taps) and the strip at its end (stand-in) — clear of the AIRCREW tab, all days one width', rows, pics)
    res(p, 'errors-' + SC, p.errs.length ? 'RECORDED' : 'PASS', 'page and console errors', p.errs.slice(0, 20))
  })
  await b.close()
}

/* ================================ R3 / R4 / the PC plain-user step ================================ */
if (SC === 'R34') {
  const { b, p } = await W.world('PC')
  await p.goto(process.env.ALW_URL)
  log('inner', await p.evaluate(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio })))
  log('bundle', await p.evaluate(() => [...document.scripts].map(s => s.src).filter(s => /index-/.test(s)).join(' ')))
  const ok = await W.fixture(p, { allavail: false, plans: false, monday: true })
  if (!ok) { await b.close(); process.exit(1) }
  const ROOT = where => where === 'board' ? BOARD : WEEK(MON)
  const BAR = where => ROOT(where) + ' .dprev-bar'
  /* the keys to Back: a mouse press on the banner's own corner (not a control), then Tab; else Load focused and Shift+Tab */
  async function keysToBack(where) {
    const B = await p.locator(BAR(where)).filter({ visible: true }).first().boundingBox()
    const spots = [[B.x + 3, B.y + 3], [B.x + B.width - 3, B.y + 3], [B.x + 3, B.y + B.height - 3], [B.x + B.width - 3, B.y + B.height - 3]]
    let how = null
    for (const [x, y] of spots) {
      const tag = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('button, select, input, a, [tabindex]') ? 'control' : e.closest('.dprev-bar') ? 'bar' : 'other') : null }, [x, y])
      if (tag !== 'bar') continue
      await p.mouse.click(x, y); await wait(p, 200)
      for (let i = 1; i <= 4; i++) { await p.keyboard.press('Tab'); await wait(p, 150); const f = await foc(p); if (f.attr === 'back' && f.inBar && f.onBoard === (where === 'board')) { how = `a mouse press on the banner's corner, then Tab x${i}`; break } }
      if (how) break
    }
    if (!how) {
      await p.locator(BAR(where) + ' [data-restore]').filter({ visible: true }).first().focus(); await wait(p, 100)
      await p.keyboard.press('Shift+Tab'); await wait(p, 150)
      const f = await foc(p); how = f.attr === 'back' ? 'fallback: Load focused by script, then Shift+Tab' : 'NOT REACHED: ' + JSON.stringify(f)
    }
    return how
  }
  const quickAndSettled = async (name, where) => { await wait(p, 80); const a = await pic(p, name + '-now', [BAR(where)], 30); await wait(p, 500); const s = await pic(p, name + '-settled', [BAR(where)], 30); return [a, s] }
  for (const where of ['week', 'board']) {
    await step(p, `R3-${where}`, async () => {
      if (where === 'board') { if (await L.boardUp(p)) {} else await W.openBoard(p, MON) } else { if (await L.boardUp(p)) await W.closeBoard(p); await L.weekDay(p, MON, 'editsched') }
      const lk = await W.lookAt(p, MON, 'AL1'); await p.waitForSelector(BAR(where), { state: 'visible', timeout: 4000 }).catch(() => {}); await wait(p, 300)
      const st0 = await armed(p, ROOT(where)), w0 = await wc(p, MON)
      const rows = [{ label: 'look opened', look: lk, state: st0, wc: w0.t0, text: (await bar(p, ROOT(where))).text }]
      const pics = []
      const how = await keysToBack(where)
      const rBack = await ring(p); pics.push(await pic(p, `R3-${where}-1-keys-on-back`, [BAR(where)], 30))
      rows.push({ label: 'keys on Back', how, ring: fmtR(rBack) })
      await p.keyboard.press('Tab'); await W.raf2(p); await wait(p, 150)
      const rLoad = await ring(p); pics.push(await pic(p, `R3-${where}-2-tab-to-load`, [BAR(where)], 30))
      rows.push({ label: 'Tab to Load', ring: fmtR(rLoad) })
      await p.keyboard.press('Enter'); await W.raf2(p)
      pics.push(...await quickAndSettled(`R3-${where}-3-enter-on-load`, where))
      const rKeep = await ring(p), stA = await armed(p, ROOT(where))
      rows.push({ label: 'Enter on Load', state: stA, ring: fmtR(rKeep) })
      await p.keyboard.press('Shift+Tab'); await wait(p, 150)
      const rConf = await ring(p); pics.push(await pic(p, `R3-${where}-4-shifttab-to-confirm`, [BAR(where)], 30))
      rows.push({ label: 'Shift+Tab to the confirm', ring: fmtR(rConf) })
      /* the mouse: Keep editing, then Load */
      await W.pressSel(p, BAR(where) + ' [data-restcancel]'); await W.raf2(p)
      pics.push(...await quickAndSettled(`R3-${where}-5-mouse-keep-editing`, where))
      const mK = { keys: fmtR(await ring(p)), state: await armed(p, ROOT(where)), rings: await barRings(p, ROOT(where)) }
      rows.push({ label: 'mouse: Keep editing', ...mK })
      await W.pressSel(p, BAR(where) + ' [data-restore]'); await W.raf2(p)
      pics.push(...await quickAndSettled(`R3-${where}-6-mouse-load`, where))
      const mL = { keys: fmtR(await ring(p)), state: await armed(p, ROOT(where)), rings: await barRings(p, ROOT(where)) }
      rows.push({ label: 'mouse: Load', ...mL })
      const noRing = x => !x.rings.some(r => r.fv || r.outline.startsWith('solid'))
      const keyed = r => r.inBar && r.fv && r.cyan && r.onBoard === (where === 'board')
      const okk = !/^NOT/.test(how) && rBack.el === 'button[back]' && keyed(rBack) && rLoad.el === 'button[load]' && keyed(rLoad) && stA === 'armed' && rKeep.el === 'button[keep]' && keyed(rKeep) && /Discard/.test(rConf.text) && keyed(rConf) && mK.state === 'plain' && noRing(mK) && mL.state === 'armed' && noRing(mL) && (await wc(p, MON)).t0 === 'DRAFT ONE'
      res(p, `R3-${where}`, okk ? 'PASS' : 'FAIL', `the ${where}'s look banner: Back, Load, Keep editing and the armed confirm wear the cyan ring when the keys reach them; after a mouse press of Keep editing and of Load no ring shows; nothing discarded`, rows, pics)
      /* tidy: un-arm by the mouse, back to the live copy */
      if ((await armed(p, ROOT(where))) === 'armed') await W.pressSel(p, BAR(where) + ' [data-restcancel]')
      await W.backLive(p, MON)
    })
  }
  /* ---- R4: View-only Sched's day drop-down ---- */
  await step(p, 'R4', async () => {
    if (await L.boardUp(p)) await W.closeBoard(p)
    await L.go(p, 'viewsched'); await wait(p, 600)
    const SEL = '#vWeek select[data-vwork="0"]'
    const rows = [], pics = []
    const opts = await p.evaluate(s => { const e = document.querySelector(s); return e ? { value: e.value, options: [...e.options].map(o => o.value + '=' + o.textContent.trim()) } : null }, SEL)
    if (!opts) { res(p, 'R4', 'NOT WALKED', 'no day drop-down on Monday in View-only', await p.evaluate(() => [...document.querySelectorAll('#vWeek select')].map(s => s.outerHTML.slice(0, 120)))); return }
    rows.push({ label: 'Monday drop-down', ...opts })
    /* the keys to it by Tab: a mouse press on Monday's head where no control is, then Tab */
    const spot = await p.evaluate(s => {
      const sel = document.querySelector(s), day = sel.closest('section.day'), r = day.getBoundingClientRect()
      for (let y = r.top + 4; y < Math.min(r.bottom, sel.getBoundingClientRect().top); y += 4) for (let x = r.left + 4; x < r.right - 4; x += 8) { const e = document.elementFromPoint(x, y); if (e && day.contains(e) && !e.closest('button, select, input, a, textarea, [tabindex], [contenteditable], [data-air]')) return [x, y] }
      return null
    }, SEL)
    let tabs = 0, f
    if (spot) { await p.mouse.click(spot[0], spot[1]); await wait(p, 200) }
    for (let i = 1; i <= 40; i++) { await p.keyboard.press('Tab'); await wait(p, 80); f = await ring(p); if (f.el === 'select[vwork=0]') { tabs = i; break } }
    rows.push({ label: 'Tab to the drop-down', from: spot ? 'a mouse press on Monday\'s head at ' + spot.map(Math.round) : 'the page', tabs, ring: fmtR(f) })
    pics.push(await pic(p, 'R4-1-tabbed-to-dropdown', [SEL], 60))
    if (!tabs) { res(p, 'R4', 'NOT WALKED', 'the keys never reached the drop-down by Tab', rows, pics); return }
    const v0 = await p.locator(SEL).inputValue()
    await p.keyboard.press('ArrowDown'); await wait(p, 80); pics.push(await pic(p, 'R4-2-arrowdown-now', [SEL], 60)); await wait(p, 400)
    const a1 = await ring(p), v1 = await p.locator(SEL).inputValue()
    pics.push(await pic(p, 'R4-3-arrowdown-settled', [SEL], 60))
    rows.push({ label: 'ArrowDown', value: [v0, v1], ring: fmtR(a1) })
    await p.keyboard.press('ArrowUp'); await wait(p, 450)
    const a2 = await ring(p), v2 = await p.locator(SEL).inputValue()
    pics.push(await pic(p, 'R4-4-arrowup', [SEL], 60))
    rows.push({ label: 'ArrowUp', value: v2, ring: fmtR(a2) })
    await p.keyboard.press('Alt+ArrowDown'); await wait(p, 300); pics.push(await pic(p, 'R4-5-alt-arrowdown-open'))
    await p.keyboard.press('ArrowDown'); await wait(p, 150); await p.keyboard.press('Enter'); await wait(p, 450)
    const a3 = await ring(p), v3 = await p.locator(SEL).inputValue()
    pics.push(await pic(p, 'R4-6-alt-pick-enter', [SEL], 60))
    rows.push({ label: 'Alt+ArrowDown, ArrowDown, Enter', value: v3, ring: fmtR(a3) })
    /* the mouse: a real press on the drop-down; the choice made by the test library (bridge — the headless browser's native list takes no mouse) */
    const back = v3 === v0 ? (opts.options.map(o => o.split('=')[0]).find(x => x !== v0)) : v0
    const sb = await p.locator(SEL).boundingBox()
    /* the keys taken off the drop-down first by a mouse press on Monday's head (no control there), so the mouse press lands on a drop-down not already holding the keys */
    if (spot) { await p.mouse.click(spot[0], spot[1]); await wait(p, 200) }
    rows.push({ label: 'after a mouse press on Monday\'s head (keys off the drop-down)', ring: fmtR(await ring(p)) })
    await p.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2); await wait(p, 300)
    const aClick = await ring(p); rows.push({ label: 'right after the mouse press on the drop-down (its list open)', ring: fmtR(aClick) })
    await p.locator(SEL).selectOption(back); await wait(p, 80); pics.push(await pic(p, 'R4-7-mouse-pick-now', [SEL], 60)); await wait(p, 400)
    const a4 = await ring(p), v4 = await p.locator(SEL).inputValue()
    pics.push(await pic(p, 'R4-8-mouse-pick-settled', [SEL], 60))
    rows.push({ label: 'mouse press + choice (bridge: selectOption)', value: v4, ring: fmtR(a4) })
    const onSel = r => r.el === 'select[vwork=0]'
    const okk = v1 !== v0 && onSel(a1) && a1.fv && a1.cyan && v2 === v0 && onSel(a2) && a2.cyan && v3 !== v0 && onSel(a3) && a3.cyan
    res(p, 'R4', okk ? 'PASS' : 'FAIL', "View-only Sched, Monday's drop-down: a pick by ArrowDown, ArrowUp, and Alt+ArrowDown → choice → Enter each leaves the keys on the drop-down with the app's cyan ring; the mouse pick RECORDED", rows, pics)
    res(p, 'R4-mouse', 'RECORDED', 'after a mouse press and a choice (bridge): where the keys are, whether a ring shows', { keys: fmtR(a4), value: v4 })
    /* back to the working copy view as found */
    if (v4 !== v0) await p.locator(SEL).selectOption(v0).catch(() => {})
    await L.go(p, 'editsched')
  })
  /* ---- the plain-user step on the PC: the board opened and closed with a look up ---- */
  await step(p, 'U-PC', async () => {
    const pics = [], rows = []
    await L.weekDay(p, MON, 'editsched'); await W.lookAt(p, MON, 'AL1'); await wait(p, 300)
    rows.push({ label: 'look up on the week', banner: (await bar(p, WEEK(MON))).text }); pics.push(await pic(p, 'U-PC-1-look-on-week'))
    const up = await W.openBoard(p, MON); await wait(p, 400)
    rows.push({ label: 'board opened', up, door: p._boardDoor, banner: (await bar(p, BOARD)).text }); pics.push(await pic(p, 'U-PC-2-board-open-with-look'))
    const closed = await W.closeBoard(p); await wait(p, 300)
    rows.push({ label: 'board closed by Done', closed, weekBanner: (await bar(p, WEEK(MON))).text || null, wc: (await wc(p, MON)).t0 }); pics.push(await pic(p, 'U-PC-3-board-closed'))
    await W.backLive(p, MON); await wait(p, 300)
    rows.push({ label: 'Back to live', banner: (await bar(p, WEEK(MON))).shown }); pics.push(await pic(p, 'U-PC-4-back-live'))
    res(p, 'U-PC', up && closed && (await wc(p, MON)).t0 === 'DRAFT ONE' ? 'PASS' : 'FAIL', 'PC plain-user: a look up on the week, the board opened (look shown there), closed by Done, Back to live; nothing lost', rows, pics)
  })
  W.finish(p, 'R34')
  await b.close()
}

/* ================================ R5 — the rename window's refusal note (PC by mouse, phone by touch) ================================ */
if (SC === 'R5PC' || SC === 'R5PH') {
  const { b, p } = await W.world(SC === 'R5PC' ? 'PC' : 'PH')
  await p.goto(process.env.ALW_URL)
  log('inner', await p.evaluate(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio })))
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  const pl = () => W.drafts(p, MON)
  const tapOrClick = async (sel) => { const l = p.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); const bb = await l.boundingBox(); await W.press(p, bb.x + bb.width / 2, bb.y + bb.height / 2); return bb }
  const menu = async () => { await L.weekDay(p, MON, 'editsched'); await tapOrClick(`#eWeek [data-planmenu="${MON}"]`); await wait(p, 500) }
  const addAlt = async () => { await menu(); const items = await p.evaluate(() => [...document.querySelectorAll('.wavemenu button')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40))); await tapOrClick('.wavemenu [data-plandup]'); await wait(p, 800); return items }
  const openPencil = async id => { await menu(); await tapOrClick(`.wavemenu [data-planedit="${id}"]`); await wait(p, 600); return (await W.dmState(p)).open }
  const SELECT = `${W.DM} .modal-foot .abtn:not(.primary):not(.danger)`, DEL = `${W.DM} .modal-foot .abtn.danger`, DONE = `${W.DM} .modal-foot .abtn.primary`
  /* one press, its picture within ~100 ms and the settled one, the note read at both */
  const pressNote = async (sel, name) => {
    await tapOrClick(sel)
    await wait(p, 90); const nq = await note(p); const q = await pic(p, name + '-now')
    await wait(p, 800); const ns = await note(p); const s = await pic(p, name + '-settled')
    return { noteNow: nq, noteSettled: ns, pics: [q, s] }
  }
  const state = async () => ({ plans: (await pl()).map(x => x.name + (x.live ? ' (live)' : '')).join(', '), hist: await hist(p) })
  await step(p, 'R5', async () => {
    const fx = await addAlt()
    let ps = await pl()
    res(p, 'R5-fixture', ps.length === 2 ? 'PASS' : 'BLOCKED', "two plans on Monday by the plans menu's \"+ Alt Plan\"", { menuItems: fx, plans: ps })
    if (ps.length !== 2) return
    /* (a) the name cleared, Select once */
    let notLive = ps.find(x => !x.live), live0 = ps.find(x => x.live)
    await openPencil(notLive.id); await W.typeName(p, '')
    const pa0 = await pic(p, 'R5a-0-name-cleared', [W.DM + ' .modal-box'])
    const ra = await pressNote(SELECT, 'R5a-1-select')
    const pa = await pl(), sa = await W.dmState(p)
    const okA = /A plan needs a name/.test(ra.noteNow) && /Monday is now/.test(ra.noteNow) && pa.find(x => x.id === notLive.id)?.live && pa.find(x => x.id === notLive.id)?.name === notLive.name
    res(p, 'R5a', okA ? 'PASS' : 'FAIL', 'name cleared, Select pressed once: the note says "A plan needs a name" with "Monday is now …"; the plan made live, its name unchanged', { target: notLive.name, wasLive: live0.name, ...ra, plans: pa, windowOpen: sa.open, windowNote: sa.note }, [pa0, ...ra.pics])
    if ((await W.dmState(p)).open) { await tapOrClick(DONE); await wait(p, 400) }
    /* (b) fresh: the live plan's name typed into the other, Delete plan once */
    ps = await pl(); notLive = ps.find(x => !x.live); const liveB = ps.find(x => x.live)
    await openPencil(notLive.id); await W.typeName(p, liveB.name)
    const pb0 = await pic(p, 'R5b-0-duplicate-typed', [W.DM + ' .modal-box'])
    const rb = await pressNote(DEL, 'R5b-1-delete')
    const pbs = await pl(), sb = await W.dmState(p)
    const okB = /already has that name/.test(rb.noteNow) && new RegExp('"' + notLive.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '" plan deleted').test(rb.noteNow) && !pbs.find(x => x.id === notLive.id)
    res(p, 'R5b', okB ? 'PASS' : 'FAIL', 'the live plan\'s name typed, Delete plan pressed once: the note says "Another plan on this day already has that name" with "… plan deleted"; the plan gone', { target: notLive.name, typed: liveB.name, ...rb, plans: pbs, windowOpen: sb.open, windowNote: sb.note }, [pb0, ...rb.pics])
    if ((await W.dmState(p)).open) { await tapOrClick(DONE); await wait(p, 400) }
    /* (c) fresh: two plans again, a good new name, Select once; Done; Undo, Undo, Redo, Redo */
    if ((await pl()).length < 2) await addAlt()
    ps = await pl(); notLive = ps.find(x => !x.live); const liveC = ps.find(x => x.live)
    const s0 = await state()
    await openPencil(notLive.id); await W.typeName(p, 'Charlie')
    const rc = await pressNote(SELECT, 'R5c-1-select-charlie')
    const pc1 = await pl(); const s1 = await state()
    await tapOrClick(DONE); await wait(p, 400)
    const pDone = await pic(p, 'R5c-2-done', [`#eWeek [data-planmenu="${MON}"]`], 60)
    const seq = [{ at: 'before', ...s0 }, { at: 'after Select', ...s1, note: rc.noteNow }]
    const shots = []
    for (const [k, fn] of [['Undo 1', W.undo], ['Undo 2', W.undo], ['Redo 1', W.redo], ['Redo 2', W.redo]]) {
      const r = await fn(p); await wait(p, 300)
      seq.push({ at: k, r, ...(await state()), note: await note(p) })
      shots.push(await pic(p, `R5c-3-${k.replace(' ', '')}`, [`#eWeek [data-planmenu="${MON}"]`], 60))
    }
    const c = id => x => x.id === id
    const now = await pl()
    const st = seq.map(x => x.plans)
    const expUndo1 = `${'Charlie'}`, okC = pc1.find(c(notLive.id))?.name === 'Charlie' && pc1.find(c(notLive.id))?.live && !/needs a name|already has/.test(rc.noteNow) && /Monday is now/.test(rc.noteNow) &&
      /Charlie(?! \(live\))/.test(st[2]) && new RegExp(liveC.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' \\(live\\)').test(st[2]) &&
      !/Charlie/.test(st[3]) && st[3] === st[0] &&
      /Charlie(?! \(live\))/.test(st[4]) && /Charlie \(live\)/.test(st[5]) && now.find(c(notLive.id))?.name === 'Charlie'
    res(p, 'R5c', okC ? 'PASS' : 'FAIL', `"Charlie" typed for ${notLive.name}, Select once: the switch note alone, the name saved and the plan live; Done; Undo takes back the switch, Undo again the name; Redo twice puts both back`, { target: notLive.name, wasLive: liveC.name, note: rc.noteNow, noteSettled: rc.noteSettled, seq, expUndo1 }, [...rc.pics, pDone, ...shots])
  })
  /* ---- the phone's plain-user steps ---- */
  if (SC === 'R5PH') await step(p, 'U-PH', async () => {
    const rows = [], pics = []
    let ps = await pl()
    if (ps.length < 2) { await addAlt(); ps = await pl() }
    const tgt = ps.find(x => !x.live) || ps[0]
    await openPencil(tgt.id); pics.push(await pic(p, 'U-PH-1-plans-window-open'))
    rows.push({ label: 'plans window opened by the pencil', open: (await W.dmState(p)).open })
    await tapOrClick('#draftsClose'); await wait(p, 80); pics.push(await pic(p, 'U-PH-2-x-now')); await wait(p, 600); pics.push(await pic(p, 'U-PH-3-x-settled'))
    rows.push({ label: 'closed by ✕', open: (await W.dmState(p)).open })
    await openPencil(tgt.id)
    await tapOrClick(DONE); await wait(p, 80); pics.push(await pic(p, 'U-PH-4-done-now')); await wait(p, 600); pics.push(await pic(p, 'U-PH-5-done-settled'))
    rows.push({ label: 'closed by Done', open: (await W.dmState(p)).open })
    /* a day's look: Tuesday published through the app, its look opened from the plans menu, Back */
    const pub = await L.publishDay(p, TUE)
    rows.push({ label: 'Tuesday published', st: pub.st })
    await L.weekDay(p, TUE, 'editsched')
    await tapOrClick(`#eWeek [data-planmenu="${TUE}"]`); await wait(p, 500)
    const pv = p.locator('.wavemenu [data-planpv]').filter({ visible: true }).first()
    const hasPv = await pv.count()
    if (hasPv) { const bb = await pv.boundingBox(); await W.press(p, bb.x + bb.width / 2, bb.y + bb.height / 2); await wait(p, 700) }
    const lb = await bar(p, WEEK(TUE)); pics.push(await pic(p, 'U-PH-6-look-open'))
    rows.push({ label: 'look opened', menuHadIssued: !!hasPv, banner: lb.text || null })
    if (lb.shown) { await tapOrClick(`${WEEK(TUE)} .dprev-bar [data-golive]`); await wait(p, 80); pics.push(await pic(p, 'U-PH-7-back-now')); await wait(p, 600); pics.push(await pic(p, 'U-PH-8-back-settled')) }
    const after = await bar(p, WEEK(TUE))
    rows.push({ label: 'Back', bannerGone: !after.shown })
    const okU = rows[0].open && !rows[1].open && !rows[2].open && hasPv && lb.shown && !after.shown
    res(p, 'U-PH', okU ? 'PASS' : 'FAIL', 'phone plain-user: the plans window opened and closed by ✕ and by Done; a day\'s look opened and Back pressed', rows, pics)
  })
  W.finish(p, SC)
  await b.close()
}
log('took', Math.round((Date.now() - t0) / 1000) + ' s')
