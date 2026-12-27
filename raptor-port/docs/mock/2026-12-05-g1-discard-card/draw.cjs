/* G1-0 — "Discard what you typed?" drawn on the real running app (his D3349, 5 Dec 26; D1625: drawn and shown first).
   Nothing here is built. The card is a CLONE of the app's own question card (ui/AskCard.tsx, its classes .askcard /
   .askcard-q / .askcard-btns, the buttons .abtn.danger and .abtn.primary — the input window's "Close it and lose them?"
   look), placed by a copy of AskCard's own placing rule, hanging from the control pressed.

   Run from raptor-port/ against a served build:
     npx vite preview --outDir <build> --port 4291 --strictPort
     node docs/mock/2026-12-05-g1-discard-card/draw.cjs            (every flow)
     ONLY=desk|phone|oos|today node docs/mock/...                    (one flow, into ./only-<flow>/)
   Pictures, measures.json and run.log go into this folder (an unfiltered run empties its pictures first). */
const path = require('path')
const fs = require('fs')
const { chromium, webkit } = require('playwright')

const VERSION = 'g1-discard-card draw v1'
const ORIGIN = process.env.G1_ORIGIN || 'http://localhost:4291/'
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
const fail = m => { throw new Error('PREMISE FAILED: ' + m) }

const DEVICES = {
  desk: { name: 'desktop', engine: chromium, ctx: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 } },
  phone: { name: 'phone', engine: webkit, ctx: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } },
}

const WORDS_A = 'Discard what you typed?'
const wordsB = form => `Discard what you typed in ${form}?`

/* the marks for the owner: magenta outline (takes no room) and a child tag — never a box laid over measured coordinates */
const MARK_CSS = `
.g1-mark{outline:2px solid #ff2d95 !important;outline-offset:3px}
.g1-mark-in{outline:2px solid #ff2d95 !important;outline-offset:-2px}
.g1-tag{position:absolute;top:-11px;right:-8px;z-index:2;background:#ff2d95;color:#fff;font:700 10px/1 system-ui,-apple-system,'Segoe UI',sans-serif;
  padding:3px 6px;border-radius:6px;letter-spacing:.02em;pointer-events:none;white-space:nowrap}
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
  await page.addStyleTag({ content: MARK_CSS })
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
    try { await page.waitForSelector(`#drawerNav a[data-page="${p}"]`, { state: 'visible', timeout: 4000 }) } catch {
      const st = await page.evaluate(() => ({ drawer: document.querySelector('#drawer')?.className, top: (() => { const r = document.querySelector('#burger').getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e ? e.tagName + '.' + e.className + '#' + e.id : null })() }))
      log('  the ☰ menu did not open:', st)
      await page.screenshot({ path: path.join(OUT, '_debug-burger.png') })
      throw new Error('the ☰ menu did not open')
    }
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
  /* a phone's Admin opens on its list of sections: Users is tapped first */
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

async function openMenu(page, dev) {
  await page.click('#sqnMenuBtn')
  await page.waitForSelector('#sqnMenu .sqm-row[data-unit="u149"]', { state: 'visible' })
  await page.waitForTimeout(250)
  const rows = await page.$$eval('#sqnMenu .sqm-row', rs => rs.map(r => [...r.children].filter(c => c.getBoundingClientRect().width > 1).map(c => c.textContent.trim()).filter(Boolean).join(' ')))
  log(`  squadron menu open, rows: ${JSON.stringify(rows)}`)
}

/* the 149 row as the control pressed: the menu's own raised row look (.sb-moreitem:hover's var(--raised)) */
async function pressLook(page) {
  await page.evaluate(() => {
    const r = document.querySelector('#sqnMenu .sqm-row[data-unit="u149"]')
    r.style.background = getComputedStyle(document.documentElement).getPropertyValue('--raised').trim() || 'var(--raised)'
  })
}

