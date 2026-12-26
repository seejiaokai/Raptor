/* G1 round two — the facts pressed on the running app, then the cards drawn (his D3349 / D3613; the card's look his D3614,
   look A "Panel"). Brief: docs/superpowers/briefs/2026-12-07-msq-guard-g1-round2-draw-brief.md. Nothing here is built.

   Started from round one's script (../2026-12-05-g1-discard-card/draw.cjs): the same sign-in, sizes, marks, the drawn card
   a clone of the app's own question card markup (ui/AskCard.tsx: .askcard / .askcard-q / .askcard-sub / .askcard-btns,
   the buttons .abtn.danger and .abtn.primary), placed by a copy of AskCard.place(). NEW in round two: the drawn card wears
   look A, "Panel" (his D3614) — the menus' own surface and edge, read from .sb-moremenu (18-oil-board.css: background
   var(--panel), 1px var(--edge-2), shadow 0 10px 28px rgba(0,0,0,.5)) — the exact rules of the look's drawing of record
   (../2026-12-05-qcard-redesign/draw.cjs LOOKS.A), scoped here to the drawn card only, so the app's own built cards (the
   input window's "Close it and lose them?") are pictured as they are today.

   Run from raptor-port/ against a served build:
     npx vite preview --outDir dist-g1r2 --port 4295 --strictPort
     node docs/mock/2026-12-07-g1-round2/draw.cjs                 (everything: the facts, then the pictures)
     ONLY=F1|F2|…|F7|P1|…|P7 node docs/mock/2026-12-07-g1-round2/draw.cjs   (one flow, into ./only-<flow>/)
   Pictures, facts.json, measures.json and run.log go into this folder; an unfiltered run empties its pictures first. */
const path = require('path')
const fs = require('fs')
const { chromium, webkit } = require('playwright')

const VERSION = 'g1-round2 draw v1'
const ORIGIN = process.env.G1_ORIGIN || 'http://localhost:4295/'
const ONLY = process.env.ONLY || ''
const ROOT = __dirname
const OUT = ONLY ? path.join(ROOT, 'only-' + ONLY) : ROOT
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = fs.existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}

fs.mkdirSync(OUT, { recursive: true })
if (!ONLY) for (const f of fs.readdirSync(OUT)) if (/\.png$/.test(f)) fs.unlinkSync(path.join(OUT, f))
const LOG = []
const log = (...a) => { const s = a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '); LOG.push(s); console.log(s) }
const MEASURES = {}
const FACTS = {}
const ERRORS = []
const fail = m => { throw new Error('PREMISE FAILED: ' + m) }
const sleep = ms => new Promise(r => setTimeout(r, ms))

const DEVICES = {
  desk: { name: 'desktop', engine: chromium, ctx: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 } },
  phone: { name: 'phone', engine: webkit, ctx: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } },
}

const Q = 'Discard what you typed?'

/* the marks for the owner (round one's): magenta outline (takes no room) and a child tag. LOOK A on the drawn card only. */
const MARK_CSS = `
.g1-mark{outline:2px solid #ff2d95 !important;outline-offset:3px}
.g1-mark-in{outline:2px solid #ff2d95 !important;outline-offset:-2px}
.g1-tag{position:absolute;top:-11px;right:-8px;z-index:2;background:#ff2d95;color:#fff;font:700 10px/1 system-ui,-apple-system,'Segoe UI',sans-serif;
  padding:3px 6px;border-radius:6px;letter-spacing:.02em;pointer-events:none;white-space:nowrap}
.g1-card.askcard{background:var(--panel);border-color:var(--edge-2);border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.5)}
.g1-card.askcard::before{border-color:var(--edge-2)}
.g1-card .askcard-q{font-size:13px;font-weight:700;color:var(--ink)}
.g1-card .askcard-sub{font-size:12px;font-weight:500;color:var(--ink-3)}
`

async function newPage(dev, tag) {
  const browser = await dev.engine.launch(launchOptions)
  const ctx = await browser.newContext(dev.ctx)
  const page = await ctx.newPage()
  page.on('console', m => { if (m.type() === 'error') { const s = `[${dev.name} ${tag}] CONSOLE ERROR: ${m.text()}`; ERRORS.push(s); log(s) } })
  page.on('pageerror', e => { const s = `[${dev.name} ${tag}] PAGE ERROR: ${e.message}`; ERRORS.push(s); log(s) })
  page.on('response', r => { if (r.status() >= 400) { const s = `[${dev.name} ${tag}] HTTP ${r.status()}: ${r.url()}`; ERRORS.push(s); log(s) } })
  await page.goto(ORIGIN)
  await signIn(page, dev)
  return { browser, page }
}
async function signIn(page, dev) {
  await page.waitForSelector('#luser', { state: 'visible', timeout: 20000 })
  await page.fill('#luser', 'ad')
  await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#sqnMenuBtn', { state: 'visible', timeout: 20000 })
  await page.addStyleTag({ content: MARK_CSS })
  const bar = (await page.textContent('#sqnMenuBtn')).trim()
  log(`  [${dev.name}] signed in as ad; squadron button reads "${bar}"`)
  if (!/142/.test(bar)) fail('the squadron button does not read 142')
}

const vis = (page, s) => page.isVisible(s).catch(() => false)
const bar = async page => (await page.textContent('#sqnMenuBtn').catch(() => '')).trim().replace(/\s+/g, ' ')
const onPage = page => page.evaluate(() => document.querySelector('.page.on')?.id || null)
const toast = page => page.evaluate(() => { const t = document.querySelector('#toastEl'); return t && t.getBoundingClientRect().width > 0 ? t.textContent.trim() : '' })
const under = (page, sel) => page.evaluate(s => { const el = document.querySelector(s); if (!el) return 'no ' + s; const r = el.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e ? (e === el || el.contains(e) ? 'itself' : e.tagName + (e.id ? '#' + e.id : '') + '.' + String(e.className).split(' ')[0]) : null }, sel)

/* a box's value through its own input/change events (round one's: typing on an emulated phone zooms) — every value read back */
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
/* a pick in a list box, by its own control */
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

async function toUsers(page, dev) {
  await goPage(page, dev, 'admin')
  if (dev.name === 'phone' && !(await vis(page, '#accAddOpen'))) await page.click('.adm-rail .adm-cat:has-text("Users")')
  await page.waitForSelector('#accAddOpen', { state: 'visible' })
}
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

async function openMenu(page) {
  await page.click('#sqnMenuBtn')
  await page.waitForSelector('#sqnMenu .sqm-row[data-unit="u149"]', { state: 'visible' })
  await sleep(250)
}
async function pick149(page) {
  await openMenu(page)
  await page.click('#sqnMenu .sqm-row[data-unit="u149"]')
  await sleep(1800)
}

/* the Inputs calendar's day → + Input → the input window */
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
async function fillInputWin(page, boxes = 2) {
  await setVal(page, '#inpEditRmk', 'Dental check')
  if (boxes > 1) await pick(page, '#inpEditType', await page.$eval('#inpEditType', s => [...s.options].find(o => o.value === 'LL')?.textContent.trim() || s.options[1].textContent.trim()))
}
const inputWin = page => page.evaluate(() => {
  const w = document.querySelector('[data-testid="win-inputedit"]'), pop = document.querySelector('#inpEditPop')
  const r = document.querySelector('#inpEditRmk')
  const shown = el => !!el && el.getBoundingClientRect().width > 0
  return { window: shown(w), pop: shown(pop), remark: r ? r.value : null, type: document.querySelector('#inpEditType')?.value ?? null }
})

/* ----------------------------------------------------------------------------------------------------- THE DRAWN CARD */
/* a clone of AskCard's markup, placed by a copy of AskCard.place() (GAP 9, EDGE 8; below where there is room, else above;
   left edge on the control's left when its middle is in the left half, else right edges together; pointer at the control's
   middle, 14px from either end at most). Drawn inside `wrapSel` (where the card must stand so the thing it hangs from stays
   open) or the body; its layer is the highest layer among the control's own ancestors + 5 (logged) — AskCard's own are 30
   and 415. */
