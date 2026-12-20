// Chat 315 (8 Dec 26): round 12's word cards Q4a, Q4b and Q4g (the plan's §6.1, §6.2 and §6.7), drawn over the running
// app by changing the page in the browser; nothing in the app changed.
//   Q4a-today  the "?" card beside an input's Type, as built
//   Q4a-A      the card with every group's line naming SC SPARE, AVALON and BB: the Leave group as approved in round 5
//              (two blocks, D3209, Other leave in the first — D3210), Medical (1), Duty & other commitments (2), Meeting's
//              own line (3), overseas duty's own line, "out of reach" gone (4)
//   Q4a-B      the Duty & other commitments group with overseas duty's line keeping "out of reach" (1)
//   Q4b-A      Wednesday's warning list on Edit Schedule with a MAT man on an SC AM SPARE (1); the "On leave + planned"
//              line above it is how every leave, a new kind too, reads on a flying line — unchanged
//   Q4g-today  the Logic page's standby row as built; Q4g-A the same row, its name and line reworded (1)
// The card pictures are taken in a taller window (1700 high on the phone, 1500 on the desktop) so the whole card shows
// at once; its width is the phone's and the desktop's own.
// Words: words-r12.json beside this file (a fresh Fable's, D2441), each key falling back to words-r12-draft.json.
// Run from a raptor-port/ that has its tools, against a built bundle on PORT (default 4311):
//   node draw-round12a.mjs      (ONLY=p|d; STAGE=q4a|q4b|q4g; OUT_DIR / WORDS_DIR to read and write elsewhere)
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
const ONLY = process.env.ONLY || '', STAGE = process.env.STAGE || ''
const pick = f => existsSync(path.join(WDIR, f)) ? JSON.parse(readFileSync(path.join(WDIR, f), 'utf8')) : null
const FIN = pick('words-r12.json') || {}, DRAFT = pick('words-r12-draft.json') || {}
const word = (s, k) => (FIN[s] && FIN[s][k] != null ? FIN[s][k] : DRAFT[s] && DRAFT[s][k])
const SRC = Object.keys(FIN).length ? 'words-r12.json' : 'words-r12-draft.json'

async function open(phone, tall) {
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: tall ? 1700 : 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent }
    : { viewport: { width: 1536, height: tall ? 1500 : 864 }, deviceScaleFactor: 2 })
  await ctx.clock.install({ time: new Date('2026-12-04T09:00:00+08:00') })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errs = []
  page.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)))
  await page.goto(BASE + '/?fresh=1', { timeout: 45000 })
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  return { ctx, page, phone, pre: phone ? 'p' : 'd', errs }
}
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r12-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
/* a numbered dashed yellow box (round 11's), its number just outside the box's left edge, half-way down, so it never
   covers the words the box holds */
async function mark(w, sels, n, pad = 4, padY = pad, tr = false) {   // tr: the number inside the top-right corner, where the screen edge leaves no room at the left
  await w.page.evaluate(({ sels, n, pad, padY, tr }) => {
    const all = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getBoundingClientRect().width > 0)
    if (!all.length) return
    const r = all.map(e => e.getBoundingClientRect())
    const x = Math.min(...r.map(b => b.left)) - pad, y = Math.min(...r.map(b => b.top)) - padY
    const x2 = Math.max(...r.map(b => b.right)) + pad, y2 = Math.max(...r.map(b => b.bottom)) + padY
    const d = document.createElement('div')
    d.className = 'm315'
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:7px;z-index:2147483646;pointer-events:none`
    const b = document.createElement('div')
    b.className = 'm315'
    b.textContent = n
    b.style.cssText = `position:fixed;left:${tr ? x2 - 28 : x - 19}px;top:${tr ? y + 8 : y + (y2 - y) / 2 - 10}px;width:20px;height:20px;border-radius:10px;background:#FFD23F;color:#111;font:700 13px/20px system-ui;text-align:center;z-index:2147483647;pointer-events:none`
    document.body.append(d, b)
  }, { sels, n, pad, padY, tr })
}
const rectOf = (w, sel, pad = 10) => w.page.evaluate(({ sel, pad }) => {
  const els = [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().width > 0)
  const rs = els.map(e => e.getBoundingClientRect())
  const x = Math.max(0, Math.min(...rs.map(b => b.left)) - pad), y = Math.max(0, Math.min(...rs.map(b => b.top)) - pad)
  const x2 = Math.min(innerWidth, Math.max(...rs.map(b => b.right)) + pad), y2 = Math.min(innerHeight, Math.max(...rs.map(b => b.bottom)) + pad)
  return { x, y, width: x2 - x, height: y2 - y }
}, { sel, pad })

