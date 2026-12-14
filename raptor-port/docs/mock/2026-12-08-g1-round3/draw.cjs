/* G1 round three — "Discard what you typed?" (look A, his D3614) drawn where it would hang at the presses the G1-3, G1-4
   and G1-6 briefs left undrawn ("Waits for his answer"). Chat 321, 8 Dec 26, for his morning look. Nothing here is built.

   Started from the placements round's script (../2026-12-08-g1-placements/draw.cjs): the same sign-in, sizes, marks and
   staging helpers; the drawn card a clone of the app's own question card markup (ui/AskCard.tsx) in the look G1-2a built
   (`ac-panel`), placed by a copy of AskCard.place() AS IT STANDS ON THIS BUILD — 9px from the control, 8px from the
   screen's edge, kept inside the control's own window or sheet where that is 316 wide or more, below where there is room;
   with no control, at the top right of its own frame (8px in, 48px down). The buttons "Discard" · "Keep editing" (his
   D3413 143 A). (i) is the Input window's own card ("Close it and lose them?"), cloned from InputWindow.tsx's markup and
   placed as that window places it, under its ✕. Each crop carries the change's plain name (his D1222, D3121).

   Run from raptor-port/ against a served build:
     npx vite preview --outDir dist-g1draw3 --port 4298 --strictPort
     node docs/mock/2026-12-08-g1-round3/draw.cjs             (every flow, A … N)
     ONLY=A|…|N node docs/mock/2026-12-08-g1-round3/draw.cjs   (one flow, into ./only-<flow>/)
     ONLY=X1|…|X9 …                                            (the fact checks run while drawing; logs and pictures only)
   Pictures, measures.json and facts.json go into this folder; the run's log and the fact pictures go outside the copy
   (LOGDIR). */
const path = require('path')
const fs = require('fs')
const { chromium, webkit } = require('playwright')

const VERSION = 'g1-round3 draw v1'
const ORIGIN = process.env.G1_ORIGIN || 'http://localhost:4298/'
const ONLY = process.env.ONLY || ''
const ROOT = __dirname
const OUT = ONLY ? path.join(ROOT, 'only-' + ONLY) : ROOT
const LOGDIR = process.env.LOGDIR || 'D:/raptor-work/321/draw3-out'
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = fs.existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}

fs.mkdirSync(OUT, { recursive: true })
fs.mkdirSync(LOGDIR, { recursive: true })
if (!ONLY) for (const f of fs.readdirSync(OUT)) if (/\.png$/.test(f)) fs.unlinkSync(path.join(OUT, f))
const LOG = []
const log = (...a) => { const s = a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '); LOG.push(s); console.log(s) }
const MEASURES = {}
const FACTS = {}
const ERRORS = []
const fail = m => { throw new Error('PREMISE FAILED: ' + m) }
const sleep = ms => new Promise(r => setTimeout(r, ms))
const fact = (k, v) => { FACTS[k] = v; log(`  FACT ${k}:`, v) }

const DEVICES = {
  desk: { name: 'desktop', engine: chromium, ctx: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 } },
  phone: { name: 'phone', engine: webkit, ctx: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } },
}
const Q = 'Discard what you typed?'
const KEEP = 'Keep editing'

const MARK_CSS = `
.g1-mark{outline:2px solid #ff2d95 !important;outline-offset:3px}
.g1-mark-in{outline:2px solid #ff2d95 !important;outline-offset:-2px}
.g1-pressed{outline:2px dashed #ff2d95 !important;outline-offset:1px}
.g1-tap{position:fixed;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px dashed #ff2d95;border-radius:50%;z-index:2000;pointer-events:none}
.g1-tag{position:absolute;top:-11px;right:-8px;z-index:2;background:#ff2d95;color:#fff;font:700 10px/1 system-ui,-apple-system,'Segoe UI',sans-serif;
  padding:3px 6px;border-radius:6px;letter-spacing:.02em;pointer-events:none;white-space:nowrap}
.g1-card.askcard{background:var(--panel);border-color:var(--edge-2);border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.5)}
.g1-card.askcard::before{border-color:var(--edge-2)}
.g1-card .askcard-q{font-size:13px;font-weight:700;color:var(--ink)}
.g1-card .askcard-sub{font-size:12px;font-weight:500;color:var(--ink-3)}
`

async function newPage(dev, tag, who = ['ad', 'a']) {
  const browser = await dev.engine.launch(launchOptions)
  const ctx = await browser.newContext(dev.ctx)
  const page = await ctx.newPage()
  page.on('console', m => { if (m.type() === 'error') { const s = `[${dev.name} ${tag}] CONSOLE ERROR: ${m.text()}`; ERRORS.push(s); log(s) } })
  page.on('pageerror', e => { const s = `[${dev.name} ${tag}] PAGE ERROR: ${e.message}`; ERRORS.push(s); log(s) })
  page.on('response', r => { if (r.status() >= 400) { const s = `[${dev.name} ${tag}] HTTP ${r.status()}: ${r.url()}`; ERRORS.push(s); log(s) } })
  await page.goto(ORIGIN)
  await signIn(page, dev, who)
  return { browser, page }
}
async function signIn(page, dev, [u, p] = ['ad', 'a']) {
  await page.waitForSelector('#luser', { state: 'visible', timeout: 20000 })
  await page.fill('#luser', u)
  await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('.topbar', { state: 'visible', timeout: 20000 })
  await sleep(600)
  await page.addStyleTag({ content: MARK_CSS })
  log(`  [${dev.name}] signed in as ${u}; the squadron in view reads "${await sqnNum(page)}"`)
}
const sqnNum = page => page.evaluate(() => (document.querySelector('#sqnMenuBtn') || document.querySelector('.topbar .brand, .topbar'))?.textContent.trim().replace(/\s+/g, ' ').slice(0, 24))

const vis = (page, s) => page.isVisible(s).catch(() => false)
const onPage = page => page.evaluate(() => document.querySelector('.page.on')?.id || null)

/* a box's value through its own input/change events (round one's: typing on an emulated phone zooms) — read back */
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
  log(`    on screen: ${sel} = "${got}"`)
}
async function pick(page, sel, label) {
  await page.selectOption(sel, { label })
  const got = await page.$eval(sel, s => s.options[s.selectedIndex]?.textContent.trim())
  if (got !== label) fail(`${sel} shows "${got}", not "${label}"`)
  log(`    on screen: ${sel} picked "${got}"`)
}

async function goPage(page, dev, p) {
  if (dev.name === 'phone') {
    await page.click('#burger')
    await page.waitForSelector(`#drawerNav a[data-page="${p}"]`, { state: 'visible', timeout: 5000 })
    await page.click(`#drawerNav a[data-page="${p}"]`)
  } else await page.click(`#topnav a[data-page="${p}"]`)
  await page.waitForSelector(`#page-${p}.on`, { timeout: 20000 })
  await sleep(600)
  log(`  on page ${p}`)
}
async function adminCat(page, label) {
  const btn = page.locator(`.adm-cat:has-text("${label}")`).first()
  /* on the phone a section stands alone, its list of sections behind its ‹ (as a person goes back to it) */
  if (!(await btn.isVisible().catch(() => false)) && (await vis(page, '.adm-back'))) { await page.click('.adm-back'); await sleep(500); log('  Admin ‹ pressed (the list of sections)') }
  await btn.click()
  await sleep(500)
  log(`  Admin section ${label} pressed`)
}
async function toUsers(page, dev) {
  await goPage(page, dev, 'admin')
  if (!(await vis(page, '#accAddOpen'))) await adminCat(page, 'Users')
  await page.waitForSelector('#accAddOpen', { state: 'visible' })
}
/* "Add a person", two boxes typed (Bandit, BK) — round two's */
async function openAdd(page, dev) {
  await toUsers(page, dev)
  await page.click('#accAddOpen')
  await page.waitForSelector('#accAddBlock', { state: 'visible' })
  await setVal(page, '#accAddCs', 'Bandit')
  await setVal(page, '#accAddIni', 'BK')
  const head = await page.evaluate(() => document.querySelector('#accAddBlock h4')?.textContent)
  if (head !== 'Add a person') fail('form heading reads ' + head)
}
const addState = page => page.evaluate(() => ({ form: !!document.querySelector('#accAddBlock'), cs: document.querySelector('#accAddCs')?.value ?? null, ini: document.querySelector('#accAddIni')?.value ?? null }))
async function addKept(page) {
  const s = await addState(page)
  log('    "Add a person" behind:', s)
  if (s.cs !== 'Bandit' || s.ini !== 'BK') fail('"Add a person" lost its typing')
  return s
}
async function openBarMenu(page) {
  await page.click('#sqnMenuBtn')
  await page.waitForSelector('#sqnMenu .sqm-row[data-unit="u149"]', { state: 'visible' })
  await sleep(250)
}
/* the row pressed, in its pressed look (the menus' own raised surface, as round two drew it) */
const pressedLook = (page, sel) => page.evaluate(s => { const r = document.querySelector(s); r.style.background = getComputedStyle(document.documentElement).getPropertyValue('--raised').trim() }, sel)

/* ----------------------------------------------------------------------------------------------------- THE DRAWN CARD */
/* a clone of AskCard's markup in look A (ac-panel, built by G1-2a), placed by a copy of AskCard.place() as it stands on
   this build: 9px from the control, 8px from the screen's edge, kept inside the control's own window or sheet (FRAME)
   where that is 316 wide or more; below where there is room, else above; with no control, at the top right of its own
   window (8px in from its right, 48px down), the pointer 22px from the card's right. o: { q, sub, go, stay, wrapSel,
   noControlFrame, minZ, aboveCorner } — noControlFrame: the window the card stands in when it hangs from no control; minZ:
   the card's layer at least this (over the floating windows, 410/411, where it stands over one) */