async function injectCard(page, atSel, sub, wrapSel) {
  return page.evaluate(([atSel, q, sub, wrapSel]) => {
    document.querySelectorAll('.g1-card').forEach(n => n.remove())
    const at = document.querySelector(atSel)
    if (!at) throw new Error('no control ' + atSel)
    const r = at.getBoundingClientRect()
    let z = 30
    for (let e = at; e && e !== document.documentElement; e = e.parentElement) { const v = parseInt(getComputedStyle(e).zIndex, 10); if (!isNaN(v)) z = Math.max(z, v) }
    const card = document.createElement('div')
    card.className = 'askcard ac-below g1-card'
    card.setAttribute('role', 'alertdialog')
    card.setAttribute('aria-label', 'Unsaved typing')
    card.innerHTML = '<span class="askcard-q"></span><span class="askcard-btns">'
      + '<button type="button" class="abtn danger g1-go">Discard</button>'
      + '<button type="button" class="abtn primary g1-stay">Keep typing</button></span>'
    card.querySelector('.askcard-q').textContent = q
    if (sub) { const sp = document.createElement('span'); sp.className = 'askcard-sub'; sp.textContent = sub; card.querySelector('.askcard-q').after(sp) }
    card.style.zIndex = String(z + 5)
    const wrap = (wrapSel && at.closest(wrapSel)) || document.body
    wrap.appendChild(card)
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
    return { side, z: z + 5, wrap: wrap === document.body ? 'body' : wrapSel }
  }, [atSel, Q, sub, wrapSel || null])
}
async function markNew(page) {
  const res = await page.evaluate(() => {
    const c = document.querySelector('.g1-card')
    const b = c.getBoundingClientRect()
    c.classList.add('g1-mark')
    const t = document.createElement('span'); t.className = 'g1-tag'; t.textContent = 'New'; c.appendChild(t)
    const a = c.getBoundingClientRect(), tr = t.getBoundingClientRect()
    return { same: b.left === a.left && b.top === a.top && b.width === a.width && b.height === a.height, tagInScreen: tr.left >= 0 && tr.top >= 0 && tr.right <= innerWidth }
  })
  if (!res.same) fail('marking the card changed its box')
  if (!res.tagInScreen) fail('the New tag runs off the screen')
}
async function keysOnKeepTyping(page) {
  await page.evaluate(() => document.querySelector('.g1-go').focus())
  await page.keyboard.press('Tab')
  const on = await page.evaluate(() => document.activeElement?.classList.contains('g1-stay') && document.activeElement.matches(':focus-visible'))
  if (!on) fail('the keys are not on Keep typing')
}
/* the drawn card's measures, against the control it hangs from, and its look A read back off the screen */
async function measure(page, key, atSel) {
  const m = await page.evaluate(atSel => {
    const c = document.querySelector('.g1-card'), at = document.querySelector(atSel)
    const cr = c.getBoundingClientRect(), ar = at.getBoundingClientRect()
    const cs = getComputedStyle(c), q = c.querySelector('.askcard-q'), qs = getComputedStyle(q), sub = c.querySelector('.askcard-sub')
    const go = c.querySelector('.g1-go').getBoundingClientRect(), stay = c.querySelector('.g1-stay').getBoundingClientRect()
    const menu = document.querySelector('.sb-moremenu') || null
    const r1 = x => Math.round(x * 10) / 10
    return {
      card: { left: r1(cr.left), top: r1(cr.top), width: r1(cr.width), height: r1(cr.height) },
      control: { left: r1(ar.left), top: r1(ar.top), right: r1(ar.right), bottom: r1(ar.bottom) },
      side: c.classList.contains('ac-above') ? 'above' : 'below',
      gapControlToCard: c.classList.contains('ac-above') ? r1(ar.top - cr.bottom) : r1(cr.top - ar.bottom),
      cardLeftMinusControlLeft: r1(cr.left - ar.left), cardRightMinusControlRight: r1(cr.right - ar.right),
      lookA: { background: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth, shadow: cs.boxShadow, radius: cs.borderRadius,
        menuBackgroundForComparison: menu ? getComputedStyle(menu).backgroundColor : null },
      question: { text: q.textContent, fontSize: qs.fontSize, fontWeight: qs.fontWeight, lines: Math.round(q.getBoundingClientRect().height / parseFloat(qs.lineHeight)) },
      second: sub ? { text: sub.textContent, fontSize: getComputedStyle(sub).fontSize, color: getComputedStyle(sub).color, lines: Math.round(sub.getBoundingClientRect().height / parseFloat(getComputedStyle(sub).lineHeight)) } : null,
      discard: { w: r1(go.width), h: r1(go.height) }, keepTyping: { w: r1(stay.width), h: r1(stay.height) },
      cardInsideScreen: cr.left >= 8 && cr.right <= innerWidth - 8 && cr.top >= 0 && cr.bottom <= innerHeight,
    }
  }, atSel)
  MEASURES[key] = m
  log(`    measures ${key}:`, m)
  return m
}

async function shot(page, name, clipEls, pad = 16) {
  await page.screenshot({ path: path.join(OUT, name + '.png'), caret: 'initial' })
  log(`    picture ${name}.png`)
  if (clipEls) {
    const clip = await page.evaluate(([sels, pad]) => {
      let L = Infinity, T = Infinity, R = -Infinity, B = -Infinity
      for (const s of sels) {
        for (const el of document.querySelectorAll(s)) {
          const r = el.getBoundingClientRect()
          if (r.width < 1 || r.bottom < 0 || r.top > innerHeight) continue
          L = Math.min(L, r.left); T = Math.min(T, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom)
        }
      }
      L = Math.max(0, L - pad); T = Math.max(0, T - pad); R = Math.min(innerWidth, R + pad); B = Math.min(innerHeight, B + pad)
      return { x: L, y: T, width: R - L, height: B - T }
    }, [clipEls, pad])
    await page.screenshot({ path: path.join(OUT, name + '-crop.png'), clip, caret: 'initial' })
    log(`    picture ${name}-crop.png`)
  }
}
const fact = (k, v) => { FACTS[k] = v; log(`  FACT ${k}:`, v) }

/* ====================================================================================================== PART 1 — THE FACTS */

