// f360-draw v1 — a fresh Fable's review of the day heading (his D3494): today, and two layouts, drawn on main's build.
// usage (from raptor-port): node f360-draw.mjs D|P [scale]
// World: f360-stage (chat 360's: Mon published + today, Tue 2 new, Wed seen, Thu put back, Fri published 1 waiting, Sat untouched).
// T  = today, nothing injected.
// L1 = "today's arrangement, tidied": spacing + one centre line + row 2 flush left; the History clock (D3467) in place of
//      "N changes"; on a phone the count and the clock ride the top row before the tag (chat 360's K2 A).
// L2 = "fixed places": three groups in one order everywhere — (1) day + status, (2) what is new + which version, (3) buttons.
// Every transform HIDES or re-orders app nodes (CSS order / display), never removes one; the clock is a clone of the quiet
// chip's look with the top bar's own clock glyph; "Not yet signed" (L2) is a clone on the key line, the original hidden.
import { chromium, newWorld, ORIGIN, asAd, asMember, logout, goPage, mk } from './f360-lib.mjs'
const SIZE = process.argv[2] || 'D', phone = SIZE === 'P'
const SCALE = +(process.argv[3] || 0) || undefined
const OUT = mk('D:/raptor-work/360/fable/pics/' + (SCALE === 1 ? 'x1/' : 'him/'))
const browser = await chromium.launch()
const { page, errors } = await newWorld(browser, { phone, storageState: 'D:/raptor-work/360/fable/world.json', scale: SCALE })
await page.goto(ORIGIN + '/')
const DAYN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const CSS = `
/* ---------- the clock (new part) and the marks ---------- */
.f360-hist{display:inline-flex!important;align-items:center;gap:3px}
.f360-hist svg{width:1.15em;height:1.15em;flex:none}
body:not(.f360-nomark) .f360-hist, body:not(.f360-nomark) .f360-moved{outline:2px dashed #22d3ee;outline-offset:2px}
.f360-moved{margin-left:8px}
/* ---------- shared by L1 and L2: one centre line per row, tighter rows, flush left ---------- */
body.f360 .day-head{align-items:center!important;row-gap:6px!important;padding-top:8px!important;padding-bottom:8px!important}
body.f360 .day-head .dstat{margin-left:0!important}
body.f360 .day-head .dt{position:relative;top:1px}
/* a forced line break is a line of its own and costs a second row gap (today: 12 between rows 1 and 2, 6 between 2 and 3) */
body.f360-L2 .day-head{row-gap:3px!important}
body.f360-L2 .sb-pub{row-gap:3px}
.f360-moved{text-transform:none!important;letter-spacing:.03em!important}
/* View-only Sched's "Working draft" chip: the selector already says it (his D3133 takes it out) */
body.f360-L2 .day-head .dbeak.ro.work{display:none!important}
/* ---------- L1, phone: count + clock up beside the tag (K2 A) ---------- */
@media (max-width:820px){
  body.f360-L1 .day-head .dt{margin-right:auto!important}
  body.f360-L1 .day-head .dhver{order:4!important;margin-left:0!important}
  body.f360-L1 .day-head .badge{order:4!important}
  body.f360-L1 .day-head::before{order:5!important}
  body.f360-L1 .day-head .dhtpl>*,body.f360-L1 .day-head .dstat>*{order:6!important}
  body.f360-L1 .day-head .dhtpl .planselbtn,body.f360-L1 .day-head .dstat .dbeak{order:7!important}
  body.f360-L1 .day-head .dstat>.dpend,body.f360-L1 .day-head .dstat>.f360-hist{order:3!important}
}
/* ---------- L2: fixed places ---------- */
body.f360-L2 .day-head{flex-wrap:wrap!important}
body.f360-L2 .day-head .dhtpl,body.f360-L2 .day-head .dstat,body.f360-L2 .day-head .dhver{display:contents!important}
body.f360-L2 .day-head .nysmark,body.f360-L2 .sb-pub>.nysmark{display:none!important}
body.f360-L2 .day-head .dow{order:1!important}
body.f360-L2 .day-head .dt{order:2!important;margin-right:auto!important}
body.f360-L2 .day-head .dbeak:not(.dunpub){margin-left:auto!important}
@media (min-width:821px){
  body.f360-L2 .day-head{column-gap:8px!important}
  body.f360-L2 .day-head .dpend{order:8!important}
  body.f360-L2 .day-head .f360-hist{order:9!important}
  body.f360-L2 .day-head .verchip{order:10!important}
  body.f360-L2 .day-head .badge{order:11!important}
  body.f360-L2 .day-head .planselbtn,body.f360-L2 .day-head .dver{order:12!important}
  body.f360-L2 .day-head .dinfobtn{order:13!important}
  body.f360-L2 .day-head:has(.dhbtn)::before{content:'';order:20;flex-basis:100%;height:0}
  body.f360-L2 .day-head .dhbtn{order:21!important}
  body.f360-L2 .day-head .dunpub{order:22!important}
  body.f360-L2 .day-head:has(.dhbtn) .dpend{order:23!important}
  body.f360-L2 .day-head:has(.dhbtn) .f360-hist{order:24!important}
  body.f360-L2 .day-head .dbeak:not(.dunpub){order:30!important}
  /* the board's one line */
  body.f360-L2 .sb-pub>.verchip{order:1}
  body.f360-L2 .sb-pub>.planselbtn{order:2}
  body.f360-L2 .sb-pub>.dinfobtn{order:3}
  body.f360-L2 .sb-pub>.dunpub{order:4}
  body.f360-L2 .sb-pub>.dpend{order:5}
  body.f360-L2 .sb-pub>.f360-hist{order:6}
  body.f360-L2 .sb-pub>.dbeak:not(.dunpub){order:7;margin-left:auto}
}
@media (max-width:820px){
  body.f360-L2 .day-head{padding-top:9px!important;padding-bottom:9px!important}
  body.f360-L2 .day-head .verchip{order:3!important}
  body.f360-L2 .day-head .badge{order:4!important}
  body.f360-L2 .day-head::before{order:5!important}
  body.f360-L2 .day-head .dpend{order:6!important}
  body.f360-L2 .day-head .f360-hist{order:7!important}
  body.f360-L2 .day-head .planselbtn,body.f360-L2 .day-head .dver{order:8!important;margin-left:auto!important}
  body.f360-L2 .day-head .dinfobtn{order:9!important;margin-left:auto!important}
  body.f360-L2 .day-head:has(.planselbtn,.dver) .dinfobtn{margin-left:0!important}
  body.f360-L2 .day-head:has(.dhbtn)::after{content:'';order:10;flex-basis:100%;height:0}
  body.f360-L2 .day-head .dhbtn{order:11!important}
  body.f360-L2 .day-head .dunpub{order:12!important}
  body.f360-L2 .day-head .dbeak:not(.dunpub){order:13!important}
  /* the board's two lines */
  body.f360-L2 .sb-pub>.dpend{order:1}
  body.f360-L2 .sb-pub>.f360-hist{order:2}
  body.f360-L2 .sb-pub>.planselbtn{order:3;margin-left:auto}
  body.f360-L2 .sb-pub>.dinfobtn{order:4}
  body.f360-L2 .sb-pub::before{content:'';order:5;flex-basis:100%;height:0}
  body.f360-L2 .sb-pub>.verchip{order:6}
  body.f360-L2 .sb-pub>.dunpub{order:7}
  body.f360-L2 .sb-pub>.dbeak:not(.dunpub){order:8;margin-left:auto}
}
/* ---------- the wider-letters stress (his iPhone's letters run wider than this PC's) ---------- */
body.f360-wide .day-head,body.f360-wide .day-head *,body.f360-wide .sb-pub,body.f360-wide .sb-pub *{letter-spacing:.075em!important}
`
/** apply a layout ('T' clears everything). scope = the head(s) to touch. opts.worst: 1 = longest words, 2 = + the two-squadron count */
async function apply(layout, scope, opts = {}) {
  return page.evaluate(({ layout, scope, opts, CSS }) => {
    // --- undo whatever an earlier frame did
    document.querySelectorAll('.f360-hist,.f360-moved').forEach(e => e.remove())
    document.querySelectorAll('[data-f360hid]').forEach(e => { e.style.display = ''; delete e.dataset.f360hid })
    document.querySelectorAll('[data-f360txt]').forEach(e => { e.firstChild.textContent = e.dataset.f360txt; delete e.dataset.f360txt })
    document.body.classList.remove('f360', 'f360-L1', 'f360-L2', 'f360-wide', 'f360-nomark')
    if (!document.getElementById('f360-css')) { const s = document.createElement('style'); s.id = 'f360-css'; s.textContent = CSS; document.head.appendChild(s) }
    const heads = [...document.querySelectorAll(scope)]
    const setTxt = (e, t) => { if (!e || !e.firstChild) return; if (!e.dataset.f360txt) e.dataset.f360txt = e.firstChild.textContent; e.firstChild.textContent = t }
    if (opts.worst) for (const h of heads) {
      setTxt(h.querySelector('.dow'), 'Wednesday')
      const dt = h.querySelector('.dt'); if (dt && !/Today/.test(dt.textContent)) setTxt(dt, dt.firstChild.textContent + ' · Today')
      const p = h.querySelector('.dpend:not(.dchg)'); if (p) setTxt(p, p.firstChild.textContent.replace(/^\d+/, '12'))
      if (opts.worst === 2) setTxt(h.querySelector('.badge'), '2 (142) 6 (149)')
    }
    if (opts.wide) document.body.classList.add('f360-wide')
    if (opts.nomark) document.body.classList.add('f360-nomark')
    if (layout === 'T') return heads.length + ' heads, today'
    document.body.classList.add('f360', 'f360-' + layout)
    const glyph = '<svg class="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v5h5"></path><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"></path><path d="M12 7v5l3.5 2"></path></svg>'
    const out = []
    for (const h of heads) {
      const chips = [...h.querySelectorAll('.dpend')]
      if (chips.length) {                                   // a day with any history gets the clock (D3467; K3 A for a published day)
        const b = document.createElement('button'); b.className = 'dpend dpendbtn dchg f360-hist'; b.innerHTML = glyph
        let after = null
        for (const c of chips) { if (c.classList.contains('dchg')) { c.style.display = 'none'; c.dataset.f360hid = 1 } else after = c }
        // L2: ONE slot — the count ("N new" / "N pending") where there is one, else the clock ("takes its place", D3467);
        // L1 and opts.pair: both side by side, as chat 360's drawing
        if (after) { if (layout === 'L1' || opts.pair) after.after(b) } else chips[0].before(b)
      }
      if (layout === 'L2') {                                // "Not yet signed" to the key line under Signed (his D3133's place for it)
        const n = h.querySelector('.nysmark'), wrap = h.closest('.day') || h.closest('#sbSignBar'), key = wrap && wrap.querySelector('.alkey')
        if (n && key) { const c = n.cloneNode(true); c.classList.add('f360-moved'); key.appendChild(c) }
        else if (n) out.push('NYS with no key line!')
        // View-only Sched on a desktop is ONE line with the selector fixed at its right end: "N pending" (working draft only)
        // sits on the key line there, as his D3133 has it — on a long day name it cannot share the title line
        const pend = [...h.querySelectorAll('.dpend:not(.dchg)')].find(e => /pending/.test(e.textContent))
        if (pend && key && innerWidth >= 821 && !h.querySelector('.dhbtn') && h.closest('.day')) { const c = pend.cloneNode(true), cs = getComputedStyle(pend); c.classList.add('f360-moved'); for (const k of ['font', 'color', 'background', 'border', 'borderRadius', 'padding', 'lineHeight', 'display', 'alignItems', 'gap']) c.style[k] = cs[k]; key.appendChild(c); pend.style.display = 'none'; pend.dataset.f360hid = 1; out.push('pending->key line') }
      }
      out.push([...h.querySelectorAll('.dpend,.f360-hist')].filter(e => e.style.display !== 'none' && getComputedStyle(e).visibility !== 'hidden').map(e => e.classList.contains('f360-hist') ? 'CLOCK' : e.textContent.trim()).join('+') || '-')
    }
    return out.join(' | ')
  }, { layout, scope, opts, CSS })
}
/** rows, edges, overflow of one head */
const measure = sel => page.evaluate(sel => {
  const h = document.querySelector(sel); if (!h) return null
  const R = h.getBoundingClientRect(), cs = getComputedStyle(h), padL = parseFloat(cs.paddingLeft), padR = parseFloat(cs.paddingRight)
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' }
  const leaf = [...h.querySelectorAll('*')].filter(e => vis(e) && (e.tagName === 'BUTTON' || e.tagName === 'SELECT' || ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && !e.closest('button'))))
  const parts = leaf.map(e => { const r = e.getBoundingClientRect(); return { t: e.classList.contains('f360-hist') ? 'CLOCK' : (e.tagName === 'SELECT' ? e.selectedOptions[0]?.textContent : e.textContent).trim().replace(/\s+/g, ' ').slice(0, 22), x: +(r.left - R.left).toFixed(1), r: +(r.right - R.left).toFixed(1), y: Math.round(r.top - R.top), h: Math.round(r.height), cy: +((r.top + r.bottom) / 2 - R.top).toFixed(1) } })
  const rows = []; for (const p of [...parts].sort((a, b) => a.cy - b.cy)) { const row = rows.find(q => Math.abs(q.cy - p.cy) <= 8); if (row) row.parts.push(p); else rows.push({ cy: p.cy, parts: [p] }) }
  let bad = []
  for (const q of rows) { q.parts.sort((a, b) => a.x - b.x); for (let i = 0; i < q.parts.length; i++) { const p = q.parts[i]; if (p.r > R.width - padR + 0.6) bad.push('past right edge: ' + p.t); if (i && p.x < q.parts[i - 1].r - 0.6) bad.push('overlap: ' + q.parts[i - 1].t + ' / ' + p.t) } }
  return { H: Math.round(R.height), n: rows.length, bad, rows: rows.map(q => ({ y: Math.min(...q.parts.map(p => p.y)) + '-' + Math.max(...q.parts.map(p => p.y + p.h)), left: q.parts[0].x, right: +(R.width - q.parts[q.parts.length - 1].r).toFixed(1), spread: +(Math.max(...q.parts.map(p => p.cy)) - Math.min(...q.parts.map(p => p.cy))).toFixed(1), parts: q.parts.map(p => `${p.t}@${Math.round(p.x)}`).join('  ') })) }
}, sel)
const TABLE = []
async function frame(name, sel, clipSel, layout, opts = {}, shoot = true) {
  const what = await apply(layout, sel, opts)
  await page.waitForTimeout(120)
  const m = await measure(sel)
  if (!m) { console.log('!! no head', name); return }
  if (layout !== 'T' && /CLOCK/.test(what) && !(await page.locator(sel + ' .f360-hist').count())) throw new Error('premise lost: clock ' + name)
  TABLE.push({ name, layout, tag: (opts.worst ? 'worst' + opts.worst : '') + (opts.wide ? 'wide' : ''), H: m.H, n: m.n, bad: m.bad.join('; ') })
  console.log(`${SIZE} ${name} ${layout}${opts.worst ? ' WORST' + opts.worst : ''}${opts.wide ? ' WIDE' : ''}: H=${m.H} rows=${m.n} ${m.bad.length ? '!! ' + m.bad.join('; ') : 'ok'}  [${what}]`)
  for (const q of m.rows) console.log(`      y ${q.y} · left ${q.left} · right ${q.right} · centre spread ${q.spread}:  ${q.parts}`)
  if (!shoot) return
  const hb = await page.locator(sel).boundingBox(), cb = await page.locator(clipSel).boundingBox(), vp = page.viewportSize()
  const x = Math.max(0, cb.x), y = Math.max(0, cb.y - 3)
  const h = Math.min(vp.height - y, (hb.y + hb.height - y) + (opts.below ?? 78))
  await page.screenshot({ path: OUT + `${SIZE}-${name}-${layout}${opts.worst ? '-worst' + opts.worst : ''}${opts.wide ? '-wide' : ''}${opts.nomark ? '-clean' : ''}.png`, clip: { x, y, width: Math.min(cb.width, vp.width - x), height: h } })
}
async function showDay(root, di) {
  await apply('T', 'none-such')
  await page.evaluate(({ root, di }) => document.querySelector(`${root} .day[data-day="${di}"]`).scrollIntoView({ block: 'start', inline: 'start' }), { root, di })
  await page.waitForTimeout(400)
  await page.evaluate(() => window.scrollBy(0, -(innerWidth < 500 ? 150 : 200))); await page.waitForTimeout(250)
}
async function weekFrames(root, who, dayList) {
  for (const di of dayList) {
    await showDay(root, di)
    const sel = `${root} .day[data-day="${di}"] .day-head`, clip = `${root} .day[data-day="${di}"]`, nm = `${who}-${DAYN[di]}`
    for (const L of ['T', 'L1', 'L2']) await frame(nm, sel, clip, L)
    await frame(nm, sel, clip, 'L2', { nomark: 1 })
    for (const L of ['T', 'L1', 'L2']) await frame(nm, sel, clip, L, { wide: 1 }, false)
    await frame(nm + '-pair', sel, clip, 'L2', { pair: 1 }, false)
    if (di === 4 || di === 1) {
      await frame(nm + '-pair', sel, clip, 'L2', { pair: 1, worst: 1, wide: 1 }, false)
      for (const L of ['T', 'L1', 'L2']) { await frame(nm, sel, clip, L, { worst: 1 }); await frame(nm, sel, clip, L, { worst: 1, wide: 1 }, L !== 'T') }
      for (const L of ['T', 'L1', 'L2']) await frame(nm, sel, clip, L, { worst: 2 }, L === 'L2')
    }
  }
  await apply('T', 'none-such')
}
// ---------------- Edit Schedule (Saber, admin)
await asAd(page); await goPage(page, 'editsched')
await weekFrames('#eWeek', 'edit', [1, 2, 3, 4, 0, 5])
// ---------------- the Scheduler Board
for (const di of [1, 4, 0, 5]) {
  await goPage(page, 'editsched'); await showDay('#eWeek', di)
  await page.locator(`#eWeek [data-sbday="${di}"]:visible`).first().click()
  await page.waitForSelector('#schedBoard'); await page.waitForTimeout(900)
  const sel = '#schedBoard #sbSignBar .sb-pub', clip = '#schedBoard #sbSignBar', nm = `board-${DAYN[di]}`
  for (const L of ['T', 'L1', 'L2']) await frame(nm, sel, clip, L, { below: 14 })
  for (const L of ['T', 'L1', 'L2']) await frame(nm, sel, clip, L, { wide: 1 }, false)
  if (di === 4) for (const L of ['T', 'L1', 'L2']) { await frame(nm, sel, clip, L, { worst: 1, below: 14 }, L !== 'T'); await frame(nm, sel, clip, L, { worst: 1, wide: 1 }, false) }
  await apply('T', 'none-such')
  await page.click('#sbDone').catch(() => {}); await page.waitForTimeout(500)
}
// ---------------- View-only Sched, the admin: Friday with the working draft picked (the selector's own state change)
await goPage(page, 'viewsched')
await weekFrames('#vWeek', 'viewadmin', [4])
await showDay('#vWeek', 4)
await page.locator('#vWeek .day[data-day="4"] select.dver').selectOption('working'); await page.waitForTimeout(700)
{ const sel = '#vWeek .day[data-day="4"] .day-head', clip = '#vWeek .day[data-day="4"]'
  for (const L of ['T', 'L1', 'L2']) { await frame('viewadmin-Fri-working', sel, clip, L); await frame('viewadmin-Fri-working', sel, clip, L, { worst: 1 }); await frame('viewadmin-Fri-working', sel, clip, L, { worst: 1, wide: 1 }, false) }
  await apply('T', 'none-such')
  await page.locator('#vWeek .day[data-day="4"] select.dver').selectOption('issued'); await page.waitForTimeout(500) }
// ---------------- View-only Sched, a member
await logout(page); await asMember(page); await goPage(page, 'viewsched')
await weekFrames('#vWeek', 'member', [1, 3, 0, 5])
console.log('\n=== heights (' + SIZE + ') ===')
const names = [...new Set(TABLE.map(r => r.name + (r.tag ? ' ' + r.tag : '')))]
for (const n of names) { const g = L => { const r = TABLE.find(r => r.name + (r.tag ? ' ' + r.tag : '') === n && r.layout === L); return r ? `${r.H}/${r.n}${r.bad ? '!' : ''}` : '-' }; console.log(n.padEnd(34), 'today', g('T').padEnd(8), 'L1', g('L1').padEnd(8), 'L2', g('L2')) }
console.log('errors', JSON.stringify(errors))
await browser.close()
