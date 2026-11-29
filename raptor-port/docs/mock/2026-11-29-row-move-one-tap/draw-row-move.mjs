// Chat 200, 29 Nov 26 — [ROW-MOVE-ONE-TAP]: his point (29 Nov 26, chat 199) that moving a Ground Programme input under
// Unavailable takes Reject first, then "→ Unavail" in "To review" — two steps through "rejected" for what is not a
// rejection. Drawn: each row that came from an input carries its own move beside Reject — a Ground Programme row
// "→ Unavail · Reject", an Unavailable row "→ Ground · Reject" — so "To review" holds only what was truly rejected.
// Builds on the approved "To review" drawing (D2883, D2926; ../2026-11-28-what-we-build/draw-to-review.mjs, t1/t2).
// Drawn on the REAL app (this branch's build served on 127.0.0.1:4181), the Scheduler Board on the demo Monday; today's
// own buttons are cloned (their look and words), nothing under raptor-port/src changes.
//   r1  before: each Ground Programme row from an input carries "→ Unavail" and "Reject"; "To review" reads none.
//   r2  after ONE tap of the Meeting's "→ Unavail": it stands under Unavailable with "→ Ground" and "Reject" (the move is
//       made for real by today's two steps, Reject then → Unavail, standing in for the one tap); leave and medical rows
//       under Unavailable get nothing (they can stand nowhere else); "To review" still reads none.
// Run from raptor-port/: node <this file> --size d|p [--url http://127.0.0.1:4181/]
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const VERSION = 'draw-row-move v1.0 (29 Nov 26, chat 200)'
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d }
const SIZE = arg('size', 'd'), URL = arg('url', 'http://127.0.0.1:4181/'), PHONE = SIZE === 'p'
const HERE = path.dirname(fileURLToPath(import.meta.url)), IMG = path.join(HERE, 'img')
mkdirSync(IMG, { recursive: true })
const PW = createRequire(process.cwd() + '/package.json')('playwright')
const sleep = ms => new Promise(r => setTimeout(r, ms))
const CSS = `.rd-new{outline:2px dashed #FFD23F !important;outline-offset:2px}
.rd-tag{position:fixed;z-index:2147483647;background:#FFD23F;color:#15171c;font:800 11px/17px system-ui,sans-serif;padding:0 6px;border-radius:9px;pointer-events:none;box-shadow:0 0 0 1px #15171c;white-space:nowrap}
.rv-none{color:var(--ink-3,#8b95a7);font-weight:500;letter-spacing:0;text-transform:none;margin-left:8px}
.rv-pair{display:inline-flex;gap:6px;align-items:center;flex:none;margin-left:auto;padding-left:10px}`