/* F1 (Q-C) — two counted forms open at once: which pairs can be, and what one press does to both */
async function F1() {
  const dev = DEVICES.desk
  /* F1a: the Input window (2 boxes) and the Calendar's holiday form (2 boxes), both on the Inputs page; then 149 picked */
  log('\n== F1a desktop: the input window + the Calendar window\'s "Add a holiday", then 149 ==')
  let { browser, page } = await newPage(dev, 'F1a')
  try {
    await openInputWin(page, dev)
    await fillInputWin(page, 2)
    log(`    the gear under the open input window: ${await under(page, '#inGear')}`)
    await page.click('#inGear')
    await page.waitForSelector('[data-testid="win-inputsset"]', { state: 'visible' })
    await page.click('[data-testid="iset-days"]')
    await page.waitForSelector('[data-testid="win-days"]', { state: 'visible' })
    await page.click('[data-testid="hol-add"]')
    await page.waitForSelector('[data-testid="win-holiday"]', { state: 'visible' })
    await setVal(page, '[data-testid="hol-name"]', 'Founders Day')
    await page.click('[data-testid="holcal-day-2026-12-21"]'); await sleep(400)
    const holDates = await page.$eval('[data-testid="hol-dates"]', e => [e.dataset.from, e.dataset.to])
    log(`    on screen: the holiday form's dates read ${JSON.stringify(holDates)}`)
    const before = { inputWindow: await inputWin(page), settings: await vis(page, '[data-testid="win-inputsset"]'), calendar: await vis(page, '[data-testid="win-days"]'), holidayForm: await vis(page, '[data-testid="win-holiday"]'), holidayName: await page.inputValue('[data-testid="hol-name"]') }
    log('    before the pick:', before)
    await page.mouse.move(2, 860)
    await shot(page, 'F1a-two-forms-open-desktop', ['[data-testid="win-inputedit"]', '[data-testid="win-holiday"]', '#sqnMenuBtn'])
    await pick149(page)
    const after = { bar: await bar(page), page: await onPage(page), inputWindow: await inputWin(page), settings: await vis(page, '[data-testid="win-inputsset"]'), calendar: await vis(page, '[data-testid="win-days"]'), holidayForm: await vis(page, '[data-testid="win-holiday"]'), note: await toast(page) }
    log('    after 149 pressed:', after)
    await page.mouse.move(2, 860)
    await shot(page, 'F1a-after-149-desktop')
    fact('F1a', { pair: 'Input window (remark + type) + Calendar\'s Add a holiday (name + date), both open on the Inputs page', reachable: before.inputWindow.window && before.holidayForm, before, after })
  } finally { await browser.close() }

  /* F1b: the Input window, then a page change to Admin — does it survive, and can "Add a person" then be opened? */
  log('\n== F1b desktop: the input window open, then Admin ==')
  ;({ browser, page } = await newPage(dev, 'F1b'))
  try {
    await openInputWin(page, dev)
    await fillInputWin(page, 2)
    await page.click('#topnav a[data-page="admin"]'); await sleep(1500)
    const s1 = { page: await onPage(page), inputWindow: await inputWin(page), underAddOpen: await under(page, '#accAddOpen'), underInputsLink: await under(page, '#topnav a[data-page="inputs"]') }
    log('    after Admin pressed:', s1)
    await page.mouse.move(2, 860)
    await shot(page, 'F1b-inputwindow-follows-to-admin-desktop', ['#inpEditPop'])
    let addOpened = false
    try { await page.click('#accAddOpen', { timeout: 2500 }); addOpened = await vis(page, '#accAddBlock') } catch { log('    "+ Add a person" could not be pressed: something stands over it') }
    fact('F1b', { route: 'input window typed on Inputs → Admin pressed', after: s1, addAPersonOpened: addOpened })
  } finally { await browser.close() }

  /* F1c: "Add a person" typed, then the Inputs page, then back — is it kept (Admin draws only while shown)? */
  log('\n== F1c desktop: "Add a person" typed, Inputs pressed, back to Admin ==')
  ;({ browser, page } = await newPage(dev, 'F1c'))
  try {
    await openAdd(page, dev)
    await page.click('#topnav a[data-page="inputs"]'); await sleep(1000)
    await page.click('#topnav a[data-page="admin"]'); await sleep(1000)
    const s = await addState(page)
    log('    back on Admin:', s)
    fact('F1c', { route: 'Add a person typed → Inputs → Admin', addAPersonAfter: s })
  } finally { await browser.close() }

  /* F1d: the holiday form typed on Inputs, then Admin (the Calendar floats), "Add a person" typed — both open; then 149 */
  log('\n== F1d desktop: "Add a holiday" typed, then Admin and "Add a person" typed, then 149 ==')
  ;({ browser, page } = await newPage(dev, 'F1d'))
  try {
    await goPage(page, dev, 'inputs')
    await page.click('#inGear')
    await page.waitForSelector('[data-testid="win-inputsset"]', { state: 'visible' })
    await page.click('[data-testid="iset-days"]')
    await page.waitForSelector('[data-testid="win-days"]', { state: 'visible' })
    await page.click('[data-testid="hol-add"]')
    await page.waitForSelector('[data-testid="win-holiday"]', { state: 'visible' })
    await setVal(page, '[data-testid="hol-name"]', 'Founders Day')
    await page.click('[data-testid="holcal-day-2026-12-21"]'); await sleep(400)
    await openAdd(page, dev)
    const before = { holidayForm: await vis(page, '[data-testid="win-holiday"]'), holidayName: await page.inputValue('[data-testid="hol-name"]').catch(() => null), holidayDates: await page.$eval('[data-testid="hol-dates"]', e => [e.dataset.from, e.dataset.to]).catch(() => null), addAPersonUnderTheCalendar: await under(page, '#accAddCs'), add: await addState(page) }
    log('    both open:', before)
    await page.mouse.move(2, 860)
    await shot(page, 'F1d-holiday-and-addperson-open-desktop', ['[data-testid="win-holiday"]', '#accAddBlock', '#sqnMenuBtn'])
    await pick149(page)
    const after = { bar: await bar(page), page: await onPage(page), holidayForm: await vis(page, '[data-testid="win-holiday"]'), calendar: await vis(page, '[data-testid="win-days"]'), add: await addState(page), note: await toast(page) }
    log('    after 149:', after)
    fact('F1d', { pair: 'Calendar\'s Add a holiday (name + date) + Admin → Users\' Add a person (callsign + initials)', reachable: before.holidayForm && before.add.form, before, after })
  } finally { await browser.close() }
}

/* F2 (Q-E) — Log out: where it is, and what it does to "Add a person" typed */
async function F2() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    log(`\n== F2 ${dev.name}: "Add a person" typed, then Logout ==`)
    const { browser, page } = await newPage(dev, 'F2')
    try {
      await openAdd(page, dev)
      let where
      if (dev.name === 'phone') {
        log(`    top-bar #logout shown on the phone: ${await vis(page, '#logout')}`)
        await page.click('#burger')
        await page.waitForSelector('#drawerLogout', { state: 'visible' })
        const formStill = await addState(page)
        where = await page.evaluate(() => { const b = document.querySelector('#drawerLogout'); const r = b.getBoundingClientRect(); return { text: b.textContent.trim(), at: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], in: 'the ☰ menu (#drawer)' } })
        log('    Logout on the phone:', where, 'the form behind the ☰ menu:', formStill)
        await shot(page, `F2-logout-in-menu-${dev.name}`, ['#drawerLogout'], 60)
        await page.click('#drawerLogout')
      } else {
        where = await page.evaluate(() => { const b = document.querySelector('#logout'); const r = b.getBoundingClientRect(); return { text: b.textContent.trim(), at: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], in: 'the top bar, right, before the role chip' } })
        log('    Logout on the desktop:', where)
        await page.click('#logout')
      }
      await page.waitForSelector('#luser', { state: 'visible', timeout: 20000 })
      log('    after Logout: the sign-in screen (the page reloaded)')
      await page.mouse.move(2, 860)
      await shot(page, `F2-after-logout-${dev.name}`)
      await signIn(page, dev)
      await toUsers(page, dev)
      const s = await addState(page)
      log('    signed in again, Admin → Users:', s)
      fact(`F2-${dev.name}`, { logoutIs: where, askedAnything: false, afterSignInAgain: s })
    } finally { await browser.close() }
  }
}

