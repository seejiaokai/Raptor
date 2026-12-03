// 2 Dec 26, chat 234 — HIS ONE-BUTTON DESIGN (D3048), drawn into the real app beside draw-docs.mjs's pictures of today:
// the same places, the same entries, but before each picture the page is changed in the browser only — each place's file
// chips are hidden and ONE fixed-width Document button ("1 file" / "3 files", lit as the app's own lit Document button)
// stands beside Remarks on the same row; read-only places show the same button, view only; the viewer gains "＋ Add file"
// and "Remove file" (the words by a fresh Fable, fable-words.md). The lists' paperclips and the Medical page's cards stay
// as built (D3048: the cards keep their drawing). Pictures to img-one/. Nothing under raptor-port/src changes.
// The script it copies — how a LONG-NAMED Document and THREE Documents look today, as built, in every place the app shows a
// person's attached Documents. Drawn on the REAL app (the bundle served on localhost:4231); nothing under raptor-port/src
// changes. Files are attached through the app's own Document button (the window's file field), never written as data.
// Entries are filed by the test bridge's Inputs writer (`fileInput`); bids, approvals and OIL awards by the war window's
// own buttons. Run from raptor-port/, one size a process:
//   node docs/mock/2026-12-02-documents-everywhere/draw-docs.mjs --size p|d --url http://localhost:4231/
process.env.RC_LIB = '1'
import path from 'node:path'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const HERE = path.dirname(fileURLToPath(import.meta.url))
const R = await import('../2026-11-27-war-window-states/rollcall-today.mjs')
const { PW, PHONE, sleep, press, tap, reach, closeAll, signIn, toWar, CUT, RAN } = R
/* VARIANT (3 Dec 26, his "why is the file button so big … align with Pick a range … is this icon a file … do we need the
   word"): base = the 2 Dec drawing; clip = paperclip + count, as wide as Pick a range; page = a page icon (the Medical
   cards' own mark) + count, as wide as Pick a range; compact = page icon + count, only as wide as it needs. Empty
   Remarks boxes get a long sample remark in every variant but base, to show what the room is for. */
const VARIANT = process.env.VARIANT || 'base'
const IMG = path.join(HERE, VARIANT === 'base' ? 'img-one' : `img-${VARIANT}`)
mkdirSync(IMG, { recursive: true })
const DEV = PHONE ? 'phone' : 'desktop'
const DASH = 'spaceman'
const ONLY = (() => { const i = process.argv.indexOf('--only'); return i > 0 ? process.argv[i + 1].split(',') : null })()
const want = k => !ONLY || ONLY.includes(k)

const CSS = `
.cd-tag{position:fixed;z-index:99999;font:700 12px/18px system-ui,sans-serif;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#FFD60A;color:#000;text-align:center;box-sizing:border-box;pointer-events:none}
.cd-mark{outline:2px dashed #FFD60A !important;outline-offset:2px;border-radius:6px}
*{scroll-behavior:auto !important}
.d1-hide{display:none !important}
.bp-words.has-docs{flex-wrap:nowrap !important}
.bp-words.has-docs .bp-rmk{flex:1 1 auto !important;min-width:0}
.bp-words.has-docs .bp-doc{flex:0 0 auto !important}
.d1-btn{justify-content:center;flex:0 0 auto !important;white-space:nowrap}
.inped-rmk .d1-btn{margin-left:8px}
.d1-vrow{display:flex;gap:8px;align-items:center}
.d1-vrow.own{flex:1 1 100%}
.airpop-foot:has(.d1-vrow.own){flex-wrap:wrap;row-gap:10px}
body.d1-q4 [data-testid="inped-docview"]{display:none !important}
.d1-btn.ro{margin-left:6px;border:1px solid rgba(87,201,122,.55);border-radius:8px;padding:2px 10px;min-height:28px;background:transparent;color:var(--ok);display:inline-flex;align-items:center;gap:6px;font:inherit;font-weight:600}
`
/* the versions of 3 Dec: Remarks takes every pixel the button leaves, the button flush right under Pick a range */
const CSS_V = `
.bp-words{align-items:flex-start !important;flex-wrap:nowrap !important}
.bp-words .bp-rmk{display:flex !important;flex:1 1 auto !important;min-width:0;align-items:flex-start;gap:8px}
.bp-words .bp-rmk textarea{min-width:0 !important;max-width:none !important}
.bp-words .bp-rmk .inped-tl{flex:0 0 auto;align-self:flex-start;height:30px;display:inline-flex;align-items:center}
.bp-words .bp-doc{flex:0 0 auto !important;margin-left:auto}
.bp-words .d1-btn{height:30px;min-height:30px;padding-top:0;padding-bottom:0;align-self:flex-start;box-sizing:border-box}
.bp-words .bp-doc{align-self:flex-start}
`
async function style(p) { await p.addStyleTag({ content: CSS + (process.env.VARIANT && process.env.VARIANT !== 'base' ? CSS_V : '') }) }

