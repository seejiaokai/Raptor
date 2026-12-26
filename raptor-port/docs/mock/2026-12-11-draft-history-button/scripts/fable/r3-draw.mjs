// r3-draw v1 — round 3 of the day heading's look (chat 361, a fresh Fable): round 2's fixed-places layout (f360-draw's L2,
// "L1 A" on his page) drawn on main's build with: the tag reworded (D3495), a busy day (AL1..AL6 out, AL7 waiting — really
// staged by r3-stage), the count badge as "0 X 0" / "0 X 0 X 0", short day names, and the tag's three places (A key line,
// B top row + a cyan dot for today, C none).  usage (from raptor-port): node r3-draw.mjs D|P [scale]
// Every transform hides, re-orders or re-words app nodes, or clones one with the app's own classes; nothing is saved.
import { chromium, newWorld, ORIGIN, asAd, goPage, signOff, mk } from './r3-lib.mjs'
const SIZE = process.argv[2] || 'D', phone = SIZE === 'P'
const SCALE = +(process.argv[3] || 0) || undefined
const OUT = mk('D:/raptor-work/361/' + (SCALE === 1 ? 'x1/' : 'r3/'))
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
const TABLE = []
async function frame(name, sel, clipSel, layout, opts = {}, shoot = true) {
  const what = await apply(layout, sel, opts)
  await page.waitForTimeout(120)
  const m = await measure(sel)
  if (!m) { console.log('!! no head', name); return null }
  const tot = m.H + m.sgH + m.keyH
  TABLE.push({ name, H: m.H, n: m.n, sg: m.sgH, key: m.keyH, kl: m.keyLines, tot, bad: m.bad.join('; ') })
  console.log(`${SIZE} ${name}: head H=${m.H} rows=${m.n} W=${m.W} · Signed ${m.sgH} (${m.sgLines} line) · Changed in ${m.keyH} (${m.keyLines} line, free ${m.keyFree}) · TOTAL ${tot} ${m.bad.length ? '!! ' + m.bad.join('; ') : 'ok'}  [${what}]`)
  for (const q of m.rows) console.log(`      y ${q.y} · widest gap ${q.gap}:  ${q.parts}`)
  if (!shoot) return m
  const cb = await page.locator(clipSel).boundingBox(), vp = page.viewportSize()
  const end = await page.evaluate(sel => { const h = document.querySelector(sel), w = h.closest('.day') || h.closest('#sbSignBar') || h.closest('#schedBoard'); const k = w.querySelector('.alkey') || w.querySelector('.signedln') || h; return Math.max(k.getBoundingClientRect().bottom, h.getBoundingClientRect().bottom) }, sel)
  const x = Math.max(0, cb.x), y = Math.max(0, cb.y - 3)
  await page.screenshot({ path: OUT + `${SIZE}-${name}.png`, clip: { x, y, width: Math.min(cb.width, vp.width - x), height: Math.min(vp.height - y, end - y + (opts.below ?? 16)) } })
  return m
}
async function showDay(root, di) {
  await apply('T', 'none-such')
  await page.evaluate(({ root, di }) => document.querySelector(`${root} .day[data-day="${di}"]`).scrollIntoView({ block: 'start', inline: 'start' }), { root, di })
  await page.waitForTimeout(400)
  await page.evaluate(() => window.scrollBy(0, -(innerWidth < 500 ? 150 : 200))); await page.waitForTimeout(250)
}
/** the wrap table of one surface: for each tag wording, the first n at which the "Changed in" line takes a second line */
async function wrapTable(label, sel, extra = {}) {
  const res = {}
  for (const wide of phone ? [0, 1] : [0]) for (const [nm, o] of [['no tag', { tagText: 'none' }], ['Not yet signed', { tagText: 'Not yet signed' }], ['Not yet published', { tagText: 'Not yet published' }], ['To sign', { tagText: 'To sign' }], ['To publish', { tagText: 'To publish' }], ['To publish, no "Changed in" words', { tagText: 'To publish', nohead: 1 }], ['no tag, no "Changed in" words', { tagText: 'none', nohead: 1 }]]) {
    let first = 0; const frees = []
    for (let n = 1; n <= 16; n++) { await apply('L2', sel, { ...extra, ...o, n, wide, nomark: 1 }); const m = await measure(sel); frees.push(m.keyLines > 1 ? 'x' : Math.round(m.keyFree)); if (m.keyLines > 1 && !first) first = n }
    const k = nm + (wide ? ' (wide letters)' : '')
    res[k] = first
    console.log(`WRAP ${SIZE} ${label} · ${k.padEnd(52)} first wraps at AL${first || '>16'} waiting   room left by n: ${frees.join(' ')}`)
  }
  await apply('T', 'none-such')
  return res
}
const E = di => [`#eWeek .day[data-day="${di}"] .day-head`, `#eWeek .day[data-day="${di}"]`]
// ================= Edit Schedule (Saber, admin)
await asAd(page); await goPage(page, 'editsched')
// ---- item 1: the tag reworded — Friday (the Original out, AL1 waiting, nobody signed)
{ await showDay('#eWeek', 4); const [s, c] = E(4)
  await frame('edit-Fri-today', s, c, 'T')
  await frame('edit-Fri-A-oldwords', s, c, 'L2', { words: 'old', nomark: 1 })
  await frame('edit-Fri-A-tosign', s, c, 'L2', { mark: 'tag' }) }