/* F3 (Q-F) — opening another row in its place: Users (two rows), Squadrons ("+ New squadron" then 149's row) */
async function F3() {
  const dev = DEVICES.desk
  log('\n== F3a desktop: Ace\'s Users row, two boxes changed, then Anvil\'s row ==')
  let { browser, page } = await newPage(dev, 'F3a')
  try {
    await toUsers(page, dev)
    await page.click('.acc-row[data-person="dj"] .acc-tap'); await sleep(400)
    await setVal(page, '.acc-row[data-person="dj"] #accGiveName', 'ace')
    await pick(page, '.acc-row[data-person="dj"] #accGiveRole', await page.$eval('.acc-row[data-person="dj"] #accGiveRole', s => [...s.options].find(o => !o.selected)?.textContent.trim()))
    const head = await page.$eval('.acc-row[data-person="dj"] .acc-name', e => e.textContent.trim())
    log(`    Ace's row is headed "${head}"`)
    await page.click('.acc-row[data-person="shaft"] .acc-tap'); await sleep(600)
    const after = await page.evaluate(() => ({ aceOpen: !!document.querySelector('.acc-row[data-person="dj"] #accGiveName'), anvilOpen: !!document.querySelector('.acc-row[data-person="shaft"] #accGiveName, .acc-row[data-person="shaft"] #accEdName') }))
    log('    after Anvil\'s row pressed:', after, 'note:', await toast(page))
    await page.click('.acc-row[data-person="dj"] .acc-tap'); await sleep(400)
    const reopened = await page.evaluate(() => ({ name: document.querySelector('.acc-row[data-person="dj"] #accGiveName')?.value ?? null, role: document.querySelector('.acc-row[data-person="dj"] #accGiveRole')?.value ?? null }))
    log('    Ace\'s row opened again:', reopened)
    fact('F3a', { press: 'Anvil\'s row with Ace\'s row holding a sign-in name and a role', after, aceReopened: reopened, note: await toast(page) })
  } finally { await browser.close() }

  log('\n== F3b desktop: "+ New squadron" typed, then 149\'s row ==')
  ;({ browser, page } = await newPage(dev, 'F3b'))
  try {
    await goPage(page, dev, 'admin')
    await page.click('.adm-rail .adm-cat:has-text("Squadrons")'); await sleep(500)
    await page.click('#sqNew'); await page.waitForSelector('#sqNewNum', { state: 'visible' })
    await setVal(page, '#sqNewNum', '249')
    const places = await page.$$eval('#sqNewPlace option', os => os.map(o => o.textContent.trim()))
    log('    the Place list offers:', places, '— Home base is already picked as it opens')
    await pick(page, '#sqNewAdmin', await page.$eval('#sqNewAdmin', s => [...s.options].find(o => o.value)?.textContent.trim()))
    await page.click('.acc-tap:has-text("149")'); await sleep(600)
    const after = await page.evaluate(() => ({ newSquadronForm: !!document.querySelector('#sqNewNum'), num: document.querySelector('#sqNewNum')?.value ?? null, rowOpen: [...document.querySelectorAll('#page-admin input, #page-admin select')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.id || e.className) }))
    log('    after 149\'s row pressed:', after, 'note:', await toast(page))
    await page.mouse.move(2, 860)
    await shot(page, 'F3b-after-149-row-desktop', ['#page-admin h3', '#sqNew', '#sqPlace'])
    await page.click('#sqNew').catch(() => {}); await sleep(400)
    const again = await page.evaluate(() => ({ num: document.querySelector('#sqNewNum')?.value ?? null, admin: document.querySelector('#sqNewAdmin')?.value ?? null }))
    log('    "+ New squadron" opened again:', again)
    fact('F3b', { press: '149\'s row with "+ New squadron" holding 249 and an admin picked (the Place list has only Home base, already picked, and "+ New place…")', placesOffered: places, after, reopened: again })
  } finally { await browser.close() }
}

/* F4 (Q-H) — Undo: adding Bandit, then his row with two boxes changed; and the Tracker's own Undo over "Edit details" */
async function F4() {
  const dev = DEVICES.desk
  log('\n== F4a desktop: Bandit added; his row, two boxes changed; Undo ==')
  let { browser, page } = await newPage(dev, 'F4a')
  const undo = () => page.evaluate(() => { const b = document.querySelector('#undoBtn'); return b ? { disabled: b.disabled, title: b.title } : null })
  try {
    await toUsers(page, dev)
    await page.click('#accAddOpen')
    await setVal(page, '#accAddCs', 'Bandit'); await setVal(page, '#accAddIni', 'BK')
    await pick(page, '#accAddSeat', 'Pilot'); await pick(page, '#accAddCat', 'C')
    await page.click('#accAdd'); await sleep(900)
    const pid = await page.$$eval('[data-testid="acc-groups"] .acc-row', rs => rs.find(r => /Bandit/.test(r.querySelector('.acc-name')?.textContent || ''))?.dataset.person)
    if (!pid) fail('Bandit was not added')
    const u1 = await undo()
    log(`    Bandit added (${pid}); the note "${await toast(page)}"; Undo:`, u1)
    await shot(page, 'F4a-undo-after-adding-bandit-desktop', ['#undoBtn', '#redoBtn'], 30)
    /* the step Undo CAN take back here: giving him a sign-in (Saved at once, one Undo step) */
    await page.click(`.acc-row[data-person="${pid}"] .acc-tap`); await sleep(400)
    await setVal(page, `.acc-row[data-person="${pid}"] #accGiveName`, 'bandit')
    await page.click(`.acc-row[data-person="${pid}"] #accGive`); await sleep(900)
    const u2 = await undo()
    log(`    a sign-in given: "${await toast(page)}"; Undo:`, u2)
    if (!(await vis(page, `.acc-row[data-person="${pid}"] #accEdName`))) { await page.click(`.acc-row[data-person="${pid}"] .acc-tap`); await sleep(400) }
    await setVal(page, `.acc-row[data-person="${pid}"] #accEdName`, 'bandit.k')
    await pick(page, `.acc-row[data-person="${pid}"] #accEdRole`, await page.$eval(`.acc-row[data-person="${pid}"] #accEdRole`, s => [...s.options].find(o => !o.selected)?.textContent.trim()))
    await page.click('#undoBtn'); await sleep(900)
    const after = await page.evaluate(pid => ({ rowOpen: !!document.querySelector(`.acc-row[data-person="${pid}"] #accEdName, .acc-row[data-person="${pid}"] #accGiveName`), name: document.querySelector(`.acc-row[data-person="${pid}"] #accEdName, .acc-row[data-person="${pid}"] #accGiveName`)?.value ?? null, line: document.querySelector(`.acc-row[data-person="${pid}"] .acc-tap`)?.textContent.trim() }), pid)
    log('    after Undo pressed:', after, 'note:', await toast(page), 'Undo now:', await undo())
    await page.mouse.move(2, 860)
    await shot(page, 'F4a-after-undo-desktop', [`.acc-row[data-person="${pid}"]`, '#toastEl'])
    fact('F4a', { undoAfterAddingBandit: u1, undoAfterGivingSignIn: u2, afterUndoWithRowChanged: after })
  } finally { await browser.close() }

  log('\n== F4b desktop: the Tracker — a chart edit (Undo lit), "Edit details" open and changed, then its Undo ==')
  ;({ browser, page } = await newPage(dev, 'F4b'))
  try {
    await goPage(page, dev, 'tracker')
    await page.waitForSelector('#flowSvg', { state: 'visible', timeout: 30000 }); await sleep(1500)
    await chartEdit(page, 'NEW ACAD')
    const tu = () => page.evaluate(() => { const b = document.querySelector('#trUndoBtn'); return b ? { disabled: b.disabled, title: b.title } : null })
    log('    Tracker Undo after a chart edit:', await tu())
    await openDetails(page)
    log(`    the Tracker's Undo under the open window: ${await under(page, '#trUndoBtn')}`)
    await page.mouse.click(...(await centre(page, '#trUndoBtn'))); await sleep(800)
    const after = { detailsOpen: await vis(page, '#infoModal'), undo: await tu(), saveChanges: await page.locator('#saveChanges').count() }
    log('    after a press on the Tracker\'s Undo:', after)
    await page.mouse.move(2, 860)
    await shot(page, 'F4b-tracker-undo-press-desktop')
    /* and its key, Ctrl+Z (the button's own hint), with the window open again and the keys in the Hours box */
    await openDetails(page)
    await page.focus('#ifHrs')
    await page.keyboard.press('Control+z'); await sleep(800)
    const afterKey = { detailsOpen: await vis(page, '#infoModal'), hrs: await page.inputValue('#ifHrs').catch(() => null), undo: await tu(), acadStill: await page.locator('#flowSvg text', { hasText: 'NEW ACAD' }).count() }
    log('    after Ctrl+Z in the Hours box:', afterKey)
    fact('F4b', { trackerUndoUnderTheWindow: 'the window\'s dark surround (#infoOverlay)', afterPress: after, afterCtrlZ: afterKey })
  } finally { await browser.close() }
}
const centre = (page, sel) => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, sel)
/* an unsaved flow edit (the walk scripts' own way, scripts/handpass/ask-at-tracker.mjs): Edit chart layout → + Acad → a name */
async function chartEdit(page, name) {
  await page.click('#sylMenuBtn'); await page.click('#arrangeBtn'); await sleep(300)
  await page.click('#arrTools button:has-text("+ Acad")'); await page.waitForSelector('#dlgInput')
  await setVal(page, '#dlgInput', name); await page.click('#dlgOk'); await sleep(500)
  await page.click('#sylMenuBtn'); await page.click('#arrangeBtn'); await sleep(300)
  const n = await page.locator('#saveChanges').count()
  log(`    a chart edit made (+ Acad "${name}"); "Save changes" shown: ${n > 0}`)
}
async function openDetails(page) {
  await page.locator('#flowSvg text', { hasText: 'ST-02' }).first().click({ force: true })
  await page.waitForSelector('#popEditInfo', { state: 'visible' })
  await page.click('#popEditInfo')
  await page.waitForSelector('#infoModal', { state: 'visible' })
  await setVal(page, '#ifHrs', '2.0 Hrs')
  await setVal(page, '#ifCrew', 'UP/UW')
}

