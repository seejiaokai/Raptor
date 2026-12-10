/* G1 round four — "Discard what you typed?" (look A, his D3365) drawn where it would hang at the presses G1-3 left
   undrawn (its roll-call rows 5, 6, 8, 9, 10 and the Input window's "Back to the admin view" chip), and three questions for
   his next round (a holiday's form and "Every Monday"; the Inputs page's "Default window"; Admin → Data's two clear
   forms). Chat 323, the night of 8 Dec 26. Nothing here is built.

   Started from round three's script (../2026-12-08-g1-round3/draw.cjs — copied, never edited): the same sign-in, sizes,
   marks, the drawn card (a clone of ui/AskCard.tsx's markup in look A, placed by a copy of AskCard.place() as it stands
   on this build) and the staging helpers. Each crop carries the change's plain name (his D1222, D3121).

   Run from raptor-port/ against a served build:
     npx vite preview --outDir dist-g1draw4 --port 4296 --strictPort
     node docs/mock/2026-12-08-g1-round4/draw.cjs             (every flow)
     ONLY=<flow> node docs/mock/2026-12-08-g1-round4/draw.cjs  (one flow, into ./only-<flow>/; X… are the fact checks)
   Pictures, measures.json and facts.json go into this folder; the run's log and the fact pictures go outside the copy
   (LOGDIR, his D3374). */
const path = require('path')
const fs = require('fs')
const { chromium, webkit } = require('playwright')

const VERSION = 'g1-round4 draw v1'
const ORIGIN = process.env.G1_ORIGIN || 'http://localhost:4296/'
const ONLY = process.env.ONLY || ''
const ROOT = __dirname
/* HERE=1 with ONLY: the one flow's pictures, facts and measures into this folder itself (round four's second part, added
   after the first run — nothing else in the folder is touched) */
const OUT = ONLY && !process.env.HERE ? path.join(ROOT, 'only-' + ONLY) : ROOT
const LOGDIR = process.env.LOGDIR || 'D:/raptor-work/323/draw4-out'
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

/* =================================================================================================== EXPLORATION */
async function X1() {
  for (const dev of [DEVICES.desk]) {
    log(`\n== X1 ${dev.name}: Saber's bell at sign-in ==`)
    const { browser, page } = await newPage(dev, 'X1')
    try {
      log('    bell', await page.$eval('#notifyBell', b => ({ lit: b.classList.contains('on'), label: b.getAttribute('aria-label') })))
      await bellOpen(page)
      log('    lines', await bellLines(page))
      log('    foot', await page.$eval('[data-testid="bell-list"]', e => e.innerText.slice(-300)))
      await dbg(page, 'X1-bell')
    } finally { await browser.close() }
  }
}

async function X2() {
  const dev = DEVICES.desk
  log(`\n== X2 ${dev.name}: what the demo holds for Saber (stiff) ==`)
  const { browser, page } = await newPage(dev, 'X2', ['ad2', 'a2'])
  try {
    const g = await page.evaluate(() => {
      const w = window
      const keys = Object.keys(w).filter(k => /^[A-Z_]{4,}$/.test(k)).slice(0, 80)
      const P = w.PEOPLE || {}
      const s = P.stiff
      const ins = (w.INPUTS || []).filter(x => x && (x.person === 'stiff' || (x.people || []).includes('stiff'))).slice(0, 8).map(x => ({ iid: x.iid, type: x.type, s: x.start || x.date, e: x.end, rmk: x.remarks || x.rmk }))
      return { keys, saber: s ? { cs: s.cs, quals: s.quals, sans: s.sans, seat: s.seat } : null, ins }
    })
    log('    globals', g)
    await goPage(page, dev, 'quals')
    await dbg(page, 'X2-quals')
    log('    quals heads', await page.$$eval('#page-quals th, #page-quals thead td', ts => ts.map(t => t.textContent.trim()).filter(Boolean).slice(0, 40)))
    log('    quals boxes', await page.$$eval('#page-quals input, #page-quals select, #page-quals button', es => es.filter(e => e.offsetWidth).slice(0, 40).map(e => e.tagName + '#' + e.id + '.' + e.className.split(' ')[0] + ':' + (e.textContent || e.placeholder || '').trim().slice(0, 20))))
  } finally { await browser.close() }
}