/* in the page: read today's buttons of a rejected input (→ Ground, → Unavail) and the Reject, as prototypes */
function grabProtos() {
  const pi = document.querySelector('#sbBoard .sb-panel.pinp')
  const row = [...pi.querySelectorAll('.inprow')].find(r => /Meeting/.test(r.textContent))
  const btns = [...row.querySelectorAll('button')].filter(b => !b.classList.contains('inpedit'))
  const rej = pi.querySelector('.inprow .accb.undo')
  window.__protos = [...btns, rej].filter(Boolean).map(b => ({ text: b.textContent.trim(), html: b.outerHTML }))
  return window.__protos.map(p => p.text)
}
/* in the page: Personal Inputs becomes "To review" (rejected rows only); each placed row gets its own move + Reject */
function transform(phone) {
  /* today's buttons cloned without their wiring (their data attributes), so a picture's press does nothing */
  const buttons = protos => protos.map(t => { const d = document.createElement('div'); d.innerHTML = t.html; const b = d.firstElementChild; [...b.attributes].filter(a => a.name.startsWith('data-')).forEach(a => b.removeAttribute(a.name)); return b })
  /* where the pair stands: on a desktop the people line's right end (room to spare, the row grows no taller — where the
     approved "To review" drawing put Reject); on a phone the row's own button line beside CX, at its right end, since the
     people line there shares its width with the remarks box (the end cell's buttons ran past the panel's edge today —
     PERSONAL-INPUTS-BUTTONS-CUT) */
  const place = (row, protos, cls) => {
    const at = row.querySelector(phone ? '.lctl' : '.ppl'); if (!at) return false
    const pair = document.createElement('span'); pair.className = 'rv-pair ' + cls
    buttons(protos).forEach(b => pair.appendChild(b))
    at.style.display = 'flex'; at.style.alignItems = 'center'; at.style.flexWrap = 'nowrap'
    at.appendChild(pair); return true
  }
  const P = window.__protos
  const pGround = P.find(p => /Ground/i.test(p.text)), pUnav = P.find(p => /Unavail/i.test(p.text)), pRej = P.find(p => /^Reject$/i.test(p.text))
  const panels = [...document.querySelectorAll('#sbBoard .sb-panel')]
  const gp = panels.find(p => p.classList.contains('grnd')), pi = panels.find(p => p.classList.contains('pinp')), un = panels.find(p => p.classList.contains('unav'))
  gp.id = 'rvGround'; pi.id = 'rvReview'; un.id = 'rvUnav'
  gp.querySelectorAll('.sb-pinote').forEach(n => n.remove())
  const placed = [...pi.querySelectorAll('.inprow')].filter(r => r.querySelector('.accb.undo'))
  const kinds = placed.map(r => ({ kind: (r.querySelector('.inpedit, .sbi-ty')?.textContent || '').trim().toLowerCase(), who: (r.querySelector('.puck .nm')?.textContent || '').trim() }))
  let g = 0, u = 0
  for (const row of gp.querySelectorAll('.sb-arow, .sb-grow, .c6r')) {
    const name = (row.querySelector('input, textarea, .ain')?.value || '').trim().toLowerCase()
    const who = (row.querySelector('.puck .nm')?.textContent || '').trim()
    if (!kinds.some(k => k.kind === name && k.who === who)) continue
    if (place(row, [pUnav, pRej], 'rv-g')) g++
  }
  /* Unavailable: a row of a kind that can stand on the programme (not leave, not medical) gets → Ground + Reject;
     today's lone Reject at the row's end goes first — it is now one of the pair */
  const MOVABLE = /^(training|meeting|appointment|duty|event|personal|other|attach|cse|od)\b/i
  for (const row of un.querySelectorAll('.inprow')) {
    const ty = (row.querySelector('.inpedit, .sbi-ty')?.textContent || '').trim()
    if (!MOVABLE.test(ty)) continue
    row.querySelectorAll('.lctl').forEach(c => { c.innerHTML = '' })
    if (place(row, [pGround, pRej], 'rv-u')) u++
  }
  /* Personal Inputs → "To review": its heading renamed; only what is not placed stays; nothing waiting → "none" */
  const ph = pi.querySelector('.sb-ph')
  const rows = [...pi.querySelectorAll('.inprow')]
  const waiting = rows.filter(r => !r.querySelector('.accb.undo'))
  rows.filter(r => r.querySelector('.accb.undo')).forEach(r => r.remove())
  for (const n of ph.childNodes) if (n.nodeType === 3 && /Personal Inputs/.test(n.textContent)) n.textContent = n.textContent.replace('Personal Inputs', 'To review')
  if (!waiting.length) {
    pi.querySelector('.sb-pb')?.remove()
    const sub = ph.querySelector('.sub'); if (sub) sub.textContent = 'none'
    else { const s = document.createElement('span'); s.className = 'rv-none'; s.textContent = 'none'; ph.appendChild(s) }
    ph.classList.remove('pl-fold'); ph.removeAttribute('data-pitog')
  }
  return { ground: g, unavail: u, waiting: waiting.length }
}
async function mark(p, list) {
  await p.evaluate(list => {
    document.querySelectorAll('.rd-tag').forEach(t => t.remove()); document.querySelectorAll('.rd-new').forEach(e => e.classList.remove('rd-new'))
    for (const [sel, text] of list) {
      const es = [...document.querySelectorAll(sel)].filter(x => x.getBoundingClientRect().width > 0)
      es.forEach((e, i) => {
        e.classList.add('rd-new'); if (i) return
        const r = e.getBoundingClientRect(), t = document.createElement('span'); t.className = 'rd-tag'; t.textContent = text; document.body.appendChild(t)
        t.style.left = Math.max(2, r.left - t.getBoundingClientRect().width - 6) + 'px'; t.style.top = Math.max(2, r.top + r.height / 2 - 9) + 'px'
      })
    }
  }, list)
}
async function shot(p, name, sels, maxH) {
  await sleep(300)
  await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'start' }), sels[0]); await sleep(300)
  const box = await p.evaluate(([sels, maxH]) => {
    const rs = sels.map(s => document.querySelector(s)).filter(Boolean).map(e => e.getBoundingClientRect())
    const pad = 8, x = Math.max(0, Math.min(...rs.map(r => r.left)) - pad), y = Math.max(0, Math.min(...rs.map(r => r.top)) - pad)
    const bottom = Math.min(innerHeight, Math.max(...rs.map(r => r.bottom)) + pad, maxH ? y + maxH : 1e9)
    return { x, y, width: Math.min(innerWidth, Math.max(...rs.map(r => r.right)) + pad) - x, height: bottom - y }
  }, [sels, maxH])
  const file = `${name}-${PHONE ? 'phone' : 'desktop'}.png`
  await p.screenshot({ path: path.join(IMG, file), clip: box })
  console.log('  picture', file, Math.round(box.width) + 'x' + Math.round(box.height))
}

