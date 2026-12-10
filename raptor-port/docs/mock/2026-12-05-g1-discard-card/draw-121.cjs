/* Card 121 — "Should a tap outside a half-filled window ask too?" drawn on the real running app two ways (chat A294's brief
   2026-12-05-msq-guard-g1-121-draw-brief.md, 5 Dec 26; D1625: drawn and shown first). Nothing here is built.

   Copied from draw.cjs (its sign-in, devices, marks, card injection and crop, all proven there); what is new:
   - THE ACTION SHEET (A): his Teams / Apple pattern in the app's own look — the page and the window dimmed but kept, a
     rounded panel up from the bottom (the question small, grey, centred; the window's name under it; a hairline; Discard
     in the danger button's words colour) and a separate rounded Keep typing panel under it. Every colour, the surface
     and the edge are the app's own (27-ask-card.css's .askcard surface and edge, 02-shell.css's .abtn.danger words
     #FBB4B9, the :root variables, the drawer's dim rgba(4,7,10,.55)); no new colour.
   - THE CARD (B, and the desktop): draw.cjs's injectCard, here hung from a control outside the squadron menu, so it is
     put in the page's body (the menu's own wrap is only needed when the menu stays open under the card).

   Run from raptor-port/ against a served build:
     npx vite preview --port 4292 --strictPort
     G1_ORIGIN=http://localhost:4292/ node docs/mock/2026-12-05-g1-discard-card/draw-121.cjs
   Pictures (121-*.png), measures-121.json and run-121.log go into this folder; only the 121- pictures are replaced. */
const path = require('path')
const fs = require('fs')
const crypto = require('crypto')
const { chromium, webkit } = require('playwright')

const VERSION = 'g1-discard-card draw-121 v1'
const ORIGIN = process.env.G1_ORIGIN || 'http://localhost:4292/'
const ROOT = __dirname
const OUT = ROOT
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = fs.existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}

for (const f of fs.readdirSync(OUT)) if (/^121-.*\.png$/.test(f)) fs.unlinkSync(path.join(OUT, f))
const LOG = []
const log = (...a) => { const s = a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '); LOG.push(s); console.log(s) }
const MEASURES = {}
const fail = m => { throw new Error('PREMISE FAILED: ' + m) }

const DEVICES = {
  desk: { name: 'desktop', engine: chromium, ctx: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 } },
  phone: { name: 'phone', engine: webkit, ctx: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } },
}

const WORDS = 'Discard what you typed?'
/* his iPhone's home bar: the bottom 34 points of the screen (the safe area's foot). The sheet's Keep typing panel ends
   on that line, as iOS's own Cancel does; built, this is env(safe-area-inset-bottom), the line the browser gives. */
const HOME_BAR = 34

/* the marks for the owner: magenta outline (takes no room) and a child tag — never a box laid over measured coordinates */
const MARK_CSS = `
.g1-mark{outline:2px solid #ff2d95 !important;outline-offset:3px}
.g1-mark-in{outline:2px solid #ff2d95 !important;outline-offset:-2px}
.g1-tag{position:absolute;top:-11px;right:-8px;z-index:2;background:#ff2d95;color:#fff;font:700 10px/1 system-ui,-apple-system,'Segoe UI',sans-serif;
  padding:3px 6px;border-radius:6px;letter-spacing:.02em;pointer-events:none;white-space:nowrap}
.g1-click{position:fixed;z-index:497;width:22px;height:22px;margin:-11px 0 0 -11px;border:2px solid #ff2d95;border-radius:50%;box-sizing:border-box;pointer-events:none}
.g1-click .g1-tag{top:-20px;right:auto;left:14px}
`

/* THE ACTION SHEET, in the app's own look. The surface and edge are the question card's (27-ask-card.css .askcard:
   ink 8% over the panel, ink 22% for the edge, radius 12, its shadow); Discard's words are the danger button's
   (02-shell.css .abtn.danger, #FBB4B9); Keep typing the app's ordinary white (--ink); the title grey (--ink-2), the
   window's name a step quieter (--ink-3); the dim is the side menu's and Airpop's (08-windows-tools.css, rgba(4,7,10,.55)).
   Layers 495 / 496: above the open squadron menu (490), as the card in draw.cjs. */
