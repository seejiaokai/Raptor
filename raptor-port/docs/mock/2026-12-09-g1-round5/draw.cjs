/* G1 round five — "Discard what you typed?" (look A, his D3614): where the card stands at Escape over a changed Admin row
   or "Add a person" (card 159, G1-5's row E); the row's own heading pressed again (card 160); Keep editing when the search
   hides the row he was typing in (card 161, G1-5's F6); and a line under card 159, the Calendar asked for again at
   another month. Chat 325, 9 Dec 26. Nothing here is built.

   Started from round four's script (../2026-12-08-g1-round4/draw.cjs — copied, never edited): its sign-in, sizes, marks,
   the drawn card (a clone of ui/AskCard.tsx's markup in look A, placed by a copy of AskCard.place() as it stands on this
   build), its crop with the plain name above it (his D1222, D3121) and its staging helpers, taken whole; round four's own
   flows are left out (they draw round four's pictures). New here: a card placed at a form's top right corner, inside it
   (`corner`), and one placed under a named box (`under`).

   Run from raptor-port/ against a served build:
     npx vite preview --outDir dist-g1draw5 --port 4297 --strictPort
     node docs/mock/2026-12-09-g1-round5/draw.cjs             (every flow)
     ONLY=<flow> node docs/mock/2026-12-09-g1-round5/draw.cjs  (one flow, into ./only-<flow>/; X… are the fact checks)
   Pictures, measures.json and facts.json go into this folder; the run's log and the fact pictures go outside the copy
   (LOGDIR, his D3374). */
const path = require('path')
const fs = require('fs')
const { chromium, webkit } = require('playwright')

const VERSION = 'g1-round5 draw v1'
const ORIGIN = process.env.G1_ORIGIN || 'http://localhost:4297/'
const ONLY = process.env.ONLY || ''
const ROOT = __dirname
/* HERE=1 with ONLY: the one flow's pictures, facts and measures into this folder itself (round four's second part, added
   after the first run — nothing else in the folder is touched) */
