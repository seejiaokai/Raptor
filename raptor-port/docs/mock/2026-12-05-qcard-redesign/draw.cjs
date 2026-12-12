/* [QCARD-REDESIGN] — the question card redesigned, three directions drawn on the real running app (his D3361, 5 Dec 26;
   D1625: drawn and shown first). Nothing here is built.

   THE ONE TRANSFORM: setLook(page, 'A' | 'B' | 'C' | 'today') swaps ONE injected stylesheet (#qc-look) that restyles the
   card's own classes — .askcard / .askcard-q / .askcard-sub / .askcard-btns (ui/AskCard.tsx, 27-ask-card.css) and the input
   window's own ✕ card, which is a second copy under its own names, .inped-xask / .inped-xask-q / .inped-xask-btns
   (InputWindow.tsx, 25-inputs-calendar.css). No markup of the app's is redrawn. 'today' empties the sheet.

   Two scenes, each at his iPhone's 402 x 874 (WebKit, touch, 3x) and a desktop's 1536 x 864 (Chromium, 2x), the first
   also in a Chromium STARTED at 125% scaling (his PC's):
   - discard: G1's "Discard what you typed?" at a pick of 149 — the staging of ../2026-12-05-g1-discard-card/draw.cjs
     (the card is that drawing's clone of AskCard's markup, placed by a copy of AskCard's own rule; it is not built);
   - close: the input window's "Close it and lose them?" — BUILT today, reached by the app's own controls (the Inputs
     calendar, a day, + Input, a remark typed, the window's ✕).

   Run from raptor-port/ against a served build:
     npx vite preview --outDir <build> --port 4793 --strictPort
     node docs/mock/2026-12-05-qcard-redesign/draw.cjs        (ONLY=discard|close|d125, DEV=desk|phone to narrow)
   Pictures, measures.json and run.log go into this folder. */
const path = require('path')
const fs = require('fs')
const { chromium, webkit } = require('playwright')

const ORIGIN = process.env.QC_ORIGIN || 'http://localhost:4793/'
const ONLY = process.env.ONLY || ''
const DEV = process.env.DEV || ''
const OUT = __dirname
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = fs.existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}

const LOG = []
const log = (...a) => { const s = a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '); LOG.push(s); console.log(s) }
const MEASURES = fs.existsSync(path.join(OUT, 'measures.json')) && (ONLY || DEV) ? JSON.parse(fs.readFileSync(path.join(OUT, 'measures.json'), 'utf8')) : {}
const fail = m => { throw new Error('PREMISE FAILED: ' + m) }

const DEVICES = {
  desk: { name: 'desktop', engine: chromium, ctx: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 } },
  phone: { name: 'phone', engine: webkit, ctx: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } },
  /* his PC: 1920 x 1080 shown at 125% — the browser itself started at that scale, nothing emulated */
  d125: { name: 'desktop125', engine: chromium, launch: { args: ['--force-device-scale-factor=1.25', '--window-size=1536,864'] }, ctx: { viewport: null } },
}