async function injectCard(page, atSel, sub, wrapSel, o = {}) {
  return page.evaluate(([atSel, sub, wrapSel, o]) => {
    document.querySelectorAll('.g1-card').forEach(n => n.remove())
    const FRAME = '.floatwin, .bidsheet, [role="dialog"], dialog'
    const at = atSel ? document.querySelector(atSel) : null
    if (atSel && !at) throw new Error('no control ' + atSel)
    const own = !at && o.noControlFrame ? document.querySelector(o.noControlFrame) : null
    if (!at && !own) throw new Error('no control and no frame')
    const base = at || own
    let z = 30
    for (let e = base; e && e !== document.documentElement; e = e.parentElement) { const v = parseInt(getComputedStyle(e).zIndex, 10); if (!isNaN(v)) z = Math.max(z, v) }
    const wrap = (wrapSel && (base.closest(wrapSel) || document.querySelector(wrapSel))) || document.body
    for (let e = wrap; e && e !== document.documentElement; e = e.parentElement) { const v = parseInt(getComputedStyle(e).zIndex, 10); if (!isNaN(v)) z = Math.max(z, v) }
    const card = document.createElement('div')
    card.className = 'askcard ac-below ac-panel g1-card'
    card.setAttribute('role', 'alertdialog')
    card.setAttribute('aria-label', 'Unsaved typing')
    card.innerHTML = '<span class="askcard-q"></span><span class="askcard-btns">'
      + '<button type="button" class="abtn danger g1-go"></button>'
      + '<button type="button" class="abtn primary g1-stay"></button></span>'
    card.querySelector('.askcard-q').textContent = o.q
    card.querySelector('.g1-go').textContent = o.go
    card.querySelector('.g1-stay').textContent = o.stay
    if (sub) { const sp = document.createElement('span'); sp.className = 'askcard-sub'; sp.textContent = sub; card.querySelector('.askcard-q').after(sp) }
    if (o.minZ) z = Math.max(z, o.minZ - 5)
    card.style.zIndex = String(z + 5)
    wrap.appendChild(card)
    const vw = innerWidth, vh = innerHeight, EDGE = 8, GAP = 9
    const W = card.offsetWidth, H = card.offsetHeight
    let left, top, side = 'below', px, frame = null
    if (at) {
      const r = at.getBoundingClientRect()
      const fw = at.closest(FRAME), fr = fw ? fw.getBoundingClientRect() : null
      frame = fr && fr.width >= 316 ? (fw.dataset.testid || fw.id || fw.className.split(' ')[0]) : null
      const lo = fr && fr.width >= 316 ? Math.max(EDGE, fr.left + 4) : EDGE
      const hi = fr && fr.width >= 316 ? Math.min(vw - EDGE, fr.right - 4) : vw - EDGE
      const mid = (r.left + r.right) / 2
      const fmid = fr ? (fr.left + fr.right) / 2 : vw / 2
      left = mid > fmid ? r.right - W : r.left
      left = Math.min(Math.max(left, lo), Math.max(lo, hi - W))
      if (r.bottom + GAP + H <= vh - EDGE || r.top - GAP - H < EDGE) top = r.bottom + GAP
      else { top = r.top - GAP - H; side = 'above' }
      px = Math.min(Math.max(mid - left, 14), W - 14)
    } else {
      const orr = own.getBoundingClientRect()
      frame = 'no control: ' + o.noControlFrame
      left = Math.min(Math.max(orr.right - W - 8, EDGE), vw - W - EDGE); top = orr.top + 48
      px = W - 22
      /* a form at the screen's foot (the OIL credit bar): no room under its corner, so the card stands over it, its
         pointer down at the corner (the drawing's reading) */
      if (o.aboveCorner) { top = orr.top - GAP - H; side = 'above' }
    }
    card.className = `askcard ac-${side} ac-panel g1-card`
    card.style.left = Math.round(left) + 'px'
    card.style.top = Math.round(top) + 'px'
    card.style.setProperty('--ac-px', Math.round(px) + 'px')
    const ob = card.getBoundingClientRect()
    card.style.left = Math.round(left - (ob.left - left)) + 'px'
    card.style.top = Math.round(top - (ob.top - top)) + 'px'
    /* the card on top where it stands: the point at the middle of Keep editing is Keep editing */
    const k = card.querySelector('.g1-stay').getBoundingClientRect()
    const hit = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2)
    return { side, z: z + 5, frame, wrap: wrap === document.body ? 'body' : wrapSel, keepOnTop: !!hit && hit.classList.contains('g1-stay') }
  }, [atSel, sub, wrapSel || null, { q: Q, go: 'Discard', stay: KEEP, ...o }])
}
async function card(page, atSel, sub, wrapSel, o) {
  const r = await injectCard(page, atSel, sub, wrapSel, o)
  log('    card:', r)
  if (!r.keepOnTop) fail('Keep editing is under something')
  await markNew(page)
  return r
}
async function markNew(page) {
  const res = await page.evaluate(() => {
    const c = document.querySelector('.g1-card')
    const b = c.getBoundingClientRect()
    c.classList.add('g1-mark')
    const t = document.createElement('span'); t.className = 'g1-tag'; t.textContent = 'New'; c.appendChild(t)
    /* the tag on the top corner away from the card's pointer, so it never hides where the card points */
    const pointerRight = c.classList.contains('inped-xask') || (c.classList.contains('ac-below') && parseFloat(c.style.getPropertyValue('--ac-px')) > b.width / 2)
    if (pointerRight) { t.style.right = 'auto'; t.style.left = '-8px' }
    const a = c.getBoundingClientRect(), tr = t.getBoundingClientRect()
    return { same: b.left === a.left && b.top === a.top && b.width === a.width && b.height === a.height, tagInScreen: tr.left >= 0 && tr.top >= 0 && tr.right <= innerWidth }
  })
  if (!res.same) fail('marking the card changed its box')
  if (!res.tagInScreen) fail('the New tag runs off the screen')
}
async function keysOnKeep(page) {
  await page.evaluate(() => document.querySelector('.g1-go').focus())
  await page.keyboard.press('Tab')
  const on = await page.evaluate(() => document.activeElement?.classList.contains('g1-stay') && document.activeElement.matches(':focus-visible'))
  /* a sheet that holds Tab inside itself (the OIL tracker, the board) keeps the keys from the drawn card: said, not failed */
  if (!on) { log('    the keys could not be put on Keep editing here (the surface holds Tab inside itself); drawn without the ring'); await page.evaluate(() => document.activeElement && document.activeElement.blur()) }
  return on
}
async function measure(page, key, atSel) {
  const m = await page.evaluate(atSel => {
    const c = document.querySelector('.g1-card'), at = document.querySelector(atSel)
    const cr = c.getBoundingClientRect(), ar = at.getBoundingClientRect()
    const cs = getComputedStyle(c), q = c.querySelector('.askcard-q'), qs = getComputedStyle(q), sub = c.querySelector('.askcard-sub')
    const go = c.querySelector('.g1-go').getBoundingClientRect(), stay = c.querySelector('.g1-stay').getBoundingClientRect()
    const r1 = x => Math.round(x * 10) / 10
    return {
      card: { left: r1(cr.left), top: r1(cr.top), width: r1(cr.width), height: r1(cr.height) },
      control: { left: r1(ar.left), top: r1(ar.top), right: r1(ar.right), bottom: r1(ar.bottom), text: at.textContent.trim().replace(/\s+/g, ' ').slice(0, 80) },
      side: c.classList.contains('ac-above') ? 'above' : 'below',
      gapControlToCard: c.classList.contains('ac-above') ? r1(ar.top - cr.bottom) : r1(cr.top - ar.bottom),
      cardLeftMinusControlLeft: r1(cr.left - ar.left), cardRightMinusControlRight: r1(cr.right - ar.right),
      layer: cs.zIndex, wrap: c.parentElement.id || c.parentElement.className.split(' ')[0],
      lookA: { background: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth, shadow: cs.boxShadow, radius: cs.borderRadius },
      question: { text: q.textContent, fontSize: qs.fontSize, fontWeight: qs.fontWeight },
      second: sub ? { text: sub.textContent, fontSize: getComputedStyle(sub).fontSize, color: getComputedStyle(sub).color, lines: Math.round(sub.getBoundingClientRect().height / parseFloat(getComputedStyle(sub).lineHeight)) } : null,
      buttons: [c.querySelector('.g1-go').textContent, c.querySelector('.g1-stay').textContent],
      discard: { w: r1(go.width), h: r1(go.height) }, keepEditing: { w: r1(stay.width), h: r1(stay.height) },
      cardInsideScreen: cr.left >= 8 && cr.right <= innerWidth - 8 && cr.top >= 0 && cr.bottom <= innerHeight,
    }
  }, atSel)
  MEASURES[key] = m
  log(`    measures ${key}:`, m)
  if (!m.cardInsideScreen) fail('the card runs off the screen')
  return m
}