const browser = await PW.chromium.launch()
const CTXOPT = PHONE ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } : { viewport: { width: 1536, height: 1100 }, deviceScaleFactor: 2 }
const errs = []
let p = null
/* each frame starts from a fresh browser world, so the demo is as it started (a page reload keeps what was saved) */
async function freshPage() { if (p) await p.context().close(); p = await (await browser.newContext(CTXOPT)).newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 160)) }) }
const press = async loc => { await loc.scrollIntoViewIfNeeded(); if (PHONE) await loc.tap(); else await loc.click(); await sleep(900) }
async function board() {
  await freshPage(); await p.goto(URL); await p.waitForSelector('#luser')
  await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day'); await sleep(800)
  await p.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
  await p.evaluate(() => window.go('editsched')); await sleep(1500)
  await p.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] [data-sbday="0"]')?.click()); await sleep(1500)
  await p.addStyleTag({ content: CSS })
}
async function openPI() {
  const head = p.locator('#sbBoard .sb-panel.pinp [data-pitog]').first()
  if (await head.count() && !(await p.locator('#sbBoard .sb-panel.pinp .inprow').count())) { await head.click(); await sleep(500) }
}
const meetingRow = () => p.locator('#sbBoard .sb-panel.pinp .inprow').filter({ hasText: 'Meeting' })
try {
  console.log(VERSION, PHONE ? 'phone' : 'desktop')
  /* today's buttons, read off the Meeting rejected for real, then put back on the Ground Programme for real */
  await board(); await openPI()
  await press(meetingRow().locator('.accb.undo').first()); await openPI()
  console.log('protos', JSON.stringify(await p.evaluate(grabProtos)))
  const protos = await p.evaluate(() => window.__protos)
  /* r1 — before: fresh board (a fresh page keeps the demo as it started), each Ground row from an input its own pair */
  await board(); await openPI()
  await p.evaluate(pr => { window.__protos = pr }, protos)
  let r = await p.evaluate(transform, PHONE); console.log('r1', JSON.stringify(r))
  if (PHONE) {
    await mark(p, [['.rv-g', '1']]); await shot(p, 'r1-ground', ['#rvGround'], 620)
    await mark(p, []); await shot(p, 'r1-ground-clean', ['#rvGround'], 620)
  } else {
    await mark(p, [['.rv-g', '1'], ['#rvReview .sb-ph', '2']]); await shot(p, 'r1-before', ['#rvGround', '#rvReview'])
    await mark(p, []); await shot(p, 'r1-before-clean', ['#rvGround', '#rvReview'])
  }
  /* r2 — after one tap of the Meeting's → Unavail: made for real by today's Reject, then → Unavail */
  await board(); await openPI()
  await press(meetingRow().locator('.accb.undo').first()); await openPI()
  const toU = meetingRow().locator('button').filter({ hasText: /Unavail/i }).first()
  await press(toU); await openPI(); await sleep(6500) // the passing note after the move has gone
  await p.evaluate(pr => { window.__protos = pr }, protos)
  r = await p.evaluate(transform, PHONE); console.log('r2', JSON.stringify(r))
  await mark(p, [['.rv-u', '1']])
  await shot(p, 'r2-unavail', ['#rvUnav'])
  await mark(p, []); await shot(p, 'r2-unavail-clean', ['#rvUnav'])
  if (!PHONE) { await shot(p, 'r2-ground-review-clean', ['#rvGround', '#rvReview']) }
  console.log('DONE', VERSION)
} catch (e) { console.log('FAILED', e.message.split('\n')[0]) }
finally { console.log('errors:', errs.length, errs.slice(0, 5)); await browser.close() }