/* ------------------------------------------------------------------ the three looks (the exact rules a build would take) */
const CARD = ':is(.askcard,.inped-xask)'
const Q = ':is(.askcard-q,.inped-xask-q)'
const SUB = '.askcard-sub'
const BTNS = ':is(.askcard-btns,.inped-xask-btns)'
const LOOKS = {
  today: '',
  /* A — PANEL: the card joins the app's menus. The menu's own surface, edge, corner-family and shadow (.sb-moremenu:
     --panel, --edge-2, 0 10px 28px rgba(0,0,0,.5)); the question at the menu rows' 13px; the second line a step quieter.
     Buttons untouched: size, place, look. */
  A: `
${CARD}{background:var(--panel);border-color:var(--edge-2);border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.5)}
${CARD}::before{border-color:var(--edge-2)}
${Q}{font-size:13px;font-weight:700;color:var(--ink)}
${SUB}{font-size:12px;font-weight:500;color:var(--ink-3)}
`,
  /* B — NIGHT: the darkest, crispest thing on the screen. A blue-black surface darker than the page, one cool slate
     edge, a deep DARK shadow (depth, never a glow), a 1px top light. The two answers are equal halves that fill the card
     8px in from its edge, so the card's 16px corner follows the buttons' 9px (9 + 8 = 17). Discard takes the app's own
     "hard" tint (.pillbtn.hard: red edge, pale red words, a faint red fill) so it reads as a button on black. */
  B: `
${CARD}{background:#0A0F16;border-color:#33455A;border-radius:16px;padding:14px 8px 8px;gap:12px;
  box-shadow:0 18px 44px rgba(0,0,0,.72),0 2px 8px rgba(0,0,0,.5),inset 0 1px 0 rgba(190,220,255,.07)}
${CARD}::before{border-color:#33455A}
${Q}{font-size:14px;font-weight:700;line-height:1.3;color:var(--ink);padding:0 6px}
${SUB}{font-size:12.5px;font-weight:500;color:var(--ink-3);padding:0 6px;margin-top:-8px}
${BTNS}{gap:8px}
${BTNS} .abtn{flex:1 1 0;min-width:0}
${BTNS} .abtn.danger{background:rgba(240,85,95,.10);border-color:rgba(240,85,95,.45);color:#FBB4B9}
`,
  /* C — STACK: the question as a short menu. A's surface; the two answers full-width rows one over the other, the safe
     one last (nearest the thumb on a phone, the app's "safe one last" kept). Costs a row of height. */
  C: `
${CARD}{background:var(--panel);border-color:var(--edge-2);border-radius:14px;padding:12px 8px 8px;gap:10px;box-shadow:0 10px 28px rgba(0,0,0,.5)}
${CARD}::before{border-color:var(--edge-2)}
${Q}{font-size:13px;font-weight:700;color:var(--ink);padding:0 6px}
${SUB}{font-size:12px;font-weight:500;color:var(--ink-3);padding:0 6px}
${BTNS}{flex-direction:column;gap:6px}
${BTNS} .abtn{width:100%;box-sizing:border-box}
`,
}
const VARIANTS = ['today', 'A', 'B', 'C']

async function setLook(page, v) {
  const n = await page.evaluate(([css, v]) => {
    let s = document.getElementById('qc-look')
    if (!s) { s = document.createElement('style'); s.id = 'qc-look'; document.head.appendChild(s) }
    s.textContent = css
    document.documentElement.dataset.qcLook = v
    return document.querySelectorAll('#qc-look').length
  }, [LOOKS[v], v])
  if (n !== 1) fail('more than one look sheet on the page')
}

/* ------------------------------------------------------------------ the session */
async function newPage(dev) {
  const browser = await dev.engine.launch({ ...launchOptions, ...(dev.launch || {}) })
  const ctx = await browser.newContext(dev.ctx)
  const page = await ctx.newPage()
  page.on('console', m => { if (m.type() === 'error') log(`[${dev.name}] CONSOLE ERROR:`, m.text()) })
  page.on('pageerror', e => log(`[${dev.name}] PAGE ERROR:`, e.message))
  page.on('response', r => { if (r.status() >= 400) log(`[${dev.name}] HTTP ${r.status()}:`, r.url()) })
  await page.goto(ORIGIN)
  await page.fill('#luser', 'ad')
  await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#sqnMenuBtn', { state: 'visible', timeout: 20000 })
  const env = await page.evaluate(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio }))
  log(`[${dev.name}] signed in as ad; the page is ${env.w} x ${env.h} at ${env.dpr}x`)
  if (dev.name === 'desktop125' && (env.dpr !== 1.25)) fail('the browser did not start at 125%')
  return { browser, page }
}

/* a box's value set through its own input/change events, never typed (the guide's trap: typing on an emulated phone zooms) */
async function setVal(page, sel, v) {
  await page.evaluate(([s, v]) => {
    const el = document.querySelector(s)
    if (!el) throw new Error('no box ' + s)
    const P = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
    Object.getOwnPropertyDescriptor(P, 'value').set.call(el, v)
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }, [sel, v])
  const got = await page.inputValue(sel)
  if (got !== v) fail(`${sel} reads "${got}", not "${v}"`)
  log(`  on screen: ${sel} = "${got}"`)
}

async function goPage(page, dev, p) {
  if (dev.name === 'phone') {
    await page.click('#burger')
    await page.waitForSelector(`#drawerNav a[data-page="${p}"]`, { state: 'visible', timeout: 5000 })
    await page.click(`#drawerNav a[data-page="${p}"]`)
  } else {
    await page.click(`#topnav a[data-page="${p}"]`)
  }
  await page.waitForSelector(`#page-${p}.on`, { timeout: 20000 })
  await page.waitForTimeout(600)
  log(`  on page ${p}`)
}

