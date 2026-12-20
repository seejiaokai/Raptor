// Chat 315 (8 Dec 26): round 12's cards Q6, Q9 and Q11 of the plan's §8, drawn on the real app by changing the page in
// the browser; nothing in the app changed.
//   Q6  Ranger's Other leave "Study leave", Mon 14 – Wed 16 Dec, remark "Exam prep", a Document attached, shortened to
//       Mon 14 – Tue 15 Dec in the Inputs page's input window (the one place a leave's days are changed by dates today):
//       Q6-before; Q6-A the name kept (1), the remarks and Document gone (2); Q6-B the name gone too, its box empty (1)
//   Q9  Ranger, Sat 12 Dec: CCL 08:00–11:00 and EL 11:00–12:00, both in the morning half: Days taken's EL 0.5 (A) or
//       0 (B); the day as the Inputs calendar's day panel lists the two inputs with their hours (Q9-day)
//   Q11 Ranger (member) opens his own pending Other leave "Study leave" in a period whose bidding has closed: today's
//       window (an LL bid, its remarks box he may still change), A the name box he may change ("Exam leave" typed),
//       B the name read only, the remarks still his to change
// Words from words-r12.json beside this file (a fresh Fable's, D2441); missing, words-r12-draft.json.
// Run from a raptor-port/ that has its tools, against a built bundle on PORT (default 4311):
//   node draw-round12c.mjs      (ONLY=Q6|Q9|Q11; OUT_DIR / WORDS_DIR to read and write elsewhere)
// Pictures: img/r12-<d|p>-<name>.png, 2x.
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
const WALL = pick('words-r12.json') || pick('words-r12-draft.json')
const W = { ...WALL.q4c, ...WALL.q6 }
const WHO = 'bane'   // Ranger