const OUT = ONLY && !process.env.HERE ? path.join(ROOT, 'only-' + ONLY) : ROOT
const LOGDIR = process.env.LOGDIR || 'D:/raptor-work/325/draw5-out'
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
  /* a picture of the app as it is today (no drawn card) carries a grey "Today" tag, never the pink "New" */
  const today = /^Today|^The holiday form alone/.test(caption)
  const b64 = fs.readFileSync(rawPath).toString('base64')
  /* a plain (not phone-emulated) page at the crop's own scale: a phone context would lay the page out 980 wide, zoomed out */
  const ctx2 = await page.context().browser().newContext({ viewport: { width: 1400, height: 1200 }, deviceScaleFactor: scale })
  const p2 = await ctx2.newPage()
  try {
    await p2.setContent(`<body style="margin:0;background:#0b0d10"><div id=w style="display:inline-block;padding:12px;font:600 14px/1.35 system-ui,-apple-system,'Segoe UI',sans-serif;color:#e8edf2">
      <div id=cap style="margin:0 0 10px"><span style="background:${today ? '#5a6573' : '#ff2d95'};color:#fff;border-radius:6px;padding:2px 7px;font-size:12px;margin-right:8px">${today ? 'Today' : 'New'}</span><span id=t></span></div>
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
  /* (the List may be the view left up: its Calendar button first, as a person goes back to the month) */
  if (!(await vis(page, '#inpCal'))) { await page.locator('#page-inputs button:has-text("Calendar")').first().click(); await sleep(600) }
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

const T = id => `[data-testid="${id}"]`
async function toLeaveWar(page, dev) {
  await goPage(page, dev, 'leavewar')
  await page.waitForSelector('[data-testid^="row-"]', { timeout: 30000 }); await sleep(1200)
}
/* the empty days of a man's row shown on the grid, in order */
const emptyDays = (page, pid) => page.$$eval(`[data-testid^="cell-${pid}-"]`, cs => cs.filter(c => c.getBoundingClientRect().width > 0 && !c.textContent.trim()).map(c => c.dataset.testid.slice(-10)))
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
async function bellOpen(page) {
  await page.click('#notifyBell')
  try { await page.waitForSelector('[data-testid="bell-list"]', { state: 'visible', timeout: 6000 }) } catch (e) {
    await dbg(page, 'debug-bell')
    log('    the bell opened no list; the bar reads', await sqnNum(page), 'page', await onPage(page), 'note', await toast(page))
    throw e
  }
  await sleep(400)
}
const bellLines = page => page.$$eval('[data-testid="bell-list"] .bl-line', ls => ls.map(l => ({ id: l.dataset.testid, text: l.innerText.replace(/\s+/g, ' ').trim() })))

/* the Calendar opened from the Inputs page's gear (round three's road) — its own window, floating over every page */
async function openCalendar(page) {
  await page.click('#inGear')
  await page.waitForSelector('[data-testid="win-inputsset"]', { state: 'visible' })
  await page.click('[data-testid="iset-days"]')
  await page.waitForSelector('[data-testid="win-days"]', { state: 'visible' })
  await sleep(400)
}

/* =================================================================================================== EXPLORATION */
const ACE = '.acc-row[data-person="dj"]'
async function rowFacts(page, R = ACE) {
  return page.evaluate(R => {
    const r = document.querySelector(R)
    if (!r) return { row: 'none' }
    const b = r.getBoundingClientRect(), h = r.querySelector('.acc-tap')?.getBoundingClientRect(), e = r.querySelector('.acc-edit')?.getBoundingClientRect()
    const boxes = [...r.querySelectorAll('input, select, textarea')].filter(x => x.offsetWidth).map(x => { const q = x.getBoundingClientRect(); return (x.id || x.className.split(' ')[0]) + '=' + (x.type === 'checkbox' ? x.checked : x.value) + ` @${Math.round(q.left)},${Math.round(q.top)} ${Math.round(q.width)}x${Math.round(q.height)}` })
    return { row: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)], head: h && [Math.round(h.left), Math.round(h.top), Math.round(h.width), Math.round(h.height)], edit: e && [Math.round(e.left), Math.round(e.top), Math.round(e.width), Math.round(e.height)], boxes, open: !!r.querySelector('.acc-edit'), shown: b.height > 0, sub: r.querySelector('.acc-sub')?.textContent.trim() }
  }, R)
}
/* Ace's row opened by its head, the role picked first, then the sign-in typed (the box the keys are left in) */
async function aceChanged(page, dev) {
  if (!(await vis(page, `${ACE} #accGiveName`))) await press(page, dev, `${ACE} .acc-tap`)
  await sleep(400)
  await pick(page, `${ACE} #accGiveRole`, 'Admin')
  await setVal(page, `${ACE} #accGiveName`, 'ace')
  await page.focus(`${ACE} #accGiveName`)
}
const quietState = async page => ({ ace: await rowFacts(page), note: await toast(page), cards: await page.$$eval('.askcard, [role="alertdialog"]', cs => cs.filter(c => c.offsetWidth).map(c => c.innerText.replace(/\s+/g, ' '))) })

async function X2() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    log(`\n== X2 ${dev.name}: today — Escape on Ace's row and on "Add a person"; Ace's head again; the Users section's buttons ==`)
    const { browser, page } = await newPage(dev, 'X2')
    try {
      await toUsers(page, dev)
      await aceChanged(page, dev)
      log('    before Escape', await rowFacts(page))
      await page.keyboard.press('Escape'); await sleep(600)
      const e1 = await quietState(page); log('    after Escape (keys in the sign-in box):', e1); fact(`X2-escape-ace-${dev.name}`, e1)
      await aceChanged(page, dev)
      log('    reopened (typing back?)', await rowFacts(page))
      await press(page, dev, `${ACE} .acc-tap`); await sleep(600)
      const e2 = await quietState(page); log('    after Ace\'s head pressed again:', e2); fact(`X2-head-again-ace-${dev.name}`, e2)
      await press(page, dev, `${ACE} .acc-tap`); await sleep(400)
      log('    reopened after the head:', await rowFacts(page))
      if (dev.name === 'desktop') {
        await aceChanged(page, dev)
        await page.click('.adm-cat:has-text("Users")'); await sleep(600)
        const e3 = await quietState(page); log('    after the Users section button pressed:', e3); fact('X2-users-cat-desktop', e3)
        await aceChanged(page, dev)
        const ppl = page.locator('#page-admin button:has-text("People")').first()
        if (await ppl.isVisible().catch(() => false)) { await ppl.click(); await sleep(600); const e4 = await quietState(page); log('    after People (the section\'s jump):', e4); fact('X2-people-jump-desktop', e4) }
      }
      /* "Add a person", Escape */
      await press(page, dev, `${ACE} .acc-tap`).catch(() => {}); await sleep(300)
      await page.keyboard.press('Escape'); await sleep(300)
      await page.click('#accAddOpen'); await page.waitForSelector('#accAddBlock', { state: 'visible' })
      log('    add form boxes', await page.$$eval('#accAddBlock input, #accAddBlock select', es => es.filter(e => e.offsetWidth).map(e => e.id + '=' + e.value)))
      await setVal(page, '#accAddCs', 'Bandit'); await setVal(page, '#accAddIni', 'BK'); await page.focus('#accAddIni')
      log('    add form box', await page.$eval('#accAddBlock', e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height, e.querySelector('h4')?.textContent] }))
      await dbg(page, `X2-add-${dev.name}`)
      await page.keyboard.press('Escape'); await sleep(600)
      const a = { form: await vis(page, '#accAddBlock'), note: await toast(page) }
      await page.click('#accAddOpen').catch(() => {}); await sleep(400)
      a.reopened = await addState(page)
      log('    "Add a person" after Escape:', a); fact(`X2-escape-add-${dev.name}`, a)
    } finally { await browser.close() }
  }
}