/* ------------------------------------------------------------------ scene 1: G1's discard card (staging: G1's draw.cjs) */
async function stageDiscard(page, dev) {
  await goPage(page, dev, 'admin')
  if (dev.name === 'phone' && !(await page.isVisible('#accAddOpen'))) await page.click('.adm-rail .adm-cat:has-text("Users")')
  await page.waitForSelector('#accAddOpen', { state: 'visible' })
  await page.click('#accAddOpen')
  await page.waitForSelector('#accAddBlock', { state: 'visible' })
  await setVal(page, '#accAddCs', 'Bandit')
  await setVal(page, '#accAddIni', 'BK')
  const head = await page.evaluate(() => document.querySelector('#accAddBlock h4')?.textContent)
  if (head !== 'Add a person') fail('form heading reads "' + head + '"')
  await page.click('#sqnMenuBtn')
  await page.waitForSelector('#sqnMenu .sqm-row[data-unit="u149"]', { state: 'visible' })
  await page.waitForTimeout(250)
  /* the 149 row as the control pressed: the menu's own raised row look */
  await page.evaluate(() => {
    const r = document.querySelector('#sqnMenu .sqm-row[data-unit="u149"]')
    r.style.background = getComputedStyle(document.documentElement).getPropertyValue('--raised').trim() || 'var(--raised)'
  })
  log('  staged: Add a person holds Bandit / BK, the squadron menu open, 149 in its pressed look')
}

/* THE DISCARD CARD — G1's clone of AskCard's markup (class names the app's own), placed by a copy of AskCard.place()
   (GAP 9, EDGE 8), inside the squadron menu's own wrapper and above its layer (G1's two build requirements). Re-run for
   each look: a look changes the card's size, and AskCard places by its size. */
async function injectDiscard(page) {
  return page.evaluate(() => {
    document.querySelectorAll('.g1-card').forEach(n => n.remove())
    const at = document.querySelector('#sqnMenu .sqm-row[data-unit="u149"]')
    const r = at.getBoundingClientRect()
    const card = document.createElement('div')
    card.className = 'askcard ac-below g1-card'
    card.setAttribute('role', 'alertdialog')
    card.setAttribute('aria-label', 'Unsaved typing')
    card.innerHTML = '<span class="askcard-q"></span><span class="askcard-sub"></span><span class="askcard-btns">'
      + '<button type="button" class="abtn danger g1-go">Discard</button>'
      + '<button type="button" class="abtn primary g1-stay">Keep typing</button></span>'
    card.querySelector('.askcard-q').textContent = 'Discard what you typed?'
    card.querySelector('.askcard-sub').textContent = 'Add a person'
    card.style.zIndex = '495'
    ;(at.closest('.sqm-wrap') || document.body).appendChild(card)
    const vw = innerWidth, vh = innerHeight, EDGE = 8, GAP = 9
    const W = card.offsetWidth, H = card.offsetHeight
    const mid = (r.left + r.right) / 2
    let left = mid > vw / 2 ? r.right - W : r.left
    left = Math.min(Math.max(left, EDGE), Math.max(EDGE, vw - EDGE - W))
    let top, side = 'below'
    if (r.bottom + GAP + H <= vh - EDGE || r.top - GAP - H < EDGE) top = r.bottom + GAP
    else { top = r.top - GAP - H; side = 'above' }
    card.className = `askcard ac-${side} g1-card`
    const px = Math.min(Math.max(mid - left, 14), W - 14)
    card.style.left = Math.round(left) + 'px'
    card.style.top = Math.round(top) + 'px'
    card.style.setProperty('--ac-px', Math.round(px) + 'px')
    const o = card.getBoundingClientRect()
    card.style.left = Math.round(left - (o.left - left)) + 'px'
    card.style.top = Math.round(top - (o.top - top)) + 'px'
    return side
  })
}

/* ------------------------------------------------------------------ scene 2: the input window's ✕ card, built today */
async function stageClose(page, dev) {
  await goPage(page, dev, 'inputs')
  await page.waitForSelector('#inpCal [data-icday]', { state: 'visible' })
  const iso = await page.evaluate(() => {
    const cells = [...document.querySelectorAll('#inpCal [data-icday]')].filter(c => c.getBoundingClientRect().width > 0).map(c => c.dataset.icday)
    return cells.find(d => /-15$/.test(d)) || cells[Math.floor(cells.length / 2)]
  })
  await page.click(`#inpCal [data-icday="${iso}"]`)
  try { await page.waitForSelector('[data-testid="win-inputsday"]', { state: 'visible', timeout: 4000 }) } catch {
    await page.locator(`#inpCal [data-icday="${iso}"]`).focus(); await page.keyboard.press('Enter')
    await page.waitForSelector('[data-testid="win-inputsday"]', { state: 'visible', timeout: 6000 })
  }
  await page.waitForTimeout(300)
  await page.click('#icPopAdd')
  await page.waitForSelector('[data-testid="win-inputedit"]', { state: 'visible' })
  await page.waitForSelector('#inpEditPop #inpEditRmk', { state: 'visible' })
  await setVal(page, '#inpEditPop #inpEditRmk', 'Dental check, back by 10:30')
  await page.click('[data-testid="win-inputedit-x"]')
  await page.waitForSelector('[data-testid="inped-escask"]', { state: 'visible', timeout: 6000 })
  await page.waitForTimeout(250)
  const q = await page.textContent('.inped-xask-q')
  const btns = await page.$$eval('.inped-xask-btns .abtn', bs => bs.map(b => b.textContent.trim()))
  log(`  staged on ${iso}: a new input, a remark typed, ✕ pressed — the app's own card reads "${q}" [${btns.join(' | ')}]`)
  if (!/Close it and lose them\?/.test(q)) fail('the ✕ card does not read as expected')
}