// ---- item 2: the busy Wednesday (AL6 out, AL7 waiting)
{ await showDay('#eWeek', 2); const [s, c] = E(2)
  await frame('edit-Wed-busy-today', s, c, 'T')
  await frame('edit-Wed-busy-today-newwords', s, c, 'T', { mark: 'tag' })
  await frame('edit-Wed-busy-A-oldwords', s, c, 'L2', { words: 'old', mark: 'tag' })
  await frame('edit-Wed-busy-A-tosign', s, c, 'L2', { mark: 'tag' })
  await frame('edit-Wed-busy-A-topublish-typed', s, c, 'L2', { tagText: 'To publish', mark: 'tag' }, false)
  if (phone) { await frame('edit-Wed-busy-A-oldwords-wide', s, c, 'L2', { words: 'old', wide: 1, mark: 'tag' }); await frame('edit-Wed-busy-A-tosign-wide', s, c, 'L2', { wide: 1, mark: 'tag' }); await frame('edit-Wed-busy-A-topublish-wide-typed', s, c, 'L2', { wide: 1, tagText: 'To publish', mark: 'tag' }) }
  const W = await wrapTable('Edit Schedule', s)
  // the last that fits and the first that wraps, new words and old, pictured
  for (const [nm, words] of [['To publish', 'new'], ['Not yet published', 'old']]) { const k = nm + (phone ? ' (wide letters)' : ''), n = W[k]
    if (n) { await frame(`edit-Wed-key-${words}-AL${n - 1}-fits`, s, c, 'L2', { n: n - 1, tagText: nm, wide: phone, mark: 'key' }); await frame(`edit-Wed-key-${words}-AL${n}-wraps`, s, c, 'L2', { n, tagText: nm, wide: phone, mark: 'key' }) } }
  // ---- item 3: the count badge
  for (const [b, bn] of [['0 X 0', '0x0'], ['0 X 0 X 0', '0x0x0'], ['2 (142) 6 (149)', 'twosqn']]) {
    await frame(`edit-Wed-badge-${bn}-today`, s, c, 'T', { badge: b, today: 1 }, bn !== 'twosqn')
    await frame(`edit-Wed-badge-${bn}-A`, s, c, 'L2', { badge: b, today: 1, mark: 'badge' })
    if (phone) await frame(`edit-Wed-badge-${bn}-A-wide`, s, c, 'L2', { badge: b, today: 1, wide: 1, mark: 'badge' }, bn !== '0x0') }
  // ---- item 4: short day names (worst: Wednesday, today, the widest badge)
  for (const wide of phone ? [0, 1] : [0]) { const w = wide ? '-wide' : ''
    await frame(`edit-Wed-long${w}`, s, c, 'L2', { today: 1, badge: '0 X 0 X 0', wide, nomark: 1 }, !phone || !!wide)
    await frame(`edit-Wed-short${w}`, s, c, 'L2', { today: 1, badge: '0 X 0 X 0', dow: 'Wed', wide, mark: 'dow' }, !phone || !!wide)
    await frame(`edit-Wed-long-today-layout${w}`, s, c, 'T', { today: 1, badge: '0 X 0 X 0', wide }, false)
    await frame(`edit-Wed-short-today-layout${w}`, s, c, 'T', { today: 1, badge: '0 X 0 X 0', dow: 'Wed', wide }, false) }
  // ---- item 5: where the tag sits
  for (const wide of phone ? [0, 1] : [0]) { const w = wide ? '-wide' : ''
    await frame(`edit-Wed-tag-A${w}`, s, c, 'L2', { today: 1, badge: '0 X 0 X 0', wide, mark: 'tag' }, !phone || !!wide)
    await frame(`edit-Wed-tag-A-dot${w}`, s, c, 'L2', { today: 'dot', badge: '0 X 0 X 0', wide, mark: 'tag,dot' }, !phone || !!wide)
    await frame(`edit-Wed-tag-B${w}`, s, c, 'L2', { place: 'B', today: 'dot', badge: '0 X 0 X 0', wide, mark: 'tag,dot' })
    await frame(`edit-Wed-tag-B-topublish${w}`, s, c, 'L2', { place: 'B', today: 'dot', badge: '0 X 0 X 0', tagText: 'To publish', wide, mark: 'tag,dot' }, !phone || !!wide)
    await frame(`edit-Wed-tag-B-words-today${w}`, s, c, 'L2', { place: 'B', today: 1, badge: '0 X 0 X 0', tagText: 'To publish', wide }, false)
    await frame(`edit-Wed-tag-B-short-topublish${w}`, s, c, 'L2', { place: 'B', today: 'dot', badge: '0 X 0 X 0', tagText: 'To publish', dow: 'Wed', wide, mark: 'tag,dot,dow' }, !phone || !!wide)
    await frame(`edit-Wed-tag-B-twosqn-topublish${w}`, s, c, 'L2', { place: 'B', today: 'dot', badge: '2 (142) 6 (149)', tagText: 'To publish', wide }, false)
    await frame(`edit-Wed-tag-B-short-twosqn-topublish${w}`, s, c, 'L2', { place: 'B', today: 'dot', badge: '2 (142) 6 (149)', tagText: 'To publish', dow: 'Wed', wide }, false)
    await frame(`edit-Wed-tag-C${w}`, s, c, 'L2', { place: 'C', today: 1, badge: '0 X 0 X 0', wide, nomark: 1 }, !phone || !!wide) }
  // C needs the sign-off box in the picture: it is what still says it
  await frame('edit-Wed-tag-C-with-signoff', s, c, 'L2', { place: 'C', nomark: 1, below: phone ? 150 : 90 })
}
// ---- the same busy day, plain (for the heights table)
{ const [s, c] = E(2)
  await frame('edit-Wed-plain-today', s, c, 'T', {}, false); await frame('edit-Wed-plain-A', s, c, 'L2', {}, false); await frame('edit-Wed-plain-B', s, c, 'L2', { place: 'B' }, false); await frame('edit-Wed-plain-C', s, c, 'L2', { place: 'C' }, false) }