async function X3() {
  const dev = DEVICES.desk
  log(`\n== X3 ${dev.name}: today — Admin → Squadrons, a place's row: Escape, its head again ==`)
  const { browser, page } = await newPage(dev, 'X3')
  try {
    await goPage(page, dev, 'admin'); await adminCat(page, 'Squadrons')
    log('    squadron rows', await page.$$eval('#sqList .acc-row, #sqPlaces .acc-row', rs => rs.map(r => (r.dataset.unit || r.dataset.place) + ':' + r.innerText.replace(/\s+/g, ' ').slice(0, 50) + ':' + !r.querySelector('.acc-tap').disabled)))
    const pl = await page.$eval('#sqPlaces .acc-row', r => r.dataset.place)
    const R = `#sqPlaces .acc-row[data-place="${pl}"]`
    await page.click(`${R} .acc-tap`); await sleep(400)
    const tz = await page.$eval('#plTz', s => [...s.options].find(o => !o.selected)?.textContent.trim())
    await setVal(page, '#plName', 'Home base 2'); await pick(page, '#plTz', tz)
    await page.click(`${R} .acc-tap`); await sleep(500)
    const s = { open: await vis(page, '#plName'), note: await toast(page) }
    await page.click(`${R} .acc-tap`); await sleep(400)
    s.reopenedName = await page.inputValue('#plName').catch(() => null)
    log('    place row head again:', s); fact('X3-place-head-again', { place: pl, ...s })
    await setVal(page, '#plName', 'Home base 2'); await pick(page, '#plTz', tz); await page.focus('#plName')
    await page.keyboard.press('Escape'); await sleep(500)
    const s2 = { open: await vis(page, '#plName'), note: await toast(page) }
    log('    place row Escape:', s2); fact('X3-place-escape', s2)
  } finally { await browser.close() }
}