/* ---- THE PROPOSAL, drawn into the page before each mark and picture (idempotent) ---- */
const CLIP_SVG = '<svg class="btnglyph" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>'
const PAGE_SVG = '<svg class="btnglyph" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>'
async function propose(p) {
  await p.evaluate(([CLIP_SVG0, PHONE, VARIANT, PAGE_SVG, EMPTY]) => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
    const BASE = VARIANT === 'base'
    const CLIP_SVG = VARIANT === 'page' || VARIANT === 'compact' ? PAGE_SVG : CLIP_SVG0
    /* 3 Dec 26 (his "can this single button tell people it's an upload button … once uploaded it becomes a document"): with no
       file the versions keep the app's own up-arrow and say "Add"; with files, the page mark and the count */
    const label = n => BASE ? (n ? `${n} file${n === 1 ? '' : 's'}` : 'Document') : (n ? String(n) : 'Add')
    /* a long remark in the empty boxes, so the room the button leaves shows */
    if (!BASE) for (const t of document.querySelectorAll('.bp-rmk textarea')) {
      if (t.value || !vis(t)) continue
      t.value = 'Dental appointment at the clinic, leave approved on the leave app'
      t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'
    }
    /* the width of "Pick a range" in the same window, so the button lines up under it */
    const pickW = host => {
      const win = host.closest('[data-testid$="-sheet"], [data-testid="bid-picker"], .airpop, .bidsheet') || document
      const b = [...win.querySelectorAll('button')].find(x => /Pick a range/.test(x.textContent) && vis(x))
      if (b) window.__d1w = Math.round(b.getBoundingClientRect().width)
      /* a window with no "Pick a range" (an approved leave): its width as measured in the pending window, 90 at both sizes */
      return window.__d1w || 90
    }
    /* one width for every state: the widest of "Document" and "12 files" as the button draws them (Fable: 8 characters) */
    const widthOf = (proto, host) => {
      let w = 0
      for (const t of ['Document', '12 files']) {
        const b = proto.cloneNode(true); b.classList.remove('d1-hide'); b.classList.add('d1-btn', 'has'); b.style.width = ''; b.style.position = 'absolute'; b.style.visibility = 'hidden'
        b.querySelector('span').textContent = t; host.appendChild(b); w = Math.max(w, b.getBoundingClientRect().width); b.remove()
      }
      return Math.ceil(w)
    }
    const make = (proto, n, ro, host) => {
      if (EMPTY) n = 0
      const b = proto.cloneNode(true)
      b.classList.remove('d1-hide', 'ro', 'rw')
      b.classList.add('d1-btn', ro ? 'ro' : 'rw'); b.classList.toggle('has', n > 0); b.removeAttribute('id')
      if (n > 0) { b.querySelector('svg')?.remove(); b.insertAdjacentHTML('afterbegin', CLIP_SVG) }
      const sp = b.querySelector('span'); sp.textContent = label(n); sp.style.display = sp.textContent ? '' : 'none'
      b.title = n ? (ro ? 'View files' : 'View, add or remove files') : 'Attach a photo or PDF'
      if (BASE) b.style.width = widthOf(proto, host) + 'px'
      else if (VARIANT === 'compact') { b.style.width = ''; b.style.minWidth = '44px'; b.style.padding = '0 12px' }
      else b.style.width = pickW(host) + 'px'
      return b
    }
    /* A — every editable Document field: one button, beside Remarks */
    for (const f of document.querySelectorAll('.docfield')) {
      if (f.dataset.d1 || !vis(f)) continue
      f.dataset.d1 = '1'
      const n = f.querySelectorAll('.docchip').length
      const proto = f.querySelector('.docbtn')
      /* a field shown without its Add button is a read-only list: handled with the read-only chips below */
      if (!proto) { delete f.dataset.d1; continue }
      const b = make(proto, n, false, f)
      /* the Inputs window: the field leaves its own "Document" section and joins the Remarks row */
      const sect = f.closest('.inped-f')
      const rmk = sect && sect.parentElement && sect.parentElement.querySelector('.inped-rmk:has(#inpEditRmk)')
      if (sect && rmk) { sect.classList.add('d1-hide'); rmk.appendChild(b); continue }
      /* the closed-day window's two labelled rows: the button joins the Remarks row */
      const docRow = f.closest('.bidsheet-row:not(.bp-words)')
      const rmkRow = docRow && docRow.nextElementSibling && docRow.nextElementSibling.querySelector('.bp-rmk') ? docRow.nextElementSibling : null
      if (docRow && rmkRow) { docRow.classList.add('d1-hide'); rmkRow.appendChild(b); continue }
      /* the bid windows and the day's list: the row already holds the field beside Remarks */
      ;[...f.children].forEach(c => c.classList.add('d1-hide'))
      f.appendChild(b)
    }
    /* B — read-only chips (a held line, a member's view, the day's list's read-only line): the same button, view only */
    /* the app's own Document button as the pattern; where the page holds none (a member's view, the day's list's read-only
       line), the same button built from its classes */
    let proto = document.querySelector('.docbtn:not(.d1-btn)')
    if (!proto) { proto = document.createElement('button'); proto.type = 'button'; proto.className = 'abtn docbtn'; proto.innerHTML = '<span>Document</span>' }
    {
      const groups = new Set()
      for (const c of document.querySelectorAll('.docchip')) if (!c.closest('.docfield[data-d1]') && vis(c)) groups.add(c.parentElement)
      for (const g of groups) {
        if (g.dataset.d1) continue
        g.dataset.d1 = '1'
        const chips = [...g.children].filter(c => c.classList.contains('docchip'))
        const b = make(proto, chips.length, true, g)
        b.querySelector('svg')?.remove(); b.insertAdjacentHTML('afterbegin', CLIP_SVG)
        chips.forEach(c => c.classList.add('d1-hide'))
        chips[0].after(b)
      }
    }
    /* the versions: Remarks takes every pixel left of "till …" and the button */
    if (!BASE) for (const row of document.querySelectorAll('.bp-words')) {
      const t = row.querySelector('textarea'), till = row.querySelector('.inped-tl'), doc = row.querySelector('.bp-doc')
      if (!t || !doc || !vis(row)) continue
      const w = row.clientWidth - doc.getBoundingClientRect().width - (till ? till.getBoundingClientRect().width : 0) - 20
      t.style.width = Math.max(80, Math.floor(w)) + 'px'; t.style.flex = '0 0 auto'
      t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'
    }
    if (!BASE) window.__d1dbg = [...document.querySelectorAll('.bp-words')].filter(vis).map(row => {
      const q = s => row.querySelector(s), W = e => e ? Math.round(e.getBoundingClientRect().width) : null
      const t = q('textarea'), cs = t && getComputedStyle(t), rs = getComputedStyle(row), ks = getComputedStyle(q('.bp-rmk'))
      return { row: W(row), rowDisp: rs.display, rowWrap: rs.flexWrap, rmk: W(q('.bp-rmk')), rmkDisp: ks.display, rmkFlex: ks.flex, ta: W(t), taStyleW: t && t.style.width, taFlex: cs && cs.flex, taMax: cs && cs.maxWidth, taH: t && Math.round(t.getBoundingClientRect().height), doc: W(q('.bp-doc')), docH: Math.round(q('.bp-doc').getBoundingClientRect().height), btn: W(q('.d1-btn')), btnH: q('.d1-btn') && Math.round(q('.d1-btn').getBoundingClientRect().height), till: W(q('.inped-tl')), pick: window.__d1w }
    })
    /* C — the viewer: "＋ Add file" and "Remove file", for whoever may change the entry (here: the admin) — the foot's left end on
       a desktop, a row of their own above the foot on a phone (Fable's recommendation) */
    const pop = document.querySelector('#docViewPop'); const box = pop && !pop.hidden && pop.querySelector('.docviewbox')
    /* placed afresh each time: the viewer redraws its body when it turns a page, and would leave an old row above it */
    const foot0 = box && box.querySelector('.airpop-foot')
    const old = document.querySelector('.d1-vrow')
    const placed = old && foot0 && foot0.firstElementChild === old
    if (!placed) document.querySelectorAll('.d1-vrow').forEach(e => e.remove())
    if (box && !placed) {
      const foot = foot0
      const row = document.createElement('div'); row.className = 'd1-vrow' + (PHONE ? ' own' : '')
      row.innerHTML = '<button type="button" class="abtn">＋ Add file</button><button type="button" class="abtn ghost">Remove file</button>'
      foot.prepend(row)
    }
  }, [CLIP_SVG, PHONE, VARIANT, PAGE_SVG, !!process.env.D1EMPTY])
}
/* the old marks' places, pointed at the new button */
const remap = s => s
  .replace(/\.inped-f:has\(\.docfield\)/, '.inped-f:has(#inpEditRmk)')
  .replace(/(\[data-testid="raptor-docs"\]|\.bp-heldline|\.dl-ro)$/, '.d1-btn.ro')
  .replace(/(\.docfield|\.bp-doc|\.docchip)$/, '.d1-btn.rw')

