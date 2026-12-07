// Chat 315 (8 Dec 26): round 12's word cards Q4c–Q4f (the plan's §6), drawn on the real app. Words from words-r12.json
// (a fresh Fable's adjustment of Opus's draft, D2441); missing, words-r12-draft.json.
//   Q4c  Other leave on the Inputs page — Ranger's leave on Tue 14 Jul (the demo week), as Saber (admin):
//        A1 the input window: Type "OTL" (the Type list prints codes only), the title box empty with its faint words,
//           the refusal in the grey "Blocked:" note after the press  · A2 the name typed
//        A3 the Inputs calendar's opened day: the card titled "Study leave", "Other leave" small beside his name (D717)
//        A4 Edit Schedule's Unavailable row: "Study leave", "Other leave" small under it (phone) / beside it (desktop)
//   Q4d  the Leave War's Legend, as Ranger (member): today's "Other leave:" line, then with eleven codes (A); the
//        approved "How days are counted" section (D3214) with OTL in the every-day group (D3230) (A2)
//   Q4e  clearing a box on the Balances page, as Saber: Ranger's CCL typed 5 (A0, before), then emptied, the box plain
//        (A1); the changes window's line "CCL balance 5 → cleared" over the line before it (A2). Every box but LVE drawn
//        plain when untyped (on trust, D3205) and the five new columns after CL (D3415), as the build will show them.
//   Q4f  Ranger's bell: two "Your leave" lines, an Other leave and a long MAT (A); the longest Other leave name (long)
// Drawn over the running app by changing the page in the browser; Ranger's CCL figures in Q4e are really typed. Nothing in
// the app's code changed. Run from a raptor-port/ with its tools, against a built bundle on PORT (default 4311):
//   node draw-round12b.mjs        (ONLY=Q4c|Q4d|Q4e|Q4f; WORDS_DIR / OUT_DIR to read and write elsewhere)
// Pictures: img/r12-<p|d>-<name>.png, 2x.
import { chromium, devices } from '@playwright/test'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const WDIR = process.env.WORDS_DIR || here
const OUT = process.env.OUT_DIR || path.resolve(here, 'img')
const BASE = `http://localhost:${process.env.PORT || 4311}`
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
mkdirSync(OUT, { recursive: true })
const ONLY = process.env.ONLY || ''
const pick = f => existsSync(path.join(WDIR, f)) ? JSON.parse(readFileSync(path.join(WDIR, f), 'utf8')) : null
const FINAL = pick('words-r12.json'), DRAFT = pick('words-r12-draft.json') || {}
const W0 = FINAL || DRAFT
const g = (sec, k, dflt) => (W0[sec] && W0[sec][k]) ?? (DRAFT[sec] && DRAFT[sec][k]) ?? dflt
const W = {
  hint: g('q4c', 'hint', 'Which leave? (needed)'),
  refuse: g('q4c', 'refuse', 'Blocked: Other leave needs its name. Type which leave it is.'),
  title: g('q4c', 'title', 'Study leave'),
  kind: g('q4c', 'kind', 'Other leave'),
  legend: g('q4d', 'legend', 'Other leave: CCL, FCL, PL, CL, EL, MRL, MAT, NPM, SPL, ADL, OTL'),
  hist: g('q4e', 'hist', 'CCL balance 5 → cleared'),
  bellTitle: g('q4f', 'title', 'Your leave'),
  otl: g('q4f', 'otl', 'Fri 11 – Mon 14 Dec · Study leave (OTL) approved · Saber'),
  mat: g('q4f', 'mat', 'Mon 4 Jan – Fri 23 Apr · MAT approved · Saber'),
  otlLong: g('q4f', 'otlLongest', 'Fri 11 – Mon 14 Dec · Professional development study leave (OTL) approved · Saber'),
}
const RMK = 'Exam prep'