async function X4() {
  const dev = DEVICES.desk
  log(`\n== X4 ${dev.name}: today — Ace's row changed, "anv" searched, Anvil's row pressed ==`)
  const { browser, page } = await newPage(dev, 'X4')
  try {
    await toUsers(page, dev)
    await aceChanged(page, dev)
    await setVal(page, '#accFind', 'anv'); await sleep(500)
    log('    shown with "anv":', await page.$$eval('.acc-row', rs => rs.filter(r => r.getBoundingClientRect().height > 0).map(r => r.dataset.person)), '; Ace', await rowFacts(page))
    await dbg(page, 'X4-search')
    await press(page, dev, '.acc-row[data-person="shaft"] .acc-tap'); await sleep(700)
    const t = { cards: (await quietState(page)).cards, note: await toast(page), anvil: await rowFacts(page, '.acc-row[data-person="shaft"]') }
    await setVal(page, '#accFind', ''); await sleep(600)
    t.aceAfterClear = await rowFacts(page)
    log('    today:', t); fact('X4-anvil-today', t)
    await dbg(page, 'X4-after')
  } finally { await browser.close() }
}

async function X5() {
  const dev = DEVICES.desk
  log(`\n== X5 ${dev.name}: today — the Calendar asked for again at another month over a half-typed holiday ==`)
  const { browser, page } = await newPage(dev, 'X5')
  try {
    await goPage(page, dev, 'inputs')
    log('    the Inputs calendar shows', await page.textContent('#icPrev + *').catch(() => null))
    await openCalendar(page)
    log('    windows', await winsShown(page), 'month', await page.textContent(T('days-month')))
    await page.click(T('hol-add')); await page.waitForSelector(T('win-holiday'), { state: 'visible' })
    await setVal(page, T('hol-name'), 'Founders Day')
    await page.click('[data-testid="holcal-day-2026-12-21"]'); await sleep(300)
    log('    windows with the form', await winsShown(page))
    log('    icNext', await under(page, '#icNext'), 'iset-days', await under(page, T('iset-days')))
    await dbg(page, 'X5-before')
    await page.click('#icNext'); await sleep(600)
    log('    after the Inputs ›: windows', await winsShown(page), 'name', await page.inputValue(T('hol-name')).catch(() => null), 'month', await page.textContent(T('days-month')), 'cards', (await quietState(page)).cards)
    await page.click(T('iset-days')); await sleep(800)
    const t = { windows: await winsShown(page), month: await page.textContent(T('days-month')), holidayForm: await vis(page, T('win-holiday')), name: await page.inputValue(T('hol-name')).catch(() => null), note: await toast(page), cards: (await quietState(page)).cards }
    log('    after Calendar… again:', t); fact('X5-calendar-again-today', t)
    await dbg(page, 'X5-after')
  } finally { await browser.close() }
}
async function X6() {
  const dev = DEVICES.desk
  const { browser, page } = await newPage(dev, 'X6')
  try {
    await goPage(page, dev, 'inputs'); await openCalendar(page)
    await page.click(T('hol-add')); await page.waitForSelector(T('win-holiday'), { state: 'visible' })
    log('    bars', await page.$$eval('.win-bar', bs => bs.map(b => { const r = b.getBoundingClientRect(); const w = b.closest('[data-testid]'); return [w?.dataset.testid, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] })))
    log('    days-next', await under(page, T('days-next')))
    log('    at 600,115', await page.evaluate(() => { const h = document.elementFromPoint(600, 115); return h && (h.className + ' in ' + h.closest('[data-testid]')?.dataset.testid) }))
  } finally { await browser.close() }
}
const EXPL = { X2, X3, X4, X5, X6 }

/* ======================================================================================================= THE FLOWS */
/* what of a list of boxes a drawn card covers (its box against each box's) — the brief's "does not cover the box he typed" */
const covers = (page, sels) => page.evaluate(sels => {
  const c = document.querySelector('.g1-card').getBoundingClientRect()
  const out = {}
  for (const s of sels) {
    const e = document.querySelector(s); if (!e) { out[s] = 'no such box'; continue }
    const r = e.getBoundingClientRect()
    const w = Math.max(0, Math.min(c.right, r.right) - Math.max(c.left, r.left)), h = Math.max(0, Math.min(c.bottom, r.bottom) - Math.max(c.top, r.top))
    out[s] = w * h < 1 ? 'clear' : `covered ${Math.round(100 * w * h / (r.width * r.height))}%`
  }
  return out
}, sels)
/* on the emulated iPhone (WebKit) the app says "Couldn't save that document: your browser storage may be full…" at its
   first save — the test browser's storage, not the case drawn: hidden in the phone's pictures (said in the README) */
