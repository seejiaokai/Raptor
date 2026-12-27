// a283-c-draw v1 (walker C, chat A283, 5 Dec 26) — the drawing check's BUILD side (walk-scripts.md §10; his D1494, D1495):
// each approved drawing's state reached on this build through the app's own doors, at the drawing's own size and pixel
// density, and cut by the SAME arithmetic the drawing script used (the drawing scripts are named beside each), so the two
// pictures stand at the same place and size. a283-c-draw-compare.py then lays them side by side and lists every
// difference over about 2px.
//   e8-d-badge-r, e8b-d-badge-149, e8-p-menu-r, e11b-d-chosen — n176/draw-r5b-misc.mjs (desktop 1536x864 @2x, phone WebKit 402x874 @2x)
//   m6-p-plannedby-chosen — n176/draw-r6-misc-d12.mjs (phone @2x)
//   t2-phone-view-drawn, t4-desk-edit-drawn — s3-signed/draw.mjs + cut.py (phone @3x, desktop @2x; fixed CSS crops)
//   cd raptor-port && node scripts/handpass/a283/a283-c-draw.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import * as L from './a283-c-lib.mjs'
const { say, row, check, J, sleep } = L
/* (v3: `--dist D:/wt/a282-dist-7897f97c8` cuts the same states on the build before BL3 / BL4, into draw-before/ — to tell
   a difference this build made from one the drawing's own method made) */
const OLD = /a282-dist/.test(L.DIST)
L.lot(OLD ? 'draw-before' : 'draw', 'a283-c-draw v4')
const WORLD = JSON.parse(readFileSync('C:/Users/User/AppData/Local/Temp/claude/s/215878684019/scratchpad/walk-c/world.json', 'utf8'))
const OUTD = resolve('docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c/' + (OLD ? 'draw-before' : 'draw'))
const FACTS = {}
/* the drawing script's own crop: the union of the boxes, padded 14, clamped to the screen (n176/draw-lib.mjs shot) */
async function cutUnion(s, name, rects, pad = 14) {
  const [W, H] = await s.page.evaluate(() => [innerWidth, innerHeight])
  rects = rects.filter(Boolean)
  const Lx = Math.min(...rects.map(r => r.x)), T = Math.min(...rects.map(r => r.y)), R = Math.max(...rects.map(r => r.x + r.w)), B = Math.max(...rects.map(r => r.y + r.h))
  const x = Math.max(0, Lx - pad), y = Math.max(0, T - pad)
  const clip = { x, y, width: Math.max(20, Math.min(W, R + pad) - x), height: Math.max(20, Math.min(H, B + pad) - y) }
  if (!s.phone) await s.page.mouse.move(1, 1)
  await sleep(250)
  await s.page.screenshot({ path: join(OUTD, name + '-build.png'), clip })
  await s.page.screenshot({ path: join(OUTD, name + '-build-whole.png') })
  FACTS[name] = { clip, rects }
  return clip
}
async function cutFixed(s, name, [x0, y0, x1, y1]) {
  await sleep(250)
  await s.page.screenshot({ path: join(OUTD, name + '-build.png'), clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } })
  await s.page.screenshot({ path: join(OUTD, name + '-build-whole.png') })
  FACTS[name] = { clip: [x0, y0, x1, y1] }
}
const { mkdirSync } = await import('node:fs'); mkdirSync(OUTD, { recursive: true })