/* the whole screen, then a crop of what the picture is about — the crop carries the change's plain name above it */
async function shot(page, name, clipEls, caption, pad = 16) {
  await page.screenshot({ path: path.join(OUT, name + '.png'), caret: 'initial' })
  log(`    picture ${name}.png`)
  if (!clipEls) return
  const clip = await page.evaluate(([sels, pad]) => {
    let L = Infinity, T = Infinity, R = -Infinity, B = -Infinity
    for (const s of sels) {
      for (const el of document.querySelectorAll(s)) {
        const r = el.getBoundingClientRect()
        if (r.width < 1 || r.bottom < 0 || r.top > innerHeight) continue
        L = Math.min(L, r.left); T = Math.min(T, Math.max(0, r.top)); R = Math.max(R, r.right); B = Math.max(B, Math.min(innerHeight, r.bottom))
      }
    }
    L = Math.max(0, L - pad); T = Math.max(0, T - pad); R = Math.min(innerWidth, R + pad); B = Math.min(innerHeight, B + pad)
    return { x: L, y: T, width: R - L, height: B - T }
  }, [clipEls, pad])
  const raw = path.join(OUT, name + '-crop.raw.png')
  await page.screenshot({ path: raw, clip, caret: 'initial' })
  await captioned(page, raw, path.join(OUT, name + '-crop.png'), caption)
  fs.unlinkSync(raw)
  log(`    picture ${name}-crop.png — "${caption}"`)
}
/* the crop with its plain name above it, on a plain page at the crop's own scale */
async function captioned(page, rawPath, outPath, caption) {
  const scale = await page.evaluate(() => devicePixelRatio)
  const b64 = fs.readFileSync(rawPath).toString('base64')
  /* a plain (not phone-emulated) page at the crop's own scale: a phone context would lay the page out 980 wide, zoomed out */
  const ctx2 = await page.context().browser().newContext({ viewport: { width: 1400, height: 1200 }, deviceScaleFactor: scale })
  const p2 = await ctx2.newPage()
  try {
    await p2.setContent(`<body style="margin:0;background:#0b0d10"><div id=w style="display:inline-block;padding:12px;font:600 14px/1.35 system-ui,-apple-system,'Segoe UI',sans-serif;color:#e8edf2">
      <div id=cap style="margin:0 0 10px"><span style="background:#ff2d95;color:#fff;border-radius:6px;padding:2px 7px;font-size:12px;margin-right:8px">New</span><span id=t></span></div>
      <img id=i src="data:image/png;base64,${b64}"></div></body>`)
    await p2.evaluate(c => { document.getElementById('t').textContent = c }, caption)
    await p2.evaluate(() => document.images[0].decode())
    await p2.evaluate(s => { const i = document.images[0]; const w = i.naturalWidth / s; i.style.width = w + 'px'; i.style.display = 'block'; document.getElementById('cap').style.maxWidth = Math.max(w, 340) + 'px' }, scale)
    const box = await p2.evaluate(() => { const r = document.getElementById('w').getBoundingClientRect(); return { width: Math.ceil(r.width), height: Math.ceil(r.height) } })
    await p2.setViewportSize({ width: Math.max(box.width, 200), height: box.height })
    await p2.screenshot({ path: outPath, clip: { x: 0, y: 0, width: box.width, height: box.height } })
  } finally { await ctx2.close() }
}

/* ---------------------------------------------------------------------------------------------------- SMALL READERS */
const under = (page, sel) => page.evaluate(s => {
  const e = document.querySelector(s); if (!e) return 'no such control'
  const r = e.getBoundingClientRect(); if (!r.width) return 'not shown'
  const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
  return h === e || e.contains(h) ? 'free' : 'under ' + (h ? (h.id ? '#' + h.id : '') + '.' + String(h.className).split(' ')[0] + (h.dataset?.testid ? `[${h.dataset.testid}]` : '') : 'nothing')
}, sel)
const toast = page => page.evaluate(() => document.querySelector('#toastEl')?.textContent?.trim() || '')
const dbg = async (page, name) => { await page.screenshot({ path: path.join(LOGDIR, name + '.png') }); log(`    (fact picture ${name}.png, outside the project)`) }
const centre = (page, sel) => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, sel)
/* a press as a person presses: a tap on the phone, a click on the desktop, at the control's middle */
async function press(page, dev, sel) {
  await page.$eval(sel, e => e.scrollIntoView({ block: 'nearest', inline: 'nearest' })).catch(() => {})
  const [x, y] = await centre(page, sel)
  if (dev.name === 'phone') await page.touchscreen.tap(x, y); else await page.mouse.click(x, y)
  await sleep(350)
}

/* the Inputs calendar's day → + Input → the input window (round two's) */
async function openInputWin(page, dev, iso = '2026-12-15') {
  await goPage(page, dev, 'inputs')
  await page.waitForSelector('#inpCal [data-icday]', { state: 'visible' })
  await page.click(`#inpCal [data-icday="${iso}"]`)
  try { await page.waitForSelector('[data-testid="win-inputsday"]', { state: 'visible', timeout: 4000 }) } catch {
    await page.locator(`#inpCal [data-icday="${iso}"]`).focus(); await page.keyboard.press('Enter')
    await page.waitForSelector('[data-testid="win-inputsday"]', { state: 'visible', timeout: 6000 })
  }
  await sleep(300)
  await page.click('#icPopAdd')
  await page.waitForSelector('[data-testid="win-inputedit"]', { state: 'visible' })
  await page.waitForSelector('#inpEditRmk', { state: 'visible' })
}
async function fillInputWin(page) {
  await setVal(page, '#inpEditRmk', 'Dental check')
  await pick(page, '#inpEditType', await page.$eval('#inpEditType', s => [...s.options].find(o => o.value === 'LL')?.textContent.trim()))
}
async function openHoliday(page) {
  await page.click('#inGear')
  await page.waitForSelector('[data-testid="win-inputsset"]', { state: 'visible' })
  await page.click('[data-testid="iset-days"]')
  await page.waitForSelector('[data-testid="win-days"]', { state: 'visible' })
  await page.click('[data-testid="hol-add"]')
  await page.waitForSelector('[data-testid="win-holiday"]', { state: 'visible' })
  await setVal(page, '[data-testid="hol-name"]', 'Founders Day')
  await page.click('[data-testid="holcal-day-2026-12-21"]'); await sleep(400)
  log('    the holiday form\'s dates read', await page.$eval('[data-testid="hol-dates"]', e => [e.dataset.from, e.dataset.to]))
}
const winsShown = page => page.$$eval('.floatwin', ws => ws.filter(w => w.getBoundingClientRect().width).map(w => { const r = w.getBoundingClientRect(); return [w.dataset.testid, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), getComputedStyle(w).zIndex] }))

/* =================================================================================================== EXPLORATION */
async function X1() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    log(`\n== X1 ${dev.name}: the Input window changed + another form, where is Logout ==`)
    const { browser, page } = await newPage(dev, 'X1')
    try {
      await openInputWin(page, dev)
      await fillInputWin(page)
      await dbg(page, `X1-inputwin-${dev.name}`)
      log('    logout', await under(page, '#logout'), 'burger', await under(page, '#burger'), 'gear', await under(page, '#inGear'))
      try { await openHoliday(page); log('    holiday form opened beside it') } catch (e) { log('    holiday form: ' + e.message.split('\n')[0]) }
      await dbg(page, `X1-two-${dev.name}`)
      log('    logout', await under(page, '#logout'), 'burger', await under(page, '#burger'))
      log('    windows:', await winsShown(page))
    } finally { await browser.close() }
  }
}

async function X2() {
  const dev = DEVICES.desk
  log(`\n== X2 ${dev.name}: Edit Schedule, its labels, the board, the pop-up ==`)
  const { browser, page } = await newPage(dev, 'X2')
  try {
    await goPage(page, dev, 'editsched')
    const labels = await page.$$eval('[data-inpedit]', bs => bs.filter(b => b.getBoundingClientRect().width).slice(0, 12).map(b => ({ t: b.textContent.trim().slice(0, 40), day: b.closest('.day')?.dataset.day, k: b.dataset.inpedit })))
    log('    week labels:', labels)
    const days = await page.$$eval('#eWeek .day', ds => ds.map(d => d.dataset.day + ':' + (d.querySelector('.dt')?.textContent.trim().slice(0, 30))))
    log('    days:', days)
    await dbg(page, 'X2-editsched')
    await page.click('#eWeek .day[data-day="2"] .dt.sb-open')
    await page.waitForSelector('#schedBoard:not([hidden])'); await sleep(800)
    const bl = await page.$$eval('#schedBoard [data-inpedit], #schedBoard [data-ifld]', bs => bs.filter(b => b.getBoundingClientRect().width).slice(0, 12).map(b => ({ t: b.textContent.trim().slice(0, 40), k: b.dataset.inpedit || b.dataset.ifld, cls: b.className })))
    log('    board labels:', bl)
    log('    sbUndo', await under(page, '#sbUndo'), await page.$eval('#sbUndo', b => ({ d: b.disabled, t: b.title })).catch(() => null))
    await dbg(page, 'X2-board')
    const first = await page.$('#schedBoard [data-inpedit]')
    if (first) {
      await first.click(); await sleep(800)
      log('    pop-up shown:', await vis(page, '#inpEditPop:not([hidden])'), 'title', await page.textContent('#inpEditTitle').catch(() => null))
      log('    sbUndo under the pop-up:', await under(page, '#sbUndo'), 'close', await under(page, '#inpEditClose'))
      await dbg(page, 'X2-board-popup')
    }
  } finally { await browser.close() }
}

async function X3() {
  const dev = DEVICES.desk
  log(`\n== X3 ${dev.name}: the Calendar's holiday form over the board; + New squadron, picked, its board ==`)
  const { browser, page } = await newPage(dev, 'X3')
  try {
    await toUsers(page, dev)
    await adminCat(page, 'Squadrons')
    await page.click('#sqNew'); await sleep(400)
    await setVal(page, '#sqNewNum', '249')
    const adm = await page.$eval('#sqNewAdmin', s => [...s.options].filter(o => o.value).map(o => o.textContent.trim()))
    log('    admin choices', adm)
    await pick(page, '#sqNewAdmin', adm[0])
    await page.click('#sqNewSave'); await sleep(1200)
    log('    note', await toast(page), 'undo', await page.$eval('#undoBtn', b => ({ d: b.disabled, t: b.title })))
    await page.click('#sqnMenuBtn'); await sleep(400)
    const rows = await page.$$eval('#sqnMenu .sqm-row', rs => rs.map(r => r.dataset.unit + ':' + r.textContent.trim().replace(/\s+/g, ' ')))
    log('    bar menu', rows)
    const r249 = await page.locator('#sqnMenu .sqm-row', { hasText: '249' }).first().elementHandle().catch(() => null)
    if (!r249) { await dbg(page, 'X3-menu'); return }
    await r249.click(); await sleep(1800)
    log('    bar', await sqnNum(page), 'page', await onPage(page), 'undo', await page.$eval('#undoBtn', b => ({ d: b.disabled, t: b.title })))
    const tabs = await page.$$eval('#topnav a[data-page]', as => as.filter(a => a.offsetParent).map(a => a.dataset.page))
    log('    tabs', tabs)
    await goPage(page, dev, 'inputs')
    await openHoliday(page)
    await goPage(page, dev, 'editsched')
    log('    holiday after the page change:', await vis(page, '[data-testid="win-holiday"]'))
    const opener = await page.$('#eWeek .day[data-day="2"] .dt.sb-open')
    if (!opener) { await dbg(page, 'X3-editsched-249'); log('    no board opener'); return }
    await opener.click(); await page.waitForSelector('#schedBoard:not([hidden])'); await sleep(800)
    log('    board up; holiday shown', await vis(page, '[data-testid="win-holiday"]'), 'sbUndo', await under(page, '#sbUndo'), await page.$eval('#sbUndo', b => ({ d: b.disabled, t: b.title })))
    log('    windows', await winsShown(page))
    await dbg(page, 'X3-board-holiday')
  } finally { await browser.close() }
}