const phoneQuiet = async (page, dev) => { if (dev.name === 'phone') await quiet(page) }
const ADDF = '#accAddBlock'
const ANVIL = '.acc-row[data-person="shaft"]'
const FORMS = {
  ace: { name: 'Ace', frame: ACE, typed: `${ACE} #accGiveName`, boxes: [`${ACE} #accGiveName`, `${ACE} #accGiveRole`], crop: [ACE] },
  add: { name: 'Add a person', frame: ADDF, typed: '#accAddIni', boxes: ['#accAddCs', '#accAddIni'], crop: [ADDF] },
}
const cardsUp = page => page.$$eval('.askcard, [role="alertdialog"]', cs => cs.filter(c => c.offsetWidth).length)
async function stageForm(page, dev, which) {
  await toUsers(page, dev)
  if (which === 'ace') await aceChanged(page, dev)
  else { await page.click('#accAddOpen'); await page.waitForSelector(ADDF, { state: 'visible' }); await setVal(page, '#accAddCs', 'Bandit'); await setVal(page, '#accAddIni', 'BK') }
  await page.$eval(FORMS[which].typed, e => e.scrollIntoView({ block: 'center' })); await sleep(300)
  await page.focus(FORMS[which].typed)
}

/* ---- card 159: Escape over a changed Ace row / a half-typed "Add a person" ---- */
async function ESC() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    for (const which of ['ace', 'add']) {
      const F = FORMS[which], tag = `${which}-${dev.name}`
      /* today, pressed: Escape with the keys in the box last typed */
      {
        log(`\n== ESC ${dev.name} ${which}: today, pressed ==`)
        const { browser, page } = await newPage(dev, 'ESC-today')
        try {
          await stageForm(page, dev, which); await phoneQuiet(page, dev)
          await page.keyboard.press('Escape'); await sleep(700)
          const t = which === 'ace' ? { open: await vis(page, `${ACE} #accGiveName`), sub: await page.$eval(`${ACE} .acc-sub`, e => e.textContent.trim()) } : { open: await vis(page, ADDF) }
          t.note = await toast(page)
          t.cards = await cardsUp(page)
          await shot(page, `159-today-${tag}`, which === 'ace' ? [ACE, ANVIL] : ['.od-find', '#accAddOpen'],
            which === 'ace' ? 'Today, after Escape: Ace\'s row has folded shut. His sign-in "ace" and role Admin are gone; nothing was said.' : 'Today, after Escape: "Add a person" has closed. "Bandit" and "BK" are gone; nothing was said.')
          /* opened again by its own press: is the typing kept? */
          if (which === 'ace') { await press(page, dev, `${ACE} .acc-tap`); t.reopened = await rowFacts(page) } else { await page.click('#accAddOpen'); await sleep(400); t.reopened = await addState(page) }
          log('    today:', t); fact(`159-today-${tag}`, t)
          if (t.open || t.cards) fail('Escape did not close quietly today')
        } finally { await browser.close() }
      }
      for (const way of ['A', 'B']) {
        log(`\n== ESC ${dev.name} ${which}: card ${way} ==`)
        const { browser, page } = await newPage(dev, `ESC-${way}`)
        try {
          await stageForm(page, dev, which); await phoneQuiet(page, dev)
          let r
          if (way === 'A') r = await card(page, null, F.name, null, { noControlFrame: F.frame })
          else r = await card(page, F.typed, F.name, null)
          if (dev.name === 'desktop') { await keysOnKeep(page); await page.mouse.move(1500, 860) }
          const m = await measure(page, `159${way}-${tag}`, way === 'A' ? F.frame : F.typed)
          m.covers = await covers(page, F.boxes); m.placed = r
          log('    covers:', m.covers)
          await shot(page, `159${way}-${tag}`, [...F.crop, '.g1-card'],
            way === 'A' ? `A: Escape pressed in "${F.name}". The question stands at the form's own top right corner, inside it.`
              : `B: Escape pressed in "${F.name}". The question stands right under the box he was typing in.`)
        } finally { await browser.close() }
      }
    }
  }
}

