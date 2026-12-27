// r3-draw v1 — round 3 of the day heading's look (chat 361, a fresh Fable): round 2's fixed-places layout (f360-draw's L2,
// "L1 A" on his page) drawn on main's build with: the tag reworded (D3495), a busy day (AL1..AL6 out, AL7 waiting — really
// staged by r3-stage), the count badge as "0 X 0" / "0 X 0 X 0", short day names, and the tag's three places (A key line,
// B top row + a cyan dot for today, C none).  usage (from raptor-port): node r3-draw.mjs D|P [scale]
// Every transform hides, re-orders or re-words app nodes, or clones one with the app's own classes; nothing is saved.
import { chromium, newWorld, ORIGIN, asAd, goPage, signOff, mk } from './r4-lib.mjs'
const SIZE = process.argv[2] || 'D', phone = SIZE === 'P'
const SCALE = +(process.argv[3] || 0) || undefined
const OUT = mk('D:/raptor-work/361/' + (SCALE === 1 ? 'r4/x1/' : 'r4/'))
const browser = await chromium.launch()
const { page, errors } = await newWorld(browser, { phone, storageState: 'D:/raptor-work/361/world.json', scale: SCALE })
await page.goto(ORIGIN + '/')
const CSS = `
.f360-hist{display:inline-flex!important;align-items:center;gap:3px}
.f360-hist svg{width:1.15em;height:1.15em;flex:none}
body:not(.f360-nomark) .r3-mark{outline:2px dashed #22d3ee;outline-offset:2px}
.f360-moved{margin-left:8px}
body.f360 .day-head{align-items:center!important;row-gap:6px!important;padding-top:8px!important;padding-bottom:8px!important}
body.f360 .day-head .dstat{margin-left:0!important}
body.f360 .day-head .dt{position:relative;top:1px}
body.f360-L2 .day-head{row-gap:3px!important}
body.f360-L2 .sb-pub{row-gap:3px}
.f360-moved{text-transform:none!important;letter-spacing:.03em!important}
body.f360-L2 .day-head .dbeak.ro.work{display:none!important}
body.f360-L2 .day-head{flex-wrap:wrap!important}
body.f360-L2 .day-head .dhtpl,body.f360-L2 .day-head .dstat,body.f360-L2 .day-head .dhver{display:contents!important}
body.f360-L2 .day-head .nysmark,body.f360-L2 .sb-pub>.nysmark{display:none!important}
body.f360-L2 .day-head .dow{order:1!important}
body.f360-L2 .day-head .dt{order:2!important;margin-right:auto!important}
body.f360-L2 .day-head .dbeak:not(.dunpub){margin-left:auto!important}
/* ---- round 3, place B: the tag on the top row, straight after the date ---- */
body.f360-L2.r3-B .day-head .nysmark{display:inline-block!important;order:2!important;margin-right:auto!important;margin-left:2px}
body.f360-L2.r3-B .day-head:has(.nysmark) .dt{margin-right:0!important}
body.f360-L2.r3-B .sb-pub>.nysmark{display:inline-block!important}
.r3-dot{display:inline-block;width:5px;height:5px;border-radius:50%;background:var(--accent);margin-left:7px;vertical-align:middle;position:relative;top:-1px}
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
  body.f360-L2 .sb-pub>.verchip{order:1}
  body.f360-L2 .sb-pub>.planselbtn{order:2}
  body.f360-L2 .sb-pub>.dinfobtn{order:3}
  body.f360-L2 .sb-pub>.dunpub{order:4}
  body.f360-L2 .sb-pub>.dpend{order:5}
  body.f360-L2 .sb-pub>.f360-hist{order:6}
  body.f360-L2.r3-B .sb-pub>.nysmark{order:6}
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
  body.f360-L2 .sb-pub>.dpend{order:1}
  body.f360-L2 .sb-pub>.f360-hist{order:2}
  body.f360-L2.r3-B .sb-pub>.nysmark{order:2}
  body.f360-L2 .sb-pub>.planselbtn{order:3;margin-left:auto}
  body.f360-L2 .sb-pub>.dinfobtn{order:4}
  body.f360-L2 .sb-pub::before{content:'';order:5;flex-basis:100%;height:0}
  body.f360-L2 .sb-pub>.verchip{order:6}
  body.f360-L2 .sb-pub>.dunpub{order:7}
  body.f360-L2 .sb-pub>.dbeak:not(.dunpub){order:8;margin-left:auto}
}
/* the wider-letters stress (his iPhone's letters run wider than this PC's): round 2's on the head, and the same +.075em on the
   Signed and "Changed in" lines, on top of each one's own spacing */
body.f360-wide .day-head,body.f360-wide .day-head *,body.f360-wide .sb-pub,body.f360-wide .sb-pub *{letter-spacing:.075em!important}
body.f360-wide .alkey{letter-spacing:.165em!important}
body.f360-wide .alkey .alk{letter-spacing:.125em!important}
body.f360-wide .alkey .f360-moved,body.f360-wide .alkey .nysmark{letter-spacing:.105em!important}
body.f360-wide .signedln,body.f360-wide .signedln *{letter-spacing:.075em!important}
`
/** opts: wide, nomark, dow ('Wed'), today (1 = "· Today" words, 'dot' = the cyan dot), badge, words ('old'|'new'), place ('A'|'B'|'C'),
    n (the "Changed in" line redrawn as AL1..AL(n-1) out + ALn waiting), nohead (the words "Changed in" hidden), mark ('tag,dow,dot,badge,key') */