/* THE CARD — a clone of AskCard's markup, placed by a copy of AskCard.place() (ui/AskCard.tsx: GAP 9, EDGE 8; below the
   control where there is room, else above; left edge on the control's left when its middle is in the left half, its
   right edge on the control's right otherwise; the pointer at the control's middle, 14px from either end at most). */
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
    /* words C (Fable's read, 5 Dec 26): his question unchanged, the form named on the card's own second line (AskCard's
       .askcard-sub, as the app's built cards carry one) */
    if (sub) {
      const sp = document.createElement('span')
      sp.className = 'askcard-sub'
      sp.textContent = sub
      card.querySelector('.askcard-q').after(sp)
    }
    /* the one style the app does not have: above the open squadron menu (its panel 490, the top bar raised to 490 while it
       is open — 02-shell.css), so the card can hang from a row of it; AskCard's own layers are 30 and 415 */
    card.style.zIndex = '495'
    /* drawn INSIDE the squadron menu's own wrap (.sqm-wrap): the menu closes when the keys leave its wrap (SquadronMenu's
       onBlur) and on a press outside it — a card that holds the keys while the menu stays open must stand inside it
       (a requirement this drawing found; README) */
    const wrap = at.closest('.sqm-wrap') || document.body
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
    /* as AskCard: a parent that makes a fixed box's frame of reference (a transform, a backdrop filter) is measured out */
    const o = card.getBoundingClientRect()
    card.style.left = Math.round(left - (o.left - left)) + 'px'
    card.style.top = Math.round(top - (o.top - top)) + 'px'
    const c = card.getBoundingClientRect()
    return { side, card: [c.left, c.top, c.width, c.height].map(v => Math.round(v * 10) / 10), control: [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10) }
  }, [atSel, q, sub])
}

/* "New" on the card: its outline and a child tag (the card's own ::before is its pointer, so the tag is a child) — and the
   check that marking moved nothing */
async function markNew(page) {
  const res = await page.evaluate(() => {
    const c = document.querySelector('.g1-card')
    const b = c.getBoundingClientRect()
    c.classList.add('g1-mark')
    const t = document.createElement('span'); t.className = 'g1-tag'; t.textContent = 'New'; c.appendChild(t)
    const a = c.getBoundingClientRect()
    const tr = t.getBoundingClientRect()
    return { same: b.left === a.left && b.top === a.top && b.width === a.width && b.height === a.height, tagInScreen: tr.left >= 0 && tr.top >= 0 && tr.right <= innerWidth }
  })
  if (!res.same) fail('marking the card changed its box')
  if (!res.tagInScreen) fail('the New tag runs off the screen')
}

/* measures of the drawn card against the app's own: its buttons' heights and edges, its words' size, the gap to its control,
   the keys' place, and — the new part against its neighbour — the card's left edge against the pressed row's first letter */
async function measure(page, key, atSel) {
  const m = await page.evaluate(atSel => {
    const c = document.querySelector('.g1-card')
    const at = document.querySelector(atSel)
    const cr = c.getBoundingClientRect(), ar = at.getBoundingClientRect()
    const q = c.querySelector('.askcard-q'), qs = getComputedStyle(q)
    const go = c.querySelector('.g1-go').getBoundingClientRect(), stay = c.querySelector('.g1-stay').getBoundingClientRect()
    /* the first letter of the row (its number) — a text range, not the box */
    const num = at.querySelector('.sqm-num')
    let letter = null
    if (num && num.firstChild) { const rg = document.createRange(); rg.setStart(num.firstChild, 0); rg.setEnd(num.firstChild, 1); letter = rg.getBoundingClientRect().left }
    const lines = Math.round(q.getBoundingClientRect().height / parseFloat(qs.lineHeight))
    const r1 = x => Math.round(x * 10) / 10
    return {
      card: { left: r1(cr.left), top: r1(cr.top), width: r1(cr.width), height: r1(cr.height) },
      control: { left: r1(ar.left), top: r1(ar.top), right: r1(ar.right), bottom: r1(ar.bottom) },
      gapControlToCard: r1(cr.top - ar.bottom),
      cardLeftMinusRowLeft: r1(cr.left - ar.left),
      cardLeftMinusRowFirstLetter: letter == null ? null : r1(cr.left - letter),
      question: { fontSize: qs.fontSize, fontWeight: qs.fontWeight, lines, text: q.textContent },
      discard: { w: r1(go.width), h: r1(go.height) }, keepTyping: { w: r1(stay.width), h: r1(stay.height) },
      buttonsRightToCardRight: r1(cr.right - stay.right),
      cardInsideScreen: cr.left >= 8 && cr.right <= innerWidth - 8 && cr.bottom <= innerHeight,
    }
  }, atSel)
  MEASURES[key] = m
  log(`  measures ${key}:`, m)
  return m
}

