/* G1 placements — "Discard what you typed?" (look A, his D3365) hanging from each control not drawn before, and question
   3's case (Admin's other section). Chat 321, 8 Dec 26, for his morning look. Nothing here is built.

   Started from round two's script (../2026-12-07-g1-round2/draw.cjs): the same sign-in, sizes, marks, the drawn card a
   clone of the app's own question card markup (ui/AskCard.tsx), placed by a copy of AskCard.place() (9px from the
   control, 8px from the screen's edge, below where there is room, its pointer at the control's middle), look A scoped to
   the drawn card only. NEW here: the buttons read "Discard" · "Keep editing" (his D3413 143 A), and the card is drawn
   inside the open menu's or list's own wrapper, above its layer (the G1-2 brief's Fable check F1: 490 the bar's menu,
   440 the ☰ menu, 500 the bell's list), so the menu or list stays open under it. Each crop carries the change's plain
   name on the picture (his D1222, D3121).

   Run from raptor-port/ against a served build:
     npx vite preview --outDir dist-g1draw --port 4297 --strictPort
     node docs/mock/2026-12-08-g1-placements/draw.cjs            (every flow)
     ONLY=P1|…|P8 node docs/mock/2026-12-08-g1-placements/draw.cjs  (one flow, into ./only-<flow>/)
   Pictures, measures.json and facts.json go into this folder; the run's log goes outside the copy (LOGDIR). */
const path = require('path')
const fs = require('fs')
const { chromium, webkit } = require('playwright')