async function apply(layout, scope, opts = {}) {
  return page.evaluate(({ layout, scope, opts, CSS }) => {
    document.querySelectorAll('.f360-hist,.f360-moved,.r3-dot').forEach(e => e.remove())
    document.querySelectorAll('[data-r3key]').forEach(e => { e.innerHTML = e.dataset.r3key; delete e.dataset.r3key })
    document.querySelectorAll('[data-f360hid]').forEach(e => { e.style.display = ''; delete e.dataset.f360hid })
    document.querySelectorAll('[data-f360txt]').forEach(e => { e.firstChild.textContent = e.dataset.f360txt; delete e.dataset.f360txt })
    document.querySelectorAll('.r3-mark').forEach(e => e.classList.remove('r3-mark'))
    document.body.classList.remove('f360', 'f360-L2', 'f360-wide', 'f360-nomark', 'r3-B')
    if (!document.getElementById('f360-css')) { const s = document.createElement('style'); s.id = 'f360-css'; s.textContent = CSS; document.head.appendChild(s) }
    const heads = [...document.querySelectorAll(scope)]
    const setTxt = (e, t) => { if (!e || !e.firstChild) return; if (!e.dataset.f360txt) e.dataset.f360txt = e.firstChild.textContent; e.firstChild.textContent = t }
    const marks = (opts.mark || '').split(',')
    if (opts.wide) document.body.classList.add('f360-wide')
    if (opts.nomark) document.body.classList.add('f360-nomark')
    const place = opts.place || 'A', NEW = opts.words !== 'old'
    if (layout === 'L2') { document.body.classList.add('f360', 'f360-L2'); if (place === 'B') document.body.classList.add('r3-B') }
    const glyph = '<svg class="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v5h5"></path><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"></path><path d="M12 7v5l3.5 2"></path></svg>'
    const out = []
    for (const h of heads) {
      const wrap = h.closest('.day') || h.closest('#sbSignBar') || h.closest('#schedBoard'), key = wrap && wrap.querySelector('.alkey')
      const dow = h.querySelector('.dow'), dt = h.querySelector('.dt')
      if (opts.dow && dow) { setTxt(dow, opts.dow); if (marks.includes('dow')) dow.classList.add('r3-mark') }
      if (dt && opts.today) {
        const base = dt.firstChild.textContent.replace(/ · Today$/, '')
        if (opts.today === 'dot') { setTxt(dt, base); const d = document.createElement('span'); d.className = 'r3-dot'; d.title = 'Today'; dt.appendChild(d); if (marks.includes('dot')) d.classList.add('r3-mark') }
        else setTxt(dt, base + ' · Today')
      }
      if (opts.badge) { const b = h.querySelector('.badge') || (wrap && wrap.querySelector('.badge')); setTxt(b, opts.badge); if (b && marks.includes('badge')) b.classList.add('r3-mark') }
      const n = h.querySelector('.nysmark') || (wrap && wrap.querySelector('.sb-pub>.nysmark'))
      const tagTxt = opts.tagText || (n ? (NEW ? (n.classList.contains('pub') ? 'To publish' : 'To sign') : n.textContent.trim()) : '')
      if (n && (NEW || opts.tagText) && tagTxt !== 'none') setTxt(n, tagTxt)
      if (layout === 'L2') {
        const chips = [...h.querySelectorAll('.dpend')]
        if (chips.length) { const b = document.createElement('button'); b.className = 'dpend dpendbtn dchg f360-hist'; b.innerHTML = glyph
          let after = null
          for (const c of chips) { if (c.classList.contains('dchg')) { c.style.display = 'none'; c.dataset.f360hid = 1 } else after = c }
          if (!after) chips[0].before(b) }
      }
      if (key && (opts.n || opts.nohead)) {
        key.dataset.r3key = key.innerHTML
        if (opts.n) { key.querySelectorAll('.alk').forEach(e => e.remove())
          for (let k = 1; k < opts.n; k++) { const s = document.createElement('span'); s.className = 'alk' + (k === opts.n - 1 ? ' nw' : ''); s.dataset.alc = k; s.textContent = 'AL' + k; key.appendChild(s) }
          const w = document.createElement('span'); w.className = 'alk w'; w.dataset.aln = opts.n; w.textContent = 'AL' + opts.n + ' waiting'; key.appendChild(w) }
        if (opts.nohead) key.querySelector('.alk-h').style.display = 'none'
      }
      if (key && marks.includes('key')) key.classList.add('r3-mark')
      if (layout === 'L2') {
        if (n && key && place === 'A' && tagTxt !== 'none') { if (!key.dataset.r3key) key.dataset.r3key = key.innerHTML; const c = n.cloneNode(true); c.classList.add('f360-moved'); if (marks.includes('tag')) c.classList.add('r3-mark'); key.appendChild(c) }
        if (n && place === 'B' && marks.includes('tag')) n.classList.add('r3-mark')
        const pend = [...h.querySelectorAll('.dpend:not(.dchg)')].find(e => /pending/.test(e.textContent))
        if (pend && key && innerWidth >= 821 && !h.querySelector('.dhbtn') && h.closest('.day')) { if (!key.dataset.r3key) key.dataset.r3key = key.innerHTML; const c = pend.cloneNode(true), cs = getComputedStyle(pend); c.classList.add('f360-moved'); for (const k of ['font', 'color', 'background', 'border', 'borderRadius', 'padding', 'lineHeight', 'display', 'alignItems', 'gap']) c.style[k] = cs[k]; key.appendChild(c); pend.style.display = 'none'; pend.dataset.f360hid = 1 }
      } else if (n && marks.includes('tag')) n.classList.add('r3-mark')
      out.push(tagTxt || '-')
    }
    return out.join(' | ')
  }, { layout, scope, opts, CSS })
}
/** the head's rows, and the Signed and "Changed in" lines under it */
const measure = sel => page.evaluate(sel => {
  const h = document.querySelector(sel); if (!h) return null
  const R = h.getBoundingClientRect(), cs = getComputedStyle(h), padR = parseFloat(cs.paddingRight)
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' }
  const leaf = [...h.querySelectorAll('*')].filter(e => vis(e) && (e.tagName === 'BUTTON' || e.tagName === 'SELECT' || e.classList.contains('r3-dot') || ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && !e.closest('button'))))
  const parts = leaf.map(e => { const r = e.getBoundingClientRect(); return { t: e.classList.contains('f360-hist') ? 'CLOCK' : e.classList.contains('r3-dot') ? 'DOT' : (e.tagName === 'SELECT' ? e.selectedOptions[0]?.textContent : e.textContent).trim().replace(/\s+/g, ' ').slice(0, 22), x: +(r.left - R.left).toFixed(1), r: +(r.right - R.left).toFixed(1), w: +r.width.toFixed(1), y: Math.round(r.top - R.top), h: Math.round(r.height), cy: +((r.top + r.bottom) / 2 - R.top).toFixed(1) } })
  const rows = []; for (const p of [...parts].sort((a, b) => a.cy - b.cy)) { const row = rows.find(q => Math.abs(q.cy - p.cy) <= 8); if (row) row.parts.push(p); else rows.push({ cy: p.cy, parts: [p] }) }
  const bad = []
  for (const q of rows) { q.parts.sort((a, b) => a.x - b.x); for (let i = 0; i < q.parts.length; i++) { const p = q.parts[i]; if (p.t === 'DOT') continue; if (p.r > R.width - padR + 0.6) bad.push('past right edge: ' + p.t); if (i && q.parts[i - 1].t !== 'DOT' && p.x < q.parts[i - 1].r - 0.6) bad.push('overlap: ' + q.parts[i - 1].t + ' / ' + p.t) } }
  const wrap = h.closest('.day') || h.closest('#sbSignBar') || h.closest('#schedBoard')
  const sg = wrap.querySelector('.signedln'), key = wrap.querySelector('.alkey')
  const lines = e => { if (!e) return 0; const tops = []; for (const c of e.children) { if (!vis(c)) continue; const b = c.getBoundingClientRect(), cy = (b.top + b.bottom) / 2; if (!tops.some(t => Math.abs(t - cy) <= 5)) tops.push(cy) } return tops.length }
  const free = q => { const ps = q.parts; let gap = 0; for (let i = 1; i < ps.length; i++) gap = Math.max(gap, ps[i].x - ps[i - 1].r); return +gap.toFixed(1) }
  const keyFree = key ? (() => { const kr = key.getBoundingClientRect(), pr = parseFloat(getComputedStyle(key).paddingRight); const last = [...key.children].filter(vis).pop(); return +(kr.right - pr - last.getBoundingClientRect().right).toFixed(1) })() : null
  return { H: Math.round(R.height), W: Math.round(R.width), n: rows.length, bad, sgH: sg ? Math.round(sg.getBoundingClientRect().height) : 0, sgLines: lines(sg), keyH: key ? Math.round(key.getBoundingClientRect().height) : 0, keyLines: lines(key), keyFree,
    rows: rows.map(q => ({ y: Math.min(...q.parts.map(p => p.y)) + '-' + Math.max(...q.parts.map(p => p.y + p.h)), gap: free(q), parts: q.parts.map(p => `${p.t}@${Math.round(p.x)}w${Math.round(p.w)}`).join('  ') })) }
}, sel)
// ===================================================================================================================
// r4-draw v1 — round 4 (chat 361, a fresh Fable): his question "would it make sense to make the Scheduler Board layout the
// same as Edit Schedule and View-only Sched too?"  The head of this file is round 3's r3-draw.mjs, unchanged (its CSS,
// apply() and measure()); this tail draws the Board's day section two ways on main's build:
//   A — the week's order: the controls group on TOP of the section (CSS order only; no node removed), then Signed, the line
//       of amendments with the tag, then the sign-off boxes.
//   B — round 2's drawing: fixed places inside each group, the controls group staying LAST, under the sign-off boxes.
// and Edit Schedule's same day beside it.  usage (from raptor-port): node D:/raptor-work/361/r4/r4-draw.mjs D|P
const R4CSS = `
body.r4-A #sbSignBar>.sb-pub{order:-1!important;margin-top:0!important;margin-bottom:4px!important}
body.r4-mark #sbSignBar>.sb-pub{outline:2px dashed #22d3ee;outline-offset:3px;border-radius:4px}
body.r4-mark #eWeek .day .day-head.r4-m{outline:2px dashed #22d3ee;outline-offset:-3px}
`
await page.addStyleTag({ content: R4CSS })
const LOG = (...a) => console.log(...a)
async function showDay(root, di) {
  await apply('T', 'none-such')
  await page.evaluate(({ root, di }) => document.querySelector(`${root} .day[data-day="${di}"]`).scrollIntoView({ block: 'start', inline: 'start' }), { root, di })
  await page.waitForTimeout(400)
  await page.evaluate(() => window.scrollBy(0, -(innerWidth < 500 ? 150 : 200))); await page.waitForTimeout(250)
}
/** the Board's section, measured: heights, where Publish is, the reach from the last sign-off box to Publish */
const mBoard = () => page.evaluate(() => {
  const bar = document.querySelector('#sbSignBar'); if (!bar) return null
  const R = bar.getBoundingClientRect(), r = e => e ? e.getBoundingClientRect() : null
  const pubG = bar.querySelector('.sb-pub'), sg = bar.querySelector('.signedln'), key = bar.querySelector('.alkey')
  const boxes = [...bar.querySelectorAll('label.sgn')], last = boxes[boxes.length - 1], st = bar.querySelector('.so-state')
  const pub = [...bar.querySelectorAll('.sb-pub .dbeak:not(.dunpub)')].find(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0)
  const sel = bar.querySelector('.sb-pub .planselbtn')
  const rnd = n => Math.round(n * 10) / 10
  const o = { top: rnd(R.top), H: rnd(R.height), W: rnd(R.width), vh: innerHeight }
  if (pubG) { const g = r(pubG); o.ctl = { y: rnd(g.top - R.top), h: rnd(g.height) } }
  if (sg) o.signed = { y: rnd(r(sg).top - R.top), h: rnd(r(sg).height) }
  if (key) o.key = { y: rnd(r(key).top - R.top), h: rnd(r(key).height) }
  if (last) { const b = r(last), f = r(boxes[0]); o.boxes = { y: rnd(f.top - R.top), bottom: rnd(b.bottom - R.top), lastX: rnd(b.left - R.left), lastW: rnd(b.width) } }
  if (st) o.state = { y: rnd(r(st).top - R.top), bottom: rnd(r(st).bottom - R.top), txt: st.textContent.trim().slice(0, 60) }
  if (sel) o.sel = { x: rnd(r(sel).left - R.left), y: rnd(r(sel).top - R.top), screenY: rnd(r(sel).top) }
  if (pub) { const p = r(pub); o.pub = { txt: pub.textContent.trim(), locked: pub.classList.contains('locked'), x: rnd(p.left - R.left), y: rnd(p.top - R.top), w: rnd(p.width), h: rnd(p.height), screenTop: rnd(p.top), screenBottom: rnd(p.bottom), rightGap: rnd(R.right - p.right) } }
  if (pub && last) { const p = r(pub), b = r(last); const dx = (p.left + p.right) / 2 - (b.left + b.right) / 2, dy = (p.top + p.bottom) / 2 - (b.top + b.bottom) / 2
    o.reach = { dx: rnd(dx), dy: rnd(dy), dist: rnd(Math.hypot(dx, dy)), edge: rnd(dy > 0 ? p.top - b.bottom : b.top - p.bottom), dir: dy > 0 ? 'down' : 'up' }
    o.onScreen = { boxes: b.top >= 0 && b.bottom <= innerHeight, publish: p.top >= 0 && p.bottom <= innerHeight, sectionBottom: rnd(R.bottom), covered: (() => { const e = document.elementFromPoint((p.left + p.right) / 2, (p.top + p.bottom) / 2); return !(e && (e === pub || pub.contains(e))) })() } }
  return o
})
const BT = []
async function board(name, mode, opts = {}, shoot = true) {
  await page.evaluate(m => { document.body.classList.toggle('r4-A', m === 'A'); document.body.classList.toggle('r4-mark', m !== 'T') }, mode)
  if (opts.nomark) await page.evaluate(() => document.body.classList.remove('r4-mark'))
  const what = await apply(mode === 'T' ? 'T' : 'L2', '#schedBoard #sbSignBar .sb-pub', { ...opts, place: 'A', mark: opts.nomark ? '' : '' })
  await page.waitForTimeout(150)
  const m = await mBoard(), hm = await measure('#schedBoard #sbSignBar .sb-pub')
  if (!m) { LOG('!! no board section', name); return null }
  const toBoxes = m.boxes ? m.boxes.bottom : null, toState = m.state ? m.state.bottom : null
  BT.push({ name, H: m.H, toBoxes, toState, ctlY: m.ctl?.y, ctlH: m.ctl?.h, pubY: m.pub?.y, pubScreen: m.pub?.screenTop, selY: m.sel?.y, selScreen: m.sel?.screenY, reach: m.reach, keyLines: hm?.keyLines, bad: hm?.bad.join('; ') })
  LOG(`${SIZE} ${name}: SECTION H=${m.H} W=${m.W} top@${m.top} · to bottom of sign-off boxes ${toBoxes} · to bottom of "N to sign" line ${toState} · controls y=${m.ctl?.y} h=${m.ctl?.h} (rows ${hm?.n}) · Signed y=${m.signed?.y} h=${m.signed?.h} · amendments y=${m.key?.y} h=${m.key?.h} (${hm?.keyLines} line) · boxes y=${m.boxes?.y}-${m.boxes?.bottom}`)
  LOG(`      Publish "${m.pub?.txt}"${m.pub?.locked ? ' (locked)' : ''} at x=${m.pub?.x} y=${m.pub?.y} (screen ${m.pub?.screenTop}-${m.pub?.screenBottom} of ${m.vh}) w=${m.pub?.w} h=${m.pub?.h} · selector y=${m.sel?.y} (screen ${m.sel?.screenY}) · REACH last box -> Publish: ${m.reach?.dir} centre ${m.reach?.dist} (dx ${m.reach?.dx}, dy ${m.reach?.dy}), edge gap ${m.reach?.edge} · on screen boxes=${m.onScreen?.boxes} publish=${m.onScreen?.publish} covered=${m.onScreen?.covered} ${hm?.bad.length ? '!! ' + hm.bad.join('; ') : 'ok'} [${what}]`)
  for (const q of hm?.rows || []) LOG(`      controls row y ${q.y}:  ${q.parts}`)
  if (!shoot) return m
  const cb = await page.locator('#schedBoard #sbSignBar').boundingBox(), vp = page.viewportSize()
  const x = Math.max(0, cb.x - 5), y = Math.max(0, cb.y - 5)
  await page.screenshot({ path: OUT + `${SIZE}-${name}.png`, clip: { x, y, width: Math.min(cb.width + 10, vp.width - x), height: Math.min(vp.height - y, cb.height + 10) } })
  if (opts.screen) await page.screenshot({ path: OUT + `${SIZE}-${name}-screen.png`, clip: { x: 0, y: 0, width: phone ? vp.width : cb.x + cb.width + 14, height: Math.min(vp.height, phone ? 470 : cb.y + cb.height + 60) } })
  return m
}
/** Edit Schedule's day: the heading, Signed, the amendments line and the sign-off box, in round 2/3's fixed places */
const ET = []
async function edit(name, di, mode, opts = {}) {
  await page.evaluate(m => { document.body.classList.remove('r4-A'); document.body.classList.toggle('r4-mark', false) }, mode)
  const sel = `#eWeek .day[data-day="${di}"] .day-head`
  await apply(mode === 'T' ? 'T' : 'L2', sel, { ...opts, place: 'A', nomark: 1 })
  await page.waitForTimeout(150)
  const hm = await measure(sel)
  const m = await page.evaluate(di => {
    const day = document.querySelector(`#eWeek .day[data-day="${di}"]`), h = day.querySelector('.day-head'), so = day.querySelector('.signoff.day-sign'), R = h.getBoundingClientRect()
    const boxes = [...day.querySelectorAll('.signoff.day-sign label.sgn')], last = boxes[boxes.length - 1], pub = [...h.querySelectorAll('.dbeak:not(.dunpub):not(.ro)')].find(e => e.getBoundingClientRect().width > 0)
    const rnd = n => Math.round(n * 10) / 10, o = { headH: rnd(R.height) }
    if (so) { o.signBoxTop = rnd(so.getBoundingClientRect().top - R.top); o.signBoxBottom = rnd(so.getBoundingClientRect().bottom - R.top) }
    if (last) o.boxesBottom = rnd(last.getBoundingClientRect().bottom - R.top)
    if (pub && last) { const p = pub.getBoundingClientRect(), b = last.getBoundingClientRect(), dx = (p.left + p.right) / 2 - (b.left + b.right) / 2, dy = (p.top + p.bottom) / 2 - (b.top + b.bottom) / 2
      o.pub = pub.textContent.trim() + (pub.classList.contains('locked') ? ' (locked)' : ''); o.pubY = rnd(p.top - R.top)
      o.reach = { dx: rnd(dx), dy: rnd(dy), dist: rnd(Math.hypot(dx, dy)), edge: rnd(dy > 0 ? p.top - b.bottom : b.top - p.bottom), dir: dy > 0 ? 'down' : 'up' } }
    return o }, di)
  ET.push({ name, ...m, keyLines: hm.keyLines })
  LOG(`${SIZE} ${name}: EDIT head H=${m.headH} rows=${hm.n} · Signed ${hm.sgH} · amendments ${hm.keyH} (${hm.keyLines} line) · sign-off box y=${m.signBoxTop}-${m.signBoxBottom} · to bottom of sign-off boxes ${m.boxesBottom} · Publish "${m.pub}" y=${m.pubY} · REACH last box -> Publish: ${m.reach?.dir} centre ${m.reach?.dist} (dx ${m.reach?.dx}, dy ${m.reach?.dy}), edge gap ${m.reach?.edge} ${hm.bad.length ? '!! ' + hm.bad.join('; ') : 'ok'}`)
  const cb = await page.locator(`#eWeek .day[data-day="${di}"]`).boundingBox(), vp = page.viewportSize()
  const hb = await page.locator(sel).boundingBox()
  const x = Math.max(0, cb.x), y = Math.max(0, hb.y - 3)
  await page.screenshot({ path: OUT + `${SIZE}-${name}.png`, clip: { x, y, width: Math.min(cb.width, vp.width - x), height: Math.min(vp.height - y, m.signBoxBottom + 14) } })
  return m
}
async function openBoard(di) {
  await goPage(page, 'editsched'); await showDay('#eWeek', di)
  await page.locator(`#eWeek [data-sbday="${di}"]:visible`).first().click()
  await page.waitForSelector('#schedBoard'); await page.waitForTimeout(900)
}
async function closeBoard() { await apply('T', 'none-such'); await page.evaluate(() => document.body.classList.remove('r4-A', 'r4-mark')); await page.click('#sbDone').catch(() => {}); await page.waitForTimeout(500) }
async function signBoard() {
  const sels = await page.evaluate(() => [...document.querySelectorAll('#sbSignBar select[data-sign]')].map(s => ({ k: s.dataset.sign, opts: [...s.options].map(o => o.value).filter(Boolean) })))
  let i = 3
  for (const s of sels) { await page.locator(`#sbSignBar select[data-sign="${s.k}"]`).selectOption(s.opts[i++]); await page.waitForTimeout(300) }
  LOG('signed on the Board:', await page.evaluate(() => [document.querySelector('#sbSignBar .so-state')?.textContent, document.querySelector('#sbSignBar .nysmark')?.textContent, document.querySelector('#sbSignBar .sb-pub .dbeak:not(.dunpub)')?.className].join(' | ')))
}
/** Tab from the last sign-off box until Publish holds the keys (the real app's order of parts in the page) */
async function tabCount(label, back = false) {
  const seq = []
  await page.locator('#sbSignBar select[data-sign]').last().focus()
  for (let i = 0; i < 14; i++) { await page.keyboard.press(back ? 'Shift+Tab' : 'Tab')
    const a = await page.evaluate(() => { const e = document.activeElement; return e ? { t: (e.tagName === 'SELECT' ? 'box:' + (e.dataset.sign || '') : e.textContent.trim().replace(/ +/g, ' ').slice(0, 18) || e.id || e.className), pub: e.matches('.sb-pub .dbeak:not(.dunpub)'), inBar: !!e.closest('#sbSignBar') } : null })
    seq.push(a ? a.t : '?'); if (a && a.pub) break; if (a && !a.inBar) { seq.push('(left the section)'); break } }
  LOG(`TAB ${SIZE} ${label} ${back ? 'Shift+Tab' : 'Tab'} from APPROVED BY: ${seq.length} presses: ${seq.join(' > ')}`)
}