async function open(phone, user = 'ad', pass = 'a', clock = '2026-12-04T09:00:00+08:00') {
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  await ctx.clock.install({ time: new Date(clock) })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errs = []
  page.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)))
  await page.goto(BASE + '/?fresh=1', { timeout: 45000 })
  await page.fill('#luser', user); await page.fill('#lpass', pass)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  return { ctx, page, phone, pre: phone ? 'p' : 'd', errs }
}
const tap = async (w, loc) => {
  const bx = await loc.boundingBox()
  if (w.phone) await w.page.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2)
  else await w.page.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2)
}
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r12-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
/* round 11's mark: a numbered dashed yellow box, its number on the left edge half-way down */
async function mark(w, sels, n, top = false) {
  await w.page.evaluate(({ sels, n, top }) => {
    const all = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getBoundingClientRect().width > 0)
    if (!all.length) return
    const r = all.map(e => e.getBoundingClientRect())
    const pad = 4
    const x = Math.min(...r.map(b => b.left)) - pad, y = Math.min(...r.map(b => b.top)) - pad
    const x2 = Math.max(...r.map(b => b.right)) + pad, y2 = Math.max(...r.map(b => b.bottom)) + pad
    const d = document.createElement('div')
    d.className = 'm312'
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:7px;z-index:2147483646;pointer-events:none`
    const b = document.createElement('div')
    b.className = 'm312'
    b.textContent = n
    /* in a table the number sits on the box's top edge, clear of the next column's figure */
    const bl = top ? x + (x2 - x) / 2 - 12 : x - 12, bt = top ? y - 14 : y + (y2 - y) / 2 - 12
    b.style.cssText = `position:fixed;left:${bl}px;top:${bt}px;width:24px;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:2147483647;pointer-events:none`
    document.body.append(d, b)
  }, { sels, n, top })
}
const clipOf = (w, sel, pad = 8) => w.page.evaluate(({ sel, pad }) => {
  const els = [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().width > 0)
  const rs = els.map(e => e.getBoundingClientRect())
  const x = Math.max(0, Math.min(...rs.map(b => b.left)) - pad), y = Math.max(0, Math.min(...rs.map(b => b.top)) - pad)
  const x2 = Math.min(window.innerWidth, Math.max(...rs.map(b => b.right)) + pad), y2 = Math.min(window.innerHeight, Math.max(...rs.map(b => b.bottom)) + pad)
  return { x, y, width: x2 - x, height: y2 - y }
}, { sel, pad })

/* ---------- Q6: the input window ---------- */
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n')
async function calTo(w, ym) {
  for (let i = 0; i < 14; i++) {
    const t = await w.page.locator('[data-testid="inpEdCal-title"]').first().textContent()
    if (t && t.includes(ym)) return
    await tap(w, w.page.locator('[data-testid="inpEdCal-next"]').first())
    await w.page.waitForTimeout(120)
  }
}
async function q6Window(w) {
  const p = w.page
  await p.evaluate(() => window.go('inputs'))
  await p.waitForTimeout(900)
  await tap(w, p.locator('#inListBtn'))
  await p.waitForTimeout(500)
  await tap(w, p.locator('[data-testid="in-new"]'))
  await p.waitForSelector('#inpEditType')
  await p.selectOption('#inpEditPerson', WHO)
  await p.selectOption('#inpEditType', 'LL')
  await p.fill('#inpEditRmk', 'Exam prep')
  await p.locator('#inpEditType').evaluate(e => e.closest('[role=dialog], .inped, body').querySelector('input[type=file]')).catch(() => null)
  const file = p.locator('input[type=file]').first()
  await file.setInputFiles({ name: 'Leave form.pdf', mimeType: 'application/pdf', buffer: PDF })
  await p.waitForTimeout(300)
  await calTo(w, 'December 2026')
  await tap(w, p.locator('[data-testid="inpEdCal-day-2026-12-14"]'))
  await p.waitForTimeout(150)
  await tap(w, p.locator('[data-testid="inpEdCal-day-2026-12-16"]'))
  await p.waitForTimeout(250)
  await tap(w, p.locator('#inpEditSave'))
  await p.waitForTimeout(900)
  /* the input saved: open it from the list, as a person changing its days does */
  if (process.env.PROBE) {
    await p.screenshot({ path: 'D:/raptor-work/315/explore/q6-after-save.png' })
    console.log(await p.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().top > 140).slice(0, 30).map(e => e.dataset.testid + ' ' + e.tagName + ' ' + e.textContent.trim().slice(0, 50)).join('\n')))
  }
  /* the phone's list is cards (its name the way in), the desktop's a table (its name a button) */
  const row = p.locator(w.phone ? '[data-testid^="inl-row-"] [data-testid="inl-who"]' : '[data-testid="in-open"]').first()
  await row.scrollIntoViewIfNeeded()
  await tap(w, row)
  await p.waitForSelector('#inpEditType')
  await p.waitForTimeout(600)
  /* a tap leaves a touch screen's hover on the button under it: put the hover on the window's heading instead */
  const hd = await p.evaluate(() => { const r = document.querySelector('#inpEditType').closest('[role=dialog]').getBoundingClientRect(); return { x: r.left + 60, y: r.top + 30 } })
  await p.mouse.move(hd.x, hd.y)
}
/* dress the window as an Other leave: Type OTL, a name box (the commitments' own Title box, its label "Name") */
async function dressOtl(w, { name, hint, dates }) {
  return w.page.evaluate(({ name, hint, dates, W }) => {
    const sel = document.querySelector('#inpEditType')
    const o = document.createElement('option'); o.value = 'OTL'; o.textContent = 'OTL'; sel.append(o); sel.value = 'OTL'
    const typeRow = sel.closest('.inped-f') || sel.parentElement
    /* the window's own built TITLE box, as a titled kind draws it (InputWindow.tsx: label "Title", its pencil), in its
       place after Type — the same markup as Q4c's pictures (draw-round12b.mjs) */
    const row = document.createElement('label'); row.className = 'inped-f k312-name'
    row.innerHTML = '<span class="inped-k">Title</span><span class="inped-title"><input aria-label="Title" maxlength="40" autocomplete="off"><span class="inped-pen" aria-hidden="true"><svg class="pen-ic solo" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-45 12 12)" fill="currentColor"><rect x="8.5" y="1" width="7" height="4.6" rx="2.4"></rect><rect x="8.5" y="6.4" width="7" height="12.2" rx=".3"></rect><path d="M8.5 19.4h7l-2.6 3.1a1.2 1.2 0 0 1-1.8 0Z"></path></g></svg></span></span>'
    const inp = row.querySelector('input'); inp.value = name; inp.placeholder = hint
    typeRow.after(row)
    if (!name) { inp.style.borderColor = '#3BC6E8'; inp.style.boxShadow = 'inset 0 0 0 1px #3BC6E8' }
    /* the heading names the leave as the window names a titled input */
    return 'ok'
  }, { name, hint, dates, W })
}
async function q6(phone) {
  for (const f of phone ? ['before', 'A', 'B'] : ['A']) {
    const w = await open(phone)
    await q6Window(w)
    const p = w.page
    if (f !== 'before') {
      /* the days changed: Mon 14 – Tue 15 Dec, picked in the window's calendar */
      await calTo(w, 'December 2026')
      await tap(w, p.locator('[data-testid="inpEdCal-day-2026-12-14"]'))
      await p.waitForTimeout(150)
      await tap(w, p.locator('[data-testid="inpEdCal-day-2026-12-15"]'))
      await p.waitForTimeout(300)
      const hd = await p.evaluate(() => { const r = document.querySelector('#inpEditType').closest('[role=dialog]').getBoundingClientRect(); return { x: r.left + 60, y: r.top + 30 } })
      await p.mouse.move(hd.x, hd.y)
      const today = await p.evaluate(() => ({ rmk: document.querySelector('#inpEditRmk')?.value, docs: [...document.querySelectorAll('.docchip')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.trim()) }))
      console.log(w.pre, 'Q6 today after the date change:', JSON.stringify(today))
      /* the change starts it clean (D3037): remarks and Document gone */
      await p.evaluate(() => {
        const r = document.querySelector('#inpEditRmk'); r.value = ''; r.classList.add('k312-rmk')
        document.querySelectorAll('.docchip').forEach(d => d.remove())
        document.querySelectorAll('.docbtn').forEach(b => {
          b.classList.remove('has'); b.classList.add('k312-doc')
          /* with no Document the button reads "Document", as on a new input */
          const t = [...b.childNodes].find(n => n.nodeType === 3 && /Add/.test(n.textContent)) || [...b.querySelectorAll('*')].find(e => !e.children.length && /^Add$/.test(e.textContent.trim()))
          if (t) t.textContent = t.textContent.replace('Add', 'Document')
        })
        document.querySelectorAll('[data-testid="inped-docview"]').forEach(b => b.remove())
      })
    }
    await dressOtl(w, { name: f === 'B' ? '' : W.title, hint: W.hint })
    await p.waitForTimeout(200)
    const dlg = await p.evaluate(() => { const d = document.querySelector('#inpEditType').closest('[role=dialog]'); d?.setAttribute('data-k312', 'win'); return !!d })
    const clip = await clipOf(w, dlg ? '[data-k312="win"]' : '#inpEditType', 6)
    if (f === 'A') { await mark(w, ['.k312-name'], '1'); await mark(w, ['.k312-doc'], '2'); await mark(w, ['.k312-rmk'], '2') }
    if (f === 'B') await mark(w, ['.k312-name'], '1')
    await shot(w, 'Q6-' + f, clip)
    console.log(w.pre, 'Q6', f, w.errs.length ? w.errs : '')
    await w.ctx.close()
  }
}

/* ---------- Q9: Days taken and the day ---------- */
async function q9Taken(phone, f) {
  const w = await open(phone)
  const p = w.page
  await p.evaluate(() => window.go('leavewar'))
  await p.waitForSelector('[data-testid^="row-"]', { state: 'attached' })
  await p.waitForTimeout(700)
  await tap(w, p.locator('[data-testid="lw-tab-balances"]').first())
  await p.waitForSelector('[data-testid="balances-page"]')
  await tap(w, p.locator('[data-testid="bal-view-taken"]'))
  await p.waitForTimeout(700)
  const r = await p.evaluate(({ f }) => {
    /* the six new columns after CL, as the build adds them (§0.1; Days taken holds OTL too, D3257) */
    const NEW = ['MRL', 'MAT', 'NPM', 'SPL', 'ADL', 'OTL']
    const page = document.querySelector('[data-testid="balances-page"]')
    const ths = [...page.querySelectorAll('th')]
    const clTh = ths.find(t => t.textContent.trim() === 'CL')
    if (!clTh) {
      /* the phone: a grid of spans, the header `.bp-cols` and a row `.bp-row` each, scrolled sideways in `bal-scroll` */
      const head = page.querySelector('.bp-cols')
      if (!head) return 'no CL'
      const hk = [...head.children]
      const ci = hk.findIndex(e => e.textContent.trim() === 'CL'), ei = hk.findIndex(e => e.textContent.trim() === 'EL'), li = hk.findIndex(e => e.textContent.trim() === 'LL')
      const widen = el => {
        const cs = getComputedStyle(el)
        if (cs.display.includes('grid')) {
          const tr = cs.gridTemplateColumns.split(' ')
          tr.splice(ci + 1, 0, ...NEW.map(() => tr[ci]))
          el.style.gridTemplateColumns = tr.join(' ')
        }
      }
      let rg = null
      for (const el of [head, ...page.querySelectorAll('.bp-row')]) {
        const k = [...el.children]
        if (k.length < ci + 1) continue
        widen(el)
        let pv = k[ci]
        for (const c of NEW) { const n = k[ci].cloneNode(true); if (el === head) n.textContent = c; pv.after(n); pv = n }
        if (el !== head && /Ranger/.test(k[0].textContent) && !rg) {
          rg = el
          const cell = el.children[ei]
          if (f === 'A') {
            /* his LL 5's own cell copied whole, its class too, so the half day wears a figure's look, not a dash's */
            const ll = el.children[li]
            const n = ll.cloneNode(true)
            const tw = document.createTreeWalker(n, NodeFilter.SHOW_TEXT)
            let tn
            while ((tn = tw.nextNode())) if (/[0-9]/.test(tn.textContent)) { tn.textContent = '0.5'; break }
            cell.replaceWith(n)
            n.classList.add('k312-el')
          }
          cell.classList.add('k312-el')
        }
      }
      if (!rg) return 'no ranger'
      rg.setAttribute('data-k312', 'ranger')
      rg.scrollIntoView({ block: 'center' })
      const sc = page.querySelector('[data-testid="bal-scroll"]')
      if (sc) { const c = rg.querySelector('.k312-el').getBoundingClientRect(); sc.scrollLeft += c.left - window.innerWidth * 0.55 }
      head.setAttribute('data-k312', 'head')
      return 'ok'
    }
    const headRow = clTh.parentElement
    const clIdx = [...headRow.children].indexOf(clTh)
    let prev = clTh
    for (const c of NEW) { const n = clTh.cloneNode(true); n.textContent = c; prev.after(n); prev = n }
    /* the band above ("DAYS TAKEN IN …") spans the columns: widen it */
    const band = ths.find(t => /DAYS TAKEN/i.test(t.textContent))
    if (band && band.colSpan) band.colSpan += NEW.length
    let elCell = null, ranger = null
    for (const tr of page.querySelectorAll('tbody tr')) {
      const cells = [...tr.children]
      /* a group's heading row is one wide cell: widen it with the table */
      if (cells.length < clIdx + 1) { cells.forEach(c => { if (c.colSpan > 1) c.colSpan += NEW.length }); continue }
      const cl = cells[clIdx]
      let pv = cl
      /* each new column's cell a copy of CL's own empty cell, its dim dash kept */
      for (const c of NEW) { const n = cl.cloneNode(true); pv.after(n); pv = n }
      if (/Ranger/.test(tr.textContent) && !ranger) {
        ranger = tr
        const elIdx = [...headRow.children].findIndex(t => t.textContent.trim() === 'EL')
        const llIdx = [...headRow.children].findIndex(t => t.textContent.trim() === 'LL')
        elCell = tr.children[elIdx]
        /* A: EL's half day in the look of a figure (his LL 5's own cell, the figure changed) */
        if (f === 'A') { elCell.innerHTML = tr.children[llIdx].innerHTML; const t = [...elCell.querySelectorAll('*')].concat([elCell]).find(e => [...e.childNodes].some(n => n.nodeType === 3 && /\d/.test(n.textContent))); const tn = [...t.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.textContent)); tn.textContent = '0.5' }
        elCell.classList.add('k312-el')
      }
    }
    if (ranger) { ranger.setAttribute('data-k312', 'ranger'); ranger.scrollIntoView({ block: 'center' }) }
    return ranger ? 'ok' : 'no ranger'
  }, { f })
  await p.waitForTimeout(300)
  if (r !== 'ok') { console.log('Q9', f, r); await w.ctx.close(); return }
  await mark(w, ['.k312-el'], '1', true)
  /* the crop: the table's head and a few rows round Ranger's */
  const clip = await p.evaluate(() => {
    const page = document.querySelector('[data-testid="balances-page"]')
    const tr = document.querySelector('[data-k312="ranger"]').getBoundingClientRect()
    const head = (page.querySelector('thead') || page.querySelector('[data-k312="head"]'))?.getBoundingClientRect() || page.getBoundingClientRect()
    const pr = page.getBoundingClientRect()
    const x = Math.max(0, pr.left), x2 = Math.min(window.innerWidth, pr.right)
    return { x, y: Math.max(0, head.top - 6), width: x2 - x, height: Math.min(window.innerHeight, tr.bottom + 90) - Math.max(0, head.top - 6) }
  })
  await shot(w, 'Q9-' + f, clip)
  console.log(w.pre, 'Q9', f, w.errs.length ? w.errs : '')
  await w.ctx.close()
}
async function q9Day() {
  /* the day: Ranger's two inputs on Sat 12 Dec filed on the Inputs page with their hours, its day panel listing them */
  const w = await open(true)
  const p = w.page
  await p.evaluate(() => window.go('inputs'))
  await p.waitForTimeout(900)
  await tap(w, p.locator('#inListBtn'))
  await p.waitForTimeout(400)
  for (const [type, s, e] of [['CCL', '08:00', '11:00'], ['EL', '11:00', '12:00']]) {
    await tap(w, p.locator('[data-testid="in-new"]'))
    await p.waitForSelector('#inpEditType')
    await p.selectOption('#inpEditPerson', WHO)
    await p.selectOption('#inpEditType', type)
    await tap(w, p.getByRole('button', { name: 'Custom', exact: true }).first())
    await p.waitForTimeout(250)
    const times = p.locator('[role=dialog] input[inputmode="numeric"], [role=dialog] input.tm, [role=dialog] input[aria-label*="tart" i], [role=dialog] input[aria-label*="nd" i]')
    const n = await times.count()
    console.log('time boxes', n, await times.evaluateAll(es => es.map(e => e.getAttribute('aria-label') + '|' + e.id + '|' + e.className)))
    if (n >= 2) { await times.nth(0).fill(s); await times.nth(1).fill(e) }
    await calTo(w, 'December 2026')
    await tap(w, p.locator('[data-testid="inpEdCal-day-2026-12-12"]'))
    await p.waitForTimeout(200)
    await tap(w, p.locator('#inpEditSave'))
    await p.waitForTimeout(600)
    /* a leave filed with no Document asks first (today's question): file it now, attach later */
    const noDoc = p.getByRole('button', { name: 'No document', exact: true })
    if (await noDoc.count()) { await tap(w, noDoc.first()); await p.waitForTimeout(700) }
    if (await p.locator('#inpEditType').count()) console.log('Q9-day: the window stayed after', type)
  }
  /* the calendar's day: Sat 12 Dec */
  await tap(w, p.locator('#inCalBtn'))
  await p.waitForTimeout(500)
  const d = p.locator('[data-icday="2026-12-12"]').first()
  if (await d.count()) { await tap(w, d); await p.waitForTimeout(900) }
  else console.log('Q9-day: no day cell found by data-date')
  /* the just-added ring fades by itself in about six seconds; the LATE mark and "No document" belong to how the demo
     filed them (late, no form) and say nothing about counting: taken off the picture */
  await p.waitForTimeout(6800)
  await p.evaluate(() => {
    const win = document.querySelector('[data-testid="win-inputsday"]')
    if (!win) return
    for (const e of [...win.querySelectorAll('*')]) if (!e.children.length && /^(LATE|No document)$/.test(e.textContent.trim())) (e.closest('button') || e).style.display = 'none'
    const cards = [...win.querySelectorAll('*')].filter(e => /RangerC?CL|RangerEL/.test(e.textContent.replace(/\s+/g, '')) && e.getBoundingClientRect().height < 140 && e.getBoundingClientRect().height > 30)
    const last = cards.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0]
    if (last) { const r = last.getBoundingClientRect(); const s = document.createElement('div'); s.setAttribute('data-k312', 'dayend'); s.style.cssText = `position:fixed;left:${r.left}px;top:${r.bottom + 10}px;width:1px;height:1px`; document.body.append(s) }
  })
  const win = await p.locator('[data-testid="win-inputsday"]').count()
  console.log('Q9-day panel text:', win ? (await p.locator('[data-testid="win-inputsday"]').innerText()).replace(/\s+/g, ' ').slice(0, 300) : 'no panel')
  let dclip = win ? await clipOf(w, '[data-testid="win-inputsday"]', 6) : undefined
  const end = await p.evaluate(() => document.querySelector('[data-k312="dayend"]')?.getBoundingClientRect().top)
  if (dclip && end) dclip = { ...dclip, height: Math.min(dclip.height, end - dclip.y) }
  await shot(w, 'Q9-day', dclip)
  console.log(w.pre, 'Q9-day', w.errs.length ? w.errs : '')
  await w.ctx.close()
}

/* ---------- Q11: a member's own pending bid after bidding closed ---------- */
async function q11(f) {
  const w = await open(true, 'us', 'us')
  const p = w.page
  await p.evaluate(() => window.go('leavewar'))
  await p.waitForSelector('[data-testid^="row-"]', { state: 'attached' })
  await p.waitForTimeout(800)
  await p.locator('button', { hasText: /^JAN$/ }).first().tap().catch(() => {})
  await p.waitForTimeout(600)
  const l = p.locator(`[data-testid="cell-${WHO}-2026-01-29"]`).first()
  await l.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }))
  await p.waitForTimeout(300)
  await tap(w, l)
  await p.waitForSelector('[data-testid="closed-note"]')
  await p.waitForTimeout(500)
  const r = await p.evaluate(({ f, W }) => {
    const note = document.querySelector('[data-testid="closed-note"]')
    if (f === 'today') { document.querySelector('[data-testid="closed-remarks"]').classList.add('k312-rmk'); return 'ok' }
    /* his bid, an Other leave: its chip reads OTL in the other-leave colour, a whole day */
    /* only the code's own box changes (a pending bid's dashed box, in the other-leave colour); "· pending" stays */
    const code = [...note.querySelectorAll('*')].find(e => e.children.length === 0 && /^LL \(AM\)$/.test(e.textContent.trim()))
    if (code) { code.textContent = 'OTL'; code.style.color = '#c9cdfa'; code.style.borderColor = '#8a90e8' }
    /* the name row: round 11's approved name box (the remarks box's look) above the remarks */
    const rmk = document.querySelector('[data-testid="closed-remarks"]')
    const rmkRow = document.querySelector('[data-testid="closed-rmk-row"]')
    const row = document.createElement('div'); row.className = 'k312-namerow'; row.style.cssText = 'display:flex;margin:0 0 8px'
    const ta = rmk.cloneNode(true); ta.removeAttribute('data-testid'); ta.removeAttribute('id')
    /* the remarks box is styled by its own name: its look copied onto the copy */
    const rcs = getComputedStyle(rmk)
    for (const k of ['font', 'fontSize', 'fontFamily', 'fontWeight', 'lineHeight', 'color', 'background', 'backgroundColor', 'border', 'borderRadius', 'padding', 'height', 'minHeight', 'resize', 'overflow', 'boxSizing']) ta.style[k] = rcs[k]
    ta.placeholder = W.hint; ta.value = f === 'A' ? 'Exam leave' : W.title; ta.style.width = '100%'; ta.style.flex = '1 1 auto'
    ta.classList.add('k312-name')
    if (f === 'A') { ta.style.borderColor = '#3BC6E8'; ta.style.boxShadow = 'inset 0 0 0 1px #3BC6E8' }
    else { ta.readOnly = true; ta.style.opacity = '.55'; ta.style.background = 'transparent' }
    row.append(ta)
    rmkRow.before(row)
    rmk.value = 'Exam prep'
    return 'ok'
  }, { f, W })
  if (r !== 'ok') console.log('Q11', f, r)
  await p.waitForTimeout(250)
  const clip = await clipOf(w, '[data-testid="closed-note"]', 6)
  if (f === 'today') await mark(w, ['.k312-rmk'], '1')
  else await mark(w, ['.k312-name'], '1')
  await shot(w, 'Q11-' + f, clip)
  console.log(w.pre, 'Q11', f, w.errs.length ? w.errs : '')
  await w.ctx.close()
}

if (!ONLY || ONLY === 'Q6') { await q6(true); await q6(false) }
if (ONLY === 'Q6d') await q6(false)
if (!ONLY || ONLY === 'Q9') { await q9Taken(false, 'A'); await q9Taken(false, 'B'); await q9Taken(true, 'A'); await q9Day() }
if (!ONLY || ONLY === 'Q11') { for (const f of ['today', 'A', 'B']) await q11(f) }
await browser.close()
console.log('done', JSON.stringify(W))