const VERSION = 'g1-placements draw v1'
const ORIGIN = process.env.G1_ORIGIN || 'http://localhost:4297/'
const ONLY = process.env.ONLY || ''
const ROOT = __dirname
const OUT = ONLY ? path.join(ROOT, 'only-' + ONLY) : ROOT
const LOGDIR = process.env.LOGDIR || 'D:/raptor-work/321/draw-logs'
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
async function injectCard(page, atSel, sub, wrapSel) {
  return page.evaluate(([atSel, q, keep, sub, wrapSel]) => {
    document.querySelectorAll('.g1-card').forEach(n => n.remove())
    const at = document.querySelector(atSel)
    if (!at) throw new Error('no control ' + atSel)
    const r = at.getBoundingClientRect()
    let z = 30
    for (let e = at; e && e !== document.documentElement; e = e.parentElement) { const v = parseInt(getComputedStyle(e).zIndex, 10); if (!isNaN(v)) z = Math.max(z, v) }
    const wrap = (wrapSel && (at.closest(wrapSel) || document.querySelector(wrapSel))) || document.body
    for (let e = wrap; e && e !== document.documentElement; e = e.parentElement) { const v = parseInt(getComputedStyle(e).zIndex, 10); if (!isNaN(v)) z = Math.max(z, v) }
    const card = document.createElement('div')
    card.className = 'askcard ac-below g1-card'
    card.setAttribute('role', 'alertdialog')
    card.setAttribute('aria-label', 'Unsaved typing')
    card.innerHTML = '<span class="askcard-q"></span><span class="askcard-btns">'
      + '<button type="button" class="abtn danger g1-go">Discard</button>'
      + '<button type="button" class="abtn primary g1-stay"></button></span>'
    card.querySelector('.askcard-q').textContent = q
    card.querySelector('.g1-stay').textContent = keep
    if (sub) { const sp = document.createElement('span'); sp.className = 'askcard-sub'; sp.textContent = sub; card.querySelector('.askcard-q').after(sp) }
    card.style.zIndex = String(z + 5)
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
    /* the card on top where it stands: the point at the middle of Keep editing is Keep editing (the check's F1 test) */
    const k = card.querySelector('.g1-stay').getBoundingClientRect()
    const hit = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2)
    return { side, z: z + 5, wrap: wrap === document.body ? 'body' : wrapSel, keepOnTop: !!hit && hit.classList.contains('g1-stay') }
  }, [atSel, Q, KEEP, sub, wrapSel || null])
}
async function card(page, atSel, sub, wrapSel) {
  const r = await injectCard(page, atSel, sub, wrapSel)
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
  if (!on) fail('the keys are not on Keep editing')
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

/* ======================================================================================================= THE FLOWS */

/* 1 — the ☰ menu's squadron list: "Add a person" half typed, the menu's squadron button pressed, 149 tapped; the card
   hangs from the 149 row inside the ☰ menu (its layer 440), the menu and its list open under it */
async function P1() {
  for (const dev of [DEVICES.phone, DEVICES.desk]) {
    log(`\n== P1 ${dev.name}: the ☰ menu's squadron row ==`)
    const { browser, page } = await newPage(dev, 'P1')
    try {
      await openAdd(page, dev)
      if (!(await vis(page, '#burger'))) { fact(`P1-${dev.name}`, 'no ☰ menu at this size: the page names stand on the top bar, the squadron is picked from the bar\'s own menu (drawn in round one and two)'); continue }
      await page.click('#burger')
      await page.waitForSelector('#drawerSqnBtn', { state: 'visible' }); await sleep(300)
      await page.click('#drawerSqnBtn')
      const row = '#drawerSqnList .sqm-row[data-unit="u149"]'
      await page.waitForSelector(row, { state: 'visible' }); await sleep(250)
      log('    the list reads:', await page.$$eval('#drawerSqnList .sqm-row', rs => rs.map(r => r.textContent.trim().replace(/\s+/g, ' '))))
      await pressedLook(page, row)
      await addKept(page)
      await card(page, row, 'Add a person', '#drawer')
      await measure(page, `P1-menu-sqn-row-${dev.name}`, row)
      await shot(page, `01-menu-squadron-row-${dev.name}`, ['#drawerSqnBtn', '#drawerSqnList', '.g1-card'],
        'At the ☰ menu\'s squadron list: 149 tapped with "Add a person" half typed. The card hangs from the 149 row; the menu stays open under it.')
    } finally { await browser.close() }
  }
}

/* 2 — the ☰ menu's member-view switch line ("Switch to the member view"), "Add a person" half typed */
async function P2() {
  for (const dev of [DEVICES.phone, DEVICES.desk]) {
    log(`\n== P2 ${dev.name}: the ☰ menu's switch line ==`)
    const { browser, page } = await newPage(dev, 'P2')
    try {
      await openAdd(page, dev)
      if (!(await vis(page, '#burger'))) { fact(`P2-${dev.name}`, 'no ☰ menu at this size: the switch is the name badge (picture 03)'); continue }
      await page.click('#burger')
      await page.waitForSelector('#drawerRole', { state: 'visible' }); await sleep(300)
      log('    the switch line reads:', await page.textContent('#drawerRole'))
      await addKept(page)
      await card(page, '#drawerRole', 'Add a person', '#drawer')
      await measure(page, `P2-menu-switch-${dev.name}`, '#drawerRole')
      await shot(page, `02-menu-switch-line-${dev.name}`, ['#drawerAcct', '#drawerRole', '#drawerLogout', '.g1-card'],
        'At the ☰ menu\'s "Switch to the member view", "Add a person" half typed. The card hangs from the switch; the menu stays open under it.')
    } finally { await browser.close() }
  }
}

/* 3 — the name badge (the switch to the member view) on the top bar, "Add a person" half typed */
async function P3() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    log(`\n== P3 ${dev.name}: the name badge ==`)
    const { browser, page } = await newPage(dev, 'P3')
    try {
      await openAdd(page, dev)
      if (!(await vis(page, '#roleBadge'))) { fact(`P3-${dev.name}`, 'the name badge is hidden at this size: the switch is the ☰ menu\'s line (picture 02)'); continue }
      log('    the badge reads:', await page.$eval('#roleBadge', b => ({ tag: b.tagName, text: b.textContent.trim(), title: b.title })))
      await page.hover('#roleBadge')
      await addKept(page)
      await card(page, '#roleBadge', 'Add a person')
      await keysOnKeep(page)
      await page.mouse.move(700, 860)
      await measure(page, `P3-badge-${dev.name}`, '#roleBadge')
      await shot(page, `03-name-badge-${dev.name}`, ['#roleBadge', '.g1-card', '#undoBtn'],
        'At the name badge (Saber · Admin, the switch to the member view), "Add a person" half typed. The card hangs from the badge.')
    } finally { await browser.close() }
  }
}