/* ---- staging the lines of Saber's own squadron on his bell: Hunter (142's other admin, `ad2`) does each, as a person does ---- */
/* an input filed for Saber by Hunter on the Inputs calendar — the line "You were added" on Saber's bell */
async function hunterFilesInputForSaber(page, dev, iso = '2026-12-17') {
  await openInputWin(page, dev, iso)
  const who = await page.$eval('#inpEditPerson', s => [...s.options].find(o => /^Saber\b/.test(o.textContent.trim()))?.textContent.trim()).catch(() => null)
  if (!who) fail('no Saber in the Input window\'s Person list')
  await pick(page, '#inpEditPerson', who)
  await pick(page, '#inpEditType', await page.$eval('#inpEditType', s => [...s.options].find(o => o.value === 'LL')?.textContent.trim()))
  await setVal(page, '#inpEditRmk', 'Dental check')
  await page.click('#inpEditSave'); await sleep(900)
  /* "No document — Saber, LL": filed without one, as a person does when the leave app's approval is not to hand */
  if (await vis(page, '[data-testid="docconf"]')) { await page.click('[data-testid="docconf-nodoc"]'); await sleep(900); log('    "No document" asked; "No document" pressed') }
  log(`    Hunter filed an LL for Saber on ${iso}; the note "${await toast(page)}"; the window ${await vis(page, '[data-testid="win-inputedit"]') ? 'still open' : 'closed'}`)
  /* (on the phone the day's own window stays up over the ☰ button: its ✕, as a person closes it) */
  if (await vis(page, '[data-testid="win-inputsday"]')) { await page.click('[data-testid="win-inputsday"] .win-bar button[aria-label^="Close"]'); await sleep(500); log('    the day\'s window closed by its ✕') }
}
/* an LL placed on Saber's Leave War day by Hunter — "placing and approving leave", the line about his leave */
async function hunterPlacesSabersLeave(page, dev, iso = '2026-12-22') {
  await toLeaveWar(page, dev)
  if (!(await vis(page, T(`cell-stiff-${iso}`)))) { await dbg(page, 'X3-lw-no-saber'); fail('no Saber row on the Leave War at ' + iso) }
  await bidOne(page, dev, 'stiff', iso)
}
/* SANS ticked for Saber on the Quals page by Hunter (Edit, then his SANS cell) */
async function hunterTicksSabersSans(page, dev) {
  await goPage(page, dev, 'quals')
  await page.click('#qEdit'); await sleep(500)
  const cell = '#qtbl td.qcell[data-q="stiff|san"]'
  if (!(await vis(page, cell))) { await dbg(page, 'X3-quals-no-cell'); fail('no SANS cell for Saber') }
  await page.click(cell); await sleep(700)
  log('    after the SANS cell: the cell reads', await page.$eval(cell, e => e.textContent.trim() + ' ' + e.className), '; the note', await toast(page))
  await dbg(page, 'X3-quals-sans')
  const ask = await page.evaluate(() => [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], .ask, .askcard')].filter(e => e.offsetWidth).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 200)))
  log('    any question up:', ask)
  if (await vis(page, '#qEdit')) { const t = await page.textContent('#qEdit'); if (/Done/.test(t)) { await page.click('#qEdit'); await sleep(400) } }
}
async function X3() {
  const dev = DEVICES.desk
  log(`\n== X3 ${dev.name}: Hunter makes three lines for Saber; Saber's bell ==`)
  const { browser, page } = await newPage(dev, 'X3', ['ad2', 'a2'])
  try {
    for (const [n, f] of [['input', hunterFilesInputForSaber], ['leave', hunterPlacesSabersLeave], ['sans', hunterTicksSabersSans]]) {
      try { await f(page, dev) } catch (e) { log(`    ${n}: ${e.message.split('\n')[0]}`) }
    }
    await logOut(page, dev)
    await signInHere(page, dev, ['ad', 'a'])
    log('    Saber\'s bell', await page.$eval('#notifyBell', b => ({ lit: b.classList.contains('on'), label: b.getAttribute('aria-label') })))
    await bellOpen(page)
    log('    lines', await bellLines(page))
    await dbg(page, 'X3-saber-bell')
  } finally { await browser.close() }
}

async function X4() {
  const dev = DEVICES.desk
  log(`\n== X4 ${dev.name}: Edit Schedule's week, and where Saber is seated ==`)
  const { browser, page } = await newPage(dev, 'X4', ['ad2', 'a2'])
  try {
    await goPage(page, dev, 'editsched')
    const s = await page.evaluate(() => {
      const ds = [...document.querySelectorAll('#eWeek .day')].map(d => d.dataset.day + ':' + (d.querySelector('.dt')?.textContent.trim().slice(0, 24)))
      const hasSaber = [...document.querySelectorAll('#eWeek .day')].map(d => /Saber|\bSB\b/.test(d.textContent))
      const nav = [...document.querySelectorAll('#page-editsched button')].filter(b => b.offsetWidth).slice(0, 30).map(b => (b.id || b.dataset.testid || b.className.split(' ')[0]) + ':' + (b.getAttribute('aria-label') || b.textContent.trim()).slice(0, 24))
      return { ds, hasSaber, nav }
    })
    log('    week', s)
    await dbg(page, 'X4-editsched')
  } finally { await browser.close() }
}

async function X5() {
  const dev = DEVICES.desk
  log(`\n== X5 ${dev.name}: who is SANS; ticks for Saber and Hunter; both bells ==`)
  const { browser, page } = await newPage(dev, 'X5')
  try {
    await goPage(page, dev, 'quals')
    log('    SANS today:', await page.$$eval('#qtbl td.qcell[data-q$="|san"]', cs => cs.filter(c => c.textContent.trim()).map(c => c.dataset.q.split('|')[0])))
    await page.click('#qEdit'); await sleep(500)
    for (const pid of ['stiff', 'prowler']) {
      const cell = `#qtbl td.qcell[data-q="${pid}|san"]`
      if (!(await vis(page, cell))) { log('    no cell', pid); continue }
      await page.click(cell); await sleep(700)
      log(`    ${pid}'s SANS cell now "${await page.$eval(cell, e => e.textContent.trim())}"; the note "${await toast(page)}"`)
    }
    log('    clock', await page.evaluate(() => new Date().toString()))
    await bellOpen(page)
    log('    Saber\'s lines', await bellLines(page))
    await page.keyboard.press('Escape')
    await logOut(page, dev)
    await signInHere(page, dev, ['ad2', 'a2'])
    log('    Hunter\'s bell', await page.$eval('#notifyBell', b => b.classList.contains('on')))
    await bellOpen(page)
    log('    Hunter\'s lines', await bellLines(page))
    await dbg(page, 'X5-hunter-bell')
  } finally { await browser.close() }
}

/* Hunter gives Kestrel (149's admin) Plan of 142 on 142's Users — the line every other admin of 142 is told, Saber among them */
async function hunterGivesKestrelPlan(page, dev) {
  await toUsers(page, dev)
  await page.locator('.acc-jump, button, a').filter({ hasText: /^From other squadrons/ }).first().click().catch(async () => { await page.locator('text=From other squadrons').first().click() })
  await sleep(700)
  await page.locator('text=/149 · \\d+ people/').first().click(); await sleep(700)
  await page.click('.acc-row[data-person="kes9"] .acc-tap'); await sleep(500)
  await page.locator('.acc-row[data-person="kes9"] button:has-text("Plan")').click(); await sleep(300)
  log('    Hunter: Kestrel\'s row reads', await page.$eval('.acc-row[data-person="kes9"]', r => r.innerText.replace(/\n/g, ' | ').slice(0, 160)))
  await page.click('.acc-row[data-person="kes9"] #accEdSave'); await sleep(900)
  log('    Hunter saved; the note reads', await toast(page))
}
async function X6() {
  const dev = DEVICES.desk
  log(`\n== X6 ${dev.name}: a Plan line of 142 on Saber's bell; Ace's row on 142's Users ==`)
  const { browser, page } = await newPage(dev, 'X6', ['ad2', 'a2'])
  try {
    await hunterGivesKestrelPlan(page, dev)
    await logOut(page, dev)
    await signInHere(page, dev, ['ad', 'a'])
    await bellOpen(page)
    log('    Saber\'s lines', await bellLines(page))
    await page.keyboard.press('Escape'); await sleep(300)
    await toUsers(page, dev)
    const ace = await page.$$eval('[data-testid="acc-groups"] .acc-row', rs => rs.filter(r => /\bAce\b/.test(r.querySelector('.acc-name')?.textContent || '')).map(r => r.dataset.person))
    log('    Ace rows', ace)
    const pid = ace[0]
    await page.click(`.acc-row[data-person="${pid}"] .acc-tap`); await sleep(500)
    log('    Ace\'s open row boxes', await page.$$eval(`.acc-row[data-person="${pid}"] input, .acc-row[data-person="${pid}"] select, .acc-row[data-person="${pid}"] button`, es => es.filter(e => e.offsetWidth).map(e => e.tagName + '#' + e.id + ':' + (e.value || e.textContent || '').trim().slice(0, 24))))
    await dbg(page, 'X6-ace-row')
  } finally { await browser.close() }
}

/* the Calendar opened from the Inputs page's gear (round three's road) — its own window, floating over every page */
async function openCalendar(page) {
  await page.click('#inGear')
  await page.waitForSelector('[data-testid="win-inputsset"]', { state: 'visible' })
  await page.click('[data-testid="iset-days"]')
  await page.waitForSelector('[data-testid="win-days"]', { state: 'visible' })
  await sleep(400)
}
async function X7() {
  const dev = DEVICES.desk
  log(`\n== X7 ${dev.name}: the Calendar's holidays, the years no leave period covers, the holiday form's calendar ==`)
  const { browser, page } = await newPage(dev, 'X7')
  try {
    await goPage(page, dev, 'inputs')
    await openCalendar(page)
    log('    windows', await winsShown(page))
    log('    calendar tabs', await page.$$eval('[data-testid^="days-tab-"]', bs => bs.map(b => b.dataset.testid + ':' + b.textContent.trim())))
    for (let i = 0; i < 3; i++) {
      const y = await page.textContent('[data-testid="hol-year"]').catch(() => null)
      const nc = await page.$eval('[data-testid="hol-nocover"]', e => e.innerText.replace(/\s+/g, ' ')).catch(() => '(covered)')
      log(`    holidays ${y}: ${nc}`)
      if (!(await vis(page, '[data-testid="hol-next"]'))) break
      await page.click('[data-testid="hol-next"]'); await sleep(300)
    }
    await dbg(page, 'X7-calendar')
    await page.click('[data-testid="hol-add"]')
    await page.waitForSelector('[data-testid="win-holiday"]', { state: 'visible' })
    log('    holiday form boxes', await page.$$eval('[data-testid="win-holiday"] input, [data-testid="win-holiday"] select, [data-testid="win-holiday"] button', es => es.filter(e => e.offsetWidth).map(e => (e.dataset.testid || e.id || e.tagName) + ':' + (e.getAttribute('aria-label') || e.textContent || e.value || '').trim().slice(0, 20)).slice(0, 40)))
    log('    windows', await winsShown(page))
    await dbg(page, 'X7-holiday-form')
    /* "Every Monday" opened over it: the Mon heading of the month */
    await setVal(page, '[data-testid="hol-name"]', 'Founders Day')
    await page.click('[data-testid="holcal-day-2026-12-21"]'); await sleep(300)
    await page.click('[data-testid="days-wd-0"]'); await sleep(600)
    log('    after the Mon heading: windows', await winsShown(page), 'holiday form', await vis(page, '[data-testid="win-holiday"]'), 'the note', await toast(page))
    await dbg(page, 'X7-every-monday')
  } finally { await browser.close() }
}

/* a leave period for January 2028 made on the Leave War ("+ New period"), so 2028 is covered only in part — the one way a
   holiday's form shows "Add a leave period for …" (the rest of 2028 uncovered) */
async function makeJan2028Period(page, dev) {
  await toLeaveWar(page, dev)
  await page.selectOption(T('war-picker'), { label: '+ New period' }); await sleep(600)
  await page.waitForSelector(T('war-sheet'), { state: 'visible' })
  const shown = await page.$eval(T('war-picker'), () => [...document.querySelectorAll('[data-testid^="war-day-"]')].filter(e => e.offsetWidth).map(e => e.dataset.testid.slice(8)).slice(0, 3))
  log('    the new period\'s calendar opens on', shown)
  for (let i = 0; i < 30 && !(await vis(page, T('war-day-2028-01-01'))); i++) { await page.click(T('war-next')); await sleep(150) }
  await page.click(T('war-day-2028-01-01')); await sleep(200)
  await page.click(T('war-day-2028-01-31')); await sleep(200)
  log('    picked', await page.textContent(T('war-selection')), '; name', await page.inputValue(T('war-name')))
  await page.click(T('war-create')); await sleep(900)
  log('    Create pressed; the note', await toast(page), '; the period list', await page.$$eval(T('war-picker') + ' option', os => os.map(o => o.textContent.trim())))
}
/* the Calendar's "Add a holiday", year 2028: a name and 14 Feb 2028, Save — refused for want of a period, kept waiting */
async function holidayWaiting2028(page) {
  for (let i = 0; i < 4 && (await page.textContent(T('hol-year'))).trim() !== '2028'; i++) { await page.click(T('hol-next')); await sleep(250) }
  await page.click(T('hol-add'))
  await page.waitForSelector(T('win-holiday'), { state: 'visible' })
  await setVal(page, T('hol-name'), 'Founders Day')
  for (let i = 0; i < 14 && !(await vis(page, T('holcal-day-2028-02-14'))); i++) { await page.click(T('holcal-next')); await sleep(150) }
  await page.click(T('holcal-day-2028-02-14')); await sleep(300)
  await page.click('[data-testid="win-holiday"] .hol-acts .abtn.primary'); await sleep(800)
  const s = { waiting: await page.$eval(T('hol-waiting'), e => e.textContent.trim()).catch(() => null), button: await page.$eval('[data-testid="hol-wait-period"], [data-testid="hol-wait-create"]', e => e.dataset.testid + ': ' + e.textContent.trim()).catch(() => null), err: await page.$eval(T('hol-err'), e => e.textContent.trim()).catch(() => null) }
  log('    the holiday saved: ', s)
  return s
}
async function X8() {
  const dev = DEVICES.desk
  log(`\n== X8 ${dev.name}: a January 2028 period; a 2028 holiday kept waiting; "Add a leave period for …" pressed alone ==`)
  const { browser, page } = await newPage(dev, 'X8')
  try {
    await makeJan2028Period(page, dev)
    await goPage(page, dev, 'inputs')
    await openCalendar(page)
    const s = await holidayWaiting2028(page)
    await dbg(page, 'X8-waiting')
    if (!/hol-wait-period/.test(s.button || '')) fail('no "Add a leave period for …"')
    await page.click(T('hol-wait-period')); await sleep(1200)
    log('    after the press: page', await onPage(page), '; windows', await winsShown(page), '; new period sheet', await vis(page, T('war-sheet')), await page.$eval(T('war-selection'), e => e.textContent).catch(() => null))
    await dbg(page, 'X8-after-press')
  } finally { await browser.close() }
}

/* Saber archives Hunter on 142's Users, then restores him — Hunter's next sign-in shows him "Welcome back" */
async function archiveRestoreHunter(page, dev) {
  await toUsers(page, dev)
  await page.click('.acc-row[data-person="prowler"] .acc-tap'); await sleep(500)
  await page.click('.acc-row[data-person="prowler"] #accEdArchive'); await sleep(900)
  log('    Archive pressed; the note', await toast(page))
  const fold = page.locator('text=/Archived/').first()
  if (!(await vis(page, '.acc-row[data-person="prowler"]'))) { await fold.click().catch(() => {}); await sleep(600) }
  await page.click('.acc-row[data-person="prowler"] .acc-tap'); await sleep(500)
  await page.click('.acc-row[data-person="prowler"] #accArRestore'); await sleep(900)
  log('    Restore pressed; the note', await toast(page))
}
async function X9() {
  const dev = DEVICES.desk
  log(`\n== X9 ${dev.name}: the welcome card ==`)
  const { browser, page } = await newPage(dev, 'X9')
  try {
    await archiveRestoreHunter(page, dev)
    await logOut(page, dev)
    await signInHere(page, dev, ['ad2', 'a2'])
    log('    Hunter: welcome card', await vis(page, '#welcomeBack'), await page.$eval('#welcomeBack', e => e.innerText.replace(/\s+/g, ' ')).catch(() => null), '; page', await onPage(page))
    await dbg(page, 'X9-welcome')
    await toUsers(page, dev)
    await page.click('#accAddOpen')
    await setVal(page, '#accAddCs', 'Bandit'); await setVal(page, '#accAddIni', 'BK')
    log('    on Users: welcome card', await vis(page, '#welcomeBack'), '; Check my quals', await under(page, '#welcomeCheck'))
    await dbg(page, 'X9-welcome-users')
    await page.click('#welcomeCheck'); await sleep(900)
    log('    Check my quals pressed: page', await onPage(page), '; welcome', await vis(page, '#welcomeBack'))
    await toUsers(page, dev)
    log('    back on Users:', await addState(page))
  } finally { await browser.close() }
}

/* Kestrel (149's admin, `ad9`) gives Hunter Plan of 149 — the placements round's staging */
async function kestrelGivesHunterPlan(page, dev) {
  await signInHere(page, dev, ['ad9', 'a9'])
  await toUsers(page, dev)
  await page.locator('.acc-jump, button, a').filter({ hasText: /^From other squadrons/ }).first().click().catch(async () => { await page.locator('text=From other squadrons').first().click() })
  await sleep(700)
  await page.locator('text=/142 · \\d+ people/').first().click(); await sleep(700)
  await page.click('.acc-row[data-person="prowler"] .acc-tap'); await sleep(500)
  await page.locator('.acc-row[data-person="prowler"] button:has-text("Plan")').click(); await sleep(300)
  await page.click('.acc-row[data-person="prowler"] #accEdSave'); await sleep(900)
  log('    Kestrel gave Hunter Plan of 149; the note', await toast(page))
  await logOut(page, dev)
}
async function X10() {
  const dev = DEVICES.desk
  log(`\n== X10 ${dev.name}: the Input window's "Back to the admin view" chip — can it be reached by presses? ==`)
  const { browser, page } = await newPage(dev, 'X10')
  try {
    await logOut(page, dev)
    await kestrelGivesHunterPlan(page, dev)
    await signInHere(page, dev, ['ad2', 'a2'])
    await openBarMenu(page)
    await page.locator('#sqnMenu .sqm-row[data-unit="u149"]').click(); await sleep(1500)
    log('    the bar reads', await sqnNum(page))
    await openInputWin(page, dev)
    await setVal(page, '#inpEditRmk', 'Dental check')
    log('    Input window open, one change; the badge', await under(page, '#roleBadge'), await page.textContent('#roleBadge'))
    await page.click('#roleBadge'); await sleep(1200)
    const s = { page: await onPage(page), badge: await page.textContent('#roleBadge').catch(() => null), card: await page.$eval('.askcard', e => e.innerText.replace(/\s+/g, ' ')).catch(() => null), window: await winsShown(page), dialog: await vis(page, '#inpEditPop:not([hidden])'), chip: await vis(page, T('inped-rolechip')), band: await vis(page, T('inped-moveband')), rmk: await page.inputValue('#inpEditRmk').catch(() => null), note: await toast(page) }
    log('    after the badge:', s)
    await dbg(page, 'X10-after-badge')
    if (s.card) {
      await page.click('.askcard .abtn.danger').catch(() => {}); await sleep(1200)
      const t = { page: await onPage(page), badge: await page.textContent('#roleBadge').catch(() => null), window: await winsShown(page), dialog: await vis(page, '#inpEditPop:not([hidden])'), chip: await vis(page, T('inped-rolechip')), band: await vis(page, T('inped-moveband')) }
      log('    after Discard:', t)
      await dbg(page, 'X10-after-discard')
    }
  } finally { await browser.close() }
}

/* the Inputs page's List, its range button, the admin's "Default window" opened, Weeks ahead and the Sunday tick changed */
async function openDefaultWindow(page, dev) {
  await goPage(page, dev, 'inputs')
  if (!(await vis(page, '#inRangePop'))) {
    if (await vis(page, T('inp-tab-list')) || true) {
      const list = page.locator('button:has-text("List")').first()
      if (await list.isVisible().catch(() => false)) { await list.click(); await sleep(600) }
    }
    const rb = await page.$('#inRangeBtn') ? '#inRangeBtn' : 'button[aria-controls="inRangePop"], .inrange-btn, button.inrange'
    log('    the range button:', rb, await page.$eval(rb, e => e.textContent.trim()).catch(() => null))
    await page.click(rb); await sleep(500)
  }
  await page.click('#inRangeEdit'); await sleep(400)
  const w0 = await page.inputValue('#inLookWeeks'), s0 = await page.isChecked('#inLookSun')
  await setVal(page, '#inLookWeeks', String(Number(w0) + 2))
  await page.click('#inLookSun'); await sleep(200)
  const s1 = await page.isChecked('#inLookSun')
  log(`    Default window: Weeks ahead ${w0} → ${await page.inputValue('#inLookWeeks')}; Sunday ${s0} → ${s1}`)
  return { weeks: `${w0} → ${Number(w0) + 2}`, sunday: `${s0 ? 'ticked' : 'not ticked'} → ${s1 ? 'ticked' : 'not ticked'}` }
}
/* Admin → Data's "Clear old clutter…": the period "A date range" picked, then a run of days on its calendar */
async function fillClutter(page, dev) {
  await goPage(page, dev, 'admin')
  await adminCat(page, 'Data')
  await pick(page, '#admWipeMode', 'A date range')
  const days = await page.$$eval('[data-testid^="admWipeRun-day-"], #admWipeRun [data-testid*="day-"]', ds => ds.filter(d => d.offsetWidth).map(d => d.dataset.testid).slice(0, 40))
  log('    its calendar days', days.slice(0, 5), '…', days.length)
  return days
}
async function X11() {
  const dev = DEVICES.desk
  log(`\n== X11 ${dev.name}: Default window; Data's clear forms; Quals' boxes; the badge with the Input window changed on 142; Every Friday ==`)
  const { browser, page } = await newPage(dev, 'X11')
  try {
    try {
      const d = await openDefaultWindow(page, dev)
      await dbg(page, 'X11-default-window')
      await page.click('#topnav a[data-page="quals"]'); await sleep(900)
      await goPage(page, dev, 'inputs')
      log('    back on Inputs: the range pop', await vis(page, '#inRangePop'), '; the editor', await vis(page, '#inLookWeeks'))
      fact('X11-default', d)
    } catch (e) { log('    default window: ' + e.message.split('\n')[0]); await dbg(page, 'X11-default-fail') }
    try {
      const days = await fillClutter(page, dev)
      await dbg(page, 'X11-data')
    } catch (e) { log('    data: ' + e.message.split('\n')[0]); await dbg(page, 'X11-data-fail') }
    await goPage(page, dev, 'quals')
    await page.click('#qEdit'); await sleep(500)
    log('    Quals in Edit: boxes', await page.$$eval('#page-quals input, #page-quals select, #page-quals textarea', es => es.filter(e => e.offsetWidth).map(e => e.tagName + '#' + e.id + ':' + (e.placeholder || e.value || '').slice(0, 20))))
    await dbg(page, 'X11-quals-edit')
    await page.click('#qEdit').catch(() => {}); await sleep(300)
    /* the badge with the Input window changed, on Saber's own 142 */
    await openInputWin(page, dev)
    await setVal(page, '#inpEditRmk', 'Dental check')
    await page.click('#roleBadge'); await sleep(1200)
    log('    Saber, the badge with the Input window changed on 142:', { page: await onPage(page), badge: await page.textContent('#roleBadge').catch(() => null), card: await page.$eval('.askcard', e => e.innerText.replace(/\s+/g, ' ')).catch(() => null), windows: await winsShown(page), dialog: await vis(page, '#inpEditPop:not([hidden])') })
    await dbg(page, 'X11-badge-142')
  } finally { await browser.close() }
}

/* ======================================================================================================= THE FLOWS */
/* a press read off the app as it is today, in its own browser — the fact a picture stands beside */
async function lineToday(page, sel) {
  await page.click(sel); await sleep(1200)
  return { page: await onPage(page), listOpen: await vis(page, '[data-testid="bell-list"]'), sheets: await winsShown(page), addPerson: (await addState(page)).form }
}

/* ---- row 5: a bell line of his own squadron that changes page, "Add a person" half typed on Admin → Users ---- */
/* Hunter files an LL for Saber on 17 Dec (the input line) and places an LL on Saber's 22 Dec (the Leave War line) */
async function linesForSaber(page, dev, kind) {
  await logOut(page, dev)
  await signInHere(page, dev, ['ad2', 'a2'])
  /* (each run makes only the line it draws: the phone's Leave War grid is not this drawing's) */
  if (kind === 'input') await hunterFilesInputForSaber(page, dev)
  else await hunterPlacesSabersLeave(page, dev)
  await logOut(page, dev)
  await signInHere(page, dev, ['ad', 'a'])
}
const LINE_KIND = {
  input: { find: l => /You were added/.test(l.text) && /17 Dec/.test(l.text), page: 'page-inputs', said: 'the input line ("LL · Thu 17 Dec · You were added · Hunter")' },
  leave: { find: l => /Your leave/.test(l.text) && /22 Dec/.test(l.text), page: 'page-leavewar', said: 'the Leave War line ("Your leave · Tue 22 Dec · LL added and approved · Hunter")' },
}
async function lineFlow(dev, kind, file, check) {
  log(`\n== R5 ${dev.name}: ${kind} line — ${check ? 'today, pressed' : 'the card'} ==`)
  const { browser, page } = await newPage(dev, `R5${kind}`)
  try {
    await linesForSaber(page, dev, kind)
    await openAdd(page, dev)
    await bellOpen(page)
    const lines = await bellLines(page)
    log('    the list:', lines)
    const ln = lines.find(LINE_KIND[kind].find)
    if (!ln) fail('no such line in his list')
    const sel = `[data-testid="${ln.id}"]`
    if (check) {
      const t = await lineToday(page, sel)
      log('    pressed today:', t)
      if (dev.name === 'desktop') await dbg(page, `R5-${kind}-today`)
      await toUsers(page, dev)
      t.addPersonAfterGoingBack = await addState(page)
      fact(`R5-${kind}-today-${dev.name}`, { line: ln.text, ...t })
      return
    }
    fact(`R5-${kind}-${dev.name}`, { line: ln.text, what: LINE_KIND[kind].said })
    if (dev.name === 'desktop') await page.hover(sel).catch(() => {})
    await pressedLook(page, sel)
    await addKept(page)
    await card(page, sel, 'Add a person', '.bell-list')
    if (dev.name === 'desktop') { await keysOnKeep(page); await page.mouse.move(700, 860) }
    await measure(page, `R5-${kind}-${dev.name}`, sel)
    await shot(page, file, ['#notifyBell', '[data-testid="bell-list"]', '.g1-card'],
      `A bell line of his own squadron (${kind === 'input' ? 'an input filed for him' : 'his leave on the Leave War'}) pressed with "Add a person" half typed. The card hangs from the line; the bell's list stays open under it.`)
  } finally { await browser.close() }
}
async function R5() {
  await lineFlow(DEVICES.desk, 'input', null, true)
  await lineFlow(DEVICES.desk, 'leave', null, true)
  await lineFlow(DEVICES.desk, 'input', '01-bell-input-line-desktop')
  await lineFlow(DEVICES.phone, 'input', '01-bell-input-line-phone')
  await lineFlow(DEVICES.desk, 'leave', '02-bell-leave-war-line-desktop')
}

/* ---- row 6: a bell line about another man of 142 while Admin → Users is shown, Ace's row open, two boxes changed ---- */
async function aceRowTwoBoxes(page) {
  const R = '.acc-row[data-person="dj"]'
  if (!(await vis(page, `${R} #accGiveName`))) { await page.click(`${R} .acc-tap`); await sleep(500) }
  await setVal(page, `${R} #accGiveName`, 'ace')
  const role = await page.$eval(`${R} #accGiveRole`, s => [...s.options].find(o => !o.selected && !o.disabled)?.textContent.trim())
  await pick(page, `${R} #accGiveRole`, role)
  return { head: await page.$eval(`${R} .acc-name`, e => e.textContent.trim()), signIn: 'ace', role }
}
async function R6() {
  const dev = DEVICES.desk
  for (const check of [true, false]) {
    log(`\n== R6 ${dev.name}: a line about Kestrel (Plan of 142) with Ace's row open — ${check ? 'today, pressed' : 'the card'} ==`)
    const { browser, page } = await newPage(dev, 'R6')
    try {
      await logOut(page, dev)
      await signInHere(page, dev, ['ad2', 'a2'])
      await hunterGivesKestrelPlan(page, dev)
      await logOut(page, dev)
      await signInHere(page, dev, ['ad', 'a'])
      await toUsers(page, dev)
      const ace = await aceRowTwoBoxes(page)
      log('    Ace\'s row:', ace)
      await bellOpen(page)
      const lines = await bellLines(page)
      const ln = lines.find(l => /Kestrel/.test(l.text) && /Plan of 142/.test(l.text))
      if (!ln) fail('no Plan line about Kestrel')
      const sel = `[data-testid="${ln.id}"]`
      if (check) {
        const t = await lineToday(page, sel)
        const R = '.acc-row[data-person="dj"]'
        t.aceRow = { open: await vis(page, `${R} #accGiveName`), signIn: await page.inputValue(`${R} #accGiveName`).catch(() => null) }
        t.kestrelRow = await page.$eval('.acc-row[data-person="kes9"]', r => ({ shown: r.getBoundingClientRect().height > 0, cls: r.className })).catch(() => null)
        t.note = await toast(page)
        log('    pressed today:', t)
        await dbg(page, 'R6-today')
        fact('R6-today', { line: ln.text, ...t })
        continue
      }
      fact('R6', { line: ln.text, aceRow: ace })
      await page.hover(sel).catch(() => {})
      await pressedLook(page, sel)
      await card(page, sel, ace.head, '.bell-list')
      await keysOnKeep(page); await page.mouse.move(700, 860)
      await measure(page, 'R6-plan-line-ace-row-desktop', sel)
      await shot(page, '03-bell-line-ace-row-desktop', ['#notifyBell', '[data-testid="bell-list"]', '.g1-card', '.acc-row[data-person="dj"]'],
        'A bell line about Kestrel (given Plan of 142) pressed while Ace\'s row is open on Admin → Users with two boxes changed. The card hangs from the line; its grey line names Ace.')
    } finally { await browser.close() }
  }
}

/* ---- row 8: the welcome card's "Check my quals" — Hunter, archived and restored by Saber, signs in again ---- */
async function R8() {
  const dev = DEVICES.desk
  log(`\n== R8 ${dev.name}: "Check my quals" with "Add a person" half typed ==`)
  const { browser, page } = await newPage(dev, 'R8')
  try {
    await archiveRestoreHunter(page, dev)
    await logOut(page, dev)
    await signInHere(page, dev, ['ad2', 'a2'])
    await openAdd(page, dev)
    const w = await page.$eval('#welcomeBack', e => e.innerText.replace(/\s+/g, ' ').trim())
    log('    the welcome card reads', w, '; Check my quals', await under(page, '#welcomeCheck'))
    fact('R8', { signedIn: 'Hunter (ad2), archived and restored by Saber', welcome: w })
    await page.hover('#welcomeCheck')
    await addKept(page)
    await card(page, '#welcomeCheck', 'Add a person', null, { minZ: 70 })
    await keysOnKeep(page); await page.mouse.move(700, 860)
    await measure(page, 'R8-check-my-quals-desktop', '#welcomeCheck')
    await shot(page, '04-welcome-check-quals-desktop', ['#welcomeBack > span', '#welcomeLater', '.g1-card', '#accAddBlock'],
      '"Check my quals" on the welcome card pressed with "Add a person" half typed. The card hangs from the button.')
  } finally { await browser.close() }
}

/* ---- row 9: the Calendar's "Add a leave period for …", "Add a person" half typed under it; and the holiday form alone ---- */
async function R9() {
  const dev = DEVICES.desk
  for (const res of ['alone', 'card']) {
    log(`\n== R9 ${dev.name}: "Add a leave period for …" — ${res} ==`)
    const { browser, page } = await newPage(dev, 'R9' + res)
    try {
      await makeJan2028Period(page, dev)
      await goPage(page, dev, 'inputs')
      await openCalendar(page)
      const s = await holidayWaiting2028(page)
      if (!/hol-wait-period/.test(s.button || '')) fail('no "Add a leave period for …"')
      const at = T('hol-wait-period')
      if (res === 'alone') {
        await page.hover(at); await pressed(page, at)
        await shot(page, '05b-add-leave-period-alone-before-desktop', null)
        await page.evaluate(() => document.querySelectorAll('.g1-pressed').forEach(e => e.classList.remove('g1-pressed')))
        await page.click(at); await sleep(1400)
        const t = { page: await onPage(page), windows: await winsShown(page), holidayKept: await page.inputValue(T('hol-name')).catch(() => null), newPeriodSheet: await vis(page, T('war-sheet')), its: await page.$eval(T('war-selection'), e => e.textContent).catch(() => null), card: await vis(page, '.askcard') }
        log('    pressed:', t)
        fact('R9-alone', { button: s.button, ...t })
        await page.mouse.move(700, 860)
        await shot(page, '05b-add-leave-period-alone-desktop', ['[data-testid="win-days"] .win-bar', T('win-holiday'), T('war-sheet')],
          'The holiday form alone (nothing else half typed): "Add a leave period for …" goes straight to the Leave War\'s new period, 1 Feb – 31 Dec 28. No question. The Calendar and the holiday form stay open.')
        fs.unlinkSync(path.join(OUT, '05b-add-leave-period-alone-before-desktop.png'))
        continue
      }
      /* the Calendar floats over every page: Admin → Users, "Add a person" half typed, the holiday form still waiting */
      await openAdd(page, dev)
      /* (the button sits under the form's sticky foot until the form is scrolled to it, as a person scrolls to read it) */
      await page.$eval(at, e => e.scrollIntoView({ block: 'center' })); await sleep(300)
      const st = { windows: await winsShown(page), waiting: await vis(page, at), name: await page.inputValue(T('hol-name')), button: await page.textContent(at), free: await under(page, at) }
      log('    over Admin → Users:', st)
      if (!st.waiting || st.free !== 'free') fail('the button cannot be pressed over Users')
      fact('R9', st)
      await page.hover(at)
      await addKept(page)
      await card(page, at, 'Add a person', null, { minZ: 420 })
      await keysOnKeep(page); await page.mouse.move(700, 860)
      await measure(page, 'R9-add-leave-period-desktop', at)
      await shot(page, '05-add-leave-period-desktop', [T('win-holiday'), '.g1-card', '#accAddBlock'],
        '"Add a leave period for 1 Feb – 31 Dec…" pressed in the holiday form, which floats over Admin → Users; "Add a person" is half typed there, under the Calendar. The card hangs from the button and names "Add a person" only: the holiday form stays open across pages.')
    } finally { await browser.close() }
  }
}

/* ---- row 8, today: "Check my quals" pressed with "Add a person" half typed (its own browser) ---- */
async function R8today() {
  const dev = DEVICES.desk
  log(`\n== R8today ${dev.name}: "Check my quals" pressed today ==`)
  const { browser, page } = await newPage(dev, 'R8today')
  try {
    await archiveRestoreHunter(page, dev)
    await logOut(page, dev)
    await signInHere(page, dev, ['ad2', 'a2'])
    await openAdd(page, dev)
    await page.click('#welcomeCheck'); await sleep(1000)
    const t = { page: await onPage(page), welcome: await vis(page, '#welcomeBack'), note: await toast(page) }
    await toUsers(page, dev)
    t.addPersonAfterGoingBack = await addState(page)
    log('    pressed today:', t)
    fact('R8-today', t)
  } finally { await browser.close() }
}

/* ---- Q1: "Add a holiday" half typed, then a weekday's heading in the Calendar ("Every Friday": Monday's heading lies under
   the holiday form on a desktop) ---- */
async function Q1() {
  const dev = DEVICES.desk
  const wd = T('days-wd-4')
  for (const res of ['today', 'card']) {
    log(`\n== Q1 ${dev.name}: "Add a holiday" half typed, then "Every Friday" — ${res} ==`)
    const { browser, page } = await newPage(dev, 'Q1' + res)
    try {
      await goPage(page, dev, 'inputs')
      await openHoliday(page)
      const s = { name: await page.inputValue(T('hol-name')), dates: await page.$eval(T('hol-dates'), e => [e.dataset.from, e.dataset.to]), mon: await under(page, T('days-wd-0')), fri: await under(page, wd), friLabel: await page.getAttribute(wd, 'aria-label') }
      log('    the holiday form:', s)
      if (s.fri !== 'free') fail('Friday\'s heading cannot be pressed')
      if (res === 'today') {
        await pressed(page, wd)
        await page.hover(wd)
        await shot(page, '06a-holiday-then-every-friday-before-desktop', [T('win-holiday') + ' .win-bar', T('hol-name'), T('hol-dates'), wd],
          'Today, before: "Add a holiday" half typed (Founders Day, 21 Dec); Friday\'s heading about to be pressed (dashed).')
        await page.evaluate(() => document.querySelectorAll('.g1-pressed').forEach(e => e.classList.remove('g1-pressed')))
        await page.click(wd); await sleep(800)
        const t = { windows: await winsShown(page), holidayForm: await vis(page, T('win-holiday')), nameBoxLeft: !!(await page.$(T('hol-name'))), everyTitle: await page.$eval(T('win-every') + ' .win-ttl', e => e.textContent.trim()).catch(() => null), note: await toast(page) }
        log('    pressed today:', t)
        await page.click(T('hol-add')).catch(() => {}); await sleep(600)
        t.addAgainName = await page.inputValue(T('hol-name')).catch(() => null)
        t.addAgainFrom = await page.$eval(T('hol-dates'), e => e.dataset.from).catch(() => null)
        log('    "+ Add" pressed again: the name box reads', t.addAgainName, '; dates', t.addAgainFrom)
        fact('Q1-today', { ...s, afterPress: t })
        await page.click(wd); await sleep(800)
        await page.mouse.move(1300, 860)
        await shot(page, '06b-holiday-then-every-friday-today-desktop', [T('win-every'), wd],
          'Today, after: "Every Friday" opens in the holiday form\'s place. "Founders Day" and 21 Dec are gone, and nothing is said.')
        continue
      }
      fact('Q1', s)
      await page.hover(wd)
      await pressed(page, wd)
      await card(page, wd, 'Add a holiday', null, { minZ: 420 })
      await keysOnKeep(page); await page.mouse.move(1300, 860)
      await measure(page, 'Q1-every-friday-desktop', wd)
      await shot(page, '06-holiday-then-every-friday-desktop', [T('win-holiday') + ' .win-bar', T('hol-name'), wd, '.g1-card'],
        'A: Friday\'s heading pressed with "Add a holiday" half typed. The question hangs from the heading; its grey line names "Add a holiday".')
    } finally { await browser.close() }
  }
}

/* ---- Q2: the Inputs page's "Default window" changed (Weeks ahead, the Sunday tick), then the Quals tab ---- */
async function Q2() {
  const dev = DEVICES.desk
  const tab = '#topnav a[data-page="quals"]'
  for (const res of ['today', 'card']) {
    log(`\n== Q2 ${dev.name}: "Default window" changed, then Quals — ${res} ==`)
    const { browser, page } = await newPage(dev, 'Q2' + res)
    try {
      const range0 = await (async () => { await goPage(page, dev, 'inputs'); const l = page.locator('#page-inputs button:has-text("List")').first(); if (await l.isVisible().catch(() => false)) { await l.click(); await sleep(500) } return page.textContent('#inRangeBtn') })()
      const d = await openDefaultWindow(page, dev)
      d.rangeBefore = range0.trim()
      if (res === 'today') {
        await page.mouse.move(1300, 860)
        await shot(page, '07a-default-window-before-desktop', ['#inRangeBtn', '#inRangePop'],
          'Today, before: the Inputs page\'s "Default window" opened by Saber (admin): Weeks ahead 2 → 4, "run to that week\'s Sunday" ticked, not saved.')
        await page.click(tab); await sleep(900)
        const t = { page: await onPage(page), note: await toast(page) }
        await goPage(page, dev, 'inputs')
        t.rangeAfter = (await page.textContent('#inRangeBtn')).trim()
        t.editorOpen = await vis(page, '#inLookWeeks')
        await page.click('#inRangeBtn'); await sleep(400)
        t.defaultButton = await page.$eval('#inRangeDef', e => e.textContent.trim()).catch(() => null)
        t.pencil = await vis(page, '#inRangeEdit')
        log('    pressed today:', t)
        fact('Q2-today', { ...d, afterPress: t })
        await page.mouse.move(1300, 860)
        await shot(page, '07b-default-window-today-desktop', ['#inRangeBtn', '#inRangePop'],
          'Today, after Quals and back: the window reads as before, its quick button the old setting. The two changes are gone, and nothing was said.')
        continue
      }
      fact('Q2', d)
      await page.hover(tab)
      await card(page, tab, 'Default window')
      await keysOnKeep(page); await page.mouse.move(1300, 860)
      await measure(page, 'Q2-default-window-quals-tab-desktop', tab)
      await shot(page, '07-default-window-page-tab-desktop', [tab, '.g1-card', '#inRangePop'],
        'The Quals tab pressed with the Inputs page\'s "Default window" changed (Weeks ahead, the Sunday tick). The question hangs from the tab; its grey line names "Default window".')
    } finally { await browser.close() }
  }
}

/* ---- Q3: Admin → Data's "Clear old clutter…", "A date range" picked and 1–4 Dec picked, then the Inputs tab ---- */
async function Q3() {
  const dev = DEVICES.desk
  const tab = '#topnav a[data-page="inputs"]'
  for (const res of ['today', 'card']) {
    log(`\n== Q3 ${dev.name}: "Clear old clutter…" filled, then Inputs — ${res} ==`)
    const { browser, page } = await newPage(dev, 'Q3' + res)
    try {
      await fillClutter(page, dev)
      await page.click(T('admWipeRun-day-2026-12-01')); await sleep(200)
      await page.click(T('admWipeRun-day-2026-12-04')); await sleep(300)
      const s = { period: await page.$eval('#admWipeMode', e => e.options[e.selectedIndex].textContent.trim()), dates: await page.$eval('#admWipeRun', e => [e.dataset.from, e.dataset.to]), said: await page.$eval('#admWipeRun', e => e.innerText.split('\n').pop().trim()), button: (await page.textContent('#admWipe')).trim() }
      log('    the clear form:', s)
      if (res === 'today') {
        await page.click(tab); await sleep(900)
        const t = { page: await onPage(page), note: await toast(page) }
        await goPage(page, dev, 'admin')
        if (!(await vis(page, '#admWipeMode'))) await adminCat(page, 'Data')
        t.periodAfter = await page.$eval('#admWipeMode', e => e.options[e.selectedIndex].textContent.trim())
        t.datesAfter = await page.$eval('#admWipeDate', e => e.value || e.textContent.trim()).catch(() => null)
        log('    pressed today:', t)
        fact('Q3-today', { ...s, afterPress: t })
        await page.mouse.move(1300, 860)
        await shot(page, '08b-clear-old-clutter-today-desktop', ['#admData .adm-sub', '#admWipeMode', '#admWipe'],
          'Today, after Inputs and back: "Clear old clutter…" is as it opens, "Anything older than a date". The period and the days picked are gone, and nothing was said.')
        continue
      }
      fact('Q3', s)
      await page.hover(tab)
      await card(page, tab, 'Clear old clutter')
      await keysOnKeep(page); await page.mouse.move(1300, 860)
      await measure(page, 'Q3-clear-old-clutter-inputs-tab-desktop', tab)
      await shot(page, '08-clear-old-clutter-page-tab-desktop', [tab, '.g1-card', '#admWipeMode', '#admWipeRun'],
        'The Inputs tab pressed with Admin → Data\'s "Clear old clutter…" filled in ("A date range", 1–4 Dec picked). The question hangs from the tab; its grey line names "Clear old clutter".')
    } finally { await browser.close() }
  }
}

/* ---- the Input window's "Back to the admin view" chip: can a person reach it? (no card drawn — see the README) ---- */
async function CHIP() {
  const dev = DEVICES.desk
  log(`\n== CHIP ${dev.name}: the way to the chip, pressed ==`)
  const { browser, page } = await newPage(dev, 'CHIP')
  try {
    await logOut(page, dev)
    await kestrelGivesHunterPlan(page, dev)
    await signInHere(page, dev, ['ad2', 'a2'])
    await openBarMenu(page)
    await page.locator('#sqnMenu .sqm-row[data-unit="u149"]').click(); await sleep(1500)
    const bar = await sqnNum(page)
    await openInputWin(page, dev)
    await setVal(page, '#inpEditRmk', 'Dental check')
    const before = { bar, badge: (await page.textContent('#roleBadge')).trim(), window: await winsShown(page) }
    await page.click('#roleBadge'); await sleep(1200)
    const after = { page: await onPage(page), badge: (await page.textContent('#roleBadge').catch(() => '')).trim(), card: await vis(page, '.askcard'), windows: await winsShown(page), dialog: await vis(page, '#inpEditPop:not([hidden])'), chip: await vis(page, T('inped-rolechip')), note: await toast(page) }
    log('    Hunter on 149, the Input window changed, the name badge:', before, '→', after)
    fact('CHIP-hunter-149', { staged: 'Kestrel gave Hunter Plan of 149; Hunter picked 149, opened a new input on the Inputs calendar, typed "Dental check", pressed his name badge', before, after })
    await dbg(page, 'CHIP-after-badge')
  } finally { await browser.close() }
}
/* ---- the same press on Saber's own 142 — a fault seen on the way (reported, nothing fixed) ---- */
async function BADGE() {
  const dev = DEVICES.desk
  log(`\n== BADGE ${dev.name}: the name badge with the Input window changed, 142 ==`)
  const { browser, page } = await newPage(dev, 'BADGE')
  try {
    await openInputWin(page, dev)
    await setVal(page, '#inpEditRmk', 'Dental check')
    await pick(page, '#inpEditType', await page.$eval('#inpEditType', s => [...s.options].find(o => o.value === 'LL')?.textContent.trim()))
    const before = { badge: (await page.textContent('#roleBadge')).trim(), window: await winsShown(page), title: await page.$eval('[data-testid="win-inputedit"] .win-ttl', e => e.textContent.trim()) }
    await page.click('#roleBadge'); await sleep(1200)
    const after = { page: await onPage(page), badge: (await page.textContent('#roleBadge').catch(() => '')).trim(), card: await vis(page, '.askcard'), windows: await winsShown(page), note: await toast(page) }
    await page.click('#roleBadge'); await sleep(1200)
    after.backInAdmin = { badge: (await page.textContent('#roleBadge').catch(() => '')).trim(), windows: await winsShown(page) }
    log('    Saber, the Input window changed (two boxes), the badge:', before, '→', after)
    fact('BADGE-saber-142', { before, after })
    await dbg(page, 'BADGE-after')
  } finally { await browser.close() }
}
/* ---- Quals: which boxes a person can type in (row 10) ---- */
async function QUALS() {
  const dev = DEVICES.desk
  log(`\n== QUALS ${dev.name}: the boxes on Quals ==`)
  const { browser, page } = await newPage(dev, 'QUALS')
  try {
    await goPage(page, dev, 'quals')
    const off = await page.$$eval('#page-quals input, #page-quals select, #page-quals textarea', es => es.filter(e => e.offsetWidth).map(e => e.id || e.className || e.tagName))
    await page.click('#qEdit'); await sleep(500)
    const on = await page.evaluate(() => {
      const es = [...document.querySelectorAll('#page-quals input, #page-quals select, #page-quals textarea')].filter(e => e.offsetWidth)
      const row = es.filter(e => e.closest('tr')).length
      return { outsideTheTable: es.filter(e => !e.closest('tr')).map(e => e.id || e.className), inTheTable: row, newQual: !!document.querySelector('#qNewQual') && document.querySelector('#qNewQual').offsetWidth > 0 }
    })
    log('    Quals: view', off, '; Edit', on)
    fact('QUALS', { view: off, edit: on, read: 'the new qualification counts as one box (ui/QualsPage.tsx, boxes: 1); Edit quals saves each change as it is made (ui/guard.ts, the qedit row: "a mode … every change saved as made") — read from the code, not pressed' })
    await dbg(page, 'QUALS-edit')
  } finally { await browser.close() }
}

/* ---- row 5's SANS reminder: can it be made for Saber? (no card drawn — see the README) ---- */
async function SANS() {
  const dev = DEVICES.desk
  log(`\n== SANS ${dev.name}: SANS ticked for Saber; his bell ==`)
  const { browser, page } = await newPage(dev, 'SANS', ['ad2', 'a2'])
  try {
    await goPage(page, dev, 'editsched')
    const week = await page.$$eval('#eWeek .day .dt', ds => ds.slice(0, 7).map(d => d.textContent.trim()))
    await hunterTicksSabersSans(page, dev)
    await logOut(page, dev)
    await signInHere(page, dev, ['ad', 'a'])
    const lit = await page.$eval('#notifyBell', b => b.classList.contains('on'))
    await bellOpen(page)
    const lines = await bellLines(page)
    log('    the week on Edit Schedule', week, '; Saber\'s bell lit', lit, '; lines', lines)
    fact('SANS', { weekOnEditSchedule: week, today: new Date().toISOString().slice(0, 10), sabersBell: { lit, lines }, read: 'the reminder lists only days from today on which he sits in a flying seat or a sim with nothing filed (leavewar/sansunfiled.ts unfiledNow) — today is the clock\'s, 8 Dec 26 (leavewar/engine/period.ts localToday); the one week planned is 13–19 Jul 26 (its "Today" mark is the demo week\'s own) and no week from 8 Dec is planned, so there are none' })
  } finally { await browser.close() }
}

/* ============================================================================ ROUND FOUR'S SECOND PART (the same night) */
/* Bandit added on 142's Users and given a sign-in ("bandit") — round three's staging, copied; returns his id. The sign-in
   given is the step the top bar's Undo would take back. */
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
/* his row open again, the sign-in and the role changed (two boxes) — round three's */
async function banditRowTwoBoxes(page, pid) {
  const R = `.acc-row[data-person="${pid}"]`
  if (!(await vis(page, `${R} #accEdName`))) { await page.click(`${R} .acc-tap`); await sleep(400) }
  await setVal(page, `${R} #accEdName`, 'bandit.k')
  const role = await page.$eval(`${R} #accEdRole`, s => [...s.options].find(o => !o.selected)?.textContent.trim())
  await pick(page, `${R} #accEdRole`, role)
  return { head: await page.$eval(`${R} .acc-name`, e => e.textContent.trim()), role }
}
/* the grey note as it stands on screen: its words and its box */
const noteRead = page => page.evaluate(() => {
  const t = document.querySelector('#toastEl'); if (!t) return null
  const r = t.getBoundingClientRect(), cs = getComputedStyle(t)
  return { text: t.textContent.trim(), shown: r.width > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05, box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], cls: t.className }
})