/* ---------------- Q4a: the "?" card ---------------- */
async function card(phone) {
  const w = await open(phone, true)
  await w.page.evaluate(() => window.go('inputs'))
  await w.page.waitForTimeout(900)
  await w.page.click('#inListBtn'); await w.page.waitForTimeout(300)
  await w.page.click('#inNew')
  await w.page.waitForSelector('#inTypeHelp')
  await w.page.locator('#inTypeHelp').scrollIntoViewIfNeeded()
  if (phone) await w.page.locator('#inTypeHelp').tap(); else await w.page.click('#inTypeHelp')
  await w.page.waitForSelector('#inTypePop')
  await w.page.waitForTimeout(300)
  return w
}
const NEWK = [['MRL', 'marriage leave'], ['MAT', 'maternity leave'], ['NPM', 'no-pay maternity leave'], ['SPL', 'shared parental leave'], ['ADL', 'adoption leave'], ['OTL', 'other leave']]
const cardFrame = (w, f, Q) => w.page.evaluate(({ f, Q, NEWK }) => {
  const pop = document.querySelector('#inTypePop')
  const grp = t => [...pop.querySelectorAll('.tylegend-g')].find(x => x.querySelector('.tylegend-gt')?.textContent.trim().toUpperCase() === t)
  const own = (g, code) => [...g.querySelectorAll('.tylegend-r')].find(x => x.querySelector('b')?.textContent.trim() === code)
  const setOwn = (row, text, cls) => { let i = row.querySelector('i'); if (!i) { i = document.createElement('i'); row.querySelector('span').append(i) } i.textContent = text; if (cls) i.classList.add(cls) }
  const lv = grp('LEAVE'), med = grp('MEDICAL'), duty = grp('DUTY & OTHER COMMITMENTS')
  if (!lv || !med || !duty) return 'missing group'
  if (f === 'A' || f === 'B' || f === 'attb') {   // ATT B's frame shows the recommended card, ATT B's line added
    /* the Leave group as approved in round 5 (D3209): two blocks, each rule said once; Other leave in the first (D3210) */
    const gr = lv.querySelector('.tylegend-gr'), rows = [...lv.querySelectorAll('.tylegend-r')]
    const cl = rows.find(x => x.querySelector('b')?.textContent === 'CL')
    const mk = (code, name) => { const n = cl.cloneNode(true); n.querySelector('b').textContent = code; n.querySelector('span').textContent = name; return n }
    const AWAY = ['OL', 'MAT', 'NPM', 'ADL']
    const all = [...rows.map(x => [x.querySelector('b').textContent, x.querySelector('span').firstChild.textContent.trim()]), ...NEWK]
    rows.forEach(x => x.remove())
    gr.textContent = Q.leave1
    let at = gr
    for (const [c, nm] of all.filter(([c]) => !AWAY.includes(c))) { const n = mk(c, nm); at.after(n); at = n }
    const gr2 = gr.cloneNode(true); gr2.textContent = Q.leave2; gr2.style.marginTop = '10px'
    at.after(gr2); at = gr2
    for (const [c, nm] of all.filter(([c]) => AWAY.includes(c))) { const n = mk(c, nm); at.after(n); at = n }
    /* the other groups (the plan's §6.1) */
    const mg = med.querySelector('.tylegend-gr'); mg.textContent = Q.medical; mg.classList.add('k315-1')
    const dg = duty.querySelector('.tylegend-gr'); dg.textContent = Q.commit; dg.classList.add('k315-2')
    const meet = own(duty, 'Meeting'); if (meet) setOwn(meet, Q.local, 'k315-3')
    const od = own(duty, 'OD'); if (!od) return 'no OD row'
    setOwn(od, f === 'B' ? Q.odB : Q.odA, f === 'B' ? 'k315-b' : 'k315-4')
  }
  /* ATT B's own line names no standby today (Fable's round 12 read): its own frame, not part of A or B */
  if (f === 'attb') { const ab = own(med, 'ATT B'); if (!ab) return 'no ATT B row'; setOwn(ab, Q.attb, 'k315-attb') }
  if (f === 'attb' || f === 'attb-today') { const ab = own(med, 'ATT B'); if (ab) ab.querySelector('i')?.classList.add('k315-attbrow') }
  return 'ok'
}, { f, Q, NEWK })
if (!STAGE || STAGE === 'q4a') {
  const Q = { leave1: word('q4a', 'leave1'), leave2: word('q4a', 'leave2'), medical: word('q4a', 'medical'), commit: word('q4a', 'commit'), local: word('q4a', 'local'), odA: word('q4a', 'odA'), odB: word('q4a', 'odB'),
    attb: word('q4a', 'attb') || 'no flying, and cannot stand by on SC SPARE or an AVALON or BB seat; may still stand a duty, sit a sim or take a ground slot; an SC MAIN shift is a Warning, because it may require him to fly' }
  for (const phone of [true, false]) {
    if (ONLY && ONLY !== (phone ? 'p' : 'd')) continue
    for (const f of ['today', 'A', 'B', 'attb-today', 'attb']) {
      if (!phone && f !== 'A') continue
      const w = await card(phone)
      const r = await cardFrame(w, f, Q)
      if (r !== 'ok') { console.log('Q4a', f, r); await w.ctx.close(); continue }
      await w.page.waitForTimeout(300)
      /* the whole card, or for B the Duty group alone */
      let clip
      if (f !== 'today' && f !== 'A') {
        const G = f === 'B' ? 'DUTY' : 'MEDICAL'
        /* no scrolling: the tall window shows the whole card, and a scroll inside the input's window springs back */
        clip = await w.page.evaluate(G => {
          const pop = document.querySelector('#inTypePop').getBoundingClientRect()
          const g = [...document.querySelectorAll('#inTypePop .tylegend-g')].find(x => new RegExp(G, 'i').test(x.querySelector('.tylegend-gt')?.textContent || '')).getBoundingClientRect()
          const x = Math.max(0, pop.left - 24)
          return { x, y: Math.max(0, g.top - 12), width: Math.min(pop.width + 36, innerWidth - x), height: g.bottom - g.top + 24 }
        }, G)
      } else {
        /* no scrolling here either (above) */
        await w.page.waitForTimeout(200)
        clip = await w.page.evaluate(() => {
          const p = document.querySelector('#inTypePop').getBoundingClientRect()
          const x = Math.max(0, p.left - 24), y = Math.max(0, p.top - 12)
          return { x, y, width: Math.min(p.width + 36, innerWidth - x), height: Math.min(p.height + 24, innerHeight - y) }
        })
      }
      if (f === 'A') for (const n of ['1', '2', '3', '4']) await mark(w, ['.k315-' + n], n, 5, 2)
      if (f === 'B') await mark(w, ['.k315-b'], '1', 5, 2)
      if (f === 'attb') await mark(w, ['.k315-attb'], '1', 5, 2)
      await shot(w, 'Q4a-' + f, clip)
      console.log(w.pre, 'Q4a', f, JSON.stringify(clip), w.errs.length ? w.errs : '')
      await w.ctx.close()
    }
  }
}