// ================= 1. Edit Schedule, nobody signed: Friday (AL1 waiting), the busy Wednesday (AL7 waiting)
await asAd(page); await goPage(page, 'editsched')
for (const [di, nm] of [[4, 'Fri'], [2, 'Wed-busy']]) { await showDay('#eWeek', di); await edit(`edit-${nm}-tosign`, di, 'L2')
  if (phone) await edit(`edit-${nm}-tosign-wide`, di, 'L2', { wide: 1 }) }
// ================= 2. the Board, nobody signed, then all four REALLY signed on the Board
for (const [di, nm] of [[4, 'Fri'], [2, 'Wed-busy']]) {
  await openBoard(di)
  await board(`board-${nm}-today`, 'T', { nomark: 1, screen: di === 4 })
  await tabCount(`${nm} today (real)`)
  await board(`board-${nm}-A-tosign`, 'A', { screen: di === 4 })
  await board(`board-${nm}-B-tosign`, 'B', { screen: di === 4 })
  if (phone) { await board(`board-${nm}-A-tosign-wide`, 'A', { wide: 1 }, di === 2); await board(`board-${nm}-B-tosign-wide`, 'B', { wide: 1 }, di === 2) }
  await board(`board-${nm}-A-tosign-clean`, 'A', { nomark: 1 }); await board(`board-${nm}-B-tosign-clean`, 'B', { nomark: 1 })
  await apply('T', 'none-such'); await page.evaluate(() => document.body.classList.remove('r4-A', 'r4-mark'))
  await signBoard()
  await board(`board-${nm}-signed-today`, 'T', { nomark: 1 })
  await tabCount(`${nm} today (real), all four signed`)
  await board(`board-${nm}-A-topublish`, 'A', { screen: di === 4 })
  await board(`board-${nm}-B-topublish`, 'B', { screen: di === 4 })
  if (phone) { await board(`board-${nm}-A-topublish-wide`, 'A', { wide: 1 }, false); await board(`board-${nm}-B-topublish-wide`, 'B', { wide: 1 }, false) }
  await closeBoard()
}
// ================= 3. Edit Schedule, the same two days, now "To publish"
await goPage(page, 'editsched')
for (const [di, nm] of [[4, 'Fri'], [2, 'Wed-busy']]) { await showDay('#eWeek', di); await edit(`edit-${nm}-topublish`, di, 'L2') }
// ================= 4. measured only: does Publish (and the selector) keep its place from day to day?
for (const [di, nm] of [[0, 'Mon-published-nothing-waiting'], [1, 'Tue-not-published-2-new'], [3, 'Thu-not-published'], [5, 'Sat-untouched']]) {
  try { await openBoard(di)
    await board(`board-${nm}-today`, 'T', { nomark: 1 }, false)
    await board(`board-${nm}-A`, 'A', {}, di === 1); await board(`board-${nm}-B`, 'B', {}, di === 1)
    await closeBoard() } catch (e) { LOG('!! could not measure', nm, e.message.split('\n')[0]); await closeBoard().catch(() => {}) }
}
// ================= 5. measured (and pictured): a look back at an earlier version on the Board — the sign-off boxes leave; does the selector move?
try { await openBoard(2)
  await page.locator('#sbSignBar .planselbtn').click(); await page.waitForTimeout(500)
  const items = await page.evaluate(() => [...document.querySelectorAll('[data-planpv], [data-plangolive], [data-plansel]')].map(e => e.textContent.trim().slice(0, 40)))
  LOG('selector menu:', JSON.stringify(items))
  const it = page.locator('[data-planpv]:visible').filter({ hasText: /AL3/ }).first()
  if (await it.count()) { await it.click(); await page.waitForTimeout(900)
    LOG('after picking AL3:', await page.evaluate(() => document.querySelector('#sbSignBar')?.textContent.trim().slice(0, 140)))
    await board('board-Wed-lookback-AL3-today', 'T', { nomark: 1 }); await board('board-Wed-lookback-AL3-A', 'A', {}); await board('board-Wed-lookback-AL3-B', 'B', {})
  } else LOG('!! no AL3 item found in the selector menu — look-back not drawn')
  await page.keyboard.press('Escape').catch(() => {})
  await closeBoard() } catch (e) { LOG('!! look-back not drawn:', e.message.split('\n')[0]); await closeBoard().catch(() => {}) }

LOG('\n=== the Board (' + SIZE + '): section H / to bottom of sign-off boxes / to bottom of "to sign" line / controls y / Publish y (screen) / selector y (screen) / reach ===')
for (const r of BT) LOG(r.name.padEnd(46), String(r.H).padStart(6), '/', String(r.toBoxes).padStart(6), '/', String(r.toState).padStart(6), '/ ctl', String(r.ctlY).padStart(5), '/ pub', String(r.pubY).padStart(6), `(${r.pubScreen})`, '/ sel', String(r.selY).padStart(6), `(${r.selScreen})`, '/', r.reach ? `${r.reach.dir} ${r.reach.dist} (edge ${r.reach.edge})` : '-', r.bad ? ' !! ' + r.bad : '')
LOG('\n=== Edit Schedule (' + SIZE + '): head H / to bottom of sign-off boxes / Publish y / reach ===')
for (const r of ET) LOG(r.name.padEnd(46), String(r.headH).padStart(6), '/', String(r.boxesBottom).padStart(6), '/ pub', String(r.pubY).padStart(6), '/', r.reach ? `${r.reach.dir} ${r.reach.dist} (edge ${r.reach.edge})` : '-')
LOG('errors', JSON.stringify(errors))
await browser.close()