const SURFACE = 'color-mix(in srgb,var(--ink,#e8edf2) 8%,var(--panel,#151b22))'
const EDGE = 'color-mix(in srgb,var(--ink,#e8edf2) 22%,var(--panel,#151b22))'
const AS_CSS = `
.g1-asdim{position:fixed;inset:0;z-index:495;background:rgba(4,7,10,.55)}
.g1-as{position:fixed;left:8px;right:8px;bottom:${HOME_BAR}px;z-index:496;display:flex;flex-direction:column;gap:8px;
  font-family:inherit;letter-spacing:normal;text-transform:none;text-align:center}
.g1-as-panel{box-sizing:border-box;width:100%;border:1px solid ${EDGE};border-radius:12px;background:${SURFACE};
  box-shadow:0 10px 28px rgba(0,0,0,.55);overflow:hidden}
.g1-as-head{padding:14px 16px 12px;border-bottom:1px solid ${EDGE}}
.g1-as-q{font-size:13px;font-weight:600;line-height:1.35;color:var(--ink-2,#B6C0CB)}
.g1-as-sub{font-size:12px;font-weight:500;line-height:1.35;color:var(--ink-3,#8A96A3);margin-top:2px}
.g1-as-row{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:56px;margin:0;padding:0 16px;
  font-family:inherit;font-size:16px;background:transparent;border:0;cursor:pointer}
.g1-as-go{color:#FBB4B9;font-weight:600}
.g1-as-stay{color:var(--ink,#F1F4F7);font-weight:700}
`

async function newPage(dev) {
  const browser = await dev.engine.launch(launchOptions)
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
  await page.addStyleTag({ content: MARK_CSS + AS_CSS })
  const bar = await page.textContent('#sqnMenuBtn')
  log(`[${dev.name}] signed in as ad; squadron button reads "${bar.trim()}"`)
  if (!/142/.test(bar)) fail('the squadron button does not read 142')
  return { browser, page }
}

/* a box's value set through its own input/change events, never typed (the guide's trap: typing on an emulated phone zooms) */
async function setVal(page, sel, v) {
  await page.evaluate(([s, v]) => {
    const el = document.querySelector(s)
    if (!el) throw new Error('no box ' + s)
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v)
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
    await page.waitForSelector(`#drawerNav a[data-page="${p}"]`, { state: 'visible', timeout: 4000 })
    await page.click(`#drawerNav a[data-page="${p}"]`)
  } else {
    await page.click(`#topnav a[data-page="${p}"]`)
  }
  await page.waitForSelector(`#page-${p}.on`, { timeout: 20000 })
  await page.waitForTimeout(600)
  log(`  on page ${p}`)
}

async function openAdd(page, dev) {
  await goPage(page, dev, 'admin')
  if (dev.name === 'phone' && !(await page.isVisible('#accAddOpen'))) await page.click('.adm-rail .adm-cat:has-text("Users")')
  await page.waitForSelector('#accAddOpen', { state: 'visible' })
  await page.click('#accAddOpen')
  await page.waitForSelector('#accAddBlock', { state: 'visible' })
  await setVal(page, '#accAddCs', 'Bandit')
  await setVal(page, '#accAddIni', 'BK')
  const head = await page.evaluate(() => document.querySelector('#accAddBlock h4')?.textContent)
  log(`  the form's own heading text: "${head}"`)
  if (head !== 'Add a person') fail('form heading')
}

async function openMenu(page) {
  await page.click('#sqnMenuBtn')
  await page.waitForSelector('#sqnMenu .sqm-row[data-unit="u149"]', { state: 'visible' })
  await page.waitForTimeout(250)
  const rows = await page.$$eval('#sqnMenu .sqm-row', rs => rs.map(r => [...r.children].filter(c => c.getBoundingClientRect().width > 1).map(c => c.textContent.trim()).filter(Boolean).join(' ')))
  log(`  squadron menu open, rows: ${JSON.stringify(rows)}`)
}

/* the 149 row as the control pressed: the menu's own raised row look (var(--raised)) */
async function pressLook(page) {
  await page.evaluate(() => {
    const r = document.querySelector('#sqnMenu .sqm-row[data-unit="u149"]')
    r.style.background = getComputedStyle(document.documentElement).getPropertyValue('--raised').trim() || 'var(--raised)'
  })
}