/* ---- U: "No second note after Discard at an Undo" — today (the note shows) and as ruled (no note) ---- */
async function U() {
  const dev = DEVICES.desk
  for (const res of ['today', 'ruled']) {
    log(`\n== U ${dev.name}: Undo with Bandit's row open, two boxes changed — ${res} ==`)
    const { browser, page } = await newPage(dev, 'U' + res)
    try {
      const pid = await banditWithSignIn(page, dev)
      const R = `.acc-row[data-person="${pid}"]`
      /* (the note of the sign-in given gone by itself first, so the only note on screen after Undo is Undo's) */
      for (let i = 0; i < 40 && (await noteRead(page))?.shown; i++) await sleep(250)
      const row = await banditRowTwoBoxes(page, pid)
      const u = await undoRead(page)
      const before = { rowHead: row.head, signIn: await page.inputValue(`${R} #accEdName`), role: row.role, undo: u, undoFree: await under(page, '#undoBtn'), note: await noteRead(page) }
      log('    before Undo:', before)
      if (u.disabled || before.undoFree !== 'free') fail('Undo cannot be pressed')
      await page.hover('#undoBtn')
      await page.mouse.click(...(await centre(page, '#undoBtn')))
      await sleep(500)
      const after = { rowOpen: await vis(page, `${R} #accEdName`), rowShown: await vis(page, R), signInNow: await page.$eval(`${R} .acc-name`, e => e.closest('.acc-row').innerText.replace(/\s+/g, ' ').slice(0, 120)).catch(() => null), question: await vis(page, '.askcard'), note: await noteRead(page), redo: await undoRead(page, '#redoBtn') }
      log('    Undo pressed (today: no question yet — the guard at Undo is not built):', after)
      if (after.rowOpen) fail('the row did not close')
      if (!after.note || !after.note.shown) fail('no grey note after Undo')
      if (res === 'today') {
        fact('U-today', { staged: 'Saber (admin) added Bandit (pilot) on 142\'s Admin → Users and gave him the sign-in "bandit" (the step Undo takes back); his row opened again, sign-in "bandit" → "bandit.k" and the role changed; Undo on the top bar pressed', before, after })
        await pressed(page, '#undoBtn')
        await page.mouse.move(1300, 860)
        const cap = `Today: Undo pressed with Bandit's row open, his sign-in and role changed. The step is taken back, the row closes and a note at the screen's foot says "${after.note.text}"`
        await shot(page, '09a-undo-note-today-desktop', [R, '#toastEl'], cap)
        continue
      }
      /* AS RULED: the same moment after "Discard" on the card — the row closed, the step taken back, and no grey note. The
         note's element is hidden in this picture only (the drawing's; nothing here is built), its place marked dashed. */
      const place = after.note.box
      await page.evaluate(b => {
        const t = document.querySelector('#toastEl'); t.style.setProperty('visibility', 'hidden', 'important')
        const d = document.createElement('div'); d.className = 'g1-nonote'
        Object.assign(d.style, { position: 'fixed', left: b[0] + 'px', top: b[1] + 'px', width: b[2] + 'px', height: b[3] + 'px', border: '2px dashed #ff2d95', borderRadius: '10px', boxSizing: 'border-box', zIndex: 2000, pointerEvents: 'none', background: 'rgba(14,17,21,.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', font: "600 12px/1.2 system-ui,-apple-system,'Segoe UI',sans-serif", color: '#ff8cc6' })
        d.textContent = 'No note here'
        document.body.appendChild(d)
      }, place)
      fact('U-ruled', { drawn: 'the same moment after Discard on the card: the row closed, the step taken back; the grey note hidden in the picture only, its place marked dashed ("No note here")', noteHidden: after.note.text, noteBox: place })
      await page.mouse.move(1300, 860)
      await shot(page, '09b-undo-no-note-ruled-desktop', [R, '.g1-nonote'],
        'As ruled: the same Undo, after "Discard" on the question. The step is taken back and the row closes, and no note shows: he has just chosen to discard.')
    } finally { await browser.close() }
  }
}