/* ---- the files ---- */
const pdf = w => Buffer.from(`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 400]>>endobj\n% ${w}\ntrailer<</Root 1 0 R>>\n%%EOF`)
let PNG = null
const F = {}
function makeFiles() {
  const P = (name, w) => ({ name, mimeType: 'application/pdf', buffer: pdf(w) })
  const I = name => ({ name, mimeType: 'image/png', buffer: PNG })
  F.long = [P('Leave approval Cutter 1 Dec 2026 dental appointment.pdf', 'a')]
  F.three = [P('Leave approval Cutter 1 Dec 2026 dental appointment.pdf', 'a'), I('Dental clinic appointment slip.jpg'), P('MC.pdf', 'b')]
  F.mlong = [P('ATT C certificate Cutter Raffles Medical 1 Dec 2026.pdf', 'c')]
  F.mthree = [P('ATT C certificate Cutter Raffles Medical 1 Dec 2026.pdf', 'c'), I('Clinic receipt.jpg'), P('Follow-up note.pdf', 'd')]
}

/* ---- marks, pictures and measures ---- */
async function mark(p, list, { raw = false } = {}) {
  if (list.length && !raw) {
    await propose(p)
    list = list.map(([s, t]) => [remap(s), t])
    if (await p.evaluate(() => !!document.querySelector('#docViewPop:not([hidden]) .d1-vrow'))) list = [...list, ['#docViewPop .d1-vrow', String(list.length + 1)]]
  }
  return p.evaluate(list => {
    document.querySelectorAll('.cd-tag').forEach(t => t.remove()); document.querySelectorAll('.cd-mark').forEach(e => e.classList.remove('cd-mark'))
    let n = 0
    for (const [sel, text] of list) {
      const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) continue
      n++
      e.classList.add('cd-mark')
      const r = e.getBoundingClientRect(), t = document.createElement('span'); t.className = 'cd-tag'; t.textContent = text; document.body.appendChild(t)
      t.style.left = Math.max(2, r.left - 8) + 'px'; t.style.top = Math.max(2, r.top - 8) + 'px'
    }
    return n
  }, list)
}
const pics = []
/* clip to the union of the selectors' first visible elements (and the tags), `pad` around; `vpad` extra above and below */
async function clip(p, name, sels, { pad = 12, vpad = 0, full = false } = {}) {
  await propose(p)
  sels = [].concat(sels).map(remap)
  await sleep(350)
  if (process.env.D1DBG) console.log('  dbg', name, JSON.stringify(await p.evaluate(() => window.__d1dbg || null)))
  /* D1EMPTY (3 Dec 26): the same window drawn as it looks before any file is added */
  const file = `${name}${process.env.D1EMPTY ? '-empty' : ''}-${DEV}.png`
  if (full) { await p.screenshot({ path: path.join(IMG, file) }); pics.push(file); console.log('  picture', file, 'whole screen'); return file }
  const box = await p.evaluate(([sels, pad, vpad]) => {
    const els = []
    for (const s of [].concat(sels)) { const e = [...document.querySelectorAll(s)].find(x => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 }); if (e) els.push(e) }
    els.push(...document.querySelectorAll('.cd-tag'))
    if (!els.length) return null
    const rs = els.map(e => e.getBoundingClientRect())
    const x = Math.max(0, Math.min(...rs.map(r => r.left)) - pad), y = Math.max(0, Math.min(...rs.map(r => r.top)) - pad - vpad)
    return { x, y, width: Math.min(innerWidth, Math.max(...rs.map(r => r.right)) + pad) - x, height: Math.min(innerHeight, Math.max(...rs.map(r => r.bottom)) + pad + vpad) - y }
  }, [sels, pad, vpad])
  if (!box || box.width < 4 || box.height < 4) { console.log('  NO PICTURE', file, JSON.stringify(sels)); return null }
  await p.screenshot({ path: path.join(IMG, file), clip: box })
  pics.push(file)
  console.log('  picture', file, Math.round(box.width) + 'x' + Math.round(box.height))
  return file
}
/* every Document mark inside `scope`: its words, whether they are cut, its edges against the scope's and its row's */
const facts = {}
async function measure(p, key, scope) {
  const m = await p.evaluate(scope => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
    const box = [...document.querySelectorAll(scope)].find(vis)
    if (!box) return { scope, missing: true }
    const B = box.getBoundingClientRect()
    const out = { scope, box: { l: Math.round(B.left), r: Math.round(B.right), w: Math.round(B.width) }, boxOverflowX: box.scrollWidth > box.clientWidth + 1, viewport: innerWidth, items: [] }
    const SEL = '.docchip, .rclip, .icard-doc, .appr-clip, .m5-clip, .medcard-docs, .inped-doc, .docbtn, .docview-fname, .docview-count, #docViewTitle, .docview-sub'
    for (const e of box.querySelectorAll(SEL)) {
      if (!vis(e)) continue
      const r = e.getBoundingClientRect()
      const name = e.querySelector('.docname') || e
      const cs = getComputedStyle(name)
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.25
      /* the row it stands in: the nearest row-shaped ancestor */
      const row = e.closest('.bidsheet-row, .inped-f, .bp-heldline, .dl-ro, .appr-line, .icard, tr, .m5-line, .lwline, .medcard, .airpop-head, .docview-body, .bp-doc') || e.parentElement
      const RR = row.getBoundingClientRect()
      const sibs = [...row.querySelectorAll('span, b, i, button, input, label')].filter(vis).filter(s => !s.closest('.docchip') && !s.contains(e) && s !== e && !e.contains(s))
        .map(s => ({ t: (s.textContent || s.value || s.getAttribute('aria-label') || '').trim().slice(0, 30), w: Math.round(s.getBoundingClientRect().width), cls: String(s.className).slice(0, 30) }))
        .filter(s => s.t)
      out.items.push({
        cls: String(e.className).slice(0, 40),
        text: (name.textContent || '').trim(),
        aria: e.getAttribute('aria-label') || '',
        l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top),
        cut: name.scrollWidth > name.clientWidth + 1,
        ellipsis: cs.textOverflow, lines: Math.round(name.getBoundingClientRect().height / lh),
        pastBox: Math.round(r.right - B.right), pastViewport: Math.round(r.right - innerWidth),
        row: { l: Math.round(RR.left), r: Math.round(RR.right), w: Math.round(RR.width), overflowX: row.scrollWidth > row.clientWidth + 1 },
        narrowSibs: sibs.filter(s => s.w < 80 && s.t.length > 8),
      })
    }
    return out
  }, scope)
  facts[`${key}-${DEV}`] = m
  const items = m.items || []
  console.log(`  measure ${key}: ${m.missing ? 'SCOPE MISSING ' + scope : items.length + ' marks, box ' + JSON.stringify(m.box) + (m.boxOverflowX ? ' BOX OVERFLOWS X' : '')}`)
  for (const it of items) console.log(`    · ${it.cls} "${it.text.slice(0, 60)}" ${it.aria ? '[' + it.aria + '] ' : ''}w${it.w} h${it.h} x${it.l}-${it.r} top${it.top} lines${it.lines} cut:${it.cut} past-box:${it.pastBox} past-screen:${it.pastViewport}${it.row.overflowX ? ' ROW OVERFLOWS' : ''}${it.narrowSibs.length ? ' narrow:' + JSON.stringify(it.narrowSibs) : ''}`)
  return m
}
/* what the viewer shows when it is up */
async function viewerFacts(p) {
  return p.evaluate(() => {
    const pop = document.querySelector('#docViewPop'); if (!pop || pop.hidden) return { open: false }
    const t = s => (document.querySelector(s)?.textContent || '').trim()
    return { open: true, title: t('#docViewTitle'), sub: t('.docview-sub'), count: t('.docview-count'), placed: t('.docview-placed'),
      prev: !!document.querySelector('#docViewPrev'), next: !!document.querySelector('#docViewNext'), img: !!document.querySelector('.docview-img'), frame: !!document.querySelector('.docview-frame') }
  })
}
async function closeViewer(p) {
  for (let i = 0; i < 2; i++) {
    const up = await p.evaluate(() => { const e = document.querySelector('#docViewPop'); return !!e && !e.hidden })
    if (!up) return
    const b = p.locator('#docViewDone:visible, #docViewClose:visible').first()
    if (await b.count()) await press(p, b); else await p.keyboard.press('Escape')
    await sleep(350)
  }
}
const notes = []
const note = (k, s) => { notes.push(`${k}-${DEV}: ${s}`); console.log('  NOTE', k, s) }
async function step(name, fn) {
  console.log(`\n== ${name}`)
  try { await fn() } catch (e) { console.log('  STEP FAILED', name, String(e.message || e).split('\n')[0]); notes.push(`${name}-${DEV}: FAILED ${String(e.message || e).split('\n')[0]}`); await p0Escape() }
}
let CUR = null
async function p0Escape() { if (!CUR) return; for (let i = 0; i < 3; i++) await CUR.keyboard.press('Escape').catch(() => {}); await closeViewer(CUR).catch(() => {}) }