/* "New leave war" from the war's own period list, the dates picked by two taps on its own calendar, the name set */
async function openWar(page, dev) {
  await goPage(page, dev, 'leavewar')
  await page.waitForSelector('[data-testid="war-picker"]', { state: 'visible', timeout: 30000 })
  await page.selectOption('[data-testid="war-picker"]', { label: '+ New period' })
  await page.waitForSelector('[data-testid="war-sheet"]', { state: 'visible' })
  const isos = await page.$$eval('[data-testid^="war-day-"]', bs => bs.filter(b => !b.disabled && b.getBoundingClientRect().width > 0).map(b => b.dataset.iso))
  const month = isos[Math.floor(isos.length / 2)].slice(0, 7)
  const from = `${month}-01`, to = `${month}-28`
  await page.click(`[data-testid="war-day-${from}"]`)
  await page.waitForTimeout(650)
  await page.click(`[data-testid="war-day-${to}"]`)
  const sel = (await page.textContent('[data-testid="war-selection"]')).trim()
  log(`  on screen: dates picked ${from} to ${to}, the sheet reads "${sel}"`)
  await setVal(page, '[data-testid="war-name"]', 'Winter block')
  await page.mouse.move(2, 860)
}

/* THE CARD — draw.cjs's clone of AskCard, placed by its copy of AskCard.place() (GAP 9, EDGE 8; below the control where
   there is room, else above; left edge on the control's left when its middle is in the left half, its right edge on the
   control's right otherwise; the pointer at the control's middle, 14px from either end at most). Put in the body here:
   no menu is left open under it. */
async function injectCard(page, atSel, q, sub) {
  return page.evaluate(([atSel, q, sub]) => {
    document.querySelectorAll('.g1-card').forEach(n => n.remove())
    const at = document.querySelector(atSel)
    if (!at) throw new Error('no control ' + atSel)
    const r = at.getBoundingClientRect()
    const card = document.createElement('div')
    card.className = 'askcard ac-below g1-card'
    card.setAttribute('role', 'alertdialog')
    card.setAttribute('aria-label', 'Unsaved typing')
    card.innerHTML = '<span class="askcard-q"></span><span class="askcard-btns">'
      + '<button type="button" class="abtn danger g1-go">Discard</button>'
      + '<button type="button" class="abtn primary g1-stay">Keep typing</button></span>'
    card.querySelector('.askcard-q').textContent = q
    if (sub) {
      const sp = document.createElement('span')
      sp.className = 'askcard-sub'
      sp.textContent = sub
      card.querySelector('.askcard-q').after(sp)
    }
    /* above the war's sheet (80, raised 480) and the top bar; AskCard's own layers are 30 and 415 */
    card.style.zIndex = '495'
    document.body.appendChild(card)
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
    const c = card.getBoundingClientRect()
    return { side, card: [c.left, c.top, c.width, c.height].map(v => Math.round(v * 10) / 10), control: [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10) }
  }, [atSel, q, sub])
}

/* THE ACTION SHEET — the dim, then the two panels (its markup: AS_CSS above) */
async function injectSheet(page, q, sub) {
  await page.evaluate(([q, sub]) => {
    document.querySelectorAll('.g1-asdim,.g1-as').forEach(n => n.remove())
    const dim = document.createElement('div'); dim.className = 'g1-asdim'
    const as = document.createElement('div'); as.className = 'g1-as'
    as.setAttribute('role', 'alertdialog'); as.setAttribute('aria-label', 'Unsaved typing')
    as.innerHTML = '<div class="g1-as-panel g1-as-top"><div class="g1-as-head"><div class="g1-as-q"></div><div class="g1-as-sub"></div></div>'
      + '<button type="button" class="g1-as-row g1-as-go">Discard</button></div>'
      + '<div class="g1-as-panel g1-as-bot"><button type="button" class="g1-as-row g1-as-stay">Keep typing</button></div>'
    as.querySelector('.g1-as-q').textContent = q
    as.querySelector('.g1-as-sub').textContent = sub
    document.body.appendChild(dim)
    document.body.appendChild(as)
  }, [q, sub])
}

/* "New" on the drawn part: its outline and a child tag — and the check that marking moved nothing */
async function markNew(page, sel) {
  const res = await page.evaluate(sel => {
    const c = document.querySelector(sel)
    const b = c.getBoundingClientRect()
    c.classList.add('g1-mark')
    const t = document.createElement('span'); t.className = 'g1-tag'; t.textContent = 'New'; c.appendChild(t)
    const a = c.getBoundingClientRect()
    const tr = t.getBoundingClientRect()
    return { same: b.left === a.left && b.top === a.top && b.width === a.width && b.height === a.height, tagInScreen: tr.left >= 0 && tr.top >= 0 && tr.right <= innerWidth }
  }, sel)
  if (!res.same) fail('marking changed the drawn part\'s box')
  if (!res.tagInScreen) fail('the New tag runs off the screen')
}