/* ---------- e8-d-badge-r (Hunter on 150) and e8b-d-badge-149 (Hunter on 149): desktop @2x */
{
  const p = await L.profile({ state: WORLD, scale: 2 }); const s = await L.win(p)
  await L.signIn(s, 'ad2'); await L.pick(s, '150'); await sleep(500)
  const b = (await L.badgeRead(s)).box
  await cutUnion(s, 'e8-d-badge-r', [b, { x: b.x - 280, y: 4, w: 10, h: 56 }])
  const font = s => s.page.evaluate(() => { const b = document.getElementById('roleBadge'); const c = getComputedStyle(b); return { tag: b.tagName, family: c.fontFamily, size: c.fontSize, weight: c.fontWeight, spacing: c.letterSpacing, pad: c.padding, color: c.color, width: Math.round(b.getBoundingClientRect().width) } })
  FACTS['e8-d-badge-r'].badge = await L.badgeRead(s); FACTS['e8-d-badge-r'].font = await font(s)
  await L.pick(s, '149'); await sleep(500)
  const c = (await L.badgeRead(s)).box
  await cutUnion(s, 'e8b-d-badge-149', [c, { x: c.x - 400, y: 0, w: 10, h: 60 }])
  FACTS['e8b-d-badge-149'].badge = await L.badgeRead(s); FACTS['e8b-d-badge-149'].font = await font(s)
  await p.ctx.close()
}
/* ---------- e8-p-menu-r: Hunter's phone (WebKit @2x) on 150, ☰ open, the Account block */
{
  const p = await L.profile({ size: L.PHONE, scale: 2, state: WORLD }); const s = await L.win(p)
  await L.signIn(s, 'ad2'); await L.pickAny(s, '150'); await sleep(500)
  await L.menuOpen(s); await sleep(500)
  const blk = await s.page.evaluate(() => {
    const acc = [...document.querySelectorAll('#drawer h4')].find(x => /^account$/i.test(x.textContent.trim()))
    const line = document.getElementById('drawerAcct'), out = document.getElementById('drawerLogout')
    const a = acc.getBoundingClientRect(), o = out.getBoundingClientRect(), l = line.getBoundingClientRect()
    return { x: Math.round(Math.min(a.left, l.left, o.left)), y: Math.round(a.top), w: Math.round(Math.max(a.right, l.right, o.right) - Math.min(a.left, l.left, o.left)), h: Math.round(o.bottom - a.top) }
  })
  await cutUnion(s, 'e8-p-menu-r', [blk])
  FACTS['e8-p-menu-r'].acct = await L.acctRead(s)
  await p.ctx.close()
}
/* ---------- e11b-d-chosen (desktop @2x) and m6-p-plannedby-chosen (phone @2x): Kestrel, 149's Edit Schedule, Mon 7 Dec,
   PLANNED BY chosen "Hunter · 142" — signed for real here (the build's own box), where the drawing wrote the words in */
async function toPlannedBy(s) {
  await L.signIn(s, 'ad9'); await L.go(s, 'editsched'); await sleep(1200)
  await L.press(s, s.phone ? 'button.filt-cal' : 'button.wk-cal', null, 700)
  for (let i = 0; i < 8; i++) { const t = await s.page.evaluate(() => document.querySelector('#weekCal')?.innerText.slice(0, 40) || ''); if (/December 2026/.test(t)) break; await L.press(s, '#weekCal button[aria-label="Next month"]', null, 250) }
  const seven = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#weekCal button')].find(b => b.getBoundingClientRect().width > 0 && b.textContent.trim() === '7'); if (!b) return false; b.setAttribute('data-a283c7', '1'); return true })
  if (seven) await L.press(s, '[data-a283c7="1"]', null, 1200)
  const sel = await s.page.evaluate(() => {
    const pb = [...document.querySelectorAll('select[data-sign]')].filter(e => e.getBoundingClientRect().width > 0).find(e => /PLANNED BY/i.test(e.getAttribute('aria-label') || ''))
    if (!pb) return null; pb.id = 'a283cpb'; pb.closest('label').id = 'a283cpbBox'
    return { day: pb.dataset.signday, offered: [...pb.options].map(o => o.textContent.trim()), picked: pb.options[pb.selectedIndex]?.textContent.trim(), head: pb.closest('.day')?.querySelector('.dname, h3, .dh')?.textContent.trim() ?? null }
  })
  if (!sel) return null
  await s.page.evaluate(() => { const b = document.querySelector('#a283cpbBox').getBoundingClientRect(); if (b.top < 120 || b.bottom > innerHeight - 260) scrollBy(0, b.top - 140) }); await sleep(300)
  return sel
}
const field = (s, sel) => s.page.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } }, sel)
for (const size of [L.DESK, L.PHONE]) {
  const p = await L.profile({ size, scale: 2, state: WORLD }); const s = await L.win(p)
  const sel = await toPlannedBy(s)
  const name = size.touch ? 'm6-p-plannedby-chosen' : 'e11b-d-chosen'
  /* (v3: the build before BL3 offers him as plain "Hunter" — chosen by that name there, for the box's look once signed) */
  const HL = OLD ? 'Hunter' : 'Hunter · 142'
  if (!sel || !sel.offered.includes(HL)) { row(`draw ${name}: the state`, 'NOT WALKED', { why: `no PLANNED BY box offering "${HL}" on 149's Mon 7 Dec`, sel }); await p.ctx.close(); continue }
  const ok = await L.selectIn(s, '#a283cpb', { label: HL }); await sleep(900)
  const oil = await L.shown(s, '#oilList, .oil-list, [data-testid="oil-list"]')
  /* (v2: the day redraws once signed — the box is found again by its words before it is measured) */
  await s.page.evaluate(day => { const pb = [...document.querySelectorAll(`select[data-sign="plan"][data-signday="${day}"]`)].find(e => e.getBoundingClientRect().width > 0); if (pb) { pb.id = 'a283cpb'; pb.closest('label').id = 'a283cpbBox' } }, sel.day)
  const shownWords = await s.page.evaluate(() => { const l = document.querySelector('#a283cpbBox'); return { v: l?.querySelector('.v')?.textContent.trim(), cls: l?.className } })
  await s.page.evaluate(() => document.activeElement?.blur()); await sleep(200)
  const f = await field(s, '#a283cpbBox')
  await cutUnion(s, name, size.touch ? [f, { ...f, x: 0, w: 402, y: f.y - 60, h: f.h + 120 }] : [f, { ...f, x: f.x - 300, w: f.w + 600 }])
  FACTS[name].state = { ...sel, chose: ok, oilListOpened: oil, closedBox: shownWords }
  check(`draw ${name}: the PLANNED BY box chosen reads "Hunter · 142" (the build's own words, signed for real)`, shownWords.v === 'Hunter · 142', FACTS[name].state, [`draw/${name}-build.png`])
  await p.ctx.close()
}
/* ---------- t4-desk-edit-drawn (desktop @2x) and t2-phone-view-drawn (phone @3x): s3-signed/draw.mjs's world — a fresh
   demo; Saber signs PLANNED BY on 149's Monday beside Kestrel's three; the day published; the Signed line in the middle */