const T = id => `[data-testid="${id}"]`
async function toLeaveWar(page, dev) {
  await goPage(page, dev, 'leavewar')
  await page.waitForSelector('[data-testid^="row-"]', { timeout: 30000 }); await sleep(1200)
}
/* the empty days of a man's row shown on the grid, in order */
const emptyDays = (page, pid) => page.$$eval(`[data-testid^="cell-${pid}-"]`, cs => cs.filter(c => c.getBoundingClientRect().width > 0 && !c.textContent.trim()).map(c => c.dataset.testid.slice(-10)))
async function X4() {
  const dev = DEVICES.desk
  log(`\n== X4 ${dev.name}: the Leave War's picked-days panel ==`)
  const { browser, page } = await newPage(dev, 'X4')
  try {
    await toLeaveWar(page, dev)
    const rows = await page.$$eval('[data-testid^="row-"]', rs => rs.slice(0, 8).map(r => r.dataset.testid + ':' + r.textContent.trim().slice(0, 20)))
    log('    rows', rows)
    const people = await page.evaluate(() => Object.fromEntries(Object.entries(window.PEOPLE || {}).slice(0, 40).map(([k, v]) => [v.cs, k])))
    log('    people', people)
    const pid = rows[2].split(':')[0].slice(4)
    const e = await emptyDays(page, pid)
    log('    empty days of', pid, e.slice(0, 20))
    log('    undo', await page.$eval('#undoBtn', b => ({ d: b.disabled, t: b.title, shown: b.getBoundingClientRect().width })).catch(() => 'none'))
    await dbg(page, 'X4-lw')
  } finally { await browser.close() }
}

async function bidOne(page, dev, pid, iso, type = 'LL') {
  await press(page, dev, T(`cell-${pid}-${iso}`)); await sleep(500)
  await page.waitForSelector(T('bid-picker'), { timeout: 5000 })
  await press(page, dev, T(`bid-${type}`)); await sleep(600)
  if (await vis(page, T('bid-picker'))) { await press(page, dev, T(`bid-${type}`)); await sleep(600) }
  log(`    ${type} filed on ${pid} ${iso}: the window ${await vis(page, T('bid-picker')) ? 'still open' : 'closed'}; the day reads "${(await page.textContent(T(`cell-${pid}-${iso}`))).trim()}"`)
}
async function dragDays(page, pid, a, z) {
  const A = await centre(page, T(`cell-${pid}-${a}`)), Z = await centre(page, T(`cell-${pid}-${z}`))
  await page.mouse.move(A[0], A[1]); await page.mouse.down(); await page.mouse.move(Z[0], Z[1], { steps: 10 }); await page.mouse.up()
  await sleep(600)
  return vis(page, T('select-sheet'))
}
async function X5() {
  const dev = DEVICES.desk
  log(`\n== X5 ${dev.name}: the picked-days panel then Undo ==`)
  const { browser, page } = await newPage(dev, 'X5')
  try {
    await toLeaveWar(page, dev)
    await bidOne(page, dev, 'snap', '2026-12-10')
    log('    undo', await page.$eval('#undoBtn', b => ({ d: b.disabled, t: b.title })))
    log('    panel', await dragDays(page, 'snap', '2026-12-14', '2026-12-16'))
    log('    panel head', await page.$eval(T('select-sheet') + ' .bidsheet-hd', e => e.innerText.replace(/\s+/g, ' ')).catch(() => null))
    log('    remarks box', await vis(page, T('sel-remarks')))
    await setVal(page, T('sel-remarks'), 'Family trip')
    await press(page, dev, T('sel-portion-am'))
    log('    am pressed', await page.$eval(T('sel-portion-am'), b => b.getAttribute('aria-pressed')))
    log('    undo', await under(page, '#undoBtn'), await page.$eval('#undoBtn', b => ({ d: b.disabled, t: b.title })))
    log('    sheet rect', await page.$eval(T('select-sheet'), e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height, getComputedStyle(e).zIndex] }))
    await dbg(page, 'X5-panel')
  } finally { await browser.close() }
}

async function X6() {
  const dev = DEVICES.phone
  log(`\n== X6 ${dev.name}: a war sheet half typed, then a grid day ==`)
  const { browser, page } = await newPage(dev, 'X6')
  try {
    await toLeaveWar(page, dev)
    const cells = await page.$$eval('[data-testid^="cell-snap-"]', cs => cs.filter(c => { const r = c.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top > 0 && r.bottom < innerHeight }).map(c => c.dataset.testid.slice(-10)))
    log('    Cinch days on screen', cells)
    await dbg(page, 'X6-lw-phone')
    const day = cells[Math.floor(cells.length / 2)]
    await press(page, dev, T(`cell-snap-${day}`)); await sleep(700)
    log('    bid-picker', await vis(page, T('bid-picker')), await page.$eval(T('bid-picker') + ' .bidsheet-hd', e => e.innerText.replace(/\s+/g, ' ')).catch(() => null))
    await setVal(page, T('bid-remarks'), 'Family trip')
    await press(page, dev, T('portion-am'))
    log('    am', await page.$eval(T('portion-am'), b => b.getAttribute('aria-pressed')))
    const after = await page.$$eval('[data-testid^="cell-"]', cs => cs.filter(c => { const r = c.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.width > 0 && r.top > 0 && r.bottom < innerHeight && r.left > 0 && r.right < innerWidth && h }).slice(0, 5).map(c => { const r = c.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return c.dataset.testid + ' hit:' + (h === c || c.contains(h) ? 'itself' : (h.dataset?.testid || h.className)) }))
    log('    cells above the sheet', after)
    log('    sheet', await page.$eval(T('bid-picker'), e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height] }))
    await dbg(page, 'X6-sheet-phone')
  } finally { await browser.close() }
}

async function openOil(page, dev) {
  await toLeaveWar(page, dev)
  await press(page, dev, T('oil-tracker'))
  await page.waitForSelector(T('oil-sheet'), { state: 'visible' })
  if (await vis(page, T('oil-range-first'))) await press(page, dev, T('oil-range-first'))
  await sleep(500)
}
async function X7() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    log(`\n== X7 ${dev.name}: the OIL tracker ==`)
    const { browser, page } = await newPage(dev, 'X7')
    try {
      await openOil(page, dev)
      log('    sheet', await page.$eval(T('oil-sheet'), e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height] }))
      const names = await page.$$eval('[data-oilpick]', es => es.slice(0, 6).map(e => e.textContent.trim().slice(0, 20) + '|' + e.tagName + '|' + (e.dataset.testid || '')))
      log('    names', names)
      const entries = await page.$$eval('[data-testid="oil-list"] .oil-e', es => es.slice(0, 10).map(e => e.dataset.testid + ':' + e.innerText.replace(/\s+/g, ' ').slice(0, 50)))
      log('    entries', entries)
      await dbg(page, `X7-oil-${dev.name}`)
      /* the award editor */
      const e1 = 'oil-entry-l7'
      await press(page, dev, T(e1)); await sleep(400)
      log('    editor on', await vis(page, T('oil-edit-award')), await page.$eval(T('oil-edit-award'), e => e.closest('.oil-e')?.dataset.testid).catch(() => null))
      await setVal(page, T('oil-edit-reason'), 'CNY workplan, moved')
      await setVal(page, T('oil-edit-given'), 'OC Ops')
      await dbg(page, `X7-editor-${dev.name}`)
      await page.keyboard.press('Escape').catch(() => {})
    } finally { await browser.close() }
  }
}

async function X8() {
  for (const dev of [DEVICES.phone, DEVICES.desk]) {
    log(`\n== X8 ${dev.name}: the OIL tracker's credit bar ==`)
    const { browser, page } = await newPage(dev, 'X8')
    try {
      await openOil(page, dev)
      await press(page, dev, T('oil-name-snap')); await sleep(500)
      log('    bar', await vis(page, T('oil-credit-panel')), await page.$eval(T('oil-credit-panel'), e => { const r = e.getBoundingClientRect(); return { r: [r.left, r.top, r.width, r.height], text: e.innerText.replace(/\s+/g, ' '), ids: [...e.querySelectorAll('[data-testid]')].map(x => x.dataset.testid) } }).catch(() => null))
      await setVal(page, T('oil-amt'), '1')
      if (await vis(page, T('oil-reason'))) await setVal(page, T('oil-reason'), 'Weekend recovery')
      await dbg(page, `X8-bar-${dev.name}`)
    } finally { await browser.close() }
  }
}
async function X9() {
  const dev = DEVICES.desk
  log(`\n== X9 ${dev.name}: the Tracker's Edit details, and the poke-ball editor ==`)
  const { browser, page } = await newPage(dev, 'X9')
  try {
    await goPage(page, dev, 'tracker')
    await page.waitForSelector('#flowSvg', { state: 'visible', timeout: 30000 }); await sleep(1500)
    await page.locator('#flowSvg text', { hasText: 'ST-02' }).first().click({ force: true })
    await page.waitForSelector('#popEditInfo', { state: 'visible' })
    await page.click('#popEditInfo')
    await page.waitForSelector('#infoModal', { state: 'visible' })
    await setVal(page, '#ifHrs', '2.0 Hrs')
    await setVal(page, '#ifCrew', 'UP/UW')
    log('    modal', await page.evaluate(() => { const m = document.querySelector('#infoModal'); const r = m.getBoundingClientRect(); const box = m.querySelector('.modal, [role="dialog"], .mbox') || m.firstElementChild; const b = box.getBoundingClientRect(); return { m: [r.left, r.top, r.width, r.height], role: m.getAttribute('role'), box: [box.className, box.getAttribute('role'), b.left, b.top, b.width, b.height], head: box.querySelector('h2,h3,.mhead,.modal-title')?.textContent.trim(), html: m.outerHTML.slice(0, 400) } }))
    await dbg(page, 'X9-details')
  } finally { await browser.close() }
}