// ================= the Scheduler Board, the busy Wednesday
{ await goPage(page, 'editsched'); await showDay('#eWeek', 2)
  await page.locator(`#eWeek [data-sbday="2"]:visible`).first().click()
  await page.waitForSelector('#schedBoard'); await page.waitForTimeout(900)
  const s = '#schedBoard #sbSignBar .sb-pub', c = '#schedBoard #sbSignBar'
  console.log('board key line', await page.evaluate(() => { const k = document.querySelector('#schedBoard .alkey'); return k ? k.parentElement.className + ' | ' + k.textContent : 'NONE' }))
  await frame('board-Wed-busy-today', s, c, 'T', { below: 8 })
  await frame('board-Wed-busy-A', s, c, 'L2', { mark: 'tag', below: 8 })
  await frame('board-Wed-busy-B', s, c, 'L2', { place: 'B', mark: 'tag', below: 8 })
  await frame('board-Wed-busy-C', s, c, 'L2', { place: 'C', nomark: 1, below: 8 }, false)
  await wrapTable('Scheduler Board', s)
  await apply('T', 'none-such'); await page.click('#sbDone').catch(() => {}); await page.waitForTimeout(500) }
// ================= View-only Sched, the admin, working draft picked on the busy Wednesday
{ await goPage(page, 'viewsched'); await showDay('#vWeek', 2)
  const s = '#vWeek .day[data-day="2"] .day-head', c = '#vWeek .day[data-day="2"]'
  await frame('view-Wed-busy-issued-today', s, c, 'T', {}, false)
  await frame('view-Wed-busy-issued-A', s, c, 'L2', {}, false)
  await page.locator('#vWeek .day[data-day="2"] select.dver').selectOption('working'); await page.waitForTimeout(700)
  await frame('view-Wed-busy-working-today', s, c, 'T')
  await frame('view-Wed-busy-working-A', s, c, 'L2', { mark: 'tag' })
  if (phone) await frame('view-Wed-busy-working-A-wide', s, c, 'L2', { mark: 'tag', wide: 1, tagText: 'To publish' })
  await frame('view-Wed-busy-working-B', s, c, 'L2', { place: 'B', today: 'dot', mark: 'tag,dot' })
  await wrapTable('View-only Sched (working draft)', s)
  await page.locator('#vWeek .day[data-day="2"] select.dver').selectOption('issued').catch(() => {}); await page.waitForTimeout(500) }