/* 8 — question 3's case: "Add a person" half typed on Admin → Users, Admin → Squadrons shown instead (the form kept, out of
   sight), then a pick of 149 from the bar's menu: the card; then what Keep editing leaves — (A) as ruled, nothing moves
   (scrolling cannot reach a form on the other section; the card's second line named it); (B) the alternative, Users shown
   again with the form in view and the caret back in its last box */
async function P8() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    for (const res of ['card', 'A', 'B']) {
      log(`\n== P8 ${dev.name}: the other section — ${res} ==`)
      const { browser, page } = await newPage(dev, 'P8' + res)
      try {
        await openAdd(page, dev)
        await adminCat(page, 'Squadrons')
        const st = await page.evaluate(() => {
          const f = document.querySelector('#accAddBlock'), r = f && f.getBoundingClientRect()
          return { formInPage: !!f, formShown: !!f && r.width > 0 && r.height > 0, cs: document.querySelector('#accAddCs')?.value, ini: document.querySelector('#accAddIni')?.value,
            section: [...document.querySelectorAll('.adm-cat.on')].map(c => c.querySelector('.adm-cat-l')?.textContent.trim()) }
        })
        log('    Squadrons shown:', st)
        if (!st.formInPage || st.cs !== 'Bandit' || st.ini !== 'BK') fail('"Add a person" was not kept on the other section')
        if (st.formShown) fail('"Add a person" is still on screen with Squadrons shown')
        await openBarMenu(page)
        const row = '#sqnMenu .sqm-row[data-unit="u149"]'
        await pressedLook(page, row)
        if (res === 'card') {
          fact(`P8-${dev.name}`, st)
          await card(page, row, 'Add a person', '.sqm-wrap')
          if (dev.name === 'desktop') { await keysOnKeep(page); await page.mouse.move(700, 860) }
          await measure(page, `P8-other-section-card-${dev.name}`, row)
          await shot(page, `08-other-section-card-${dev.name}`, ['#sqnMenuBtn', '#sqnMenu', '.g1-card', '.adm-cat.on', '.adm-pane-head'],
            'Question 3\'s case: "Add a person" half typed on Users, then Squadrons shown, then 149 picked. The card names the form, which is out of sight on the other section.')
          continue
        }
        /* Keep editing pressed (drawn): the card gone, the bar's menu closed by its own Escape */
        await page.keyboard.press('Escape')
        await page.waitForSelector('#sqnMenu', { state: 'detached' })
        await page.evaluate(() => document.activeElement && document.activeElement.blur())
        await page.mouse.move(700, 860)
        if (res === 'A') {
          const s = await page.evaluate(() => ({ section: [...document.querySelectorAll('.adm-cat.on')].map(c => c.querySelector('.adm-cat-l')?.textContent.trim()), formShown: (() => { const f = document.querySelector('#accAddBlock'); const r = f && f.getBoundingClientRect(); return !!f && r.width > 0 })(), cs: document.querySelector('#accAddCs')?.value, ini: document.querySelector('#accAddIni')?.value, bar: document.querySelector('#sqnMenuBtn')?.textContent.trim() }))
          log('    A — after Keep editing:', s)
          if (s.formShown) fail('A: the form came into view')
          await shot(page, `08A-keep-editing-nothing-moves-${dev.name}`, ['#sqnMenuBtn', '.adm-cat.on', '.adm-pane-head', '.adm-pane-body'],
            'Keep editing, as ruled (A): nothing moves. The menu closes and Squadrons stays shown; "Add a person" waits on Users as typed, out of sight.')
        } else {
          /* B: Users shown again (its own section button, as a person would press it — drawn here), the form brought in
             view below everything pinned at the top, the caret back in its last box (Initials), outlined and tagged */
          await adminCat(page, 'Users')
          const y = await page.evaluate(() => {
            const f = document.querySelector('#accAddBlock')
            const cover = () => Math.max(0, ...[...document.querySelectorAll('body *')].filter(e => { const s = getComputedStyle(e); if (s.position !== 'sticky' && s.position !== 'fixed') return false; const r = e.getBoundingClientRect(); return r.width > 100 && r.height > 0 && r.top < 160 && r.bottom < 300 && !e.contains(f) }).map(e => e.getBoundingClientRect().bottom))
            const top = f.getBoundingClientRect().top
            if (top < cover() + 4 || top > innerHeight - 120) { window.scrollBy(0, top - cover() - 10); window.scrollBy(0, f.getBoundingClientRect().top - cover() - 10) }
            document.querySelector('#accAddIni').focus({ preventScroll: true })
            return { formTop: Math.round(f.getBoundingClientRect().top), pinnedBottom: Math.round(cover()), scrollY: Math.round(scrollY) }
          })
          await sleep(300)
          log('    B — Users shown, the form in view:', y)
          const inView = await page.evaluate(() => { const r = document.querySelector('#accAddIni').getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { ok: !!e && e.id === 'accAddIni', focused: document.activeElement?.id } })
          log('    B — Initials:', inView)
          if (!inView.ok) fail('B: Initials is not in view')
          await addKept(page)
          await page.evaluate(() => { const i = document.querySelector('#accAddIni'); i.classList.add('g1-mark'); const w = i.parentElement; w.style.position = w.style.position || 'relative'; const t = document.createElement('span'); t.className = 'g1-tag'; t.textContent = 'New'; w.appendChild(t) })
          await shot(page, `08B-keep-editing-users-shown-${dev.name}`, ['#sqnMenuBtn', '.adm-cat.on', '.adm-pane-head', '#accAddBlock'],
            'Keep editing, the other way (B): Users shown again, the form brought into view, the caret back in Initials.')
        }
      } finally { await browser.close() }
    }
  }
}