const EXPL = { X1, X2, X3, X4, X5, X6, X7, X8, X9 }

/* ======================================================================================================= THE FLOWS */
const pressed = (page, sel) => page.$eval(sel, e => e.classList.add('g1-pressed'))
const tapMark = (page, x, y) => page.evaluate(([x, y]) => { const d = document.createElement('div'); d.className = 'g1-tap'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d) }, [x, y])
/* a grid cell's sides are drawn over by its neighbours, so the place tapped is marked by a dashed box laid over it */
const boxMark = (page, sel) => page.$eval(sel, e => { const r = e.getBoundingClientRect(); const d = document.createElement('div'); d.className = 'g1-boxmark'; Object.assign(d.style, { position: 'fixed', left: r.left - 1 + 'px', top: r.top - 1 + 'px', width: r.width + 2 + 'px', height: r.height + 2 + 'px', border: '2px dashed #ff2d95', boxSizing: 'border-box', zIndex: 2000, pointerEvents: 'none' }); document.body.appendChild(d) })
const quiet = page => page.addStyleTag({ content: '#toastEl{visibility:hidden !important}' })
const undoRead = (page, sel = '#undoBtn') => page.$eval(sel, b => ({ disabled: b.disabled, title: b.title }))
async function logOut(page, dev) {
  if (dev.name === 'phone') { await page.click('#burger'); await page.waitForSelector('#drawerLogout', { state: 'visible' }); await sleep(250); await page.click('#drawerLogout') }
  else await page.click('#logout')
  await page.waitForSelector('#luser', { state: 'visible', timeout: 20000 })
  await sleep(400)
}
async function signInHere(page, dev, [u, p]) {
  await page.fill('#luser', u); await page.fill('#lpass', p); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('.topbar', { state: 'visible', timeout: 20000 }); await sleep(700)
  await page.addStyleTag({ content: MARK_CSS })
  log(`  [${dev.name}] signed in as ${u}`)
}
/* Bandit added on 142's Users and given a sign-in ("bandit") — round two's staging; returns his id */
async function banditWithSignIn(page, dev) {
  await toUsers(page, dev)
  await page.click('#accAddOpen')
  await setVal(page, '#accAddCs', 'Bandit'); await setVal(page, '#accAddIni', 'BK')
  await pick(page, '#accAddSeat', 'Pilot'); await pick(page, '#accAddCat', 'C')
  await page.click('#accAdd'); await sleep(900)
  const pid = await page.$$eval('[data-testid="acc-groups"] .acc-row', rs => rs.find(r => /Bandit/.test(r.querySelector('.acc-name')?.textContent || ''))?.dataset.person)
  if (!pid) fail('Bandit was not added')
  await page.click(`.acc-row[data-person="${pid}"] .acc-tap`); await sleep(400)
  await setVal(page, `.acc-row[data-person="${pid}"] #accGiveName`, 'bandit')
  await page.click(`.acc-row[data-person="${pid}"] #accGive`); await sleep(900)
  log(`    Bandit added (${pid}) and given the sign-in "bandit"; the note "${await toast(page)}"`)
  return pid
}
async function banditRowTwoBoxes(page, pid) {
  const R = `.acc-row[data-person="${pid}"]`
  if (!(await vis(page, `${R} #accEdName`))) { await page.click(`${R} .acc-tap`); await sleep(400) }
  await setVal(page, `${R} #accEdName`, 'bandit.k')
  const role = await page.$eval(`${R} #accEdRole`, s => [...s.options].find(o => !o.selected)?.textContent.trim())
  await pick(page, `${R} #accEdRole`, role)
  return page.$eval(`${R} .acc-name`, e => e.textContent.trim())
}

/* ---- G1-3 ---- */
/* (a) a page tab on the desktop's top bar, "Add a person" half typed on Admin → Users */
async function A() {
  const dev = DEVICES.desk
  log(`\n== A ${dev.name}: a page tab on the top bar ==`)
  const { browser, page } = await newPage(dev, 'A')
  try {
    await openAdd(page, dev)
    const tab = '#topnav a[data-page="inputs"]'
    log('    the tab reads', await page.textContent(tab), '; what a press meets:', await under(page, tab))
    await page.hover(tab)
    await addKept(page)
    await card(page, tab, 'Add a person')
    await keysOnKeep(page); await page.mouse.move(700, 860)
    await measure(page, 'A-page-tab-desktop', tab)
    await shot(page, '01-page-tab-desktop', [tab, '.g1-card', '#accAddBlock'],
      'The Inputs tab on the top bar pressed with "Add a person" half typed on Admin → Users. The card hangs from the tab.')
  } finally { await browser.close() }
}
/* (b) a page link in the phone's ☰ menu */
async function B() {
  const dev = DEVICES.phone
  log(`\n== B ${dev.name}: a page link in the ☰ menu ==`)
  const { browser, page } = await newPage(dev, 'B')
  try {
    await openAdd(page, dev)
    await page.click('#burger')
    const link = '#drawerNav a[data-page="inputs"]'
    await page.waitForSelector(link, { state: 'visible' }); await sleep(300)
    log('    the ☰ menu\'s page links:', await page.$$eval('#drawerNav a[data-page]', as => as.map(a => a.textContent.trim())))
    await pressedLook(page, link)
    await addKept(page)
    await card(page, link, 'Add a person', '#drawer')
    await measure(page, 'B-menu-link-phone', link)
    await shot(page, '02-menu-page-link-phone', ['#drawerNav', '.g1-card'],
      '"Inputs" tapped in the ☰ menu with "Add a person" half typed. The card hangs from the link, inside the menu; the menu stays open under it.')
  } finally { await browser.close() }
}
/* (c) Logout with the Input window changed AND the Calendar's "Add a holiday" half typed — one card naming both */
async function C() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    log(`\n== C ${dev.name}: Logout, the Input window changed and "Add a holiday" half typed ==`)
    const { browser, page } = await newPage(dev, 'C')
    try {
      await openInputWin(page, dev)
      await fillInputWin(page)
      if (dev.name === 'phone') {
        const s = { burger: await under(page, '#burger'), logoutOnBar: await vis(page, '#logout'), windows: await winsShown(page) }
        log('    phone, the Input window open:', s)
        await dbg(page, 'C-phone-inputwindow-covers-the-menu')
        fact('C-phone', { reached: false, why: 'the Input window stands over the whole phone screen, the ☰ button under its bar; Logout is only in the ☰ menu on the phone', read: s })
        continue
      }
      await openHoliday(page)
      const st = await page.evaluate(() => {
        const t = s => document.querySelector(`[data-testid="${s}"] .win-ttl`)?.textContent.trim()
        const z = s => getComputedStyle(document.querySelector(`[data-testid="${s}"]`)).zIndex
        return { input: t('win-inputedit'), holiday: t('win-holiday'), zInput: z('win-inputedit'), zHoliday: z('win-holiday'),
          remark: document.querySelector('#inpEditRmk')?.value, type: document.querySelector('#inpEditType')?.value, name: document.querySelector('[data-testid="hol-name"]')?.value }
      })
      log('    both open:', st, '; Logout', await under(page, '#logout'))
      if ((await under(page, '#logout')) !== 'free') fail('Logout cannot be pressed')
      const one = s => s.replace(/\s*·\s*/g, ', ')
      const names = Number(st.zHoliday) >= Number(st.zInput) ? [st.holiday, one(st.input)] : [one(st.input), st.holiday]
      const sub = names.join(' · ')
      fact('C-desktop', { reached: true, ...st, secondLine: sub })
      await page.hover('#logout')
      await card(page, '#logout', sub, null, { minZ: 420 })
      await keysOnKeep(page); await page.mouse.move(700, 860)
      await measure(page, 'C-logout-two-forms-desktop', '#logout')
      await shot(page, '03-logout-two-forms-desktop', ['#logout', '.g1-card', '[data-testid="win-inputedit"] .win-bar', '[data-testid="win-holiday"] .win-bar'],
        'Logout with the Input window changed and "Add a holiday" half typed. One card names both forms on its second line.')
    } finally { await browser.close() }
  }
}
/* (d) the bell's bug-report press: Ranger (a member) files a report from Help; Saber's bell lights; a press goes straight
   to Help — checked in its own browser first, then drawn with "Add a person" half typed */