/* the keys land on Keep typing — reached by the keyboard so the ring shown is the app's own :focus-visible */
async function keysOnKeepTyping(page) {
  await page.evaluate(() => document.querySelector('.g1-go').focus())
  await page.keyboard.press('Tab')
  const on = await page.evaluate(() => document.activeElement?.classList.contains('g1-stay') && document.activeElement.matches(':focus-visible'))
  if (!on) fail('the keys are not on Keep typing')
  log('  the keys are on Keep typing (its :focus-visible ring is the app\'s own .abtn ring)')
}

/* the measured app card beside ours: read the real .askcard rules from the stylesheet the build serves */
async function appCardRules(page) {
  return page.evaluate(() => {
    const want = ['.askcard', '.askcard-q', '.askcard-btns .abtn']
    const got = {}
    for (const sh of document.styleSheets) {
      let rules; try { rules = sh.cssRules } catch { continue }
      for (const r of rules) if (r.selectorText && want.includes(r.selectorText)) got[r.selectorText] = r.style.cssText
    }
    return got
  })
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
      /* the box is in the screen's own terms, as the clip is: adding the scroll put the scrolled crops (04b, 04c) 900px down
         the people list, both the same picture with no card (Fable's read P1, 5 Dec 26) */
      return { x: L, y: T, width: R - L, height: B - T }
    }, [clipEls, pad])
    await page.screenshot({ path: path.join(OUT, name + '-crop.png'), clip, caret: 'initial' })
    log(`  picture ${name}-crop.png`)
  }
}