/* ---- staging helpers for the bell: signing out and in within one browser, as a person does ---- */
async function logOut(page, dev) {
  if (dev.name === 'phone') { await page.click('#burger'); await page.waitForSelector('#drawerLogout', { state: 'visible' }); await sleep(250); await page.click('#drawerLogout') }
  else await page.click('#logout')
  await page.waitForSelector('#luser', { state: 'visible', timeout: 20000 })
  await sleep(400)
}
async function bellOpen(page) {
  await page.click('#notifyBell')
  try { await page.waitForSelector('[data-testid="bell-list"]', { state: 'visible', timeout: 6000 }) } catch (e) {
    await page.screenshot({ path: path.join(LOGDIR, 'debug-bell.png') })
    log('    the bell opened no list; the bar reads', await sqnNum(page), 'page', await onPage(page), 'note', await page.evaluate(() => document.querySelector('#toastEl')?.textContent?.trim() || ''))
    throw e
  }
  await sleep(400)
}
/* his bell's Show row: 149 switched on (his own choice, saved), the list then closed by its own Escape */
async function show149(page) {
  await bellOpen(page)
  const b = page.locator('[data-testid="bell-list"] .bl-foot button:has-text("149")').first()
  const on = await b.getAttribute('aria-pressed')
  if (on !== 'true') { await b.click(); await sleep(500) }
  const now = await b.getAttribute('aria-pressed')
  log(`    the bell's Show row: 149 was ${on === 'true' ? 'on' : 'off'}, now ${now === 'true' ? 'on' : 'off'}`)
  if (now !== 'true') fail('149 is not switched on in the bell')
  await page.keyboard.press('Escape'); await sleep(300)
}
/* Kestrel (149's admin) gives Hunter Plan of 149 — the line every other admin of 149 is told, Saber among them */
async function kestrelGivesHunterPlan(page, dev) {
  await signInHere(page, dev, ['ad9', 'a9'])
  await toUsers(page, dev)
  await page.locator('.acc-jump, button, a').filter({ hasText: /^From other squadrons/ }).first().click().catch(async () => { await page.locator('text=From other squadrons').first().click() })
  await sleep(700)
  await page.locator('text=/142 · \\d+ people/').first().click(); await sleep(700)
  await page.click('.acc-row[data-person="prowler"] .acc-tap'); await sleep(500)
  await page.locator('.acc-row[data-person="prowler"] button:has-text("Plan")').click(); await sleep(300)
  log('    Kestrel: Hunter\'s row reads', await page.$eval('.acc-row[data-person="prowler"]', r => r.innerText.replace(/\n/g, ' | ').slice(0, 160)))
  await page.click('.acc-row[data-person="prowler"] #accEdSave'); await sleep(900)
  log('    Kestrel saved; the note reads', await page.evaluate(() => document.querySelector('#toastEl')?.textContent?.trim() || ''))
  await logOut(page, dev)
}
async function signInHere(page, dev, [u, p]) {
  await page.fill('#luser', u); await page.fill('#lpass', p); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('.topbar', { state: 'visible', timeout: 20000 }); await sleep(700)
  await page.addStyleTag({ content: MARK_CSS })
  log(`  [${dev.name}] signed in as ${u}`)
}
/* a stranger asks 149 for access (the request screen's own boxes) */
async function strangerAsks149(page, dev) {
  await page.fill('#luser', 'maverick'); await page.fill('#lpass', 'x'); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#accSqn', { state: 'visible', timeout: 20000 }); await sleep(400)
  await page.selectOption('#accSqn', { label: '149' }); await sleep(200)
  await setVal(page, '#accCs', 'Maverick'); await setVal(page, '#accIni', 'MV')
  await page.selectOption('#accSeat', { label: 'Pilot' }); await sleep(150)
  await page.selectOption('#accCat', { label: 'B' })
  await page.click('#accSend'); await sleep(1000)
  log('    the stranger\'s screen reads', (await page.evaluate(() => document.body.innerText)).slice(0, 120).replace(/\n/g, ' | '))
  await page.click('#accOut'); await page.waitForSelector('#luser', { state: 'visible' }); await sleep(400)
}