/* ---- the Inputs page ---- */
const WIN = '[data-testid="win-inputedit"]'
async function toInputs(p) { await p.evaluate(() => window.go('inputs')); await sleep(1200) }
async function toList(p) {
  await toInputs(p)
  if (await p.locator('#inMemberMode[aria-pressed="false"], #inMemberMode[aria-selected="false"]').count()) { await press(p, '#inMemberMode'); await sleep(500) }
  if (await p.locator('#inListBtn[aria-pressed="false"]').count()) { await press(p, '#inListBtn'); await sleep(600) }
  if (await p.locator('#inRangeBtn:visible').count()) {
    if (!(await p.locator('#inRangePop:visible').count())) await press(p, '#inRangeBtn')
    await sleep(300)
    if (await p.locator('#inRangeAll:visible').count()) { await press(p, '#inRangeAll'); await sleep(400) }
    await p.keyboard.press('Escape').catch(() => {}); await sleep(200)
  }
}
/* the List's line holding these words: the desktop table's row, or the phone's card */
const lineSel = word => PHONE ? `.icard:has-text("${word}")` : `#inBody tr:has-text("${word}")`
async function openInput(p, word) {
  await toList(p)
  const line = p.locator(PHONE ? '.icard' : '#inBody tr').filter({ hasText: word }).first()
  await line.scrollIntoViewIfNeeded()
  if (PHONE) await press(p, line.locator('.icard-open').first())
  else {
    const nameBtn = line.locator('td').first().locator('button').first()
    if (await nameBtn.count()) await press(p, nameBtn); else await press(p, line.locator('td').first())
  }
  await p.locator(WIN).waitFor({ timeout: 8000 })
  await sleep(500)
}
async function attachInWindow(p, files) {
  await p.locator(`${WIN} .docfield input[type=file]`).first().setInputFiles(files)
  await sleep(600)
}
async function saveWindow(p) {
  await press(p, '#inpEditSave'); await sleep(700)
  /* an OIL question or a confirm may follow a save — answered "no" where it asks */
  for (const s of ['[data-testid="oilconf"] [data-testid="oil-no"]', '[data-testid="oilconf"] [data-testid="oil-none"]']) if (await p.locator(s + ':visible').count()) { await press(p, s); await sleep(400) }
  if (await p.locator(`${WIN}:visible`).count()) {
    const err = await p.evaluate(w => (document.querySelector(w)?.textContent || '').slice(0, 200), WIN)
    console.log('  window still open after Save:', err)
    await p.keyboard.press('Escape'); await sleep(300)
  }
}

/* ---- the war ---- */
async function openDecember(p) {
  await press(p, '[data-testid="open-chip"]'); await p.waitForSelector('[data-testid="open-dates"]')
  if ((await p.locator('[data-testid="od-month-2026-12"]').getAttribute('aria-pressed')) !== 'true') { await press(p, '[data-testid="od-month-2026-12"]'); await sleep(500) }
  await press(p, '[data-testid="open-dates-close"]'); await sleep(400)
}
async function bid(p, who, iso, code, approve, files) {
  await tap(p, who, iso)
  const sw = p.locator('[data-testid="bid-approve-tick"]').first()
  if (approve != null && await sw.count()) { const on = (await sw.getAttribute('aria-checked')) === 'true' || (await sw.getAttribute('aria-pressed')) === 'true'; if (on !== approve) { await press(p, sw); await sleep(250) } }
  if (files) { await p.locator('[data-testid="bid-picker"] .docfield input[type=file]').first().setInputFiles(files); await sleep(600) }
  await press(p, `[data-testid="bid-picker"] [data-testid="bid-${code}"]`); await sleep(900); await closeAll(p)
}
async function giveOil(p, who, iso) {
  await tap(p, who, iso); await press(p, '[data-testid="bid-oil"]'); await sleep(300); await press(p, '[data-testid="oil-pick-fo"]'); await sleep(200)
  if (await p.locator('[data-testid="oil-why"]:visible').count()) await p.fill('[data-testid="oil-why"]', 'Weekend det')
  await press(p, '[data-testid="oil-give"]'); await sleep(600); await closeAll(p)
}
const WARWIN = ['bid-picker', 'raptor-sheet', 'daylist-sheet', 'remarks-sheet', 'closed-sheet', 'award-sheet'].map(t => `[data-testid="${t}"]`)
async function openWarWin(p) { return p.evaluate(ws => ws.find(s => { const e = document.querySelector(s); return e && e.getBoundingClientRect().width > 0 }) || null, WARWIN) }