/* F5 (Q-J) — the Inputs page's own tabs and month: a new note, then the Input window */
async function F5() {
  const dev = DEVICES.desk
  const F5state = page => page.evaluate(() => ({ dayWindow: !!document.querySelector('[data-testid="win-inputsday"]'), picker: !!document.querySelector('#icPickOk'), month: document.querySelector('[data-testid="ic-mon"]')?.textContent.trim() || null, medicalTab: document.querySelector('#inMedBtn')?.getAttribute('aria-selected'), noteBox: document.querySelector('[data-testid="win-inputsday"] .ic-poppuck-edit')?.value ?? null }))
  for (const [press, people] of [['medical', false], ['medical', true], ['month', false], ['month', true]]) {
    const tag = `${press}-${people ? 'words-and-people' : 'words'}`
    log(`\n== F5 desktop: a new note (${people ? 'words + Ace ticked in its people picker' : 'words only'}), then ${press === 'medical' ? 'the Medical tab' : 'the next month'} ==`)
    const { browser, page } = await newPage(dev, 'F5' + tag)
    try {
      await goPage(page, dev, 'inputs')
      await page.click('#inpCal [data-icday="2026-12-15"]')
      await page.waitForSelector('[data-testid="win-inputsday"]', { state: 'visible' }); await sleep(300)
      const notesBefore = await page.$$eval('[data-testid="win-inputsday"] .ic-poppuck-edit, [data-testid="win-inputsday"] .ic-poppuck', es => es.length)
      await page.click('#icAddPuck'); await sleep(400)
      await setVal(page, '[data-testid="win-inputsday"] .ic-poppuck-edit', 'Brief prep')
      if (people) {
        await page.click('#icNewNotePpl'); await page.waitForSelector('#icPickOk', { state: 'visible' })
        await page.click('.ic-pickp:has-text("Ace")'); await sleep(200)
        const ticked = await page.$$eval('.ic-pickp', bs => bs.filter(b => b.getAttribute('aria-pressed') === 'true' || /\bon\b|sel/.test(b.className)).map(b => b.textContent.trim()))
        log('    the picker shows ticked:', ticked)
      }
      const sel = press === 'medical' ? '#inMedBtn' : '#icNext'
      log(`    under ${sel}: ${await under(page, sel)}`)
      await page.mouse.move(2, 860)
      await shot(page, `F5-${tag}-before-desktop`, ['[data-testid="win-inputsday"]', '#icPickOk', '#inMedBtn', '#icNext'])
      /* pressed where the control is, as a person would — the first press may land on something standing over it */
      const steps = []
      for (let i = 1; i <= 2; i++) {
        await page.mouse.click(...(await centre(page, sel))); await sleep(900)
        const s = await F5state(page)
        steps.push(s); log(`    after press ${i}:`, s)
        if (press === 'medical' ? s.medicalTab === 'true' : !/December/.test(s.month || '')) break
      }
      const after = steps
      await page.mouse.move(2, 860)
      await shot(page, `F5-${tag}-after-desktop`)
      /* back to 15 Dec: was the note written, with whom? */
      if (await vis(page, '#icPickCancel')) { log('    (the picker still up: closed by its own Cancel to look at the day)'); await page.click('#icPickCancel'); await sleep(500) }
      if (press === 'medical') { if ((await F5state(page)).medicalTab === 'true') await page.click('#inMemberMode') } else if (!/December/.test((await F5state(page)).month || '')) await page.click('#icPrev')
      await sleep(800)
      if (!(await vis(page, '[data-testid="win-inputsday"]'))) {
        await page.click('#inpCal [data-icday="2026-12-15"]')
        await page.waitForSelector('[data-testid="win-inputsday"]', { state: 'visible' }); await sleep(400)
      }
      const day = await page.evaluate(() => [...document.querySelectorAll('[data-testid="win-inputsday"] *')].filter(e => (e.children.length === 0 && /Brief prep|\bAce\b/.test(e.textContent || '')) || (e.value && /Brief prep/.test(e.value))).map(e => (e.value || e.textContent).trim()).slice(0, 6))
      log('    15 Dec opened again, its note:', day)
      await shot(page, `F5-${tag}-day-again-desktop`, ['[data-testid="win-inputsday"]'])
      fact(`F5-note-${tag}`, { notesBefore, presses: after, dayAgain: day })
    } finally { await browser.close() }
  }
  for (const press of ['medical', 'month', 'sans']) {
    log(`\n== F5 desktop: the input window (2 boxes), then ${press} ==`)
    const { browser, page } = await newPage(dev, 'F5win' + press)
    try {
      await openInputWin(page, dev)
      await fillInputWin(page, 2)
      const sel = press === 'medical' ? '#inMedBtn' : press === 'sans' ? '#inSansMode' : '#icNext'
      log(`    ${sel} under the open window: ${await under(page, sel)}`)
      await page.click(sel); await sleep(900)
      const after = { inputWindow: await inputWin(page), month: await page.evaluate(() => document.querySelector('[data-testid="ic-mon"]')?.textContent.trim() || null), note: await toast(page) }
      log('    after:', after)
      if (press === 'medical') { await page.mouse.move(2, 860); await shot(page, 'F5-inputwindow-medical-after-desktop') }
      fact(`F5-inputwindow-${press}`, after)
    } finally { await browser.close() }
  }
}