/* 4 — the bell: (a) a line about 149 in his list, (b) the lit bell going straight to 149's access request; "Add a person"
   half typed on 142's Users in both */
async function P4() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    for (const res of ['line', 'lit']) {
      log(`\n== P4 ${dev.name}: the bell — ${res} ==`)
      const { browser, page } = await newPage(dev, 'P4' + res)
      try {
        await show149(page)
        await logOut(page, dev)
        if (res === 'line') await kestrelGivesHunterPlan(page, dev)
        else await strangerAsks149(page, dev)
        await signInHere(page, dev, ['ad', 'a'])
        const lit = await page.$eval('#notifyBell', b => b.classList.contains('on'))
        log('    Saber\'s bell lit:', lit)
        await openAdd(page, dev)
        if (res === 'line') {
          await bellOpen(page)
          const lines = await page.$$eval('[data-testid="bell-list"] .bl-line', ls => ls.map(l => ({ id: l.dataset.testid, text: [...l.querySelectorAll('.bl-t, .bl-main > span:not(.bl-t), .bl-age, span')].length ? l.innerText.replace(/\s+/g, ' ').trim() : l.textContent.trim() })))
          log('    the list:', lines)
          const ln = lines.find(l => /149/.test(l.text) && /Hunter/.test(l.text))
          if (!ln) fail('no line about 149 in his list')
          fact(`P4-line-${dev.name}`, ln)
          const sel = `[data-testid="${ln.id}"]`
          await page.hover(sel).catch(() => {})
          await pressedLook(page, sel)
          await addKept(page)
          await card(page, sel, 'Add a person', '.bell-list')
          if (dev.name === 'desktop') { await keysOnKeep(page); await page.mouse.move(700, 860) }
          await measure(page, `P4-bell-line-${dev.name}`, sel)
          await shot(page, `04a-bell-line-${dev.name}`, ['#notifyBell', '[data-testid="bell-list"]', '.g1-card'],
            'At a bell line about 149 ("Hunter · Given Plan of 149 · Kestrel"), "Add a person" half typed on 142. The card hangs from the line; the bell\'s list stays open under it.')
        } else {
          if (!lit) fail('the bell is not lit')
          fact(`P4-lit-${dev.name}`, { lit, bellLabel: await page.$eval('#notifyBell', b => b.getAttribute('aria-label')) })
          await page.hover('#notifyBell').catch(() => {})
          await addKept(page)
          await card(page, '#notifyBell', 'Add a person')
          if (dev.name === 'desktop') { await keysOnKeep(page); await page.mouse.move(700, 860) }
          await measure(page, `P4-lit-bell-${dev.name}`, '#notifyBell')
          await shot(page, `04b-lit-bell-${dev.name}`, ['#notifyBell', '.g1-card', '#roleBadge', '#burger'],
            'At the lit bell (an access request waiting on 149 — a tap goes straight to it), "Add a person" half typed on 142. The card hangs from the bell.')
        }
      } finally { await browser.close() }
    }
  }
}