/* ---- the dates ---- */
/* remarks unique to these drawings (the demo already holds a "Dental appt"); days apart, so no two leaves join into one */
const D = {
  inLong: { d: 'Dec 7', rmk: 'Kilo one file' }, inThree: { d: 'Dec 9', rmk: 'Lima three files' },
  amLong: { d: 'Dec 11', rmk: 'Mike one file' }, amThree: { d: 'Dec 15', rmk: 'November three files' },
  medLong: { rmk: 'Oscar one file', who: CUT }, medThree: { rmk: 'Papa three files', who: DASH },
  dlInLong: { d: 'Dec 29', rmk: 'Quebec one file' }, dlInThree: { d: 'Dec 31', rmk: 'Romeo three files' },
}
/* the war's own days */
const W = { cutLong: '2026-12-21', cutThree: '2026-12-23', ranLong: '2026-12-14', ranThree: '2026-12-16', ranBidLong: '2026-12-21', ranBidThree: '2026-12-23', dlBidThree: '2026-12-28', dlBidLong: '2026-12-30' }
/* a line whose words hold `word`, among `base`'s elements: tagged so a plain selector reaches it */
async function tagLine(p, base, word, tag) {
  return p.evaluate(([base, word, tag]) => {
    document.querySelectorAll(`[data-shoot="${tag}"]`).forEach(e => e.removeAttribute('data-shoot'))
    const e = [...document.querySelectorAll(base)].find(x => x.getBoundingClientRect().width > 0 && x.textContent.includes(word))
    if (e) e.setAttribute('data-shoot', tag)
    return !!e
  }, [base, word, tag])
}
const iso = d => `2026-12-${String(+d.split(' ')[1]).padStart(2, '0')}`