/* ---- LW: the Leave War's events window's own Undo, Cinch's picked days half typed — is the picked-days panel still open? ---- */
async function LW() {
  const dev = DEVICES.desk
  log(`\n== LW ${dev.name}: Cinch's 14–16 Dec picked and typed, then the war's settings → Events, a delete, the note's Undo ==`)
  const { browser, page } = await newPage(dev, 'LW')
  try {
    await toLeaveWar(page, dev)
    if (!(await dragDays(page, 'snap', '2026-12-14', '2026-12-16'))) fail('no panel for the days dragged')
    const head = await page.$eval(T('select-sheet') + ' .bidsheet-hd', e => e.innerText.replace(/\s+/g, ' ').trim())
    await setVal(page, T('sel-remarks'), 'Family trip')
    await press(page, dev, T('sel-portion-am'))
    const am = await page.$eval(T('sel-portion-am'), b => b.getAttribute('aria-pressed'))
    log(`    the panel "${head}"; Remarks "Family trip"; AM pressed: ${am}`)
    if (am !== 'true') fail('AM did not take')
    const gear = { free: await under(page, T('settings-open')) }
    log('    the war\'s gear:', gear)
    await press(page, dev, T('settings-open')); await sleep(500)
    const s1 = { panel: await vis(page, T('select-sheet')), remarks: await page.inputValue(T('sel-remarks')).catch(() => null), sheets: await page.$$eval('.bidsheet, [data-testid$="-sheet"]', es => es.filter(e => e.getBoundingClientRect().width).map(e => e.dataset.testid || e.className.split(' ')[0])), question: await vis(page, '.askcard'), note: await toast(page) }
    log('    after the gear:', s1)
    await dbg(page, 'LW-after-gear')
    if (!(await vis(page, T('settings-events')))) { fact('LW', { panelHead: head, afterGear: s1, reached: false }); fail('no "Events…" after the gear') }
    await press(page, dev, T('settings-events')); await sleep(700)
    const s2 = { panel: await vis(page, T('select-sheet')), remarks: await page.inputValue(T('sel-remarks')).catch(() => null), events: await vis(page, T('events-sheet')), sheets: await page.$$eval('.bidsheet, [data-testid$="-sheet"]', es => es.filter(e => e.getBoundingClientRect().width).map(e => e.dataset.testid || e.className.split(' ')[0])), question: await vis(page, '.askcard'), note: await toast(page) }
    log('    after "Events…":', s2)
    await dbg(page, 'LW-after-events')
    const x = await page.$$eval('[data-testid^="evdel-"]', es => es.filter(e => e.getBoundingClientRect().width).map(e => e.dataset.testid))
    log('    the events\' ✕:', x.slice(0, 6), x.length)
    if (!x.length) fail('no event to delete')
    const del = T(x[0])
    const evName = await page.$eval(T('evline-' + x[0].slice(6)), e => e.innerText.replace(/\s+/g, ' ').trim()).catch(() => null)
    await press(page, dev, del); await sleep(300)
    const asked = await page.$eval(T('evkind-' + x[0].slice(6)), e => e.textContent.trim()).catch(() => null)
    await press(page, dev, del); await sleep(600)
    const s3 = { deleted: evName, askedFirst: asked, undoNote: await page.$eval(T('events-undo-note'), e => e.innerText.replace(/\s+/g, ' ').trim()).catch(() => null), undoFree: await under(page, T('events-undo')), panel: await vis(page, T('select-sheet')), remarks: await page.inputValue(T('sel-remarks')).catch(() => null), am: await page.$eval(T('sel-portion-am'), b => b.getAttribute('aria-pressed')).catch(() => null), events: await vis(page, T('events-sheet')), sheets: await page.$$eval('.bidsheet, [data-testid$="-sheet"]', es => es.filter(e => e.getBoundingClientRect().width).map(e => { const r = e.getBoundingClientRect(); return [e.dataset.testid || e.className.split(' ')[0], Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), getComputedStyle(e).zIndex] })), topUndo: await undoRead(page) }
    log('    after the delete:', s3)
    await dbg(page, 'LW-after-delete')
    /* where the note stands, and what is over its Undo — read three times (a note that slides in is read once settled) */
    for (const wait of [0, 600, 1500]) {
      await sleep(wait)
      s3['noteAt' + wait] = await page.evaluate(() => {
        const n = document.querySelector('[data-testid="events-undo-note"]'), b = document.querySelector('[data-testid="events-undo"]')
        if (!n || !b) return 'no note'
        const r = n.getBoundingClientRect(), br = b.getBoundingClientRect(), cs = getComputedStyle(n)
        const stack = document.elementsFromPoint(br.left + br.width / 2, br.top + br.height / 2).slice(0, 5).map(e => (e.dataset.testid || e.className.toString().split(' ')[0] || e.tagName))
        const anc = []; for (let e = n.parentElement; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.transform !== 'none' || s.overflow !== 'visible' || s.zIndex !== 'auto') anc.push([e.dataset.testid || e.className.toString().split(' ')[0], s.transform !== 'none' ? 'transform' : '', s.overflow, s.zIndex]) }
        return { note: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], undo: [Math.round(br.left), Math.round(br.top), Math.round(br.width), Math.round(br.height)], opacity: cs.opacity, z: cs.zIndex, position: cs.position, stack, ancestors: anc }
      })
      log(`    the note after ${wait} more ms:`, s3['noteAt' + wait])
    }
    s3.undoFree = await under(page, T('events-undo'))
    await dbg(page, 'LW-note-settled')
    fact('LW', { staged: 'Saber (admin) on the Leave War dragged Cinch\'s 14–16 Dec, typed "Family trip" in Remarks and pressed AM; then the war\'s gear, "Events…", an event\'s ✕ twice (deleted), the note\'s Undo', panelHead: head, afterGear: s1, afterEvents: s2, afterDelete: s3 })
    if (!s3.undoNote) fail('no note after the delete')
    if (!s3.panel) { log('    THE PICKED-DAYS PANEL IS GONE by the time the note\'s Undo shows: no card is drawn (it would never ask)'); return }
    const at = T('events-undo')
    /* LOOKED LIKE A FAULT (reported, nothing fixed): with the picked-days panel open, the events window is raised over the
       floating windows (layer 481 — Sheet.tsx: a blocking sheet is raised while a non-blocking one is open) and the note,
       at the screen's foot on layer 420, stands under it — its Undo neither seen nor pressable by a pointer. The fact
       picture first (no card), then the note lifted over the window IN THE PICTURE ONLY, so the card can hang from it. */
    if (s3.undoFree !== 'free') {
      fact('LW-note-hidden', { undoFree: s3.undoFree, note: s3.noteAt1500, why: 'the events window is raised (layer 481) because the picked-days panel, a non-blocking window, is open; the note stands on layer 420 at the screen\'s foot, under it' })
      await page.mouse.move(1300, 860)
      await shot(page, '10a-events-note-hidden-today-desktop', [T('events-sheet')],
        'Today: an event just deleted in the events window, with the panel for Cinch\'s picked days open under it. The note with Undo ("PH deleted") stands at the screen\'s foot under the events window: it cannot be seen or pressed.')
      await page.$eval(T('events-undo-note'), n => n.style.setProperty('z-index', '482', 'important'))
      s3.undoFreeLifted = await under(page, at)
      log('    the note lifted over the window (the picture only): its Undo', s3.undoFreeLifted)
      if (s3.undoFreeLifted !== 'free') fail('the note\'s Undo cannot be pressed even lifted')
    }
    /* the panel still open under the events window: the card under the note's Undo, over the events window */
    await page.hover(at)
    await card(page, at, 'Selected days', null, { minZ: 420 })
    if (!(await keysOnKeep(page))) {
      /* the events window holds Tab inside itself: the keys put on Keep editing by the drawing itself (focus with its ring) */
      const ok = await page.evaluate(() => { const b = document.querySelector('.g1-stay'); b.focus({ focusVisible: true }); return document.activeElement === b && b.matches(':focus-visible') })
      log('    the keys put on Keep editing by the drawing (focus with its ring):', ok)
      if (!ok) fail('the keys could not be shown on Keep editing')
    }
    await page.mouse.move(1300, 860)
    await measure(page, 'LW-events-undo-desktop', at)
    await shot(page, '10-events-window-undo-desktop', [T('events-sheet'), '.g1-card', T('events-undo-note')],
      'The Undo in the events window\'s note pressed (an event just deleted) with the panel for Cinch\'s picked days half typed ("Family trip", AM) under the window. The card hangs from that Undo; its grey line names "Selected days". (Today that note stands hidden under the events window while the panel is open: lifted over it for this picture.)')
  } finally { await browser.close() }
}