/* ---------------- Q4b: the warning list ---------------- */
if (!STAGE || STAGE === 'q4b') {
  for (const phone of [true, false]) {
    if (ONLY && ONLY !== (phone ? 'p' : 'd')) continue
    const w = await open(phone)
    await w.page.evaluate(() => window.go('editsched'))
    await w.page.waitForTimeout(900)
    const dw = w.page.locator('#eWeek .daywarn[data-daywarn="2"]').first()
    if (phone) {
      /* the phone's week is one sideways scroller, a day a screen: scroll it to Wednesday, then bring the list down */
      await w.page.evaluate(() => { const s = document.querySelector('#eWeek'); s.scrollLeft = s.querySelectorAll('.day')[2].offsetLeft })
      await w.page.waitForTimeout(700)
      await w.page.evaluate(() => { const b = document.querySelector('#eWeek .dwbox[data-dwbox="2"]').getBoundingClientRect(); window.scrollBy(0, b.top - 130) })
      await w.page.waitForTimeout(500)
    }
    for (let i = 0; i < 2; i++) {
      const open = await w.page.evaluate(() => document.querySelector('#eWeek .dwbox[data-dwbox="2"]')?.classList.contains('open'))
      if (open) break
      if (phone) await dw.tap(); else await dw.click({ force: true })
      await w.page.waitForTimeout(600)
    }
    const r = await w.page.evaluate(({ line }) => {
      const box = document.querySelector('#eWeek .dwbox[data-dwbox="2"]')
      if (!box || !box.classList.contains('open')) return 'list not open'
      const src = [...box.querySelectorAll('.witem.hard')].find(x => /On leave \+ planned/.test(x.textContent))
      if (!src) return 'no leave line'
      const n = src.cloneNode(true); n.classList.add('k315-mat'); n.removeAttribute('data-wix')
      n.querySelector('b').textContent = 'Echo'
      const t = [...n.querySelector('b').parentElement.childNodes].find(c => c.nodeType === 3 && /planned/.test(c.textContent))
      t.textContent = ' — ' + line
      src.after(n)
      const hd = box.querySelector('.daywarn b'); if (hd) hd.textContent = '⚠ 11 issues'
      const hdw = box.querySelector('.daywarn'); [...hdw.childNodes].forEach(c => { if (c.nodeType === 3 && /warnings/.test(c.textContent)) c.textContent = ' · 3 warnings' })
      { const b = box.getBoundingClientRect(); window.scrollBy(0, b.top - 130) }
      return 'ok'
    }, { line: word('q4b', 'line') })
    if (r !== 'ok') { console.log('Q4b', w.pre, r); await w.ctx.close(); continue }
    await w.page.waitForTimeout(400)
    /* the day's head and its open list */
    const clip = await rectOf(w, '#eWeek .dwbox[data-dwbox="2"] .daywarn, #eWeek .dwbox[data-dwbox="2"] .witem:nth-child(-n+3)', 26)
    await mark(w, ['.k315-mat'], '1', 3)
    await shot(w, 'Q4b-A', clip)
    console.log(w.pre, 'Q4b', JSON.stringify(clip), w.errs.length ? w.errs : '')
    await w.ctx.close()
  }
}