/* ---- the Add a person flow: pictures 01, 02, 03, 05 at one size ---- */
async function flowAdd(dev) {
  log(`\n== ${dev.name}: Add a person, then a pick of 149 ==`)
  const { browser, page } = await newPage(dev)
  try {
    await openAdd(page, dev)
    const crop = ['#sqnMenu', '#sqnMenuBtn', '#accAddBlock', '.g1-card']
    /* 01 — today: the form with two boxes filled, the menu open, the 149 row about to be pressed (outlined) */
    await openMenu(page, dev)
    await page.evaluate(() => document.querySelector('#sqnMenu .sqm-row[data-unit="u149"]').classList.add('g1-mark-in'))
    if (dev.name === 'desktop') await page.hover('#sqnMenu .sqm-row[data-unit="u149"]')
    await shot(page, `01-today-${dev.name}`, crop)
    await page.evaluate(() => document.querySelector('#sqnMenu .sqm-row[data-unit="u149"]').classList.remove('g1-mark-in'))
    /* 02 — words A, his alone */
    await pressLook(page)
    await injectCard(page, '#sqnMenu .sqm-row[data-unit="u149"]', WORDS_A)
    await markNew(page)
    if (dev.name === 'desktop') { await keysOnKeepTyping(page); await page.mouse.move(2, 860) }
    await measure(page, `02-wordsA-${dev.name}`, '#sqnMenu .sqm-row[data-unit="u149"]')
    if (!(await page.isVisible('#accAddBlock'))) fail('the form is not on screen behind the card')
    await shot(page, `02-wordsA-${dev.name}`, crop)
    /* 03 — words B, the form named as the app names it on screen */
    await injectCard(page, '#sqnMenu .sqm-row[data-unit="u149"]', wordsB('Add a person'))
    await markNew(page)
    if (dev.name === 'desktop') { await keysOnKeepTyping(page); await page.mouse.move(2, 860) }
    await measure(page, `03-wordsB-${dev.name}`, '#sqnMenu .sqm-row[data-unit="u149"]')
    await shot(page, `03-wordsB-${dev.name}`, crop)
    MEASURES['app-card-rules'] = await appCardRules(page)
    /* 05 — Keep typing pressed: the card gone, the menu closed by the app's own Escape, the form as typed, the caret back
       in Initials (the box last filled) */
    await page.evaluate(() => document.querySelectorAll('.g1-card').forEach(n => n.remove()))
    await page.keyboard.press('Escape')
    await page.waitForSelector('#sqnMenu', { state: 'detached' })
    /* Escape puts the keys back on the squadron button (the menu's own rule); Keep typing puts them back in the form — so
       the button lets go of them here, and on a desktop the box takes them below */
    await page.evaluate(() => document.activeElement && document.activeElement.blur())
    const cs = await page.inputValue('#accAddCs'), ini = await page.inputValue('#accAddIni')
    if (cs !== 'Bandit' || ini !== 'BK') fail('the form lost its typing')
    log(`  after Keep typing: Callsign/Name "${cs}", Initials "${ini}", menu closed`)
    if (dev.name === 'desktop') {
      await page.evaluate(() => { const e = document.querySelector('#accAddIni'); e.focus(); e.setSelectionRange(e.value.length, e.value.length) })
      const f = await page.evaluate(() => document.activeElement?.id)
      if (f !== 'accAddIni') fail('the caret is not back in Initials')
    }
    await page.evaluate(() => document.querySelector('#accAddIni').classList.add('g1-mark'))
    await page.mouse.move(2, 860)
    await shot(page, `05-keeptyping-${dev.name}`, ['#burger', '#sqnMenuBtn', '#accAddBlock'])
  } finally { await browser.close() }
}

/* ---- today, for real: 149 pressed with the form filled — what the app does now (the form closes, the typing gone) ---- */
async function flowToday(dev) {
  log(`\n== ${dev.name}: today, 149 really pressed ==`)
  const { browser, page } = await newPage(dev)
  try {
    await openAdd(page, dev)
    await openMenu(page, dev)
    await page.click('#sqnMenu .sqm-row[data-unit="u149"]')
    await page.waitForTimeout(2500)
    const left = await page.evaluate(() => ({ form: !!document.querySelector('#accAddBlock'), open: !!document.querySelector('#accAddOpen'), bar: document.querySelector('#sqnMenuBtn').textContent.trim(), note: document.querySelector('#toastEl')?.textContent || '' }))
    log('  after the press:', left)
    /* (this build, the guard-rail branch before KR-1b … KR-4, still REFUSES the pick over the half-typed form with a grey
       "Blocked:" note; the batch's KR-4 makes it close quietly, typing dropped — D2825; G1 then puts the card in front.
       Pictured as it is, never failed: what "today" is on this build is itself a finding for the README) */
    log(left.form ? '  TODAY ON THIS BUILD: the pick is refused, the form kept, a note says why' : '  TODAY ON THIS BUILD: the form closed, the typing gone')
    await page.mouse.move(2, 860)
    await shot(page, `01b-today-after-press-${dev.name}`, ['#burger', '#sqnMenuBtn', '#toastEl', '#accAddBlock'])
  } finally { await browser.close() }
}