for (const [tag, size, scale] of [['d', L.DESK, 2], ['p', L.PHONE, 3]]) {
  const p = await L.profile({ size, scale }); const s = await L.win(p)
  await L.signIn(s, 'ad'); await L.pick(s, '149'); if (s.phone && await L.inView(s) !== '149') await L.pickAny(s, '149')
  await L.go(s, 'editsched'); await sleep(800)
  const signed = []
  for (const [k, who] of [['cur', 'Kestrel'], ['sked', 'Kestrel'], ['plan', 'Saber · 142'], ['appr', 'Kestrel']]) {
    let okk = await L.selectIn(s, `select[data-sign="${k}"][data-signday="0"]`, { label: who })
    if (!okk && who === 'Saber · 142') okk = await L.selectIn(s, `select[data-sign="${k}"][data-signday="0"]`, { label: 'Saber' })
    await sleep(500); signed.push([k, who, okk])
  }
  await L.press(s, '.dbeak[data-beak="0"]', `t-${tag}-publish`, 1200)
  for (const sl of ['[data-testid="confirm-yes"]', '.cfm-yes']) if (await L.shown(s, sl)) { await L.press(s, sl, null, 1200); break }
  const line = await s.page.evaluate(() => [...document.querySelectorAll('.signedln')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
  const pg = tag === 'd' ? 'editsched' : 'viewsched'
  await L.go(s, pg); await sleep(900)
  await s.page.evaluate(() => { const l = [...document.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1); if (l) l.scrollIntoView({ block: 'center' }) })
  await sleep(400)
  const name = tag === 'd' ? 't4-desk-edit-drawn' : 't2-phone-view-drawn'
  await cutFixed(s, name, tag === 'd' ? [20, 212, 572, 318] : [0, 120, 402, 250])
  const nm = await s.page.evaluate(() => { const ln = [...document.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1); if (!ln) return null; const r = e => { const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) } }; return { line: r(ln), names: [...ln.querySelectorAll('.sl-n')].map(e => ({ t: e.textContent.replace(/\s+/g, ' ').trim(), ...r(e) })) } })
  FACTS[name].state = { signed, line, at: nm }
  check(`draw ${name}: 149's Monday published; its Signed line names "Saber · 142"`, (line || []).some(t => /Saber · 142/.test(t)), FACTS[name].state, [`draw/${name}-build.png`])
  await p.ctx.close()
}
writeFileSync(join(OUTD, 'facts.json'), JSON.stringify(FACTS, null, 1))
row('the build\'s cuts and their places', 'RECORD', Object.fromEntries(Object.entries(FACTS).map(([k, v]) => [k, v.clip])))
await L.finish()