/* ---------------- Q4g: the Logic page's standby row ---------------- */
if (!STAGE || STAGE === 'q4g') {
  for (const phone of [false, true]) {
    if (ONLY && ONLY !== (phone ? 'p' : 'd')) continue
    for (const f of phone ? ['A'] : ['today', 'A']) {
      const w = await open(phone)
      await w.page.evaluate(() => window.go('logic'))
      await w.page.waitForSelector('.lgchk[data-chk="spare"]', { state: 'attached' })
      await w.page.waitForTimeout(500)
      const r = await w.page.evaluate(({ f, name, line }) => {
        const row = document.querySelector('.lgchk[data-chk="spare"]')
        if (f === 'A') {
          const nm = row.querySelector('.lgnm'); const t = [...nm.childNodes].reverse().find(c => c.nodeType === 3); t.textContent = name
          row.querySelector('.lgwhy').textContent = line
          row.classList.add('k315-row')
        }
        row.scrollIntoView({ block: 'center' })
        return 'ok'
      }, { f, name: word('q4g', 'name'), line: word('q4g', 'line') })
      if (r !== 'ok') { console.log('Q4g', r); await w.ctx.close(); continue }
      await w.page.waitForTimeout(300)
      /* the row with its neighbours above and below for place, the group's heading if near */
      const clip = await w.page.evaluate(() => {
        const row = document.querySelector('.lgchk[data-chk="spare"]')
        const prev = row.previousElementSibling, next = row.nextElementSibling
        const rs = [prev, row, next].filter(Boolean).map(e => e.getBoundingClientRect())
        const g = row.closest('.lggrp').getBoundingClientRect()
        const x = Math.max(0, g.left - 26), y = Math.max(0, Math.min(...rs.map(b => b.top)) - 10)
        return { x, y, width: Math.min(g.width + 20, innerWidth - x), height: Math.max(...rs.map(b => b.bottom)) + 10 - y }
      })
      if (f === 'A') await mark(w, ['.k315-row'], '1', 3, 3, phone)
      await shot(w, 'Q4g-' + f, clip)
      console.log(w.pre, 'Q4g', f, JSON.stringify(clip), w.errs.length ? w.errs : '')
      await w.ctx.close()
    }
  }
}
await browser.close()
console.log('done, words from', SRC)