/* measures of the drawn card (draw.cjs's measure, for a control that is not a menu row) */
async function measureCard(page, key, atSel) {
  const m = await page.evaluate(atSel => {
    const c = document.querySelector('.g1-card')
    const at = document.querySelector(atSel)
    const cr = c.getBoundingClientRect(), ar = at.getBoundingClientRect()
    const q = c.querySelector('.askcard-q'), qs = getComputedStyle(q)
    const sub = c.querySelector('.askcard-sub'), ss = sub && getComputedStyle(sub)
    const go = c.querySelector('.g1-go').getBoundingClientRect(), stay = c.querySelector('.g1-stay').getBoundingClientRect()
    const r1 = x => Math.round(x * 10) / 10
    return {
      card: { left: r1(cr.left), top: r1(cr.top), width: r1(cr.width), height: r1(cr.height) },
      control: { left: r1(ar.left), top: r1(ar.top), right: r1(ar.right), bottom: r1(ar.bottom) },
      gapControlToCard: r1(cr.top - ar.bottom),
      cardRightMinusControlRight: r1(cr.right - ar.right),
      cardLeftMinusControlLeft: r1(cr.left - ar.left),
      question: { fontSize: qs.fontSize, fontWeight: qs.fontWeight, lines: Math.round(q.getBoundingClientRect().height / parseFloat(qs.lineHeight)), text: q.textContent },
      sub: sub ? { fontSize: ss.fontSize, fontWeight: ss.fontWeight, color: ss.color, text: sub.textContent } : null,
      discard: { w: r1(go.width), h: r1(go.height) }, keepTyping: { w: r1(stay.width), h: r1(stay.height) },
      buttonsRightToCardRight: r1(cr.right - stay.right),
      cardInsideScreen: cr.left >= 8 && cr.right <= innerWidth - 8 && cr.top >= 0 && cr.bottom <= innerHeight,
    }
  }, atSel)
  MEASURES[key] = m
  log(`  measures ${key}:`, m)
  return m
}

/* measures of the action sheet: its two panels, its rows, its sides and its distance from the screen's foot */
async function measureSheet(page, key) {
  const m = await page.evaluate(() => {
    const r1 = x => Math.round(x * 10) / 10
    const R = s => document.querySelector(s).getBoundingClientRect()
    const top = R('.g1-as-top'), bot = R('.g1-as-bot'), head = R('.g1-as-head'), go = R('.g1-as-go'), stay = R('.g1-as-stay')
    const cs = s => getComputedStyle(document.querySelector(s))
    return {
      screen: { width: innerWidth, height: innerHeight },
      topPanel: { left: r1(top.left), top: r1(top.top), width: r1(top.width), height: r1(top.height) },
      bottomPanel: { left: r1(bot.left), top: r1(bot.top), width: r1(bot.width), height: r1(bot.height) },
      titleArea: { height: r1(head.height) },
      discardRow: { height: r1(go.height) }, keepTypingRow: { height: r1(stay.height) },
      gapBetweenPanels: r1(bot.top - top.bottom),
      sides: { left: r1(top.left), right: r1(innerWidth - top.right) },
      bottomPanelToScreenFoot: r1(innerHeight - bot.bottom),
      question: { fontSize: cs('.g1-as-q').fontSize, fontWeight: cs('.g1-as-q').fontWeight, color: cs('.g1-as-q').color, text: document.querySelector('.g1-as-q').textContent },
      sub: { fontSize: cs('.g1-as-sub').fontSize, color: cs('.g1-as-sub').color, text: document.querySelector('.g1-as-sub').textContent },
      discard: { fontSize: cs('.g1-as-go').fontSize, fontWeight: cs('.g1-as-go').fontWeight, color: cs('.g1-as-go').color, fontFamily: cs('.g1-as-go').fontFamily },
      keepTyping: { fontSize: cs('.g1-as-stay').fontSize, fontWeight: cs('.g1-as-stay').fontWeight, color: cs('.g1-as-stay').color },
      surface: cs('.g1-as-top').backgroundColor, edge: cs('.g1-as-top').borderTopColor, dim: cs('.g1-asdim').backgroundColor,
      appDangerWords: (() => { const b = document.createElement('button'); b.className = 'abtn danger'; document.body.appendChild(b); const c = getComputedStyle(b).color; b.remove(); return c })(),
    }
  })
  if (m.discardRow.height < 56 || m.keepTypingRow.height < 56) fail('a sheet row is under 56 tall')
  if (m.discard.color !== m.appDangerWords) fail(`Discard's words ${m.discard.color} are not the danger button's ${m.appDangerWords}`)
  MEASURES[key] = m
  log(`  measures ${key}:`, m)
  return m
}