/* ---- card 160: Ace's own heading pressed again ---- */
async function HEAD() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    {
      log(`\n== HEAD ${dev.name}: today, pressed ==`)
      const { browser, page } = await newPage(dev, 'HEAD-today')
      try {
        await stageForm(page, dev, 'ace'); await phoneQuiet(page, dev)
        await press(page, dev, `${ACE} .acc-tap`); await sleep(700)
        const t = { open: await vis(page, `${ACE} #accGiveName`), note: await toast(page), cards: await cardsUp(page) }
        await pressed(page, `${ACE} .acc-tap`)
        await shot(page, `160-today-${dev.name}`, [ACE, ANVIL], 'Today, after Ace\'s name was pressed again: his row has folded shut, his sign-in and role changes gone, nothing said.')
        await press(page, dev, `${ACE} .acc-tap`); t.reopened = await rowFacts(page)
        log('    today:', t); fact(`160-today-${dev.name}`, t)
        if (t.open || t.cards) fail('the head did not fold quietly today')
      } finally { await browser.close() }
    }
    log(`\n== HEAD ${dev.name}: card A ==`)
    const { browser, page } = await newPage(dev, 'HEAD-A')
    try {
      await stageForm(page, dev, 'ace'); await phoneQuiet(page, dev)
      const at = `${ACE} .acc-tap`
      if (dev.name === 'desktop') await page.hover(at)
      await pressed(page, at)
      await card(page, at, 'Ace', null)
      if (dev.name === 'desktop') { await keysOnKeep(page); await page.mouse.move(1500, 860) }
      const m = await measure(page, `160A-${dev.name}`, at)
      m.covers = await covers(page, FORMS.ace.boxes)
      log('    covers:', m.covers)
      await shot(page, `160A-${dev.name}`, [ACE, '.g1-card'], 'A: Ace\'s name pressed again with his row changed. The question stands right under his name.')
    } finally { await browser.close() }
  }
}