/* F6 — ✕, Escape and Cancel on four forms with two boxes; the input window's ✕ with ONE change */
async function F6() {
  const dev = DEVICES.desk
  const forms = {
    addperson: {
      stage: async page => { await openAdd(page, dev) },
      x: null, cancel: '#accAddCancel',
      read: page => addState(page),
    },
    usersrow: {
      stage: async page => {
        await toUsers(page, dev)
        await page.click('.acc-row[data-person="dj"] .acc-tap'); await sleep(400)
        await setVal(page, '.acc-row[data-person="dj"] #accGiveName', 'ace')
        await pick(page, '.acc-row[data-person="dj"] #accGiveRole', await page.$eval('.acc-row[data-person="dj"] #accGiveRole', s => [...s.options].find(o => !o.selected)?.textContent.trim()))
      },
      x: null, cancel: '.acc-row[data-person="dj"] #accEdCancel',
      read: page => page.evaluate(() => ({ open: !!document.querySelector('.acc-row[data-person="dj"] #accGiveName'), name: document.querySelector('.acc-row[data-person="dj"] #accGiveName')?.value ?? null })),
    },
    newleavewar: {
      stage: async page => { await stageWar(page, dev) },
      /* its ✕ is the sheet's only way out by a button (data-testid war-cancel, labelled "Cancel" for a screen reader) */
      x: '[data-testid="war-cancel"]', cancel: '[data-testid="war-sheet"] button.abtn:text-is("Cancel")',
      read: page => page.evaluate(() => ({ open: !!document.querySelector('[data-testid="war-sheet"]'), name: document.querySelector('[data-testid="war-name"]')?.value ?? null })),
    },
    editdetails: {
      stage: async page => {
        await goPage(page, dev, 'tracker')
        await page.waitForSelector('#flowSvg', { state: 'visible', timeout: 30000 }); await sleep(1500)
        await openDetails(page)
      },
      x: '#infoModal button[aria-label^="Close"], #infoModal .x, #infoModal .win-x', cancel: '#ifCancel',
      read: page => page.evaluate(() => ({ open: !!document.querySelector('#infoModal') && document.querySelector('#infoModal').getBoundingClientRect().width > 0, hrs: document.querySelector('#ifHrs')?.value ?? null })),
    },
  }
  const res = {}
  for (const [k, f] of Object.entries(forms)) {
    res[k] = {}
    for (const how of ['x', 'escape', 'cancel']) {
      log(`\n== F6 desktop: ${k}, two boxes, then ${how} ==`)
      const { browser, page } = await newPage(dev, `F6${k}${how}`)
      try {
        await f.stage(page)
        let r
        if (how === 'x') {
          const has = f.x ? await page.locator(f.x).first().isVisible().catch(() => false) : false
          if (!has) { res[k].x = 'there is no ✕'; log('    no ✕ on this form'); continue }
          await page.locator(f.x).first().click(); await sleep(700)
        } else if (how === 'escape') {
          await page.keyboard.press('Escape'); await sleep(700)
        } else {
          const has = await page.locator(f.cancel).first().isVisible().catch(() => false)
          if (!has) { res[k].cancel = 'there is no Cancel'; log('    no Cancel on this form'); continue }
          await page.locator(f.cancel).first().click(); await sleep(700)
        }
        r = { after: await f.read(page), askCard: await page.evaluate(() => { const c = document.querySelector('.askcard, .inped-xask, #dlgModal'); return c && c.getBoundingClientRect().width > 0 ? c.textContent.trim() : null }), note: await toast(page) }
        log(`    after ${how}:`, r)
        res[k][how] = r
      } catch (e) { res[k][how] = 'FAILED: ' + e.message; log('    FAILED', e.message) } finally { await browser.close() }
    }
  }
  fact('F6-forms', res)

  log('\n== F6 desktop: the input window, ONE change, its ✕ ==')
  const { browser, page } = await newPage(dev, 'F6inp')
  try {
    await openInputWin(page, dev)
    await fillInputWin(page, 1)
    await page.click('[data-testid="win-inputedit-x"]')
    await page.waitForSelector('[data-testid="inped-escask"]', { state: 'visible', timeout: 6000 })
    const card = await page.evaluate(() => ({ q: document.querySelector('.inped-xask-q')?.textContent.trim(), buttons: [...document.querySelectorAll('.inped-xask-btns .abtn')].map(b => b.textContent.trim()) }))
    log('    the card:', card)
    await page.keyboard.press('Escape'); await sleep(400)
    const afterEsc = await inputWin(page)
    await page.keyboard.press('Escape'); await sleep(500)
    const escCard = await page.evaluate(() => document.querySelector('.inped-xask-q')?.textContent.trim() || null)
    log('    Escape on the card:', afterEsc, 'Escape again on the window:', escCard)
    fact('F6-inputwindow-x-one-change', { card, escapeOnCard: afterEsc, escapeOnWindowAsks: escCard })
  } finally { await browser.close() }
}
/* "New leave war": a name and dates (round one's staging) */
async function stageWar(page, dev) {
  await goPage(page, dev, 'leavewar')
  await page.waitForSelector('[data-testid="war-picker"]', { state: 'visible', timeout: 30000 })
  await page.selectOption('[data-testid="war-picker"]', { label: '+ New period' })
  await page.waitForSelector('[data-testid="war-sheet"]', { state: 'visible' })
  const isos = await page.$$eval('[data-testid^="war-day-"]', bs => bs.filter(b => !b.disabled && b.getBoundingClientRect().width > 0).map(b => b.dataset.iso))
  const month = isos[Math.floor(isos.length / 2)].slice(0, 7)
  await page.click(`[data-testid="war-day-${month}-01"]`); await sleep(650)
  await page.click(`[data-testid="war-day-${month}-28"]`)
  log(`    on screen: dates ${month}-01 to ${month}-28, the sheet reads "${(await page.textContent('[data-testid="war-selection"]')).trim()}"`)
  await setVal(page, '[data-testid="war-name"]', 'Winter block')
}

/* F7 (Q-I) — the Tracker: two chart edits unsaved, "Edit details" changed, then 149: what comes, in what order */
async function F7() {
  const dev = DEVICES.desk
  log('\n== F7 desktop: two chart edits, Edit details changed, then 149 ==')
  const { browser, page } = await newPage(dev, 'F7')
  try {
    await goPage(page, dev, 'tracker')
    await page.waitForSelector('#flowSvg', { state: 'visible', timeout: 30000 }); await sleep(1500)
    /* the brief's "move two events": a dragged ball saves its position only (the smoke suite's note) — tried first, read */
    await chartEdit(page, 'NEW ACAD 1')
    await chartEdit(page, 'NEW ACAD 2')
    await openDetails(page)
    const steps = []
    log(`    the squadron button under the open window: ${await under(page, '#sqnMenuBtn')}`)
    await page.mouse.click(...(await centre(page, '#sqnMenuBtn'))); await sleep(700)
    steps.push({ press: 'the squadron button (1st)', details: await vis(page, '#infoModal'), menu: await vis(page, '#sqnMenu'), hrs: await page.inputValue('#ifHrs').catch(() => null) })
    log('    after the 1st press:', steps[steps.length - 1])
    if (!(await vis(page, '#sqnMenu'))) { await page.click('#sqnMenuBtn'); await sleep(500); steps.push({ press: 'the squadron button (2nd)', menu: await vis(page, '#sqnMenu') }) }
    await page.click('#sqnMenu .sqm-row[data-unit="u149"]'); await sleep(1200)
    const q1 = await page.evaluate(() => { const m = document.querySelector('#dlgModal'); return m && m.getBoundingClientRect().width > 0 ? { text: document.querySelector('#dlgMsg')?.textContent.trim(), buttons: [...m.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 0).map(b => b.textContent.trim()) } : null })
    const card = await page.evaluate(() => { const c = document.querySelector('.askcard'); return c && c.getBoundingClientRect().width > 0 ? c.textContent.trim() : null })
    steps.push({ press: '149', question: q1, askcard: card, bar: await bar(page) })
    log('    after 149:', steps[steps.length - 1])
    await page.mouse.move(2, 860)
    await shot(page, 'F7-question-after-149-desktop')
    fact('F7', steps)
  } finally { await browser.close() }
}

/* ===================================================================================================== PART 2 — THE PICTURES */

/* 1 — Undo: Bandit's row open, two boxes changed; the card from the top bar's Undo (desktop) */
async function P1() {
  const dev = DEVICES.desk
  log('\n== P1 desktop: Undo ==')
  const { browser, page } = await newPage(dev, 'P1')
  try {
    await toUsers(page, dev)
    await page.click('#accAddOpen')
    await setVal(page, '#accAddCs', 'Bandit'); await setVal(page, '#accAddIni', 'BK')
    await pick(page, '#accAddSeat', 'Pilot'); await pick(page, '#accAddCat', 'C')
    await page.click('#accAdd'); await sleep(900)
    const pid = await page.$$eval('[data-testid="acc-groups"] .acc-row', rs => rs.find(r => /Bandit/.test(r.querySelector('.acc-name')?.textContent || ''))?.dataset.person)
    await page.click(`.acc-row[data-person="${pid}"] .acc-tap`); await sleep(400)
    await setVal(page, `.acc-row[data-person="${pid}"] #accGiveName`, 'bandit')
    await page.click(`.acc-row[data-person="${pid}"] #accGive`); await sleep(900)
    if (!(await vis(page, `.acc-row[data-person="${pid}"] #accEdName`))) { await page.click(`.acc-row[data-person="${pid}"] .acc-tap`); await sleep(400) }
    await setVal(page, `.acc-row[data-person="${pid}"] #accEdName`, 'bandit.k')
    const role = await page.$eval(`.acc-row[data-person="${pid}"] #accEdRole`, s => [...s.options].find(o => !o.selected)?.textContent.trim())
    await pick(page, `.acc-row[data-person="${pid}"] #accEdRole`, role)
    const head = await page.$eval(`.acc-row[data-person="${pid}"] .acc-name`, e => e.textContent.trim())
    const undoT = await page.$eval('#undoBtn', b => ({ disabled: b.disabled, title: b.title }))
    log(`    the row is headed "${head}"; Undo reads`, undoT)
    if (undoT.disabled) fail('Undo is greyed')
    await page.evaluate(() => { document.querySelector('#toastEl')?.remove() })
    await page.hover('#undoBtn')
    const r = await injectCard(page, '#undoBtn', head)
    log('    card:', r)
    await markNew(page)
    await keysOnKeepTyping(page)
    await page.mouse.move(700, 860)
    await measure(page, 'P1-undo-desktop', '#undoBtn')
    await shot(page, '01-undo-desktop', ['#undoBtn', '.g1-card', `.acc-row[data-person="${pid}"]`])
  } finally { await browser.close() }
}