/* the keys land on Keep typing — reached by the keyboard so the ring shown is the app's own :focus-visible */
async function keysOnKeepTyping(page) {
  await page.evaluate(() => document.querySelector('.g1-go').focus())
  await page.keyboard.press('Tab')
  const on = await page.evaluate(() => document.activeElement?.classList.contains('g1-stay') && document.activeElement.matches(':focus-visible'))
  if (on) { log('  the keys are on Keep typing (the app\'s own .abtn focus ring)'); return 'tab' }
  /* FOUND WHILE DRAWING (a requirement): the war's sheet keeps the keys inside itself — its Tab trap (Sheet.tsx) sends a
     Tab pressed anywhere outside the sheet to the sheet's first button, the ✕. A card drawn outside the sheet cannot be
     reached by Tab; built, it must stand inside the sheet's own box or the trap must let it in. For the picture the
     keys are put on Keep typing directly, with the keyboard's ring, as the built card would show it. */
  const who = await page.evaluate(() => { const a = document.activeElement; return a ? a.tagName + (a.dataset.testid ? '[' + a.dataset.testid + ']' : '') + '.' + a.className : null })
  log(`  FOUND: Tab from the card went to ${who} — the sheet's Tab trap pulls the keys back into the sheet`)
  await page.evaluate(() => document.querySelector('.g1-stay').focus({ focusVisible: true }))
  const on2 = await page.evaluate(() => document.activeElement?.classList.contains('g1-stay') && document.activeElement.matches(':focus-visible'))
  log(on2 ? '  the keys put on Keep typing directly, its ring showing' : '  NOTE: the keys could not be shown on Keep typing')
  return on2 ? 'direct' : 'none'
}

async function shot(page, name, clipEls, pad = 16) {
  const file = path.join(OUT, name + '.png')
  await page.screenshot({ path: file, caret: 'initial' })
  log(`  picture ${name}.png`)
  if (clipEls) {
    const clip = await page.evaluate(([sels, pad]) => {
      let L = Infinity, T = Infinity, R = -Infinity, B = -Infinity
      for (const s of sels) {
        const el = document.querySelector(s)
        if (!el) continue
        const r = el.getBoundingClientRect()
        if (r.width < 1) continue
        L = Math.min(L, r.left); T = Math.min(T, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom)
      }
      L = Math.max(0, L - pad); T = Math.max(0, T - pad); R = Math.min(innerWidth, R + pad); B = Math.min(innerHeight, B + pad)
      /* the box in the screen's own terms, as the clip is — never the scroll added (draw.cjs, Fable's read P1) */
      return { x: L, y: T, width: R - L, height: B - T }
    }, [clipEls, pad])
    await page.screenshot({ path: path.join(OUT, name + '-crop.png'), clip, caret: 'initial' })
    log(`  picture ${name}-crop.png`, clip)
  }
}

/* the window still holds what was typed, read off the screen before every picture */
async function warKept(page) {
  const name = await page.inputValue('[data-testid="war-name"]')
  const sel = (await page.textContent('[data-testid="war-selection"]')).trim()
  if (name !== 'Winter block') fail('the window lost its name')
  log(`  the window is still up: name "${name}", dates "${sel}"`)
}

/* ---- 1 and 2: his phone, "New leave war" half filled; A the action sheet, B the card from the squadron button ---- */
async function flowWarPhone(dev) {
  log(`\n== ${dev.name}: New leave war half filled — A the action sheet, B the card ==`)
  const { browser, page } = await newPage(dev)
  try {
    await openWar(page, dev)
    /* A */
    await injectSheet(page, WORDS, 'New leave war')
    await markNew(page, '.g1-as')
    await warKept(page)
    await measureSheet(page, '121-A-sheet-phone')
    await shot(page, '121-A-sheet-phone', ['[data-testid="war-sheet"] .bidsheet-hd', '.g1-as'])
    await page.evaluate(() => document.querySelectorAll('.g1-asdim,.g1-as').forEach(n => n.remove()))
    /* B — the card hanging from the squadron button, the tap that would have closed the window */
    const placed = await injectCard(page, '#sqnMenuBtn', WORDS, 'New leave war')
    log('  card placed:', placed)
    await markNew(page, '.g1-card')
    await warKept(page)
    await measureCard(page, '121-B-card-phone', '#sqnMenuBtn')
    await shot(page, '121-B-card-phone', ['#burger', '#sqnMenuBtn', '.g1-card', '[data-testid="war-sheet"] .bidsheet-hd'])
  } finally { await browser.close() }
}