async function rangerFilesReport(page, dev) {
  await logOut(page, dev)
  await signInHere(page, dev, ['us', 'us'])
  await goPage(page, dev, 'help')
  await page.waitForSelector('#bugText', { state: 'visible' })
  const cats = await page.$$eval('#bugCat option', os => os.map(o => o.textContent.trim()))
  await setVal(page, '#bugText', 'The week will not scroll past Friday on my phone')
  await page.click('#bugSend'); await sleep(800)
  log(`    Ranger's report sent (the kinds: ${cats.join(' / ')}); the note "${await toast(page)}"`)
  await logOut(page, dev)
  await signInHere(page, dev, ['ad', 'a'])
}
async function D() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    for (const res of ['check', 'card']) {
      log(`\n== D ${dev.name}: the bell's bug-report press — ${res} ==`)
      const { browser, page } = await newPage(dev, 'D' + res)
      try {
        await rangerFilesReport(page, dev)
        const bell = await page.$eval('#notifyBell', b => ({ lit: b.classList.contains('on'), label: b.getAttribute('aria-label') }))
        log('    Saber\'s bell:', bell)
        if (!bell.lit) fail('the bell is not lit')
        if (res === 'check') {
          await press(page, dev, '#notifyBell'); await sleep(900)
          const s = { page: await onPage(page), note: await toast(page), listOpen: await vis(page, '[data-testid="bell-list"]') }
          log('    after a press on the lit bell:', s)
          await dbg(page, `D-bell-goes-to-help-${dev.name}`)
          fact(`D-${dev.name}`, { bell, afterPress: s })
          continue
        }
        await openAdd(page, dev)
        await page.hover('#notifyBell').catch(() => {})
        await addKept(page)
        await card(page, '#notifyBell', 'Add a person')
        if (dev.name === 'desktop') { await keysOnKeep(page); await page.mouse.move(700, 860) }
        await measure(page, `D-bell-bug-${dev.name}`, '#notifyBell')
        await shot(page, `04-bell-bug-report-${dev.name}`, ['#notifyBell', '.g1-card', '#roleBadge', '#burger'],
          'The bell, lit by a new bug report (a press goes straight to Help), with "Add a person" half typed. The card hangs from the bell.')
      } finally { await browser.close() }
    }
  }
}

/* ---- G1-4 ---- */
/* (e) Redo on the desktop's top bar: Bandit's role changed and saved, that change undone; his row open again with two
   boxes changed — Redo would put the role back and close the row (his access changes) */
async function E() {
  const dev = DEVICES.desk
  log(`\n== E ${dev.name}: Redo ==`)
  const { browser, page } = await newPage(dev, 'E')
  try {
    const pid = await banditWithSignIn(page, dev)
    const R = `.acc-row[data-person="${pid}"]`
    if (!(await vis(page, `${R} #accEdRole`))) { await page.click(`${R} .acc-tap`); await sleep(400) }
    const role0 = await page.$eval(`${R} #accEdRole`, s => s.options[s.selectedIndex].textContent.trim())
    const role1 = await page.$eval(`${R} #accEdRole`, s => [...s.options].find(o => !o.selected)?.textContent.trim())
    await pick(page, `${R} #accEdRole`, role1)
    await page.click(`${R} #accEdSave`); await sleep(900)
    log(`    his role ${role0} → ${role1}, saved; the note "${await toast(page)}"; Undo:`, await undoRead(page))
    await page.click('#undoBtn'); await sleep(900)
    log(`    Undo pressed; the note "${await toast(page)}"; Redo:`, await undoRead(page, '#redoBtn'))
    const head = await banditRowTwoBoxes(page, pid)
    const redo = await undoRead(page, '#redoBtn')
    log(`    the row "${head}" open, two boxes changed; Redo:`, redo)
    if (redo.disabled) fail('Redo is greyed')
    fact('E', { roleChange: `${role0} → ${role1}`, redo, rowHead: head })
    await quiet(page)
    await page.hover('#redoBtn')
    await card(page, '#redoBtn', head)
    await keysOnKeep(page); await page.mouse.move(700, 860)
    await measure(page, 'E-redo-desktop', '#redoBtn')
    await shot(page, '05-redo-desktop', ['#undoBtn', '#redoBtn', '.g1-card', R],
      `Redo pressed (its hover: "${redo.title}") with Bandit's row open, two boxes changed. The card hangs from Redo.`)
  } finally { await browser.close() }
}
/* (f) Undo on his iPhone's top bar — round two's 01 on the phone */
async function F() {
  const dev = DEVICES.phone
  log(`\n== F ${dev.name}: Undo ==`)
  const { browser, page } = await newPage(dev, 'F')
  try {
    const pid = await banditWithSignIn(page, dev)
    const head = await banditRowTwoBoxes(page, pid)
    const u = await undoRead(page)
    log(`    the row "${head}" open, two boxes changed; Undo:`, u, '; Undo', await under(page, '#undoBtn'))
    if (u.disabled) fail('Undo is greyed')
    fact('F', { undo: u, rowHead: head })
    await quiet(page)
    await card(page, '#undoBtn', head)
    await measure(page, 'F-undo-phone', '#undoBtn')
    await shot(page, '06-undo-phone', ['#undoBtn', '#redoBtn', '.g1-card', '#burger'],
      `Undo tapped on his iPhone's top bar ("${u.title}") with Bandit's row open, two boxes changed. The card hangs from Undo.`)
  } finally { await browser.close() }
}
/* (g) the Scheduler Board's own Undo: 249 added and picked; the Calendar's "Add a holiday" half typed on its Inputs page;
   its board up — the board's Undo would take back adding 249, so the squadron in view goes (row 21: every form closes) */
async function G() {
  const dev = DEVICES.desk
  log(`\n== G ${dev.name}: the board's own Undo ==`)
  const { browser, page } = await newPage(dev, 'G')
  try {
    await toUsers(page, dev)
    await adminCat(page, 'Squadrons')
    await page.click('#sqNew'); await sleep(400)
    await setVal(page, '#sqNewNum', '249')
    await pick(page, '#sqNewAdmin', 'Hunter · 142')
    await page.click('#sqNewSave'); await sleep(1200)
    await openBarMenu(page)
    await page.locator('#sqnMenu .sqm-row', { hasText: '249' }).first().click(); await sleep(1800)
    log('    the bar reads', await sqnNum(page))
    await goPage(page, dev, 'inputs')
    await openHoliday(page)
    await goPage(page, dev, 'editsched')
    await page.click('#eWeek .day[data-day="2"] .dt.sb-open')
    await page.waitForSelector('#schedBoard:not([hidden])'); await sleep(900)
    const s = { bar: await sqnNum(page), holiday: await vis(page, '[data-testid="win-holiday"]'), name: await page.inputValue('[data-testid="hol-name"]'), sbUndo: await undoRead(page, '#sbUndo'), sbUndoFree: await under(page, '#sbUndo') }
    log('    the board up:', s)
    if (s.sbUndo.disabled || s.sbUndoFree !== 'free' || !s.holiday) fail('the board\'s Undo is not pressable with the form open')
    fact('G', s)
    await page.hover('#sbUndo')
    await card(page, '#sbUndo', 'Add a holiday', null, { minZ: 420 })
    /* (the keys are not put on Keep editing here: the board holds Tab inside itself, and the drawn card is not the board's) */
    await page.mouse.move(700, 860)
    await measure(page, 'G-board-undo-desktop', '#sbUndo')
    await shot(page, '07-board-undo-desktop', ['#schedBoard .sb-top', '#sbUndo', '#sbRedo', '.g1-card', '[data-testid="win-holiday"] .win-bar'],
      `The Scheduler Board's own Undo ("${s.sbUndo.title}") with "Add a holiday" half typed. Undo here would take back adding 249, the squadron in view. The card hangs from the board's Undo.`)
  } finally { await browser.close() }
}
/* (h) the Leave War's picked-days panel: LL filed on Cinch's 10 Dec (the step Undo would take back), then his 14–16 Dec
   dragged, "Family trip" typed in Remarks and AM picked — two boxes; the top bar's Undo */
async function H() {
  const dev = DEVICES.desk
  log(`\n== H ${dev.name}: the picked-days panel, then Undo ==`)
  const { browser, page } = await newPage(dev, 'H')
  try {
    await toLeaveWar(page, dev)
    await bidOne(page, dev, 'snap', '2026-12-10')
    if (!(await dragDays(page, 'snap', '2026-12-14', '2026-12-16'))) fail('no panel for the days dragged')
    const head = await page.$eval(T('select-sheet') + ' .bidsheet-hd', e => e.innerText.replace(/\s+/g, ' ').trim())
    await setVal(page, T('sel-remarks'), 'Family trip')
    await press(page, dev, T('sel-portion-am'))
    const am = await page.$eval(T('sel-portion-am'), b => b.getAttribute('aria-pressed'))
    const u = await undoRead(page)
    log(`    the panel "${head}"; AM pressed: ${am}; Undo:`, u, await under(page, '#undoBtn'))
    if (am !== 'true' || u.disabled) fail('the staging did not land')
    fact('H', { panelHead: head, remarks: 'Family trip', duration: 'AM', undo: u })
    await quiet(page)
    await page.hover('#undoBtn')
    await card(page, '#undoBtn', 'Selected days')
    await keysOnKeep(page); await page.mouse.move(700, 860)
    await measure(page, 'H-picked-days-undo-desktop', '#undoBtn')
    await shot(page, '08-picked-days-undo-desktop', ['#undoBtn', '.g1-card', T('select-sheet')],
      `Undo ("${u.title}") with the panel for Cinch's picked days half typed ("Family trip", AM). The card hangs from Undo.`)
  } finally { await browser.close() }
}

/* ---- G1-6 ---- */
/* (i) the schedule's own Input pop-up (Edit Schedule): an input opened from its label on the week, two boxes changed; its
   ✕ — the Inputs page's own card, "Close it and lose them?", drawn under its ✕ as that window draws it; and a press on
   its grey surround — the same card in the same place, the press ringed */