// ================= last: all four REALLY sign the waiting changes — the app's own "Not yet published" state, reworded
{ await goPage(page, 'editsched')
  for (const di of [4, 2]) { await showDay('#eWeek', di); await signOff(page, di); await page.waitForTimeout(500); await showDay('#eWeek', di); const [s, c] = E(di), nm = di === 4 ? 'Fri' : 'Wed-busy'
    console.log('after four sign:', await page.evaluate(di => document.querySelector(`#eWeek .day[data-day="${di}"] .nysmark`)?.textContent, di))
    await frame(`edit-${nm}-signed-today`, s, c, 'T')
    await frame(`edit-${nm}-A-topublish`, s, c, 'L2', { mark: 'tag' })
    if (phone) await frame(`edit-${nm}-A-topublish-wide`, s, c, 'L2', { mark: 'tag', wide: 1 }, di === 2)
    await frame(`edit-${nm}-B-topublish`, s, c, 'L2', { place: 'B', mark: 'tag' }, di === 2)
    if (di === 4) for (const wide of phone ? [0, 1] : [0]) { await frame(`edit-Fri-as-Wednesday-today-ORIG-B-topublish${wide ? '-wide' : ''}`, s, c, 'L2', { place: 'B', dow: 'Wednesday', today: 'dot', wide, mark: 'tag,dot' }, !phone || !!wide); await frame(`edit-Fri-as-Wed-today-ORIG-B-topublish${wide ? '-wide' : ''}`, s, c, 'L2', { place: 'B', dow: 'Wed', today: 'dot', wide, mark: 'tag,dot,dow' }, !phone || !!wide) }
    await frame(`edit-${nm}-C-signed`, s, c, 'L2', { place: 'C', nomark: 1, below: phone ? 150 : 90 }, di === 2) } }
console.log('\n=== heights (' + SIZE + ') head / Signed / Changed in (lines) / total ===')
for (const r of TABLE) console.log(r.name.padEnd(52), String(r.H).padStart(4), '/', String(r.sg).padStart(3), '/', String(r.key).padStart(3), `(${r.kl})`, '/', String(r.tot).padStart(4), r.bad ? '  !! ' + r.bad : '')
console.log('errors', JSON.stringify(errors))
await browser.close()