/* 2 — Log out: "Add a person" typed; the card from Logout — his phone (in the ☰ menu) and a desktop */
async function P2() {
  for (const dev of [DEVICES.phone, DEVICES.desk]) {
    log(`\n== P2 ${dev.name}: Logout ==`)
    const { browser, page } = await newPage(dev, 'P2')
    try {
      await openAdd(page, dev)
      let at
      if (dev.name === 'phone') {
        await page.click('#burger'); await page.waitForSelector('#drawerLogout', { state: 'visible' }); await sleep(400)
        at = '#drawerLogout'
      } else { at = '#logout'; await page.hover('#logout') }
      const s = await addState(page)
      log('    the form behind:', s)
      if (s.cs !== 'Bandit' || s.ini !== 'BK') fail('the form lost its typing')
      const r = await injectCard(page, at, 'Add a person')
      log('    card:', r)
      await markNew(page)
      if (dev.name === 'desktop') { await keysOnKeepTyping(page); await page.mouse.move(700, 860) }
      await measure(page, `P2-logout-${dev.name}`, at)
      await shot(page, `02-logout-${dev.name}`, dev.name === 'phone' ? [at, '.g1-card', '#drawer .drawer-row'] : [at, '.g1-card', '#accAddBlock'])
    } finally { await browser.close() }
  }
}

/* 3 — another row: Ace's Users row with two boxes changed, the card from Anvil's row (desktop) */
async function P3() {
  const dev = DEVICES.desk
  log('\n== P3 desktop: another Users row ==')
  const { browser, page } = await newPage(dev, 'P3')
  try {
    await toUsers(page, dev)
    await page.click('.acc-row[data-person="dj"] .acc-tap'); await sleep(400)
    await setVal(page, '.acc-row[data-person="dj"] #accGiveName', 'ace')
    const role = await page.$eval('.acc-row[data-person="dj"] #accGiveRole', s => [...s.options].find(o => !o.selected)?.textContent.trim())
    await pick(page, '.acc-row[data-person="dj"] #accGiveRole', role)
    const head = await page.$eval('.acc-row[data-person="dj"] .acc-name', e => e.textContent.trim())
    const other = await page.$eval('.acc-row[data-person="shaft"] .acc-name', e => e.textContent.trim())
    log(`    Ace's row is headed "${head}", the row pressed "${other}"`)
    await page.hover('.acc-row[data-person="shaft"] .acc-tap')
    const r = await injectCard(page, '.acc-row[data-person="shaft"] .acc-tap', head)
    log('    card:', r)
    await markNew(page)
    await keysOnKeepTyping(page)
    await page.mouse.move(2, 860)
    await page.evaluate(() => document.querySelector('.acc-row[data-person="shaft"] .acc-tap').classList.add('g1-mark-in'))
    await measure(page, 'P3-otherrow-desktop', '.acc-row[data-person="shaft"] .acc-tap')
    await shot(page, '03-otherrow-desktop', ['.acc-row[data-person="dj"]', '.acc-row[data-person="shaft"]', '.g1-card'])
  } finally { await browser.close() }
}

/* 4 — "New leave war" filled on his phone, the card from its ✕ */
async function P4() {
  const dev = DEVICES.phone
  log('\n== P4 phone: New leave war, ✕ ==')
  const { browser, page } = await newPage(dev, 'P4')
  try {
    await stageWar(page, dev)
    const x = '[data-testid="war-cancel"]'
    if (!(await page.locator(x).first().isVisible())) fail('no ✕ on the sheet')
    const s = await page.evaluate(() => ({ name: document.querySelector('[data-testid="war-name"]').value, sel: document.querySelector('[data-testid="war-selection"]').textContent.trim(), title: document.querySelector('[data-testid="war-sheet"]').getAttribute('aria-label') }))
    log('    read back:', s)
    await page.evaluate(x => document.querySelector(x).setAttribute('data-g1-x', '1'), x)
    const r = await injectCard(page, '[data-g1-x]', 'New leave war', '[data-testid="war-sheet"]')
    log('    card:', r)
    await markNew(page)
    await measure(page, 'P4-newleavewar-x-phone', '[data-g1-x]')
    await shot(page, '04-newleavewar-x-phone', ['[data-g1-x]', '.g1-card', '[data-testid="war-name"]', '[data-testid="war-selection"]'])
  } finally { await browser.close() }
}

/* 5 — the input window's own question today: its ✕ with one change, the real card (phone, cropped to the window's head) */
async function P5() {
  const dev = DEVICES.phone
  log('\n== P5 phone: the input window\'s real ✕ card ==')
  const { browser, page } = await newPage(dev, 'P5')
  try {
    await openInputWin(page, dev)
    await fillInputWin(page, 1)
    await page.click('[data-testid="win-inputedit-x"]')
    await page.waitForSelector('[data-testid="inped-escask"]', { state: 'visible', timeout: 6000 })
    await sleep(300)
    const card = await page.evaluate(() => ({ q: document.querySelector('.inped-xask-q')?.textContent.trim(), buttons: [...document.querySelectorAll('.inped-xask-btns .abtn')].map(b => b.textContent.trim()) }))
    log('    the real card reads:', card)
    await shot(page, '05-inputwindow-x-real-phone', ['[data-testid="inped-escask"]', '[data-testid="win-inputedit-x"]'], 24)
    MEASURES['P5-real-card-phone'] = await page.evaluate(() => { const c = document.querySelector('.inped-xask'); const r = c.getBoundingClientRect(); const s = getComputedStyle(c); return { card: [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10), background: s.backgroundColor, border: s.borderTopColor, words: c.textContent.trim() } })
  } finally { await browser.close() }
}