async function open(phone, { who = 'ad', clock = '2026-07-13T09:00:00+08:00', toasts = false } = {}) {
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  await ctx.clock.install({ time: new Date(clock) })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errs = []
  page.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)))
  await page.goto(BASE + '/?fresh=1', { timeout: 45000 })
  await page.fill('#luser', who); await page.fill('#lpass', who === 'us' ? 'us' : 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  if (!toasts) await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  return { ctx, page, phone, pre: phone ? 'p' : 'd', errs }
}
const tapEl = async (w, loc) => { if (w.phone) await loc.tap(); else await loc.click() }
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r12-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
/* round 11's mark: a numbered dashed yellow box, its number on the left edge half-way down */
async function mark(w, sels, n, pad = 4, side = 'left', text = false) {
  await w.page.evaluate(({ sels, n, pad, side, text }) => {
    const els = sels.flatMap(s => typeof s === 'string' ? [...document.querySelectorAll(s)] : []).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth })
    if (!els.length) return 'none'
    /* text: the words' own extent, not the box they sit in (a name cell runs the column's whole width) */
    const rect = e => {
      if (!text) return [e.getBoundingClientRect()]
      const out = [], tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT)
      for (let t = tw.nextNode(); t; t = tw.nextNode()) {
        if (!t.textContent.trim()) continue
        const g = document.createRange(); g.selectNodeContents(t)
        for (const b of g.getClientRects()) if (b.width) out.push(b)
      }
      return out.length ? out : [e.getBoundingClientRect()]
    }
    const r = els.flatMap(rect)
    const x = Math.max(3, Math.min(...r.map(b => b.left)) - pad), y = Math.max(3, Math.min(...r.map(b => b.top)) - pad)
    const x2 = Math.min(innerWidth - 3, Math.max(...r.map(b => b.right)) + pad), y2 = Math.min(innerHeight - 3, Math.max(...r.map(b => b.bottom)) + pad)
    const d = document.createElement('div')
    d.className = 'm315'
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:7px;z-index:2147483646;pointer-events:none`
    const b = document.createElement('div')
    b.className = 'm315'
    b.textContent = n
    /* the number on the box's left edge, or on its right edge where the left one would sit on words */
    /* 'right' stands just outside the box's right edge; 'corner' on its top right corner, above the words */
    const bx = side === 'right' ? Math.min(innerWidth - 24, x2 + 3) : side === 'corner' ? Math.min(innerWidth - 24, x2 - 12) : Math.max(0, x - 12)
    const by = side === 'corner' ? Math.max(0, y - 13) : y + (y2 - y) / 2 - 12
    b.style.cssText = `position:fixed;left:${bx}px;top:${by}px;width:24px;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:2147483647;pointer-events:none`
    document.body.append(d, b)
    return 'ok'
  }, { sels, n, pad, side, text })
}
/* a clip round the given elements, kept on screen */
const around = (w, sels, padX = 10, padY = 10, full = false) => w.page.evaluate(({ sels, padX, padY, full }) => {
  const rs = sels.flatMap(s => [...document.querySelectorAll(s)]).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.bottom > 0 && b.top < innerHeight)
  const x = full ? 0 : Math.max(0, Math.min(...rs.map(b => b.left)) - padX), y = Math.max(0, Math.min(...rs.map(b => b.top)) - padY)
  const x2 = full ? innerWidth : Math.min(innerWidth, Math.max(...rs.map(b => b.right)) + padX), y2 = Math.min(innerHeight, Math.max(...rs.map(b => b.bottom)) + padY)
  return { x, y, width: x2 - x, height: y2 - y }
}, { sels, padX, padY, full })

/* ---------- Q4c: the Inputs page ---------- */
async function inputWindow(w) {
  const p = w.page
  await p.evaluate(() => window.go('inputs'))
  await p.waitForTimeout(1200)
  const bar = p.locator('.ib-bar[title^="Quill · LL · 14 Jul"]').first()
  const b = await bar.boundingBox()
  if (w.phone) await p.touchscreen.tap(b.x + 8, b.y + b.height / 2); else await p.mouse.click(b.x + 8, b.y + b.height / 2)
  await p.waitForSelector('#inpEditType')
  await p.waitForTimeout(600)
  /* the tap's place must not leave a pressed look on whatever came up under it */
  await p.mouse.move(2, 2)
  await p.evaluate(() => document.activeElement && document.activeElement.blur())
}
const asOtl = (w, typed) => w.page.evaluate(({ W, typed, RMK }) => {
  const q = s => document.querySelector(s)
  /* his name in the head and the Person box; the Type list prints only codes, so the row reads OTL */
  for (const e of document.querySelectorAll('*')) if (e.children.length === 0 && e.textContent.trim() === 'Quill · 14 Jul') e.textContent = 'Ranger · 14 Jul'
  const per = q('#inpEditPerson'); if (per) per.selectedOptions[0].textContent = 'Ranger'
  const ty = q('#inpEditType'); ty.selectedOptions[0].textContent = 'OTL'; ty.classList.add('k315-type')
  /* the title box, as a titled kind's (InputWindow.tsx) — for Other leave it stands empty with the faint words */
  const f = ty.closest('.inped-f')
  const lab = document.createElement('label'); lab.className = 'inped-f k315-title'
  lab.innerHTML = '<span class="inped-k">Title</span><span class="inped-title"><input aria-label="Title" maxlength="40" autocomplete="off"><span class="inped-pen" aria-hidden="true"><svg class="pen-ic solo" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-45 12 12)" fill="currentColor"><rect x="8.5" y="1" width="7" height="4.6" rx="2.4"></rect><rect x="8.5" y="6.4" width="7" height="12.2" rx=".3"></rect><path d="M8.5 19.4h7l-2.6 3.1a1.2 1.2 0 0 1-1.8 0Z"></path></g></svg></span></span>'
  const inp = lab.querySelector('input'); inp.placeholder = W.hint; inp.value = typed || ''
  f.after(lab)
  const rm = q('#inpEditRmk'); if (rm) rm.value = RMK
  return 'ok'
}, { W, typed, RMK })
async function q4cWindow() {
  for (const frame of ['A1', 'A2']) {
    const w = await open(true, { toasts: frame === 'A1' })
    await inputWindow(w)
    await asOtl(w, frame === 'A2' ? W.title : '')
    if (frame === 'A1') {
      /* Add / Save pressed with the box empty: the window's refusal, in the grey "Blocked:" note */
      await w.page.evaluate(m => window.toast(m, 'blocked'), W.refuse)
      await w.page.waitForTimeout(400)
      await mark(w, ['.k315-type'], '1')
      await mark(w, ['.k315-title .inped-title'], '2')
      await mark(w, ['#toastEl'], '3')
    } else {
      await w.page.locator('.k315-title input').focus()
      await mark(w, ['.k315-title .inped-title'], '1')
    }
    await w.page.waitForTimeout(200)
    await shot(w, 'Q4c-' + frame)
    console.log(w.pre, 'Q4c', frame, w.errs)
    await w.ctx.close()
  }
}
async function q4cCard() {
  const w = await open(true)
  const p = w.page
  await p.evaluate(() => window.go('inputs'))
  await p.waitForTimeout(1200)
  const bar = p.locator('.ib-bar[title^="Quill · LL · 14 Jul"]').first()
  const b = await bar.boundingBox()
  await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height + 40)   // the day's own space, below its bars
  await p.waitForSelector('[data-testid="idy-list"]')
  await p.waitForTimeout(700)
  const r = await p.evaluate(({ W, RMK }) => {
    const card = [...document.querySelectorAll('[data-testid="idy-list"] .icard')].find(c => /Quill/.test(c.querySelector('.icard-who')?.textContent || ''))
    if (!card) return 'no card'
    card.classList.add('k315-card')
    card.querySelector('.icard-who').textContent = 'Ranger'
    card.querySelector('.icard-kind').textContent = W.kind
    card.querySelectorAll('*').forEach(e => { if (e.children.length === 0 && e.textContent.trim() === 'LATE') e.remove() })
    const words = card.querySelector('.icard-text') || card.querySelector('.icard-words')
    words.innerHTML = ''
    const t = document.createElement('b'); t.className = 'icard-title'; t.textContent = W.title
    const dot = document.createElement('span'); dot.className = 'icard-rmk'; dot.textContent = ' · '
    const rm = document.createElement('span'); rm.className = 'icard-rmk'; rm.textContent = RMK
    words.append(t, dot, rm)
    /* the other-leave colour on the card's square, as the Inputs calendar draws a CCL */
    const sq = card.querySelector('.icard-sq'); if (sq) sq.className = 'icard-sq kd k-care'
    return 'ok'
  }, { W, RMK })
  await mark(w, ['.k315-card .icard-kind', '.k315-card .icard-title'], '1', 6, 'right', true)
  const clip = await around(w, ['[data-testid="idy-list"]'], 6, 120, true)
  clip.height = Math.min(clip.height, 520)
  await shot(w, 'Q4c-A3', clip)
  console.log(w.pre, 'Q4c A3', r, w.errs)
  await w.ctx.close()
}
async function q4cRow(phone) {
  const w = await open(phone)
  const p = w.page
  await p.evaluate(() => window.go('editsched'))
  await p.waitForTimeout(1500)
  const r = await p.evaluate(({ W, RMK, phone }) => {
    const rows = [...document.querySelectorAll('.sec-unav .pl-row')].filter(r => r.querySelector('.puck[data-person="nasty"]') && /^LL$/.test(r.querySelector('.nm .ntx')?.textContent.trim() || ''))
    for (const row of rows) {
      row.classList.add('k315-row')
      row.querySelector('.nm .ntx').textContent = W.title
      const k = document.createElement('span'); k.className = 'nm-kind'; k.textContent = W.kind
      row.querySelector(':scope > .nm').append(k)
      const pk = row.querySelector('.puck'); pk.dataset.person = 'bane'; pk.title = 'Ranger'
      pk.querySelector('.nm').textContent = 'Ranger'
      const rl = pk.querySelector('.role'); rl.textContent = 'IP'; rl.className = 'role q-ins'
      row.querySelectorAll('.latetag').forEach(e => e.remove())
      const rk = row.querySelector('.rmk'); rk.classList.remove('has-late'); rk.querySelector('.ntx').textContent = RMK
    }
    /* bring the one in a day on screen to the middle */
    const vis = rows.filter(r => r.getBoundingClientRect().width > 0)
    vis.forEach(r => r.scrollIntoView({ block: 'center' }))
    return rows.length + ' rows'
  }, { W, RMK, phone })
  await p.waitForTimeout(600)
  const pick = await p.evaluate(() => {
    const rows = [...document.querySelectorAll('.k315-row')].filter(r => { const b = r.getBoundingClientRect(); return b.width > 0 && b.left >= 0 && b.right <= innerWidth + 1 && b.top > 0 && b.bottom < innerHeight })
    if (!rows.length) return null
    rows.forEach(r => r.classList.add('k315-vis'))
    const sec = rows[0].closest('.sec-unav'); sec.classList.add('k315-sec')
    return true
  })
  if (!pick) { console.log(w.pre, 'Q4c A4: row not on screen', r); await w.ctx.close(); return }
  await mark(w, ['.k315-vis > .nm .ntx', '.k315-vis > .nm .nm-kind'], '1', 6, 'right', true)
  const clip = await around(w, ['.k315-sec'], 8, 8)
  await shot(w, 'Q4c-A4', clip)
  console.log(w.pre, 'Q4c A4', r, w.errs)
  await w.ctx.close()
}

/* ---------- Q4d: the Leave War's Legend, as Ranger ---------- */
async function legendWorld() {
  const w = await open(true, { who: 'us', clock: '2026-12-04T09:00:00+08:00' })
  const p = w.page
  await p.evaluate(() => window.go('leavewar'))
  await p.waitForSelector('[data-testid="row-stiff"]', { state: 'attached' })
  await p.waitForTimeout(900)
  await p.getByRole('button', { name: 'Legend', exact: true }).first().tap()
  await p.waitForSelector('[data-testid="legend"]')
  await p.waitForTimeout(400)
  return w
}
const otherRow = w => w.page.evaluate(() => {
  const row = [...document.querySelectorAll('[data-testid="legend"] .leg-row')].find(r => /^Other leave:/.test(r.querySelector('.leg-t')?.textContent.trim() || ''))
  if (!row) return 'no row'
  row.classList.add('k315-other'); row.scrollIntoView({ block: 'center' })
  return 'ok'
})
const legendClip = (w, sel) => w.page.evaluate(sel => {
  const l = document.querySelector('[data-testid="legend"]').getBoundingClientRect()
  const t = [...document.querySelectorAll(sel)].map(e => e.getBoundingClientRect())
  const top = Math.max(l.top, Math.min(...t.map(b => b.top)) - 150), bot = Math.min(l.bottom, Math.max(...t.map(b => b.bottom)) + 150)
  return { x: Math.max(0, l.left - 6), y: Math.max(0, top - 6), width: Math.min(innerWidth, l.width + 12), height: Math.min(innerHeight, bot + 6) - Math.max(0, top - 6) }
}, sel)
async function q4d() {
  for (const frame of ['today', 'A']) {
    const w = await legendWorld()
    const r = await otherRow(w)
    if (frame === 'A') await w.page.evaluate(t => { document.querySelector('.k315-other .leg-t').textContent = t }, W.legend)
    await w.page.waitForTimeout(250)
    await mark(w, ['.k315-other .leg-t'], '1', 4, 'right')
    await shot(w, 'Q4d-' + frame, await legendClip(w, '.k315-other'))
    console.log(w.pre, 'Q4d', frame, r, w.errs)
    await w.ctx.close()
  }
  /* A2: the approved section (l10-p-A, D3214) with OTL in the every-day group (D3230) */
  const w = await legendWorld()
  const r = await w.page.evaluate(() => {
    const words = {
      head: 'How days are counted',
      work: 'Weekends and public holidays are not counted. An Off day is.',
      every: 'Every day is counted, weekends and public holidays too',
      pilot: 'Pilots only: LL or OL on 15 or more days in a row, weekends included, is counted every day. A half day or another kind of leave breaks the run.',
    }
    const K = { LL: 'k-ll', OL: 'k-ol', OIL: 'k-oilt' }
    const box = code => {
      const b = document.createElement('span'); b.className = 'leg-box'
      const c = document.createElement('span'); c.className = `c ${K[code] || 'k-care'} s-a whole${code.length > 2 ? ' wide' : ''}`; c.textContent = code
      b.append(c); return b
    }
    const figs = document.querySelector('[data-testid="legend"] [data-testid="legend-figures"]')
    if (!figs) return 'no figures section'
    const sec = document.createElement('div'); sec.className = 'k315-days'
    const h = document.createElement('div'); h.className = 'leg-sec'; h.textContent = words.head
    sec.append(h)
    for (const [codes, t, cls] of [[['LL', 'OL', 'OIL', 'CCL', 'FCL', 'PL', 'CL', 'MRL', 'SPL'], words.work, ''], [['EL', 'MAT', 'NPM', 'ADL', 'OTL'], words.every, 'k315-every'], [['LL', 'OL'], words.pilot, '']]) {
      const row = document.createElement('div'); row.className = 'leg-row ' + cls
      row.style.cssText = 'flex-direction:column;align-items:flex-start;gap:5px'
      const chips = document.createElement('div'); chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px'
      codes.forEach(c => { const bx = box(c); if (c === 'OTL') bx.classList.add('k315-otl'); chips.append(bx) })
      const s = document.createElement('span'); s.className = 'leg-t'; s.textContent = t
      row.append(chips, s); sec.append(row)
    }
    figs.after(sec)
    sec.scrollIntoView({ block: 'start' })
    return 'ok'
  })
  await w.page.waitForTimeout(250)
  await mark(w, ['.k315-otl'], '1', 4, 'right')
  await shot(w, 'Q4d-A2', await legendClip(w, '.k315-days'))
  console.log(w.pre, 'Q4d A2', r, w.errs)
  await w.ctx.close()
}

/* ---------- Q4e: clearing a box on the Balances page ---------- */
const NEW5 = ['MRL', 'MAT', 'NPM', 'SPL', 'ADL']
async function balWorld(phone) {
  const w = await open(phone)
  const p = w.page
  await p.evaluate(() => window.go('leavewar'))
  await p.waitForSelector('[data-testid^="row-"]', { state: 'attached' })
  await p.waitForTimeout(800)
  await tapEl(w, p.locator('[data-testid="lw-tab-balances"]').first())
  await p.waitForSelector('[data-testid="balances-page"]')
  await p.waitForTimeout(900)
  return w
}
async function typeCcl(w, v) {
  const box = w.page.locator('[data-testid="bal-CCL-bane"]').first()
  await box.scrollIntoViewIfNeeded()
  await tapEl(w, box); await box.fill(v); await box.press('Tab')
  await w.page.waitForTimeout(700)
}
/* round 11's drawing of the build: every box but LVE plain when untyped (D3205), the five new columns after CL (D3415),
   the phone's heading "INCL. CARRIED" (D3259) */
const build = w => w.page.evaluate(({ phone, kinds }) => {
  const pg = document.querySelector('[data-testid="balances-page"]')
  const blank = c => {
    c.querySelectorAll('.bp-opd').forEach(e => e.remove())
    c.querySelectorAll('input').forEach(e => { e.value = ''; e.classList.remove('nt'); e.removeAttribute('data-testid') })
    c.querySelectorAll('.bp-ro').forEach(e => { e.textContent = ''; e.classList.remove('nt') })
  }
  if (phone) {
    pg.querySelectorAll('.bp-oc .nt').forEach(e => e.classList.remove('nt'))
    const h = [...document.querySelectorAll('.bp-cols > span')].find(s => s.textContent.trim() === 'CARRIED')
    if (h) h.innerHTML = 'INCL.<br>CARRIED'
    const z = pg.querySelector('.bp-zoom.bal')
    const cols = getComputedStyle(pg.querySelector('.bp-cols')).gridTemplateColumns
    z.querySelectorAll('.bp-cols, .bp-row').forEach(e => { e.style.gridTemplateColumns = cols + ' 54px'.repeat(kinds.length) })
    const head = pg.querySelector('.bp-cols')
    let at = head.lastElementChild
    for (const k of kinds) { const c = at.cloneNode(true); c.className = 'nkh'; c.textContent = k; at.after(c); at = c }
    for (const r of pg.querySelectorAll('.bp-row')) {
      const last = [...r.querySelectorAll(':scope > .bp-oc')].pop()
      if (!last) continue
      let a = last
      for (const k of kinds) { const c = last.cloneNode(true); c.classList.remove('sep'); blank(c); a.after(c); a = c }
    }
  } else {
    const tb = pg.querySelector('table')
    const heads = [...tb.querySelectorAll('tr.h2 th')].map(th => th.textContent.trim())
    const lve = ['OFFICIAL BAL', 'INCL. CARRIED FWD', 'PENDING APPROVAL', 'WAR BAL']
    for (const r of tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]'))
      [...r.children].forEach((td, i) => { if (!lve.includes(heads[i])) td.querySelectorAll('.nt').forEach(e => e.classList.remove('nt')) })
    const h1 = [...tb.querySelectorAll('tr.h1 th')].find(th => th.textContent.trim() === 'OTHER LEAVE')
    if (h1) h1.colSpan = 5 + kinds.length
    tb.querySelectorAll('tr.grp > td').forEach(td => { td.colSpan += kinds.length })
    const cl = [...tb.querySelectorAll('tr.h2 th.w-k')].pop()
    const ci = [...cl.parentElement.children].indexOf(cl)
    let at = cl
    for (const k of kinds) { const c = cl.cloneNode(true); c.textContent = k; at.after(c); at = c }
    for (const r of tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]')) {
      const td = r.children[ci]
      if (!td) continue
      let a = td
      for (const k of kinds) { const c = td.cloneNode(true); blank(c); a.after(c); a = c }
    }
  }
}, { phone: w.phone, kinds: NEW5 })
/* the phone's list scrolled so the CCL column stands just right of the pinned names, at the page's own size */
const toCcl = w => w.page.evaluate(() => {
  const s = document.querySelector('[data-testid="bal-scroll"]')
  const pin = document.querySelector('.bp-cols > span:first-child').getBoundingClientRect()
  /* the OIL column's left edge on the pinned names' right edge, so no column is half under them */
  const oil = [...document.querySelectorAll('.bp-cols > span')].find(e => e.textContent.trim() === 'OIL')
  const c = (oil || document.querySelector('[data-testid="bal-CCL-bane"]')).getBoundingClientRect()
  s.scrollLeft += c.left - pin.right - (oil ? 1 : 70)
  return s.scrollLeft
})
const balClip = w => w.page.evaluate(phone => {
  const pg = document.querySelector('[data-testid="balances-page"]').getBoundingClientRect()
  const top = (document.querySelector(phone ? '.bp-cols' : '.bp-table thead')).getBoundingClientRect().top - 8
  const rows = [...document.querySelectorAll('[data-testid^="bal-row-"]')].slice(0, phone ? 9 : 7)
  const bottom = Math.min(innerHeight, rows.pop().getBoundingClientRect().bottom + 8)
  const x = Math.max(0, pg.left), right = phone ? innerWidth : Math.min(innerWidth, pg.right)
  return { x, y: Math.max(0, top), width: right - x, height: bottom - Math.max(0, top) }
}, w.phone)
async function q4e(phone) {
  const w = await balWorld(phone)
  const p = w.page
  /* A0: his CCL typed 5 for real (it was 3) */
  await typeCcl(w, '5')
  await p.evaluate(() => document.activeElement && document.activeElement.blur())
  await build(w)
  if (phone) console.log('scrolled', await toCcl(w))
  await p.waitForTimeout(250)
  await mark(w, ['[data-testid="bal-CCL-bane"]', '[data-testid="bal-opd-CCL-bane"]'], '1', 5)
  await shot(w, 'Q4e-A0', await balClip(w))
  await p.evaluate(() => document.querySelectorAll('.m315').forEach(e => e.remove()))
  /* A1: the box emptied — today an emptied box is refused, so a second figure is really typed (the history's second line)
     and the box is then drawn empty and plain, as the build will leave it */
  await typeCcl(w, '6')
  await p.evaluate(() => document.activeElement && document.activeElement.blur())
  await p.evaluate(() => { const b = document.querySelector('[data-testid="bal-CCL-bane"]'); b.value = ''; b.classList.remove('nt') })
  if (phone) await toCcl(w)
  await p.waitForTimeout(250)
  await mark(w, ['[data-testid="bal-CCL-bane"]', '[data-testid="bal-opd-CCL-bane"]'], '1', 5)
  await shot(w, 'Q4e-A1', await balClip(w))
  /* A2: the changes window, its newest line the clear */
  await p.evaluate(() => document.querySelectorAll('.m315').forEach(e => e.remove()))
  await p.evaluate(() => window.go('editsched'))
  await p.waitForTimeout(1200)
  await tapEl(w, p.locator('#histBtn'))
  await p.waitForTimeout(900)
  await tapEl(w, p.getByText(/^All changes/).first())
  await p.waitForTimeout(800)
  const r = await p.evaluate(hist => {
    const lines = [...document.querySelectorAll('.cw-l .cw-txt')].filter(e => /^CCL balance/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0)
    if (!lines.length) return 'no line'
    const i = hist.lastIndexOf(' → ')
    const left = hist.slice(0, i), to = hist.slice(i + 3)
    const j = left.lastIndexOf(' ')
    const t = lines[0]
    t.textContent = ''
    t.append(left.slice(0, j + 1))
    const s = document.createElement('s'); s.textContent = left.slice(j + 1)
    const b = document.createElement('b'); b.textContent = to
    t.append(s, ' → ', b)
    t.closest('.cw-l').classList.add('k315-cw')
    return lines.length + ' lines'
  }, W.hist)
  await p.waitForTimeout(200)
  await mark(w, ['.k315-cw'], '1', 3)
  const clip = await around(w, [phone ? '.cw-body' : '.cw-body'], 10, 60)
  if (!phone) { clip.height = Math.min(clip.height, 260) }
  await shot(w, 'Q4e-A2', clip)
  console.log(w.pre, 'Q4e', r, w.errs)
  await w.ctx.close()
}

/* ---------- Q4f: Ranger's bell ---------- */
async function q4f() {
  for (const [frame, lines] of [['A', [W.otl, W.mat]], ['long', [W.otlLong]]]) {
    const w = await open(true, { who: 'us', clock: '2026-12-04T09:00:00+08:00' })
    const p = w.page
    await p.waitForTimeout(600)
    await p.locator('#notifyBell').tap()
    await p.waitForSelector('[data-testid="bell-list"]')
    await p.waitForTimeout(500)
    const r = await p.evaluate(({ lines, title }) => {
      const sc = document.querySelector('[data-testid="bell-list"] .bl-scroll')
      sc.innerHTML = ''
      lines.forEach((l, i) => {
        const parts = l.split(' · ')
        const day = parts[0], who = parts[parts.length - 1], what = parts.slice(1, -1).join(' · ')
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'bl-line unread k315-bl'; btn.setAttribute('role', 'menuitem')
        btn.innerHTML = '<span class="bl-dot" aria-hidden="true"></span><span class="bl-main"><span class="bl-t"><b class="bl-name"></b><i class="bl-day"></i></span><span class="bl-what"></span></span><span class="bl-ago"></span>'
        btn.querySelector('.bl-name').textContent = title
        btn.querySelector('.bl-day').textContent = day
        btn.querySelector('.bl-what').textContent = what + ' · ' + who
        btn.querySelector('.bl-ago').textContent = i ? '2h' : 'now'
        btn.dataset.n = String(i + 1)
        sc.append(btn)
      })
      /* does each line's words wrap? */
      return [...sc.querySelectorAll('.bl-line')].map(b => { const w = b.querySelector('.bl-what'), t = b.querySelector('.bl-t'); return `line${b.dataset.n}: what ${Math.round(w.getBoundingClientRect().height)}px / title ${Math.round(t.getBoundingClientRect().height)}px` }).join('; ')
    }, { lines, title: W.bellTitle })
    await p.waitForTimeout(200)
    const n = lines.length
    for (let i = 1; i <= n; i++) await mark(w, [`.k315-bl[data-n="${i}"] .bl-main`], String(i), 4, frame === "long" ? "corner" : "right", true)
    const clip = await around(w, ['[data-testid="bell-list"]'], 8, 8)
    await shot(w, 'Q4f-' + frame, clip)
    console.log(w.pre, 'Q4f', frame, r, w.errs)
    await w.ctx.close()
  }
}

const want = k => !ONLY || ONLY === k
if (want('Q4c')) { await q4cWindow(); await q4cCard(); await q4cRow(true); await q4cRow(false) }
if (want('Q4d')) await q4d()
if (want('Q4e')) { await q4e(false); await q4e(true) }
if (want('Q4f')) await q4f()
await browser.close()
console.log('done', FINAL ? 'words-r12.json' : 'words-r12-draft.json')