/* ---- card 161: Keep editing when the search hides Ace's row ---- */
async function SEARCH() {
  const dev = DEVICES.desk
  const head = ['.od-find', '#accPeopleHead', ANVIL]
  {
    log(`\n== SEARCH ${dev.name}: today, pressed ==`)
    const { browser, page } = await newPage(dev, 'SEARCH-today')
    try {
      await toUsers(page, dev)
      await aceChanged(page, dev)
      await setVal(page, '#accFind', 'anv'); await sleep(500)
      const before = { shown: await page.$$eval('.acc-row', rs => rs.filter(r => r.getBoundingClientRect().height > 0).map(r => r.querySelector('.acc-name').textContent.trim())) }
      await pressed(page, `${ANVIL} .acc-tap`)
      await shot(page, '161-before-desktop', head, 'Today, before: Ace\'s row is open and changed, but the search "anv" shows only Anvil. Anvil\'s row is about to be pressed.')
      await page.$eval(`${ANVIL} .acc-tap`, e => e.classList.remove('g1-pressed'))
      await press(page, dev, `${ANVIL} .acc-tap`); await sleep(700)
      const t = { before, anvilOpen: await vis(page, `${ANVIL} #accGiveName`), cards: await cardsUp(page), note: await toast(page) }
      await setVal(page, '#accFind', ''); await sleep(600)
      t.aceAfterSearchCleared = await rowFacts(page)
      log('    today:', t); fact('161-today', t)
    } finally { await browser.close() }
  }
  {
    log(`\n== SEARCH ${dev.name}: the card (G1-5's) ==`)
    const { browser, page } = await newPage(dev, 'SEARCH-card')
    try {
      await toUsers(page, dev); await aceChanged(page, dev)
      await setVal(page, '#accFind', 'anv'); await sleep(500)
      const at = `${ANVIL} .acc-tap`
      await page.hover(at); await pressed(page, at)
      await card(page, at, 'Ace', null)
      await keysOnKeep(page); await page.mouse.move(1500, 860)
      await measure(page, '161-card-desktop', at)
      await shot(page, '161-card-desktop', [...head, '.g1-card'], 'Anvil\'s row pressed while the search hides Ace\'s changed row. The question names Ace, whom he cannot see. (Being built now; drawn here, not pressed.)')
    } finally { await browser.close() }
  }
  /* A: Keep editing lets go of the search — staged by clearing the search box, which today shows the open row as typed
     (his D3098); the keys put back in his box. Drawn, not pressed. */
  {
    log(`\n== SEARCH ${dev.name}: A, after Keep editing ==`)
    const { browser, page } = await newPage(dev, 'SEARCH-A')
    try {
      await toUsers(page, dev); await aceChanged(page, dev)
      await setVal(page, '#accFind', 'anv'); await sleep(500)
      await setVal(page, '#accFind', ''); await sleep(700)
      const f = await rowFacts(page)
      log('    Ace after the search cleared:', f)
      if (!f.open || !/accGiveName=ace /.test(f.boxes.join(' ') + ' ')) fail('Ace\'s row did not come back as typed')
      await page.focus(`${ACE} #accGiveName`)
      await page.$eval(ACE, e => e.classList.add('g1-mark-in'))
      fact('161A-staged', { search: await page.inputValue('#accFind'), ace: f, keysIn: await page.evaluate(() => document.activeElement?.id) })
      await shot(page, '161A-desktop', ['.od-find', ACE], 'A: after Keep editing the search is cleared, and Ace\'s row shows as he left it, the cursor back in his sign-in box. (Drawn, not pressed.)')
    } finally { await browser.close() }
  }
  {
    log(`\n== SEARCH ${dev.name}: B, after Keep editing ==`)
    const { browser, page } = await newPage(dev, 'SEARCH-B')
    try {
      await toUsers(page, dev); await aceChanged(page, dev)
      await setVal(page, '#accFind', 'anv'); await sleep(500)
      await page.focus('#accFind')
      fact('161B-staged', { search: await page.inputValue('#accFind'), shown: await page.$$eval('.acc-row', rs => rs.filter(r => r.getBoundingClientRect().height > 0).map(r => r.querySelector('.acc-name').textContent.trim())) })
      await shot(page, '161B-desktop', head, 'B: after Keep editing the search still reads "anv". Only Anvil shows; Ace\'s row, still open and changed, is out of sight until the search is cleared. (Drawn, not pressed.)')
    } finally { await browser.close() }
  }
}