/* ---- the brief's out-of-sight case (phone): "New leave war" half filled, then away from the Leave War — tried ---- */
async function flowOutOfSight(dev) {
  log(`\n== ${dev.name}: New leave war half filled, then a press on the squadron button ==`)
  const { browser, page } = await newPage(dev)
  try {
    await goPage(page, dev, 'leavewar')
    await page.waitForSelector('[data-testid="war-picker"]', { state: 'visible', timeout: 30000 })
    await page.selectOption('[data-testid="war-picker"]', { label: '+ New period' })
    await page.waitForSelector('[data-testid="war-sheet"]', { state: 'visible' })
    /* box 1, the dates: two taps on the sheet's own calendar */
    const isos = await page.$$eval('[data-testid^="war-day-"]', bs => bs.filter(b => !b.disabled && b.getBoundingClientRect().width > 0).map(b => b.dataset.iso))
    const month = isos[Math.floor(isos.length / 2)].slice(0, 7)
    const from = `${month}-01`, to = `${month}-28`
    await page.click(`[data-testid="war-day-${from}"]`)
    await page.waitForTimeout(650)
    await page.click(`[data-testid="war-day-${to}"]`)
    const sel = (await page.textContent('[data-testid="war-selection"]')).trim()
    log(`  on screen: dates picked ${from} to ${to}, the sheet reads "${sel}"`)
    /* box 2, the name: typed over the one the dates gave */
    await setVal(page, '[data-testid="war-name"]', 'Winter block')
    await page.mouse.move(2, 860)
    await shot(page, `04x1-newleavewar-half-filled-${dev.name}`, ['[data-testid="war-sheet"]'])
    /* THE BRIEF'S ROUTE, TRIED: a press outside the sheet. Every Leave War sheet but two closes on a press anywhere off it
       (Sheet.tsx — the scrim, and on a touch screen a page-wide shield), so the press meant for the squadron button, the ☰
       menu or a page name closes the sheet and does nothing else. Here, the squadron button, where a finger would land. */
    const under = await page.evaluate(() => { const r = document.querySelector('#sqnMenuBtn').getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e ? e.tagName + '.' + e.className : null })
    log(`  under the squadron button's middle: ${under}`)
    await page.click('#sqnMenuBtn', { force: true })
    await page.waitForTimeout(900)
    const after = await page.evaluate(() => ({ sheet: !!document.querySelector('[data-testid="war-sheet"]'), menu: !!document.querySelector('#sqnMenu'), page: document.querySelector('.page.on')?.id }))
    log('  after the press on the squadron button:', after)
    await page.mouse.move(2, 860)
    await shot(page, `04x2-newleavewar-after-press-${dev.name}`)
    if (after.sheet) log('  NOTE: the sheet survived the press — the out-of-sight route may exist after all')
  } finally { await browser.close() }
}

/* ---- the Tracker's "Edit details" (§3: its fields lost) — the same test of the out-of-sight route ---- */
async function flowTrackerOutside(dev) {
  log(`\n== ${dev.name}: the Tracker's Edit details half filled, then the ☰ menu ==`)
  const { browser, page } = await newPage(dev)
  try {
    await goPage(page, dev, 'tracker')
    await page.waitForSelector('#flowSvg', { state: 'visible', timeout: 30000 })
    await page.waitForTimeout(1500)
    await page.locator('#flowSvg text', { hasText: 'ST-02' }).first().click({ force: true })
    await page.waitForSelector('#popEditInfo', { state: 'visible' })
    await page.click('#popEditInfo')
    await page.waitForSelector('#infoModal', { state: 'visible' })
    log(`  as it opened: Hours "${await page.inputValue('#ifHrs')}", Crew "${await page.inputValue('#ifCrew')}"`)
    await page.evaluate(() => {
      for (const [s, v] of [['#ifHrs', '2.0 Hrs'], ['#ifCrew', 'UP/UW']]) {
        const el = document.querySelector(s)
        const P = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
        Object.getOwnPropertyDescriptor(P, 'value').set.call(el, v)
        el.dispatchEvent(new Event('input', { bubbles: true }))
      }
    })
    log(`  on screen: Hours "${await page.inputValue('#ifHrs')}", Crew "${await page.inputValue('#ifCrew')}"`)
    await page.mouse.move(2, 860)
    await shot(page, `04y1-tracker-editdetails-half-filled-${dev.name}`)
    const under = await page.evaluate(() => { const r = document.querySelector('#burger').getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e ? e.tagName + '#' + e.id : null })
    log(`  under the ☰ button's middle: ${under}`)
    await page.click('#burger', { force: true })
    await page.waitForTimeout(900)
    const after = await page.evaluate(() => ({ window: !!document.querySelector('#infoModal'), drawerOpen: /open/.test(document.querySelector('#drawer')?.className || '') }))
    log('  after the press on ☰:', after)
    await page.mouse.move(2, 860)
    await shot(page, `04y2-tracker-after-press-${dev.name}`)
  } finally { await browser.close() }
}