/* 6 — Keep typing with the form out of sight (L5), his phone: the card at 149 (round one's 04d in look A), then results A, B */
async function P6() {
  const dev = DEVICES.phone
  for (const res of ['card', 'A', 'B']) {
    log(`\n== P6 phone: out of sight — ${res} ==`)
    const { browser, page } = await newPage(dev, 'P6' + res)
    try {
      await openAdd(page, dev)
      const sc = await page.evaluate(() => {
        const rows = [...document.querySelectorAll('#accList > *')].filter(r => r.getBoundingClientRect().height > 0)
        rows[Math.min(rows.length - 1, 12)].scrollIntoView({ block: 'center' })
        const f = document.querySelector('#accAddBlock').getBoundingClientRect(), b = document.querySelector('.topbar').getBoundingClientRect()
        return { formBottom: Math.round(f.bottom), barBottom: Math.round(b.bottom), scrollY: Math.round(scrollY) }
      })
      log('    scrolled:', sc)
      if (sc.formBottom > sc.barBottom) fail('the form is still on screen')
      const kept = await addState(page)
      if (kept.cs !== 'Bandit' || kept.ini !== 'BK') fail('the typing went')
      await openMenu(page)
      await page.evaluate(() => { const r = document.querySelector('#sqnMenu .sqm-row[data-unit="u149"]'); r.style.background = getComputedStyle(document.documentElement).getPropertyValue('--raised').trim() })
      if (res === 'card') {
        const r = await injectCard(page, '#sqnMenu .sqm-row[data-unit="u149"]', 'Add a person', '.sqm-wrap')
        log('    card:', r)
        await markNew(page)
        await measure(page, 'P6-outofsight-card-phone', '#sqnMenu .sqm-row[data-unit="u149"]')
        await shot(page, '06-outofsight-card-phone', ['#burger', '#sqnMenu', '#sqnMenuBtn', '.g1-card'])
        continue
      }
      /* Keep typing pressed (drawn): the card gone, the menu closed by the app's own Escape */
      await page.keyboard.press('Escape')
      await page.waitForSelector('#sqnMenu', { state: 'detached' })
      await page.evaluate(() => document.activeElement && document.activeElement.blur())
      if (res === 'A') {
        /* A: the page brought back so the form is in view, below the top bar; the caret's box (Initials) outlined */
        const y = await page.evaluate(() => {
          /* "in view" is below everything that stays pinned at the top while the page scrolls: the top bar, and on the
             phone Admin's own pinned strip of jumps (People · From other squadrons) — found by its position, not named */
          const f = document.querySelector('#accAddBlock')
          const cover = () => Math.max(0, ...[...document.querySelectorAll('body *')].filter(e => { const s = getComputedStyle(e); if (s.position !== 'sticky' && s.position !== 'fixed') return false; const r = e.getBoundingClientRect(); return r.width > 100 && r.height > 0 && r.top < 160 && r.bottom < 300 && !e.contains(f) }).map(e => e.getBoundingClientRect().bottom))
          window.scrollBy(0, f.getBoundingClientRect().top - cover() - 10)
          window.scrollBy(0, f.getBoundingClientRect().top - cover() - 10)
          return { formTop: Math.round(f.getBoundingClientRect().top), pinnedBottom: Math.round(cover()), scrollY: Math.round(scrollY) }
        })
        await sleep(300)
        log('    A — brought back:', y)
        const inView = await page.evaluate(() => { const r = document.querySelector('#accAddIni').getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { ok: !!e && e.id === 'accAddIni', at: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], under: e ? e.tagName + '#' + e.id + '.' + String(e.className).split(' ')[0] : null } })
        log('    A — Initials:', inView)
        if (!inView.ok) fail('Initials is not in view after the scroll back')
        await page.evaluate(() => { const i = document.querySelector('#accAddIni'); i.classList.add('g1-mark'); const w = i.parentElement; w.style.position = w.style.position || 'relative'; const t = document.createElement('span'); t.className = 'g1-tag'; t.textContent = 'New'; w.appendChild(t) })
        const s = await addState(page)
        log('    A — the form reads:', s)
        await shot(page, '06A-keeptyping-broughtback-phone', ['#sqnMenuBtn', '#accAddBlock'])
      } else {
        const s = await page.evaluate(() => { const f = document.querySelector('#accAddBlock').getBoundingClientRect(), b = document.querySelector('.topbar').getBoundingClientRect(); return { formBottom: Math.round(f.bottom), barBottom: Math.round(b.bottom), scrollY: Math.round(scrollY), menu: !!document.querySelector('#sqnMenu') } })
        log('    B — left where it was:', s)
        if (s.formBottom > s.barBottom) fail('B: the form came into view')
        await shot(page, '06B-keeptyping-leftwhereitwas-phone', ['.topbar', '#accList'])
      }
    } finally { await browser.close() }
  }
}

/* 7 — the two cards side by side (W4), crops only: the input window's real card and the drawn one at 149, desktop */
async function P7() {
  const dev = DEVICES.desk
  log('\n== P7 desktop: the two cards ==')
  let { browser, page } = await newPage(dev, 'P7a')
  try {
    await openInputWin(page, dev)
    await fillInputWin(page, 1)
    await page.click('[data-testid="win-inputedit-x"]')
    await page.waitForSelector('[data-testid="inped-escask"]', { state: 'visible', timeout: 6000 }); await sleep(300)
    log('    the real card:', await page.evaluate(() => document.querySelector('.inped-xask').textContent.trim()))
    await page.mouse.move(2, 860)
    const clip = await page.evaluate(() => { const r = document.querySelector('.inped-xask').getBoundingClientRect(), x = document.querySelector('[data-testid="win-inputedit-x"]').getBoundingClientRect(); const L = Math.min(r.left, x.left) - 16, T = Math.min(r.top, x.top) - 16; return { x: L, y: T, width: Math.max(r.right, x.right) + 16 - L, height: r.bottom + 16 - T } })
    await page.screenshot({ path: path.join(OUT, '07a-real-closeit-desktop-crop.png'), clip })
    log('    picture 07a-real-closeit-desktop-crop.png')
  } finally { await browser.close() }
  ;({ browser, page } = await newPage(dev, 'P7b'))
  try {
    await openAdd(page, dev)
    await openMenu(page)
    await page.evaluate(() => { const r = document.querySelector('#sqnMenu .sqm-row[data-unit="u149"]'); r.style.background = getComputedStyle(document.documentElement).getPropertyValue('--raised').trim() })
    await injectCard(page, '#sqnMenu .sqm-row[data-unit="u149"]', 'Add a person', '.sqm-wrap')
    await markNew(page)
    await page.mouse.move(2, 860)
    await measure(page, 'P7-drawn-at-149-desktop', '#sqnMenu .sqm-row[data-unit="u149"]')
    const clip = await page.evaluate(() => { const r = document.querySelector('.g1-card').getBoundingClientRect(), x = document.querySelector('#sqnMenu .sqm-row[data-unit="u149"]').getBoundingClientRect(); const L = Math.min(r.left, x.left) - 16, T = Math.min(r.top, x.top) - 16; return { x: L, y: T, width: Math.max(r.right, x.right) + 16 - L, height: r.bottom + 16 - T } })
    await page.screenshot({ path: path.join(OUT, '07b-drawn-discard-desktop-crop.png'), clip })
    log('    picture 07b-drawn-discard-desktop-crop.png')
    /* side by side, at the same scale, on a plain page */
    const a = fs.readFileSync(path.join(OUT, '07a-real-closeit-desktop-crop.png')).toString('base64')
    const b = fs.readFileSync(path.join(OUT, '07b-drawn-discard-desktop-crop.png')).toString('base64')
    const p2 = await page.context().newPage()
    await p2.setContent(`<body style="margin:0;background:#0b0d10;display:flex;gap:24px;align-items:flex-start;padding:16px;font:600 13px system-ui;color:#aab4c0">
      <figure style="margin:0"><figcaption style="margin-bottom:8px">Today, built: the input window's ✕</figcaption><img id=a src="data:image/png;base64,${a}"></figure>
      <figure style="margin:0"><figcaption style="margin-bottom:8px">Drawn: at a pick of 149 (look A)</figcaption><img id=b src="data:image/png;base64,${b}"></figure></body>`)
    await p2.evaluate(() => Promise.all([...document.images].map(i => i.decode())))
    await p2.evaluate(() => { for (const i of document.images) i.style.width = (i.naturalWidth / 2) + 'px' })
    const box = await p2.evaluate(() => { const r = Math.max(...[...document.querySelectorAll('figure')].map(f => f.getBoundingClientRect().right)) + 16, h =Math.max(...[...document.querySelectorAll('figure')].map(f => f.getBoundingClientRect().bottom)) + 16; return { width: r, height: h } })
    await p2.screenshot({ path: path.join(OUT, '07-two-cards-desktop-crop.png'), clip: { x: 0, y: 0, width: box.width, height: box.height } })
    log('    picture 07-two-cards-desktop-crop.png')
  } finally { await browser.close() }
}

;(async () => {
  log(VERSION, '—', new Date().toISOString(), '— origin', ORIGIN, ONLY ? `— only ${ONLY}` : '')
  let bad = 0
  const run = async (n, f) => { if (ONLY && ONLY !== n) return; try { await f() } catch (e) { bad++; log(`FAILED ${n}:`, e.message) } }
  for (const [n, f] of Object.entries({ F1, F2, F3, F4, F5, F6, F7, P1, P2, P3, P4, P5, P6, P7 })) await run(n, f)
  const prev = f => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')) } catch { return {} } }
  fs.writeFileSync(path.join(OUT, 'facts.json'), JSON.stringify(ONLY ? { ...prev('facts.json'), ...FACTS } : FACTS, null, 2))
  fs.writeFileSync(path.join(OUT, 'measures.json'), JSON.stringify(ONLY ? { ...prev('measures.json'), ...MEASURES } : MEASURES, null, 2))
  fs.writeFileSync(path.join(OUT, 'run.log'), LOG.join('\n') + '\n')
  log(ERRORS.length ? `${ERRORS.length} console/page/HTTP error(s)` : 'no console error, page error or 4xx')
  log(bad ? `${bad} flow(s) FAILED` : 'all flows done')
  process.exit(bad ? 1 : 0)
})()