/* ---- the line under card 159: the Calendar asked for again at another month ---- */
async function CAL() {
  const dev = DEVICES.desk
  const stage = async page => {
    await goPage(page, dev, 'inputs')
    await openCalendar(page)
    await page.click(T('hol-add')); await page.waitForSelector(T('win-holiday'), { state: 'visible' })
    await setVal(page, T('hol-name'), 'Founders Day')
    await page.click('[data-testid="holcal-day-2026-12-21"]'); await sleep(300)
    await page.click('#icNext'); await sleep(600)
    const s = { inputs: await page.textContent('#icPrev + *'), calendar: await page.textContent(T('days-month')), name: await page.inputValue(T('hol-name')) }
    log('    staged:', s)
    return s
  }
  const crop = [T('win-days'), T('win-holiday'), T('win-inputsset')]
  {
    log(`\n== CAL ${dev.name}: today, pressed ==`)
    const { browser, page } = await newPage(dev, 'CAL-today')
    try {
      const s = await stage(page)
      await pressed(page, T('iset-days'))
      await shot(page, '159-cal-before-desktop', crop, 'Today, before: "Add a holiday" half typed (Founders Day, 21 Dec) beside the Calendar on December; the Inputs calendar moved on to January; "Calendar…" about to be pressed.')
      await page.$eval(T('iset-days'), e => e.classList.remove('g1-pressed'))
      await page.click(T('iset-days')); await sleep(800)
      const t = { staged: s, month: await page.textContent(T('days-month')), holidayForm: await vis(page, T('win-holiday')), windows: await winsShown(page), note: await toast(page), cards: await cardsUp(page) }
      await pressed(page, T('iset-days'))
      await shot(page, '159-cal-today-desktop', [T('win-days'), T('win-inputsset')], 'Today, after "Calendar…": the Calendar opens again, on January. The holiday form and "Founders Day" are gone; nothing was said.')
      await page.$eval(T('iset-days'), e => e.classList.remove('g1-pressed'))
      await page.click(T('hol-add')); await page.waitForSelector(T('win-holiday'), { state: 'visible' }); await sleep(300)
      t.addAgain = await page.inputValue(T('hol-name'))
      log('    today:', t); fact('159-cal-today', t)
      if (t.holidayForm) fail('the holiday form was kept today')
    } finally { await browser.close() }
  }
  {
    log(`\n== CAL ${dev.name}: the form kept (drawn) ==`)
    const { browser, page } = await newPage(dev, 'CAL-kept')
    try {
      await stage(page)
      /* staged by the Calendar's own › — it moves to January and keeps the side form, as the reading would. The holiday
         form stands over the Calendar's month arrows, so › is pressed from the keys (the keys put on it, Enter) */
      await page.focus(T('days-next')); await page.keyboard.press('Enter'); await sleep(600)
      await page.evaluate(() => document.activeElement && document.activeElement.blur())
      log('    the windows after:', await winsShown(page))
      const k = { month: await page.textContent(T('days-month')), name: await page.inputValue(T('hol-name')), dates: await page.$eval(T('hol-dates'), e => [e.dataset.from, e.dataset.to]).catch(() => null) }
      log('    kept:', k); fact('159-cal-kept-staged', k)
      if (k.name !== 'Founders Day') fail('the holiday form was not kept')
      await page.$eval(T('win-holiday'), e => e.classList.add('g1-mark-in'))
      await pressed(page, T('iset-days'))
      await shot(page, '159-cal-kept-desktop', crop, 'As read: "Calendar…" moves the Calendar to January, and "Add a holiday" stays as typed. (Drawn, not pressed: staged by the Calendar\'s own month arrow.)')
    } finally { await browser.close() }
  }
}
const ALL_FLOWS = { ESC, HEAD, SEARCH, CAL }

/* ================================================================================================== THE RUNNER */
;(async () => {
  log(VERSION, '—', new Date().toISOString(), '— origin', ORIGIN, ONLY ? `— only ${ONLY}` : '')
  let bad = 0
  const FLOWS = typeof ALL_FLOWS !== 'undefined' ? ALL_FLOWS : {}
  const run = async (n, f) => { if (ONLY && ONLY !== n) return; try { await f() } catch (e) { bad++; log(`FAILED ${n}:`, e.message) } }
  if (ONLY && EXPL[ONLY]) await run(ONLY, EXPL[ONLY])
  else for (const [n, f] of Object.entries(FLOWS)) await run(n, f)
  if (!ONLY || !EXPL[ONLY]) {
    const prev = f => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')) } catch { return {} } }
    if (!ONLY || Object.keys(FACTS).length) fs.writeFileSync(path.join(OUT, 'facts.json'), JSON.stringify(ONLY ? { ...prev('facts.json'), ...FACTS } : FACTS, null, 2))
    if (!ONLY || Object.keys(MEASURES).length) fs.writeFileSync(path.join(OUT, 'measures.json'), JSON.stringify(ONLY ? { ...prev('measures.json'), ...MEASURES } : MEASURES, null, 2))
  }
  fs.writeFileSync(path.join(LOGDIR, ONLY ? `run-${ONLY}.log` : 'run.log'), LOG.join('\n') + '\n')
  log(ERRORS.length ? `${ERRORS.length} console/page/HTTP error(s)` : 'no console error, page error or 4xx')
  log(bad ? `${bad} flow(s) FAILED` : 'all flows done')
  process.exit(bad ? 1 : 0)
})()