/* ------------------------------------------------------------------ the keys (desktop): the app's own ring on the safe answer */
async function keysOnSafe(page, scene) {
  const stay = scene === 'discard' ? '.g1-stay' : '[data-testid="inped-escask-stay"]'
  const go = scene === 'discard' ? '.g1-go' : '[data-testid="inped-escask-go"]'
  await page.evaluate(s => document.querySelector(s).focus(), go)
  await page.keyboard.press('Tab')
  const on = await page.evaluate(s => { const e = document.querySelector(s); return document.activeElement === e && e.matches(':focus-visible') }, stay)
  if (!on) fail('the keys are not on the safe answer')
  await page.mouse.move(2, 860)
}

/* what Tab does on the BUILT ✕ card today (for the README's keyboard set): where the keys go, press by press */
async function tabWalk(page) {
  const seen = []
  await page.evaluate(() => document.querySelector('[data-testid="inped-escask-stay"]').focus())
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab')
    seen.push(await page.evaluate(() => { const a = document.activeElement; return a ? (a.dataset.testid || a.id || a.tagName) + (a.closest('.inped-xask') ? ' (on the card)' : ' (off the card)') : 'nothing' }))
  }
  log('  Tab from Keep editing, four presses, on the built card today:', seen)
  return seen
}

/* ------------------------------------------------------------------ measures and pictures */
async function measure(page, scene) {
  return page.evaluate(scene => {
    const c = document.querySelector(scene === 'discard' ? '.g1-card' : '.inped-xask')
    const at = document.querySelector(scene === 'discard' ? '#sqnMenu .sqm-row[data-unit="u149"]' : '[data-testid="win-inputedit-x"]')
    const cs = getComputedStyle(c), cr = c.getBoundingClientRect(), ar = at.getBoundingClientRect()
    const q = c.querySelector('.askcard-q,.inped-xask-q'), qs = getComputedStyle(q)
    const sub = c.querySelector('.askcard-sub')
    const bs = [...c.querySelectorAll('.abtn')].map(b => { const r = b.getBoundingClientRect(), s = getComputedStyle(b); return { words: b.textContent.trim(), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, left: Math.round(r.left * 10) / 10, top: Math.round(r.top * 10) / 10, fits: b.scrollWidth <= b.clientWidth + 1, bg: s.backgroundColor, edge: s.borderTopColor, ink: s.color, radius: s.borderTopLeftRadius } })
    const r1 = x => Math.round(x * 10) / 10
    return {
      card: { left: r1(cr.left), top: r1(cr.top), width: r1(cr.width), height: r1(cr.height), bg: cs.backgroundColor, edge: cs.borderTopColor, radius: cs.borderTopLeftRadius, padding: cs.padding, shadow: cs.boxShadow },
      gapControlToCard: r1(cr.top - ar.bottom),
      question: { words: q.textContent, size: qs.fontSize, weight: qs.fontWeight, lines: Math.round(q.getBoundingClientRect().height / parseFloat(qs.lineHeight)), ink: qs.color },
      second: sub ? { words: sub.textContent, size: getComputedStyle(sub).fontSize, ink: getComputedStyle(sub).color } : null,
      buttons: bs,
      insideScreen: cr.left >= 8 && cr.right <= innerWidth - 8 && cr.bottom <= innerHeight - 8,
      box: [cr.left, cr.top, cr.right, cr.bottom],
    }
  }, scene)
}

const CROP = {
  discard: ['#sqnMenu', '#sqnMenuBtn'],
  close: ['[data-testid="win-inputedit"] .win-bar', '[data-testid="win-inputedit-x"]'],
}