async function injectXask(page) {
  return page.evaluate(() => {
    document.querySelectorAll('.inped-xask-at.g1-x').forEach(n => n.remove())
    const box = document.querySelector('#inpEditPop .airpop-box'), head = box.querySelector('.airpop-head'), x = document.querySelector('#inpEditClose')
    const at = document.createElement('div'); at.className = 'inped-xask-at g1-x'
    at.innerHTML = '<div class="inped-xask g1-card" role="alertdialog" aria-label="Unsaved changes"><span class="inped-xask-q">This input has unsaved changes. Close it and lose them?</span>'
      + '<span class="inped-xask-btns"><button type="button" class="abtn danger g1-go">Discard and close</button><button type="button" class="abtn primary g1-stay">Keep editing</button></span></div>'
    head.after(at)
    const c = at.firstElementChild
    /* its pointer (14px in from its right, 10 wide) under the ✕'s middle, as the window's own card stands (xask-walk: within 3px) */
    const xr = x.getBoundingClientRect(), ar = at.getBoundingClientRect()
    c.style.right = Math.round(ar.right - (xr.left + xr.width / 2 + 19)) + 'px'
    const cr = c.getBoundingClientRect()
    const k = c.querySelector('.g1-stay').getBoundingClientRect()
    const hit = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2)
    return { pointerMid: Math.round((cr.right - 19) * 10) / 10, xMid: Math.round((xr.left + xr.width / 2) * 10) / 10, gapUnderX: Math.round((cr.top - xr.bottom) * 10) / 10, keepOnTop: !!hit && hit.classList.contains('g1-stay') }
  })
}
async function I() {
  const dev = DEVICES.desk
  for (const res of ['x', 'surround']) {
    log(`\n== I ${dev.name}: the schedule's Input pop-up — ${res} ==`)
    const { browser, page } = await newPage(dev, 'I' + res)
    try {
      await goPage(page, dev, 'editsched')
      const lab = await page.$$eval('#eWeek [data-inpedit]', bs => { const b = bs.find(b => b.getBoundingClientRect().width && /^(LL|OL)$/.test(b.textContent.trim())); return b ? b.dataset.inpedit : null })
      if (!lab) fail('no leave label on the week')
      await page.click(`#eWeek [data-inpedit="${lab}"]`); await sleep(800)
      await page.waitForSelector('#inpEditPop:not([hidden])')
      const title = (await page.textContent('#inpEditTitle')).trim()
      const rmk0 = await page.inputValue('#inpEditRmk')
      await setVal(page, '#inpEditRmk', 'Overseas leave, Bali')
      const type0 = await page.$eval('#inpEditType', s => s.options[s.selectedIndex].textContent.trim())
      const type1 = await page.$eval('#inpEditType', s => [...s.options].find(o => !o.selected && /^(LL|OL)$/.test(o.value))?.textContent.trim())
      await pick(page, '#inpEditType', type1)
      const s = { title, remarks: `"${rmk0}" → "Overseas leave, Bali"`, type: `${type0} → ${type1}`, xFree: await under(page, '#inpEditClose') }
      log('    the pop-up:', s)
      fact('I-' + res, s)
      const r = await injectXask(page)
      log('    the card:', r)
      if (!r.keepOnTop) fail('Keep editing is under something')
      await markNew(page)
      const m = await page.evaluate(() => { const c = document.querySelector('.g1-card').getBoundingClientRect(); return { card: { left: c.left, top: c.top, width: c.width, height: c.height }, inScreen: c.left >= 0 && c.right <= innerWidth && c.bottom <= innerHeight } })
      MEASURES['I-' + res] = { ...m, ...r }
      log('    measures', MEASURES['I-' + res])
      if (res === 'x') {
        await page.hover('#inpEditClose')
        await shot(page, '09a-input-popup-x-desktop', ['#inpEditPop .airpop-head', '.g1-card'],
          `The schedule's own Input pop-up (Edit Schedule, "${title}"), two boxes changed, its ✕ pressed. Its own question, as the Inputs page's window asks it, hangs from the ✕.`, 24)
      } else {
        const p = await page.evaluate(() => { const b = document.querySelector('#inpEditPop .airpop-box').getBoundingClientRect(); return [Math.max(40, b.left - 120), b.top + b.height / 2] })
        log('    the press on the grey surround at', p, '— what is there:', await page.evaluate(([x, y]) => { const h = document.elementFromPoint(x, y); return h.id || h.className }, p))
        await tapMark(page, p[0], p[1])
        await page.mouse.move(p[0], p[1])
        await shot(page, '09b-input-popup-surround-desktop', ['#inpEditPop .airpop-box', '.g1-tap'],
          'The same pop-up, a press on its grey surround (ringed). The same question, at the window\'s top right, under its ✕.', 24)
      }
    } finally { await browser.close() }
  }
}
/* (j) the Tracker's "Edit details" (no ✕): Hours and Crew changed, Escape — the card at the window's top right corner */
async function J() {
  const dev = DEVICES.desk
  log(`\n== J ${dev.name}: "Edit details", Escape ==`)
  const { browser, page } = await newPage(dev, 'J')
  try {
    await goPage(page, dev, 'tracker')
    await page.waitForSelector('#flowSvg', { state: 'visible', timeout: 30000 }); await sleep(1500)
    await page.locator('#flowSvg text', { hasText: 'ST-02' }).first().click({ force: true })
    await page.waitForSelector('#popEditInfo', { state: 'visible' })
    await page.click('#popEditInfo')
    await page.waitForSelector('#infoModal', { state: 'visible' })
    const hrs0 = await page.inputValue('#ifHrs'), crew0 = await page.inputValue('#ifCrew')
    await setVal(page, '#ifHrs', '2.0 Hrs')
    await setVal(page, '#ifCrew', 'UP/UW')
    const s = await page.evaluate(() => { const m = document.querySelector('#infoModal'); return { title: document.querySelector('#infoTitle').textContent.trim(), role: m.getAttribute('role'), aFrameOfAskCard: !!m.closest('.floatwin, .bidsheet, [role="dialog"], dialog'), aCross: !!m.querySelector('.x, [aria-label="Close"]'), buttons: [...m.querySelectorAll('button')].filter(b => b.offsetWidth).map(b => b.textContent.trim()) } })
    s.changed = { hours: `"${hrs0}" → "2.0 Hrs"`, crew: `"${crew0}" → "UP/UW"` }
    log('    the window:', s)
    fact('J', s)
    const name = s.title.replace(/\s+—\s+/, ' ')
    await card(page, null, name, null, { noControlFrame: '#infoModal' })
    await keysOnKeep(page); await page.mouse.move(700, 860)
    await measure(page, 'J-details-escape-desktop', '#infoModal')
    await shot(page, '10-edit-details-escape-desktop', ['#infoModal', '.g1-card'],
      'The Tracker\'s "Edit details" (ST-02) with Hours and Crew changed, Escape pressed. It has no ✕, so the card stands at its top right corner, where a ✕ would be.')
  } finally { await browser.close() }
}
/* (j2) card 152's choice B: the same "Edit details" (ST-02), Hours and Crew changed, Escape — the card hangs from the
   window's Cancel button instead of its top right corner */
async function J2() {
  const dev = DEVICES.desk
  log(`\n== J2 ${dev.name}: "Edit details", Escape — the card from Cancel ==`)
  const { browser, page } = await newPage(dev, 'J2')
  try {
    await goPage(page, dev, 'tracker')
    await page.waitForSelector('#flowSvg', { state: 'visible', timeout: 30000 }); await sleep(1500)
    await page.locator('#flowSvg text', { hasText: 'ST-02' }).first().click({ force: true })
    await page.waitForSelector('#popEditInfo', { state: 'visible' })
    await page.click('#popEditInfo')
    await page.waitForSelector('#infoModal', { state: 'visible' })
    const hrs0 = await page.inputValue('#ifHrs'), crew0 = await page.inputValue('#ifCrew')
    await setVal(page, '#ifHrs', '2.0 Hrs')
    await setVal(page, '#ifCrew', 'UP/UW')
    const at = '#infoModal #ifCancel'
    const s = await page.evaluate(at => { const m = document.querySelector('#infoModal'); return { title: document.querySelector('#infoTitle').textContent.trim(), cancel: document.querySelector(at)?.textContent.trim(), buttons: [...m.querySelectorAll('button')].filter(b => b.offsetWidth).map(b => b.textContent.trim()) } }, at)
    s.changed = { hours: `"${hrs0}" → "2.0 Hrs"`, crew: `"${crew0}" → "UP/UW"` }
    log('    the window:', s)
    if (s.cancel !== 'Cancel') fail('no Cancel button in the window')
    fact('J2', s)
    const name = s.title.replace(/\s+—\s+/, ' ')
    /* Escape was the press, not Cancel: Cancel is not dashed, so the picture never says Cancel was pressed */
    await card(page, at, name, null)
    await keysOnKeep(page); await page.mouse.move(700, 860)
    await measure(page, 'J2-details-escape-cancel-desktop', at)
    await shot(page, '10b-edit-details-escape-cancel-desktop', ['#infoModal', '.g1-card'],
      'B: the card hangs from Cancel. It covers nothing he changed, but points at the one button that never asks.')
  } finally { await browser.close() }
}
/* (k) the OIL tracker's credit bar: Cinch tapped, 1 day and "Weekend recovery" typed; then (phone) a tap on Drifter's
   3 Jan award — the card hangs from the place tapped; (desktop) a click on bare page — the bar has no ✕, so the card
   stands at the bar's top right corner */