/* 6 — "Edit on 142 →": on 149's Admin → Users, "Add a person" half typed and Ace's row (142's, under "From other squadrons")
   open; the card hangs from the link. Ace's row itself holds at most one choice, so it never asks by itself (the fact). */
async function P6() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    log(`\n== P6 ${dev.name}: "Edit on 142 →" ==`)
    const { browser, page } = await newPage(dev, 'P6')
    try {
      await openBarMenu(page)
      await page.click('#sqnMenu .sqm-row[data-unit="u149"]'); await sleep(1800)
      log('    the bar reads', await sqnNum(page))
      await openAdd(page, dev)
      await page.locator('text=From other squadrons').first().click(); await sleep(700)
      await page.locator('text=/142 · \\d+ people/').first().click(); await sleep(700)
      await page.click('.acc-row[data-person="dj"] .acc-tap'); await sleep(500)
      const row = await page.$eval('.acc-row[data-person="dj"]', r => r.innerText.replace(/\n/g, ' | '))
      log('    Ace\'s row reads', row)
      if (!(await vis(page, '#accEdEditOn'))) fail('no "Edit on 142 →"')
      await addKept(page)
      fact(`P6-${dev.name}`, { aceRow: row, addAPerson: await addState(page), link: await page.textContent('#accEdEditOn') })
      await page.$eval('#accEdEditOn', e => e.scrollIntoView({ block: 'center' })); await sleep(300)
      await page.hover('#accEdEditOn').catch(() => {})
      await card(page, '#accEdEditOn', 'Add a person')
      if (dev.name === 'desktop') { await keysOnKeep(page); await page.mouse.move(2, 860) }
      await measure(page, `P6-editon-${dev.name}`, '#accEdEditOn')
      await shot(page, `06-edit-on-142-${dev.name}`, ['.acc-row[data-person="dj"]', '.g1-card'],
        'At "Edit on 142 →" on 149\'s Users (Ace\'s row, from 142), "Add a person" half typed on 149. The card hangs from the link. A row from another squadron holds one choice at most, so it never asks by itself.')
    } finally { await browser.close() }
  }
}

/* 5 — FACT ONLY: can the OIL list stand over a squadron its cards are not of? Saber files a Duty on Mon 21 Dec and makes 21
   Dec a holiday: the list opens for 142, over 142; then a pick of 149 */