/* ---- the out-of-sight case that DOES arise on the phone: "Add a person" typed, then the list scrolled down so the form is
   off the screen, then the squadron menu and 149 — words A and words B ---- */
async function flowAddScrolled(dev) {
  log(`\n== ${dev.name}: Add a person typed, scrolled out of sight, then 149 ==`)
  const { browser, page } = await newPage(dev)
  try {
    await openAdd(page, dev)
    /* every scroll first, the drawing last (the guide's trap); the scroll done by the page's own scroller */
    const sc = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('#accList > *')].filter(r => r.getBoundingClientRect().height > 0)
      const target = rows[Math.min(rows.length - 1, 12)]
      target.scrollIntoView({ block: 'center' })
      const f = document.querySelector('#accAddBlock').getBoundingClientRect()
      const bar = document.querySelector('.topbar').getBoundingClientRect()
      return { rows: rows.length, formBottom: Math.round(f.bottom), barBottom: Math.round(bar.bottom), scrollY: Math.round(scrollY) }
    })
    log('  scrolled:', sc)
    if (sc.formBottom > sc.barBottom) fail('the form is still on screen after the scroll')
    const kept = [await page.inputValue('#accAddCs'), await page.inputValue('#accAddIni')]
    if (kept[0] !== 'Bandit' || kept[1] !== 'BK') fail('the typing went with the scroll')
    log(`  the form is off the screen above, still holding "${kept[0]}" and "${kept[1]}"`)
    await page.mouse.move(2, 860)
    await shot(page, `04a-outofsight-scrolled-${dev.name}`)
    await openMenu(page, dev)
    await pressLook(page)
    for (const [k, q, sub] of [['04b-outofsight-wordsA', WORDS_A], ['04c-outofsight-wordsB', wordsB('Add a person')],
      ['04d-outofsight-wordsC', WORDS_A, 'Add a person']]) {
      await injectCard(page, '#sqnMenu .sqm-row[data-unit="u149"]', q, sub)
      await markNew(page)
      await measure(page, `${k}-${dev.name}`, '#sqnMenu .sqm-row[data-unit="u149"]')
      await shot(page, `${k}-${dev.name}`, ['#burger', '#sqnMenu', '#sqnMenuBtn', '.g1-card'])
    }
  } finally { await browser.close() }
}

;(async () => {
  log(VERSION, '—', new Date().toISOString(), '— origin', ORIGIN, ONLY ? `— only ${ONLY}` : '')
  let bad = 0
  const run = async f => { try { await f() } catch (e) { bad++; log('FAILED:', e.message) } }
  if (!ONLY || ONLY === 'desk') await run(() => flowAdd(DEVICES.desk))
  if (!ONLY || ONLY === 'phone') await run(() => flowAdd(DEVICES.phone))
  if (!ONLY || ONLY === 'today') { await run(() => flowToday(DEVICES.desk)); await run(() => flowToday(DEVICES.phone)) }
  if (!ONLY || ONLY === 'oos') {
    await run(() => flowAddScrolled(DEVICES.phone))
    await run(() => flowOutOfSight(DEVICES.phone))
    await run(() => flowOutOfSight(DEVICES.desk))
    await run(() => flowTrackerOutside(DEVICES.phone))
  }
  fs.writeFileSync(path.join(OUT, 'measures.json'), JSON.stringify(MEASURES, null, 2))
  fs.writeFileSync(path.join(OUT, 'run.log'), LOG.join('\n') + '\n')
  log(bad ? `${bad} flow(s) FAILED` : 'all flows done')
  process.exit(bad ? 1 : 0)
})()