async function K() {
  for (const dev of [DEVICES.phone, DEVICES.desk]) {
    log(`\n== K ${dev.name}: the OIL credit bar, a press outside it ==`)
    const { browser, page } = await newPage(dev, 'K')
    try {
      await openOil(page, dev)
      await press(page, dev, T('oil-name-snap')); await sleep(500)
      if (!(await vis(page, T('oil-credit-panel')))) fail('no credit bar')
      await setVal(page, T('oil-amt'), '1')
      await setVal(page, T('oil-reason'), 'Weekend recovery')
      const bar = await page.$eval(T('oil-credit-panel'), e => ({ who: e.querySelector('[data-testid="oil-credit-who"]').textContent.trim(), controls: [...e.querySelectorAll('[data-testid]')].map(x => x.dataset.testid), aCross: !!e.querySelector('[data-testid="oil-credit-cancel"]') }))
      log('    the bar:', bar)
      fact('K-' + dev.name, { bar, typed: { days: '1', reason: 'Weekend recovery' } })
      if (dev.name === 'phone') {
        const at = T('oil-entry-l7')
        await page.$eval(at, e => e.scrollIntoView({ block: 'center' })); await sleep(300)
        log('    the award tapped reads', await page.$eval(at, e => e.innerText.replace(/\s+/g, ' ')))
        await pressed(page, at)
        await card(page, at, 'OIL tracker')
        await measure(page, 'K-credit-bar-award-phone', at)
        await shot(page, '11a-credit-bar-tap-award-phone', [at, '.g1-card', T('oil-credit-panel')],
          'The OIL tracker\'s credit bar half typed (Cinch, 1 day, "Weekend recovery"), then a tap on Drifter\'s 3 Jan award (dashed). The card hangs from the place tapped.')
      } else {
        const p = await page.evaluate(() => { const r = document.querySelector('[data-testid="oil-name-dice"]').closest('tr').getBoundingClientRect(); return [r.left + r.width * 0.6, r.top + r.height / 2] })
        log('    the click on bare page at', p, '— what is there:', await page.evaluate(([x, y]) => { const h = document.elementFromPoint(x, y); return h.tagName + '.' + h.className }, p))
        await tapMark(page, p[0], p[1])
        await card(page, null, 'OIL tracker', null, { noControlFrame: T('oil-credit-panel'), aboveCorner: true })
        await keysOnKeep(page); await page.mouse.move(p[0], p[1])
        await measure(page, 'K-credit-bar-bare-desktop', T('oil-credit-panel'))
        await shot(page, '11b-credit-bar-bare-page-desktop', [T('oil-credit-panel'), '.g1-card', '.g1-tap'],
          'The same bar half typed, a click on bare page (ringed). The bar has no ✕, so the card stands at the bar\'s top right corner, over it.')
      }
    } finally { await browser.close() }
  }
}
/* (l) the OIL tracker's award editor: Drifter's 3 Jan award, its reason and "given by" changed; a click on ANOTHER award
   (his 14 Mar) — the card from that award; a click on bare page — the card at the editor's top right corner */
async function L() {
  const dev = DEVICES.desk
  for (const res of ['award', 'bare']) {
    log(`\n== L ${dev.name}: the OIL award editor — ${res} ==`)
    const { browser, page } = await newPage(dev, 'L' + res)
    try {
      await openOil(page, dev)
      const before = await page.$eval(T('oil-entry-l7'), e => e.innerText.replace(/\s+/g, ' '))
      await press(page, dev, T('oil-entry-l7')); await sleep(400)
      if (!(await vis(page, T('oil-edit-award')))) fail('no editor')
      const r0 = await page.inputValue(T('oil-edit-reason')), g0 = await page.inputValue(T('oil-edit-given'))
      await setVal(page, T('oil-edit-reason'), 'Weekend recovery, Sat 3 Jan')
      await setVal(page, T('oil-edit-given'), 'OC Ops')
      const s = { award: before, reason: `"${r0}" → "Weekend recovery, Sat 3 Jan"`, given: `"${g0}" → "OC Ops"`, editorButtons: await page.$$eval(T('oil-edit-award') + ' button', bs => bs.map(b => b.textContent.trim())) }
      log('    the editor:', s)
      fact('L-' + res, s)
      if (res === 'award') {
        const at = T('oil-entry-dol-1')
        log('    the other award reads', await page.$eval(at, e => e.innerText.replace(/\s+/g, ' ')))
        await page.hover(at)
        await pressed(page, at)
        await card(page, at, 'OIL tracker')
        await keysOnKeep(page); await page.mouse.move(700, 860)
        await measure(page, 'L-award-editor-other-award-desktop', at)
        await shot(page, '12a-award-editor-other-award-desktop', ['.oil-e.editing', at, '.g1-card'],
          'The OIL award editor (Drifter, 3 Jan) with its reason and "given by" changed, then a click on his 14 Mar award (dashed). The card hangs from that award.')
      } else {
        const p = await page.evaluate(() => { const r = document.querySelector('[data-testid="oil-name-dice"]').closest('tr').getBoundingClientRect(); return [r.left + r.width * 0.6, r.top + r.height / 2] })
        log('    the click on bare page at', p, '— what is there:', await page.evaluate(([x, y]) => { const h = document.elementFromPoint(x, y); return h.tagName + '.' + h.className }, p))
        await tapMark(page, p[0], p[1])
        await card(page, null, 'OIL tracker', null, { noControlFrame: '.oil-e.editing' })
        await keysOnKeep(page); await page.mouse.move(p[0], p[1])
        await measure(page, 'L-award-editor-bare-desktop', '.oil-e.editing')
        await shot(page, '12b-award-editor-bare-page-desktop', ['.oil-e.editing', '.g1-card', '.g1-tap'],
          'The same editor, a click on bare page (ringed). The editor has no ✕, so the card stands at its top right corner.')
      }
    } finally { await browser.close() }
  }
}
/* (m) a floating window's ✕: the Calendar's "Add a holiday", its name typed and 21 Dec picked */
async function M() {
  const dev = DEVICES.desk
  log(`\n== M ${dev.name}: "Add a holiday"'s ✕ ==`)
  const { browser, page } = await newPage(dev, 'M')
  try {
    await goPage(page, dev, 'inputs')
    await openHoliday(page)
    const x = '[data-testid="win-holiday-x"]'
    const s = { title: await page.textContent('[data-testid="win-holiday"] .win-ttl'), name: await page.inputValue('[data-testid="hol-name"]'), xFree: await under(page, x) }
    log('    the window:', s)
    fact('M', s)
    await page.hover(x)
    await card(page, x, 'Add a holiday')
    await keysOnKeep(page); await page.mouse.move(700, 860)
    await measure(page, 'M-holiday-x-desktop', x)
    await shot(page, '13-holiday-window-x-desktop', ['[data-testid="win-holiday"] .win-bar', '.g1-card', '[data-testid="hol-name"]'],
      'The Calendar\'s "Add a holiday" window, its name typed and 21 Dec picked, its ✕ pressed. The card hangs from the ✕, inside the window.')
  } finally { await browser.close() }
}
/* (n) a tap on a grid day on his iPhone while a war sheet is half typed: Cinch's Sun 13 Dec window, "Family trip" and AM;
   then Ranger's Wed 16 Dec tapped — the card from the day */
async function N() {
  const dev = DEVICES.phone
  log(`\n== N ${dev.name}: a grid day tapped with a war sheet half typed ==`)
  const { browser, page } = await newPage(dev, 'N')
  try {
    await toLeaveWar(page, dev)
    await press(page, dev, T('cell-snap-2026-12-13')); await sleep(700)
    if (!(await vis(page, T('bid-picker')))) fail('no window for the day')
    const head = await page.$eval(T('bid-picker') + ' .bidsheet-hd', e => ({ who: e.querySelector('.who')?.textContent.trim(), dt: e.querySelector('.dt')?.textContent.trim() }))
    await setVal(page, T('bid-remarks'), 'Family trip')
    await press(page, dev, T('portion-am'))
    const am = await page.$eval(T('portion-am'), b => b.getAttribute('aria-pressed'))
    const at = T('cell-bane-2026-12-16')
    const s = { sheetHead: head, remarks: 'Family trip', am, dayTapped: 'Ranger, Wed 16 Dec', dayShown: await page.$eval(at, e => { const r = e.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight }), whatTheTapMeets: await page.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h === e ? 'the day' : (h.dataset?.testid || h.className) }, at) }
    log('    the window and the day:', s)
    if (am !== 'true' || !s.dayShown) fail('the staging did not land')
    fact('N', s)
    const name = `${head.who}, ${head.dt}`
    await boxMark(page, at)
    await card(page, at, name, null, { minZ: 420 })
    await measure(page, 'N-grid-day-phone', at)
    await shot(page, '14-grid-day-tap-phone', [at, '.g1-card', T('bid-picker') + ' .bidsheet-hd', T('bid-remarks'), T('portion-am')],
      `A tap on Ranger's 16 Dec (dashed) on his iPhone while Cinch's 13 Dec window is half typed ("Family trip", AM). The card hangs from the day.`)
  } finally { await browser.close() }
}
const ALL_FLOWS = { A, B, C, D, E, F, G, H, I, J, J2, K, L, M, N }

;(async () => {
  log(VERSION, '—', new Date().toISOString(), '— origin', ORIGIN, ONLY ? `— only ${ONLY}` : '')
  let bad = 0
  const FLOWS = typeof ALL_FLOWS !== 'undefined' ? ALL_FLOWS : {}
  const run = async (n, f) => { if (ONLY && ONLY !== n) return; try { await f() } catch (e) { bad++; log(`FAILED ${n}:`, e.message) } }
  if (ONLY && EXPL[ONLY]) await run(ONLY, EXPL[ONLY])
  else for (const [n, f] of Object.entries(FLOWS)) await run(n, f)
  if (!ONLY || !EXPL[ONLY]) {
    const prev = f => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')) } catch { return {} } }
    fs.writeFileSync(path.join(OUT, 'facts.json'), JSON.stringify(ONLY ? { ...prev('facts.json'), ...FACTS } : FACTS, null, 2))
    fs.writeFileSync(path.join(OUT, 'measures.json'), JSON.stringify(ONLY ? { ...prev('measures.json'), ...MEASURES } : MEASURES, null, 2))
  }
  fs.writeFileSync(path.join(LOGDIR, ONLY ? `run-${ONLY}.log` : 'run.log'), LOG.join('\n') + '\n')
  log(ERRORS.length ? `${ERRORS.length} console/page/HTTP error(s)` : 'no console error, page error or 4xx')
  log(bad ? `${bad} flow(s) FAILED` : 'all flows done')
  process.exit(bad ? 1 : 0)
})()