/* the control for LW's fault: the same delete with nothing picked on the grid — is the note's Undo seen then? */
async function X12() {
  const dev = DEVICES.desk
  log(`\n== X12 ${dev.name}: the events window's delete with no picked-days panel ==`)
  const { browser, page } = await newPage(dev, 'X12')
  try {
    await toLeaveWar(page, dev)
    await press(page, dev, T('settings-open')); await sleep(500)
    await press(page, dev, T('settings-events')); await sleep(700)
    const x = await page.$$eval('[data-testid^="evdel-"]', es => es.filter(e => e.getBoundingClientRect().width).map(e => e.dataset.testid))
    await press(page, dev, T(x[0])); await sleep(300); await press(page, dev, T(x[0])); await sleep(900)
    const s = { events: await page.$eval(T('events-sheet'), e => [e.className, getComputedStyle(e).zIndex]), note: await page.$eval(T('events-undo-note'), e => e.innerText.replace(/\s+/g, ' ')).catch(() => null), undoFree: await under(page, T('events-undo')) }
    log('    no panel:', s)
    fact('X12-no-panel', s)
    await dbg(page, 'X12-no-panel')
  } finally { await browser.close() }
}

const EXPL = { X1, X2, X3, X4, X5, X6, X7, X8, X9, X10, X11, X12 }
const ALL_FLOWS = { R5, R6, R8, R9, R8today, Q1, Q2, Q3, CHIP, BADGE, QUALS, SANS, U, LW }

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