/* ---- 3: his phone, the pick case with the action sheet ---- */
async function flowPickPhone(dev) {
  log(`\n== ${dev.name}: Add a person typed, 149 pressed, the action sheet ==`)
  const { browser, page } = await newPage(dev)
  try {
    await openAdd(page, dev)
    await openMenu(page)
    await pressLook(page)
    await injectSheet(page, WORDS, 'Add a person')
    await markNew(page, '.g1-as')
    const kept = [await page.inputValue('#accAddCs'), await page.inputValue('#accAddIni')]
    if (kept[0] !== 'Bandit' || kept[1] !== 'BK') fail('the form lost its typing')
    log(`  the form still holds "${kept[0]}" / "${kept[1]}"; the menu is open: ${await page.isVisible('#sqnMenu')}`)
    await measureSheet(page, '121-A-sheet-pick-phone')
    await page.mouse.move(2, 860)
    await shot(page, '121-A-sheet-pick-phone', ['#sqnMenu', '#sqnMenuBtn', '.g1-as'])
  } finally { await browser.close() }
}

/* ---- 4: the desktop, "New leave war" half filled, a click on the grid beside it; the card from the window's ✕ ---- */
async function flowWarDesk(dev) {
  log(`\n== ${dev.name}: New leave war half filled, a click on the grid beside it — the card from the window's ✕ ==`)
  const { browser, page } = await newPage(dev)
  try {
    await openWar(page, dev)
    /* where the click lands: on the grid, left of the window, at its middle height — marked for him, never clicked (a
       real click there closes the window today: 04x2) */
    const spot = await page.evaluate(() => {
      const s = document.querySelector('[data-testid="war-sheet"]').getBoundingClientRect()
      const x = Math.round(s.left - 140), y = Math.round(s.top + s.height / 2)
      const e = document.elementFromPoint(x, y)
      const m = document.createElement('div'); m.className = 'g1-click'; m.style.left = x + 'px'; m.style.top = y + 'px'
      const t = document.createElement('span'); t.className = 'g1-tag'; t.textContent = 'Click'; m.appendChild(t)
      document.body.appendChild(m)
      return { x, y, under: e ? e.tagName + '.' + e.className : null }
    })
    log('  the click spot (marked):', spot)
    const placed = await injectCard(page, '[data-testid="war-cancel"]', WORDS, 'New leave war')
    log('  card placed:', placed)
    await markNew(page, '.g1-card')
    MEASURES['121-desktop-keys'] = await keysOnKeepTyping(page)
    await page.mouse.move(2, 860)
    await warKept(page)
    await measureCard(page, '121-desktop', '[data-testid="war-cancel"]')
    await shot(page, '121-desktop', ['[data-testid="war-sheet"]', '.g1-card', '.g1-click'])
  } finally { await browser.close() }
}

;(async () => {
  log(VERSION, '—', new Date().toISOString(), '— origin', ORIGIN)
  let bad = 0
  const run = async f => { try { await f() } catch (e) { bad++; log('FAILED:', e.message) } }
  await run(() => flowWarPhone(DEVICES.phone))
  await run(() => flowPickPhone(DEVICES.phone))
  await run(() => flowWarDesk(DEVICES.desk))
  /* two different drawings must never be one file: every 121 picture's hash, and any two alike named */
  const hashes = {}
  for (const f of fs.readdirSync(OUT).filter(f => /^121-.*\.png$/.test(f)).sort()) hashes[f] = crypto.createHash('sha256').update(fs.readFileSync(path.join(OUT, f))).digest('hex').slice(0, 16)
  const seen = {}
  for (const [f, h] of Object.entries(hashes)) { if (seen[h]) { bad++; log(`SAME FILE: ${f} = ${seen[h]}`) } seen[h] = f }
  MEASURES.hashes = hashes
  log('hashes:', hashes)
  fs.writeFileSync(path.join(OUT, 'measures-121.json'), JSON.stringify(MEASURES, null, 2))
  fs.writeFileSync(path.join(OUT, 'run-121.log'), LOG.join('\n') + '\n')
  log(bad ? `${bad} flow(s) FAILED` : 'all flows done')
  process.exit(bad ? 1 : 0)
})()