async function runScene(devKey, scene) {
  const dev = DEVICES[devKey]
  log(`\n== ${dev.name}: ${scene} ==`)
  const { browser, page } = await newPage(dev)
  try {
    if (scene === 'discard') await stageDiscard(page, dev); else await stageClose(page, dev)
    let tabs = null
    if (scene === 'close' && dev.name === 'desktop') tabs = await tabWalk(page)
    /* pass 1: each look applied and measured — the crop is one box for all four, so they are cropped the same */
    const boxes = []
    for (const v of VARIANTS) {
      await setLook(page, v)
      if (scene === 'discard') { const side = await injectDiscard(page); if (side !== 'below') log(`  NOTE ${v}: the card stands ${side} its control`) }
      await page.waitForTimeout(60)
      const m = await measure(page, scene)
      if (!m.insideScreen) log(`  NOTE ${v}: the card is nearer the screen's edge than 8px`, m.card)
      for (const b of m.buttons) if (!b.fits) fail(`${v}: "${b.words}" runs past its button`)
      boxes.push(m.box); delete m.box
      MEASURES[`${v}-${scene}-${dev.name}`] = m
      log(`  ${v}:`, m)
    }
    if (tabs) MEASURES['today-close-desktop'].tabWalk = tabs
    const clip = await page.evaluate(([sels, boxes]) => {
      let L = Infinity, T = Infinity, R = -Infinity, B = -Infinity
      for (const s of sels) { const el = [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width > 1); if (!el) continue; const r = el.getBoundingClientRect(); L = Math.min(L, r.left); T = Math.min(T, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom) }
      for (const b of boxes) { L = Math.min(L, b[0]); T = Math.min(T, b[1]); R = Math.max(R, b[2]); B = Math.max(B, b[3]) }
      const P = 22
      L = Math.max(0, L - P); T = Math.max(0, T - P); R = Math.min(innerWidth, R + P); B = Math.min(innerHeight, B + P + 14)
      return { x: L, y: T, width: R - L, height: B - T }
    }, [CROP[scene], boxes])
    /* pass 2: the pictures — the look and the card re-applied immediately before each */
    for (const v of VARIANTS) {
      await setLook(page, v)
      if (scene === 'discard') await injectDiscard(page)
      if (dev.name !== 'phone') await keysOnSafe(page, scene)
      await page.waitForTimeout(80)
      const there = await page.evaluate(s => { const c = document.querySelector(s); return !!c && c.getBoundingClientRect().width > 0 && document.documentElement.dataset.qcLook }, scene === 'discard' ? '.g1-card' : '.inped-xask')
      if (there !== v) fail(`the card or the look "${v}" is not on the page at the picture`)
      if (scene === 'discard') { const k = [await page.inputValue('#accAddCs'), await page.inputValue('#accAddIni')]; if (k[0] !== 'Bandit' || k[1] !== 'BK') fail('the form lost its typing') }
      else if ((await page.inputValue('#inpEditPop #inpEditRmk')) !== 'Dental check, back by 10:30') fail('the window lost its remark')
      const base = `${v}-${scene}-${dev.name}`
      await page.screenshot({ path: path.join(OUT, base + '.png'), caret: 'initial' })
      await page.screenshot({ path: path.join(OUT, base + '-crop.png'), clip, caret: 'initial' })
      log(`  pictures ${base}.png, ${base}-crop.png`)
    }
  } finally { await browser.close() }
}

;(async () => {
  log('qcard-redesign draw v1 —', new Date().toISOString(), '— origin', ORIGIN, ONLY ? `— only ${ONLY}` : '', DEV ? `— dev ${DEV}` : '')
  let bad = 0
  const run = async (d, s) => { try { await runScene(d, s) } catch (e) { bad++; log('FAILED:', e.message) } }
  const want = (s, d) => (!ONLY || ONLY === s) && (!DEV || DEV === d)
  if (want('discard', 'desk')) await run('desk', 'discard')
  if (want('discard', 'phone')) await run('phone', 'discard')
  if (want('close', 'desk')) await run('desk', 'close')
  if (want('close', 'phone')) await run('phone', 'close')
  if (!ONLY || ONLY === 'd125') await run('d125', 'discard')
  fs.writeFileSync(path.join(OUT, 'measures.json'), JSON.stringify(MEASURES, null, 2))
  fs.appendFileSync(path.join(OUT, 'run.log'), LOG.join('\n') + '\n')
  log(bad ? `${bad} flow(s) FAILED` : 'all flows done')
  process.exit(bad ? 1 : 0)
})()