async function P5() {
  const dev = DEVICES.desk
  log(`\n== P5 ${dev.name}: the OIL list's card (fact) ==`)
  const { browser, page } = await newPage(dev, 'P5')
  try {
    await goPage(page, dev, 'inputs')
    await page.click('#inpCal [data-icday="2026-12-21"]'); await sleep(600)
    await page.click('#icPopAdd'); await page.waitForSelector('#inpEditRmk')
    await setVal(page, '#inpEditRmk', 'Range duty')
    await page.selectOption('#inpEditType', 'Duty')
    await page.click('#inpEditSave'); await sleep(1200)
    await page.keyboard.press('Escape'); await sleep(300)
    await page.click('#inGear'); await page.waitForSelector('[data-testid="win-inputsset"]')
    await page.click('[data-testid="iset-days"]'); await page.waitForSelector('[data-testid="win-days"]')
    await page.click('[data-testid="hol-add"]'); await page.waitForSelector('[data-testid="win-holiday"]')
    await setVal(page, '[data-testid="hol-name"]', 'Founders Day')
    await page.click('[data-testid="holcal-day-2026-12-21"]'); await sleep(400)
    await page.click('[data-testid="hol-save"]'); await sleep(1500)
    const list = await page.$eval('[data-testid="win-oilday"]', w => w.innerText.replace(/\n/g, ' | ').slice(0, 300)).catch(() => null)
    log('    the OIL list:', list)
    if (!list) fail('the OIL list did not open')
    const before = { bar: await sqnNum(page), list: !!list }
    await openBarMenu(page)
    await page.click('#sqnMenu .sqm-row[data-unit="u149"]'); await sleep(1800)
    const after = { bar: await sqnNum(page), list: await vis(page, '[data-testid="win-oilday"]'), note: await page.evaluate(() => document.querySelector('#toastEl')?.textContent?.trim() || '') }
    log('    after 149:', after)
    await page.screenshot({ path: path.join(LOGDIR, 'F5-oil-list-after-149-desktop.png') })
    fact('P5-oil-list', { opened: 'for 142 over 142 (a holiday saved on 142 names its own squadron)', before, after })
  } finally { await browser.close() }
}

/* 7 — FACT ONLY: the page door from a squadron he only views. In the demo the one such case is Saber in the member view on
   149 (Hunter and Kestrel see one squadron each): which page names does the top bar offer there? */
async function P7() {
  for (const dev of [DEVICES.desk, DEVICES.phone]) {
    log(`\n== P7 ${dev.name}: a squadron he only views (fact) ==`)
    const { browser, page } = await newPage(dev, 'P7')
    try {
      await openBarMenu(page)
      await page.click('#sqnMenu .sqm-row[data-unit="u149"]'); await sleep(1800)
      if (dev.name === 'phone') { await page.click('#burger'); await page.waitForSelector('#drawerRole', { state: 'visible' }); await sleep(250); await page.click('#drawerRole') }
      else await page.click('#roleBadge')
      await sleep(1800)
      const s = await page.evaluate(() => ({
        bar: document.querySelector('#sqnMenuBtn')?.textContent.trim(), page: document.querySelector('.page.on')?.id,
        topTabs: [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.offsetParent).map(a => a.textContent.trim()),
        badge: document.querySelector('#roleBadge')?.textContent.trim(),
      }))
      if (dev.name === 'phone') { await page.click('#burger'); await sleep(500); s.menuPages = await page.$$eval('#drawerNav a[data-page]', as => as.map(a => a.textContent.trim())) }
      log('    member view on 149:', s)
      await page.screenshot({ path: path.join(LOGDIR, `F7-view-only-149-${dev.name}.png`) })
      fact(`P7-${dev.name}`, s)
    } finally { await browser.close() }
  }
}

;(async () => {
  log(VERSION, '—', new Date().toISOString(), '— origin', ORIGIN, ONLY ? `— only ${ONLY}` : '')
  let bad = 0
  const run = async (n, f) => { if (ONLY && ONLY !== n) return; try { await f() } catch (e) { bad++; log(`FAILED ${n}:`, e.message) } }
  for (const [n, f] of Object.entries({ P1, P2, P3, P4, P5, P6, P7, P8 })) await run(n, f)
  const prev = f => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')) } catch { return {} } }
  fs.writeFileSync(path.join(OUT, 'facts.json'), JSON.stringify(ONLY ? { ...prev('facts.json'), ...FACTS } : FACTS, null, 2))
  fs.writeFileSync(path.join(OUT, 'measures.json'), JSON.stringify(ONLY ? { ...prev('measures.json'), ...MEASURES } : MEASURES, null, 2))
  fs.writeFileSync(path.join(LOGDIR, ONLY ? `run-${ONLY}.log` : 'run.log'), LOG.join('\n') + '\n')
  log(ERRORS.length ? `${ERRORS.length} console/page/HTTP error(s)` : 'no console error, page error or 4xx')
  log(bad ? `${bad} flow(s) FAILED` : 'all flows done')
  process.exit(bad ? 1 : 0)
})()