async function setup(ctx) {
  const p = await ctx.newPage(); CUR = p; p.setDefaultTimeout(10000)
  await signIn(p, 'ad', 'a'); await style(p)
  PNG = await p.screenshot({ clip: { x: 0, y: 0, width: PHONE ? 400 : 600, height: PHONE ? 520 : 780 }, type: 'png' })
  makeFiles()
  await toWar(p)
  await step('setup: December open', () => openDecember(p))
  /* the day's list days first: an OIL award on the day, then a bid or an Inputs-page leave beside it */
  await step('setup: OIL awards 28-31 Dec', async () => { for (const d of ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31']) await giveOil(p, CUT, d) })
  await step('setup: pending bids with files beside the awards', async () => {
    await bid(p, CUT, W.dlBidThree, 'LL', false, F.three)
    await bid(p, CUT, W.dlBidLong, 'LL', false, F.long)
  })
  await step('setup: approved leave placed on the war with files', async () => {
    await bid(p, CUT, W.cutLong, 'LL', true, F.long)
    await bid(p, CUT, W.cutThree, 'LL', true, F.three)
    await bid(p, RAN, W.ranLong, 'LL', true, F.long)
    await bid(p, RAN, W.ranThree, 'LL', true, F.three)
  })
  /* the Medical page counts from the schedule's own today: the medicals are filed over it */
  await step('setup: the Medical page\'s today', async () => {
    await toInputs(p); await press(p, '#inMedBtn'); await sleep(900)
    const t = await p.evaluate(() => [...document.querySelectorAll('button')].map(b => b.textContent).find(s => /as of/.test(s)) || '')
    const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const m = t.match(/(\d{1,2})\s+([A-Z][a-z]{2})/) || t.match(/([A-Z][a-z]{2})\s+(\d{1,2})/)
    let day = 13, mon = 'Jul'
    if (m) { if (/^\d/.test(m[1])) { day = +m[1]; mon = m[2] } else { mon = m[1]; day = +m[2] } }
    console.log('  medical page says:', t.trim(), '→', mon, day)
    D.medLong.d = D.medThree.d = `${mon} ${day}`
    D.medLong.end = D.medThree.end = `${mon} ${Math.min(28, day + 2)}`
    await toWar(p)
  })
  /* the Inputs page's entries, filed, then their files attached in each entry's own window */
  await step('setup: entries filed', async () => {
    const f = o => p.evaluate(o => window.fileInput(o), o)
    for (const k of ['inLong', 'inThree', 'dlInLong', 'dlInThree']) await f({ person: CUT, date: D[k].d, yr: 2026, type: 'LL', remarks: D[k].rmk, allday: true })
    for (const k of ['amLong', 'amThree']) await f({ person: CUT, date: D[k].d, yr: 2026, type: 'LL', remarks: D[k].rmk, allday: false, half: 'am', s: 0, e: 720 })
    for (const k of ['medLong', 'medThree']) await f({ person: D[k].who, date: D[k].d, endDate: D[k].end, yr: 2026, type: 'ATT C', remarks: D[k].rmk, allday: true })
    await sleep(800)
  })
  for (const [k, files] of [['inLong', F.long], ['inThree', F.three], ['amLong', F.long], ['amThree', F.three], ['dlInLong', F.long], ['dlInThree', F.three], ['medLong', F.mlong], ['medThree', F.mthree]]) {
    await step(`setup: attach to "${D[k].rmk}"`, async () => { await openInput(p, D[k].rmk); await attachInWindow(p, files); await saveWindow(p) })
  }
  await sleep(1000); await p.close()
  /* the member places two bids of his own, with files, for Approvals */
  const m = await ctx.newPage(); CUR = m; m.setDefaultTimeout(10000)
  await signIn(m, 'us', 'us'); await style(m); await toWar(m)
  await step('setup: Ranger bids 21, 22 Dec with files', async () => {
    await bid(m, RAN, W.ranBidLong, 'LL', null, F.long)
    await bid(m, RAN, W.ranBidThree, 'LL', null, F.three)
  })
  await sleep(1000); await m.close()
}

/* ---- the pictures ---- */
async function shootAdmin(ctx) {
  const p = await ctx.newPage(); CUR = p; p.setDefaultTimeout(10000)
  await signIn(p, 'ad', 'a'); await style(p)

  /* 1 — the input's own window */
  for (const [c, k] of [['long', 'inLong'], ['three', 'inThree']]) await step(`01 inputs window ${c}`, async () => {
    await openInput(p, D[k].rmk)
    await p.evaluate(w => document.querySelector(`${w} .docfield`)?.scrollIntoView({ block: 'center' }), WIN); await sleep(300)
    await mark(p, [[`${WIN} .docfield`, '1'], [`${WIN} [data-testid="inped-docview"]`, '2']])
    await measure(p, `01-${c}`, WIN)
    await clip(p, `01-inputs-window-${c}`, [`${WIN} .inped-f:has(.docfield)`, `${WIN} .airpop-head`], { pad: 10 })
    await clip(p, `01b-inputs-window-foot-${c}`, [`${WIN} .docfield`, `${WIN} .airpop-foot`], { pad: 10 })
    await p.keyboard.press('Escape'); await sleep(300)
  })
  /* 4b — a medical entry's own window */
  for (const [c, k] of [['long', 'medLong'], ['three', 'medThree']]) await step(`04b medical window ${c}`, async () => {
    await openInput(p, D[k].rmk)
    await p.evaluate(w => document.querySelector(`${w} .docfield`)?.scrollIntoView({ block: 'center' }), WIN); await sleep(300)
    await mark(p, [[`${WIN} .docfield`, '1']])
    await measure(p, `04b-${c}`, WIN)
    await clip(p, `04b-medical-window-${c}`, [`${WIN} .inped-f:has(.docfield)`, `${WIN} .airpop-head`], { pad: 10 })
    await p.keyboard.press('Escape'); await sleep(300)
  })
  /* 2 — the List */
  await step('02 list', async () => {
    await toList(p)
    for (const [c, k] of [['long', 'inLong'], ['three', 'inThree']]) {
      const sel = '[data-shoot="L"]'
      await p.locator(lineSel(D[k].rmk)).first().scrollIntoViewIfNeeded(); await sleep(300)
      if (!(await tagLine(p, PHONE ? '.icard' : '#inBody tr', D[k].rmk, 'L'))) { note(`02-${c}`, 'line not found'); continue }
      await mark(p, [[`${sel} ${PHONE ? '.icard-doc' : '.rclip'}`, '1']])
      await measure(p, `02-${c}`, sel)
      await clip(p, `02-inputs-list-${c}`, [sel], { pad: 8 })
    }
    await mark(p, [])
    /* the medical lines too: the List carries them */
    for (const [c, k] of [['long', 'medLong'], ['three', 'medThree']]) {
      const sel = '[data-shoot="L"]'
      if (!(await p.locator(lineSel(D[k].rmk)).count())) { note(`02m-${c}`, 'medical line not on the List'); continue }
      await p.locator(lineSel(D[k].rmk)).first().scrollIntoViewIfNeeded(); await sleep(300)
      await tagLine(p, PHONE ? '.icard' : '#inBody tr', D[k].rmk, 'L')
      await mark(p, [[`${sel} ${PHONE ? '.icard-doc' : '.rclip'}`, '1']])
      await measure(p, `02m-${c}`, sel)
      await clip(p, `02m-inputs-list-medical-${c}`, [sel], { pad: 8 })
    }
    await mark(p, [])
  })
  /* 9 — the viewer, from the List's paperclip */
  for (const [c, k] of [['long', 'inLong'], ['three', 'inThree']]) await step(`09 viewer ${c}`, async () => {
    await toList(p)
    const sel = lineSel(D[k].rmk)
    await p.locator(`${sel} ${PHONE ? '.icard-doc' : '.rclip'}`).first().scrollIntoViewIfNeeded()
    await press(p, `${sel} ${PHONE ? '.icard-doc' : '.rclip'}`); await sleep(800)
    const v = await viewerFacts(p); note(`09-${c}`, 'viewer: ' + JSON.stringify(v))
    await mark(p, [['#docViewTitle', '1'], ['.docview-sub', '2'], ['.docview-nav', '3']])
    await measure(p, `09-${c}`, '#docViewPop .docviewbox')
    await clip(p, `09-viewer-${c}`, ['#docViewPop .docviewbox'], { pad: 6 })
    if (c === 'three') {
      await press(p, '#docViewNext'); await sleep(600)
      note('09-three-next', 'after the next arrow: ' + JSON.stringify(await viewerFacts(p)))
      await mark(p, [['#docViewTitle', '1'], ['.docview-sub', '2'], ['.docview-nav', '3']])
      await clip(p, `09-viewer-three-page2`, ['#docViewPop .docviewbox'], { pad: 6 })
    }
    await mark(p, []); await closeViewer(p)
  })
  /* 3 — the calendar: the month, then the opened day's cards */
  await step('03 calendar', async () => {
    await toInputs(p)
    if (await p.locator('#inCalBtn[aria-pressed="false"]').count()) { await press(p, '#inCalBtn'); await sleep(700) }
    for (let i = 0; i < 12; i++) {
      if (await p.locator('#inpCal [data-icday="2026-12-14"]').count()) break
      const nx = p.locator('#icNext').first()
      if (!(await nx.count())) break
      await press(p, nx); await sleep(400)
    }
    for (const [c, k] of [['long', 'inLong'], ['three', 'inThree']]) {
      const cell = `#inpCal [data-icday="${iso(D[k].d)}"]`
      await p.locator(cell).first().scrollIntoViewIfNeeded(); await sleep(300)
      await mark(p, [[cell, '1']])
      await measure(p, `03-month-${c}`, cell)
      await clip(p, `03-inputs-calendar-month-${c}`, [cell], { pad: PHONE ? 40 : 60 })
      await mark(p, [])
      const c0 = p.locator(cell).first()
      await mark(p, []); await sleep(200)
      if (PHONE) await c0.tap({ position: { x: 8, y: 8 }, force: true }); else await c0.click({ position: { x: 8, y: 8 }, force: true })
      await p.locator('[data-testid="win-inputsday"]').waitFor({ timeout: 6000 }); await sleep(500)
      const card = '[data-shoot="C"]'
      if (!(await tagLine(p, '[data-testid="win-inputsday"] [data-testid^="idy-row-"]', D[k].rmk, 'C'))) note(`03-day-${c}`, 'card not found in the opened day')
      await mark(p, [[`${card} .icard-doc`, '1']])
      await measure(p, `03-day-${c}`, card)
      await clip(p, `03-inputs-calendar-day-${c}`, [card, '[data-testid="win-inputsday"] .airpop-head'], { pad: 8 })
      await press(p, `${card} .icard-doc`); await sleep(600)
      note(`03-day-${c}`, 'card paperclip opens: ' + JSON.stringify(await viewerFacts(p)))
      await closeViewer(p); await mark(p, [])
      for (let i = 0; i < 3 && await p.locator('[data-testid="win-inputsday"]:visible').count(); i++) {
        const x = p.locator('[data-testid="win-inputsday"] .airpop-head .x, [data-testid="win-inputsday"] [aria-label="Close"]').first()
        if (await x.count()) await press(p, x); else await p.keyboard.press('Escape')
        await sleep(400)
      }
    }
  })
  /* 4 — the Medical page's cards */
  await step('04 medical page', async () => {
    await toInputs(p)
    await press(p, '#inMedBtn'); await sleep(1000)
    for (const [c, k] of [['long', 'medLong'], ['three', 'medThree']]) {
      const card = '[data-shoot="M"]'
      const who = D[k].who === CUT ? 'Cutter' : 'Dash'
      if (!(await tagLine(p, '.medcard', who, 'M'))) { note(`04-${c}`, 'no medical card with ' + D[k].rmk + ' — cards say: ' + (await p.evaluate(() => [...document.querySelectorAll('.medcard')].map(e => e.textContent.trim().slice(0, 50)).join(' | ')))); continue }
      await p.locator(card).first().scrollIntoViewIfNeeded(); await sleep(300)
      await mark(p, [[`${card} .medcard-docs`, '1']])
      await measure(p, `04-${c}`, card)
      await clip(p, `04-medical-card-${c}`, [card], { pad: 10 })
      await mark(p, [])
      /* unmarked too: the mark's number sits over the card's small drawing and count */
      await clip(p, `04-medical-card-${c}-plain`, [card], { pad: 10 })
      await press(p, card); await sleep(700)
      note(`04-${c}`, 'card tap opens: ' + JSON.stringify(await viewerFacts(p)))
      if (c === 'three') { await mark(p, [['#docViewTitle', '1'], ['.docview-nav', '2']]); await clip(p, '09-viewer-from-medical-three', ['#docViewPop .docviewbox'], { pad: 6 }); await mark(p, []) }
      await closeViewer(p)
    }
  })

  /* 5 — the Leave War's window, the admin on Cutter's row */
  await toWar(p)
  const warShot = async (name, who, day, marks) => {
    await tap(p, who, day)
    const w = await openWarWin(p)
    note(name, 'window: ' + w)
    if (!w) return
    await p.evaluate(w => { const e = document.querySelector(`${w} .docfield, ${w} .docchip`); e && e.scrollIntoView({ block: 'center' }) }, w); await sleep(300)
    await mark(p, marks.map(([s, t]) => [`${w} ${s}`, t]))
    await measure(p, name, w)
    await clip(p, name, [w], { pad: 8 })
    await mark(p, []); await closeAll(p)
  }
  const HELD = [['.bp-heldline', '1'], ['[data-testid="raptor-docs"]', '1'], ['.bp-doc', '2']]
  for (const [c, k] of [['long', 'inLong'], ['three', 'inThree']]) await step(`05a war inputs leave ${c}`, () => warShot(`05a-war-inputs-leave-${c}`, CUT, iso(D[k].d), HELD))
  for (const [c, k] of [['long', 'amLong'], ['three', 'amThree']]) await step(`05b war half-day held ${c}`, () => warShot(`05b-war-halfday-held-${c}`, CUT, iso(D[k].d), HELD))
  for (const [c, d] of [['long', W.cutLong], ['three', W.cutThree]]) await step(`05c war approved placed ${c}`, () => warShot(`05c-war-approved-admin-${c}`, CUT, d, [['.bp-doc', '1']]))
  /* 6 — the day's list */
  for (const [c, d] of [['long', W.dlBidLong], ['three', W.dlBidThree]]) await step(`06a daylist bid ${c}`, () => warShot(`06a-war-daylist-bid-${c}`, CUT, d, [['.bp-doc', '1']]))
  for (const [c, k] of [['long', 'dlInLong'], ['three', 'dlInThree']]) await step(`06b daylist input ${c}`, () => warShot(`06b-war-daylist-input-${c}`, CUT, iso(D[k].d), [['.dl-ro', '1'], ['.bp-doc', '1']]))
  /* 7 — Approvals */
  await step('07 approvals', async () => {
    await press(p, '[data-testid="lw-tab-approvals"]'); await sleep(1200)
    const lines = `[data-testid="appr-line-${RAN}"]`
    const n = await p.locator(lines).count()
    note('07', `${n} lines for Ranger`)
    const ids = await p.evaluate(s => [...document.querySelectorAll(s)].map(e => e.textContent.trim().slice(0, 80)), lines)
    console.log('  lines:', ids)
    for (let i = 0; i < n; i++) {
      const line = p.locator(lines).nth(i)
      const label = await line.locator('.appr-clip').getAttribute('aria-label').catch(() => null)
      const c = /3 documents/.test(label || '') ? 'three' : label ? 'long' : 'none'
      if (c === 'none') continue
      await line.scrollIntoViewIfNeeded()
      await p.evaluate(([s, i]) => document.querySelectorAll(s)[i].setAttribute('data-shoot', '1'), [lines, i])
      await mark(p, [['[data-shoot="1"] .appr-clip', '1']])
      await measure(p, `07-${c}`, '[data-shoot="1"]')
      await clip(p, `07-war-approvals-${c}`, ['[data-shoot="1"]'], { pad: 8 })
      await mark(p, [])
      if (c !== 'none') { await press(p, line.locator('.appr-clip')); await sleep(700); note(`07-${c}`, 'clip opens: ' + JSON.stringify(await viewerFacts(p))); if (c === 'three') { await mark(p, [['#docViewTitle', '1'], ['.docview-sub', '2'], ['.docview-nav', '3']]); await clip(p, '09-viewer-from-approvals-three', ['#docViewPop .docviewbox'], { pad: 6 }); await mark(p, []) } await closeViewer(p) }
      await p.evaluate(() => document.querySelectorAll('[data-shoot]').forEach(e => e.removeAttribute('data-shoot')))
    }
    await press(p, '[data-testid="lw-tab-grid"]'); await sleep(800)
  })
  /* 8 — Cutter's person window (a tap on his name) */
  await step('08 person window (admin, Cutter)', async () => {
    await reach(p, CUT, '2026-12-21')
    const nameBtn = p.locator(`tr:has([data-testid="cell-${CUT}-2026-12-21"]) .whoedit, tr:has([data-testid="cell-${CUT}-2026-12-21"]) td.who button`).first()
    if (await nameBtn.count()) await press(p, nameBtn); else await p.evaluate(id => window.lwAsk?.({ kind: 'person', id }), CUT)
    await p.locator('[data-testid="pw-list"]').waitFor({ timeout: 6000 }); await sleep(600)
    await shootPersonList(p, '08-war-person-window-admin')
    await closeAll(p); await p.locator('[data-testid="pw-close"]:visible').first().click().catch(() => {})
  })
  await p.close()
}
async function shootPersonList(p, name) {
  const lines = await p.evaluate(() => [...document.querySelectorAll('[data-testid^="pw-line-"]')].map(e => ({ id: e.getAttribute('data-testid'), t: e.textContent.trim().slice(0, 80), clip: e.querySelector('.m5-clip')?.getAttribute('aria-label') || '' })))
  console.log('  lines:', JSON.stringify(lines))
  for (const l of lines.filter(l => l.clip)) {
    const c = /\d documents/.test(l.clip) ? 'three' : 'long'
    const sel = `[data-testid="${l.id}"]`
    await p.locator(sel).scrollIntoViewIfNeeded(); await sleep(300)
    await mark(p, [[`${sel} .m5-clip`, '1']])
    await measure(p, `${name}-${c}-${l.id}`, sel)
    await clip(p, `${name}-${c}-${l.id.replace('pw-line-', '')}`, [sel], { pad: 8, vpad: 4 })
    await mark(p, [])
  }
  await clip(p, `${name}-whole`, ['[data-testid="pw-list"]'], { pad: 8 })
  const first = lines.find(l => /\d documents/.test(l.clip))
  if (first) {
    await press(p, `[data-testid="${first.id}"] .m5-clip`); await sleep(700)
    note(name, 'clip opens: ' + JSON.stringify(await viewerFacts(p)))
    await closeViewer(p)
  }
}
async function shootMember(ctx) {
  const m = await ctx.newPage(); CUR = m; m.setDefaultTimeout(10000)
  await signIn(m, 'us', 'us'); await style(m); await toWar(m)
  const warShot = async (name, who, day, marks) => {
    await tap(m, who, day)
    const w = await openWarWin(m)
    note(name, 'window: ' + w)
    if (!w) {
      /* nothing opened: the cell itself, and what the screen shows around it */
      const cs = `[data-testid="cell-${who}-${day}"]`
      await mark(m, [[cs, '1']]); await clip(m, name + '-nothing-opens', [cs], { pad: PHONE ? 60 : 90 }); await mark(m, [])
      note(name, 'popups visible: ' + await m.evaluate(() => [...document.querySelectorAll('[role="dialog"], .sheet, .bidsheet, [data-testid$="-sheet"]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.getAttribute('data-testid') || e.className).join(',')))
      return
    }
    await m.evaluate(w => { const e = document.querySelector(`${w} .docfield, ${w} .docchip`); e && e.scrollIntoView({ block: 'center' }) }, w); await sleep(300)
    await mark(m, marks.map(([s, t]) => [`${w} ${s}`, t]))
    await measure(m, name, w)
    await clip(m, name, [w], { pad: 8 })
    await mark(m, []); await closeAll(m)
  }
  for (const [c, d] of [['long', W.ranLong], ['three', W.ranThree]]) await step(`05d member own approved ${c}`, () => warShot(`05d-war-approved-member-own-${c}`, RAN, d, [['.docfield', '1']]))
  for (const [c, d] of [['long', W.ranBidLong], ['three', W.ranBidThree]]) await step(`05e member own pending ${c}`, () => warShot(`05e-war-pending-member-own-${c}`, RAN, d, [['.bp-doc', '1']]))
  for (const [c, k] of [['long', 'inLong'], ['three', 'inThree']]) await step(`05f member sees Cutter inputs leave ${c}`, () => warShot(`05f-war-other-mans-leave-member-${c}`, CUT, iso(D[k].d), [['[data-testid="raptor-docs"]', '1'], ['.bp-heldline', '1']]))
  for (const [c, d] of [['long', W.cutLong], ['three', W.cutThree]]) await step(`05g member sees Cutter war leave ${c}`, () => warShot(`05g-war-other-mans-warleave-member-${c}`, CUT, d, [['[data-testid="raptor-docs"]', '1'], ['.docfield', '1'], ['.docchip', '1']]))
  await step('08 my leave (member)', async () => {
    await press(m, '[data-testid="my-leave"]'); await m.locator('[data-testid="pw-list"]').waitFor({ timeout: 6000 }); await sleep(600)
    await shootPersonList(m, '08-war-my-leave-member')
  })
  await m.close()
}

/* 3 Dec 26, chat 243 — his "Yes, draw it": the Inputs page's own window with the one button (D3126, D3127, D3135) and, by
   Q4, no paperclip beside Delete; today's window beside it; and a member's look-only view of the same input. `--only inwin`
   runs this alone, with its own small setup (one leave, three files) and no war. D1EMPTY=1 draws the no-file state. */
async function shotWin(p, file) {
  await sleep(350)
  const box = await p.evaluate(w => {
    const o = document.querySelector(w); const e = (o && o.querySelector('.airpop-box')) || o
    const tags = [...document.querySelectorAll('.cd-tag')].map(t => t.getBoundingClientRect())
    const rs = [e.getBoundingClientRect(), ...tags]
    const x = Math.max(0, Math.min(...rs.map(r => r.left)) - 8), y = Math.max(0, Math.min(...rs.map(r => r.top)) - 8)
    return { x, y, width: Math.min(innerWidth, Math.max(...rs.map(r => r.right)) + 8) - x, height: Math.min(innerHeight, Math.max(...rs.map(r => r.bottom)) + 8) - y }
  }, WIN)
  const f = `${file}${process.env.D1EMPTY ? '-empty' : ''}-${DEV}.png`
  await p.screenshot({ path: path.join(IMG, f), clip: box }); pics.push(f)
  console.log('  picture', f, Math.round(box.width) + 'x' + Math.round(box.height))
}
async function shootInWin(ctx) {
  const p = await ctx.newPage(); CUR = p; p.setDefaultTimeout(10000)
  await signIn(p, 'ad', 'a'); await style(p)
  PNG = await p.screenshot({ clip: { x: 0, y: 0, width: PHONE ? 400 : 600, height: PHONE ? 520 : 780 }, type: 'png' })
  makeFiles()
  const k = 'inThree'
  await step('inwin setup', async () => {
    await p.evaluate(o => window.fileInput(o), { person: CUT, date: D[k].d, yr: 2026, type: 'LL', remarks: D[k].rmk, allday: true }); await sleep(800)
    await openInput(p, D[k].rmk); await attachInWindow(p, F.three); await saveWindow(p)
  })
  await step('inwin admin', async () => {
    await openInput(p, D[k].rmk)
    if (!process.env.D1EMPTY) {
      await mark(p, [[`${WIN} .inped-f:has(.docfield)`, '1'], [`${WIN} [data-testid="inped-docview"]`, '2']], { raw: true })
      await shotWin(p, 'inwin-today')
    }
    await mark(p, [], { raw: true })
    await p.evaluate(() => document.body.classList.add('d1-q4'))
    await propose(p)
    await mark(p, [[`${WIN} .d1-btn`, '1'], [`${WIN} .airpop-foot`, '2']], { raw: true })
    await measure(p, 'inwin-new', WIN)
    await shotWin(p, 'inwin-new')
    await mark(p, [], { raw: true })
    await p.keyboard.press('Escape'); await sleep(300)
  })
  await p.close()
  const m = await ctx.newPage(); CUR = m; m.setDefaultTimeout(10000)
  await signIn(m, 'us', 'us'); await style(m)
  await step('inwin member look-only', async () => {
    await openInput(m, D[k].rmk)
    await m.evaluate(() => document.body.classList.add('d1-q4'))
    await propose(m)
    await mark(m, [[`${WIN} .d1-btn`, '1']], { raw: true })
    await shotWin(m, 'inwin-member')
    await mark(m, [], { raw: true })
  })
  await m.close()
}

const browser = await PW.chromium.launch()
const ctx = await browser.newContext(PHONE
  ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }
  : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
const errs = []
ctx.on('page', pg => { pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message)) })
try {
  if (ONLY && ONLY.length === 1 && ONLY[0] === 'inwin') await shootInWin(ctx)
  else {
    await setup(ctx)
    if (want('admin')) await shootAdmin(ctx)
    if (want('member')) await shootMember(ctx)
  }
  console.log('\nDONE')
} catch (e) { console.log('FAILED', String(e.message || e).split('\n')[0]) }
finally {
  writeFileSync(path.join(IMG, `facts-${DEV}.json`), JSON.stringify({ pics, notes, facts, errs }, null, 1))
  console.log('pictures:', pics.length, '| errors:', errs.length, errs.slice(0, 6))
  await browser.close()
}
