// 3 Dec 26, chat 243 — his "update the mockups … assuming we are going with the G idea … from each page, u give me a picture,
// then the next picture etc. and how does the previous / next look like, who does it step across? use demo data with a few
// people". G (Fable's answer of chat 242, fable-solution-242.md) drawn into the REAL app, step by step, from each place the
// file window opens: the app does every tap (the paperclips, the file arrows, Edit input, a real removal and Save); before each
// picture G's foot, title and the one Document button are drawn beside the app's own parts (which are hidden, never rewritten).
// Nothing under raptor-port/src changes. Pictures to img-flow/. Run from raptor-port/, one size a process:
//   node docs/mock/2026-12-02-documents-everywhere/draw-flow.mjs --size p|d --url http://localhost:4243/ [--only f1,f3,…]
process.env.RC_LIB = '1'
import path from 'node:path'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const HERE = path.dirname(fileURLToPath(import.meta.url))
const R = await import('../2026-11-27-war-window-states/rollcall-today.mjs')
const { PW, PHONE, sleep, press, tap, closeAll, signIn, toWar, CUT, RAN, DIESEL } = R
const GHOST = 'riddler', DASH = 'spaceman'
const IMG = path.join(HERE, 'img-flow')
mkdirSync(IMG, { recursive: true })
const DEV = PHONE ? 'phone' : 'desktop'
const ONLY = (i => i > 0 ? process.argv[i + 1].split(',') : null)(process.argv.indexOf('--only'))
const want = k => !ONLY || ONLY.includes(k)

const CSS = `
.cd-tag{position:fixed;z-index:99999;font:700 12px/18px system-ui,sans-serif;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#FFD60A;color:#000;text-align:center;box-sizing:border-box;pointer-events:none}
.cd-tag.skip{background:#8a939e;color:#000}
.cd-mark{outline:2px dashed #FFD60A !important;outline-offset:2px;border-radius:6px}
*{scroll-behavior:auto !important}
.vf-gone{display:none !important}
.vn-title{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}
.vn-box{display:inline-flex;align-items:center;justify-content:center;height:22px;min-width:34px;padding:0 4px;border-radius:4px;box-sizing:border-box;font-size:11px;font-weight:700;background:rgba(var(--h),var(--fill));color:var(--bx-ink);box-shadow:inset 0 0 0 1px rgba(var(--h),.85)}
.vn-box.k-ll{--h:var(--k-ll);--bx-ink:var(--k-ll-ink);--fill:var(--k-ll-fill)}
.vn-box.k-med{--h:var(--k-med);--bx-ink:var(--k-med-ink);--fill:var(--k-med-fill)}
.g-row{display:flex;justify-content:space-between;align-items:center;flex:1 1 100%}
.g-foot{display:flex;flex-direction:column;gap:10px;width:100%;position:relative}
.g-foot.g-desk{flex-direction:row;justify-content:space-between;align-items:center}
.g-count{font-size:13px;color:var(--ink-2);white-space:nowrap;font-variant-numeric:tabular-nums;text-align:center;min-width:8.5em}
.g-mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:8px;align-items:center}
.g-right{display:flex;gap:8px}
.g-card{position:fixed;z-index:5;background:#1e252e;border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:10px;box-shadow:0 8px 24px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:8px}
.g-card p{margin:0;font-size:13px;color:var(--ink,#e8edf2);white-space:nowrap}
.g-card .g-btns{display:flex;gap:8px}
.g-card::after{content:"";position:absolute;bottom:-6px;left:var(--pt,40px);width:10px;height:10px;background:#1e252e;border-right:1px solid rgba(255,255,255,.14);border-bottom:1px solid rgba(255,255,255,.14);transform:rotate(45deg)}
/* the one Document button (D3126, D3127, D3135), as draw-one.mjs VARIANT=clip draws it; Q4: no paperclip beside Delete */
[data-testid="inped-docview"]{display:none !important}
/* chat 245 — the critique's P1 (critique-243.md): ONE height for the whole visit, so Next never moves. The window takes the
   box's own most (80% of the screen) every time; the file area takes the slack, the file fitted inside it; the lines above
   it keep their places even when empty: the line under the title one line, "Placed by" one line, the "‹ 1 of 3 ›" row's
   place kept with a single file */
#docViewPop .docviewbox{height:80vh;max-height:80vh;display:flex;flex-direction:column;overflow:hidden}
#docViewPop .airpop-head,#docViewPop .airpop-foot{flex:0 0 auto}
#docViewPop .docview-body{flex:1 1 auto;min-height:0;overflow:hidden}
#docViewPop .docview-sub,#docViewPop .docview-placed{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:0 0 auto}
#docViewPop .docview-sub{min-height:16px;line-height:16px}
#docViewPop .docview-placed{height:15px;line-height:15px}
#docViewPop .docview-nav{flex:0 0 auto;height:var(--g-nav-h,30px)}
#docViewPop .docview-img,#docViewPop .docview-frame,#docViewPop .docview-none{flex:1 1 0;min-height:0;max-height:none;height:auto;width:100%;box-sizing:border-box}
#docViewPop .docview-img{object-fit:contain}
#docViewPop .docview-none{display:flex;align-items:center;justify-content:center;border:1px dashed var(--edge);border-radius:10px}
#docViewPop .docview-body:not(:has(.docview-placed)) > .vn-sub{margin-bottom:33px}
#docViewPop .docview-body:not(:has(.docview-nav)) > :is(.docview-img,.docview-frame,.docview-none){margin-top:calc(var(--g-nav-h,30px) + 10px)}
.d1-btn{justify-content:center;flex:0 0 auto !important;white-space:nowrap;height:30px;min-height:30px;padding-top:0;padding-bottom:0;box-sizing:border-box;align-self:flex-start}
.inped-rmk .d1-btn{margin-left:8px}
.bp-words{align-items:flex-start !important;flex-wrap:nowrap !important}
.bp-words .bp-rmk{display:flex !important;flex:1 1 auto !important;min-width:0;align-items:flex-start;gap:8px}
.bp-words .bp-rmk textarea{min-width:0 !important;max-width:none !important}
.bp-words .bp-doc{flex:0 0 auto !important;margin-left:auto;align-self:flex-start}
`
async function style(p) { await p.addStyleTag({ content: CSS }) }

/* each sample file says on its face what it is and whose, so a step between files shows (a blank page did not) */
const pdf = (a, b) => {
  const s = `BT /F1 20 Tf 28 340 Td (${a}) Tj 0 -30 Td /F1 14 Tf (${b}) Tj 0 -24 Td (Sample file for the drawing) Tj ET`
  return Buffer.from(`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 400]/Resources<</Font<</F1 5 0 R>>>>/Contents 4 0 R>>endobj\n4 0 obj<</Length ${s.length}>>stream\n${s}\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF`)
}
const IMGS = {}
/* every sample a picture: the drawing's browser shows a PDF as a blank page */
async function slip(ctx, head, who, tint) {
  const key = head + '|' + who
  if (IMGS[key]) return IMGS[key]
  const q = await ctx.newPage(); await q.setViewportSize({ width: 300, height: 400 })
  await q.setContent(`<body style="margin:0;background:${tint};font:16px Georgia,serif;color:#222;height:400px"><div style="padding:28px"><div style="font:700 22px sans-serif">${head}</div><div style="margin-top:12px;font-size:18px">${who}</div><div style="margin-top:8px;color:#666">Sample file for the drawing</div><div style="margin-top:30px;border-top:1px dashed #999"></div><div style="margin-top:14px;height:8px;background:#ddd;width:80%"></div><div style="margin-top:10px;height:8px;background:#ddd;width:65%"></div><div style="margin-top:10px;height:8px;background:#ddd;width:72%"></div></div></body>`)
  IMGS[key] = await q.screenshot({ type: 'png' }); await q.close(); return IMGS[key]
}
const F = {}
async function makeFiles(ctx) {
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1)
  const KINDS = [['Leave form', '#ffffff'], ['Appointment slip', '#f4f1e8'], ['Medical certificate', '#eef4f8']]
  for (const who of ['Cutter', 'Dash', 'Diesel', 'Ranger']) for (const [h, t] of KINDS) await slip(ctx, h, who, t)
  const I = (name, head, who) => ({ name, mimeType: 'image/png', buffer: IMGS[head + '|' + who] })
  /* n: "dash" or "ranger 23" — the person first */
  const W = n => cap(n.split(' ')[0])
  F.one = n => [I(`Leave form ${n}.jpg`, 'Leave form', W(n))]
  F.two = n => [I(`Leave form ${n}.jpg`, 'Leave form', W(n)), I(`Appointment slip ${n}.jpg`, 'Appointment slip', W(n))]
  F.three = n => [I(`Leave form ${n}.jpg`, 'Leave form', W(n)), I(`Appointment slip ${n}.jpg`, 'Appointment slip', W(n)), I(`MC ${n}.jpg`, 'Medical certificate', W(n))]
}

/* ---- marks and pictures ---- */
async function mark(p, list) {
  return p.evaluate(list => {
    document.querySelectorAll('.cd-tag').forEach(t => t.remove()); document.querySelectorAll('.cd-mark').forEach(e => e.classList.remove('cd-mark'))
    for (const [sel, text, cls] of list) {
      const e = typeof sel === 'string' ? [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0) : null; if (!e) continue
      e.classList.add('cd-mark')
      const r = e.getBoundingClientRect(), t = document.createElement('span'); t.className = 'cd-tag' + (cls ? ' ' + cls : ''); t.textContent = text; document.body.appendChild(t)
      t.style.left = Math.max(2, r.left - 8) + 'px'; t.style.top = Math.max(2, r.top - 8) + 'px'
    }
  }, list)
}
const pics = [], notes = []
const note = (k, s) => { notes.push(`${k}-${DEV}: ${s}`); console.log('  NOTE', k, s) }
/* the union of the selectors' first visible elements (every match where `all`), the tags and the hanging card */
async function shot(p, name, sels, { pad = 8, all = false } = {}) {
  await sleep(400)
  const file = `${name}-${DEV}.png`
  const box = await p.evaluate(([sels, pad, all]) => {
    const vis = x => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
    const els = []
    for (const s of sels) { const m = [...document.querySelectorAll(s)].filter(vis); if (all) els.push(...m); else if (m[0]) els.push(m[0]) }
    els.push(...document.querySelectorAll('.cd-tag, .g-card'))
    if (!els.length) return null
    const rs = els.map(e => e.getBoundingClientRect())
    const x = Math.max(0, Math.min(...rs.map(r => r.left)) - pad), y = Math.max(0, Math.min(...rs.map(r => r.top)) - pad)
    return { x, y, width: Math.min(innerWidth, Math.max(...rs.map(r => r.right)) + pad) - x, height: Math.min(innerHeight, Math.max(...rs.map(r => r.bottom)) + pad) - y }
  }, [[].concat(sels), pad, all])
  if (!box || box.width < 4 || box.height < 4) { note(name, 'NO PICTURE ' + JSON.stringify(sels)); return null }
  await p.screenshot({ path: path.join(IMG, file), clip: box })
  pics.push(file); console.log('  picture', file, Math.round(box.width) + 'x' + Math.round(box.height))
  return file
}
const VIEW = '#docViewPop .docviewbox'
async function step(name, fn) {
  FLOW = name.split(' ')[0]
  console.log(`\n== ${name}`)
  try { await fn() } catch (e) { console.log('  STEP FAILED', name, String(e.message || e).split('\n')[0]); notes.push(`${name}-${DEV}: FAILED ${String(e.message || e).split('\n')[0]}`); for (let i = 0; i < 3; i++) await CUR?.keyboard.press('Escape').catch(() => {}) }
}
let CUR = null
const viewerUp = p => p.evaluate(() => { const e = document.querySelector('#docViewPop'); return !!e && !e.hidden })
async function closeViewer(p) {
  for (let i = 0; i < 2 && await viewerUp(p); i++) {
    await p.evaluate(() => { document.querySelectorAll('.g-foot, .g-card, .vn-title, .vn-sub').forEach(e => e.remove()); document.querySelectorAll('.vf-gone').forEach(e => e.classList.remove('vf-gone')) })
    await press(p, '#docViewClose'); await sleep(350)
  }
}
const vfacts = p => p.evaluate(() => { const t = s => (document.querySelector(s)?.textContent || '').trim(); return { title: t('#docViewTitle'), sub: t('.docview-sub'), count: t('.docview-count') } })

/* ---- G drawn into the open file window ---- */
const PUCKS = {}
async function grabPucks(p) {
  for (const id of [CUT, RAN, GHOST, DASH, DIESEL]) PUCKS[id] = await p.evaluate(id => {
    const e = [...document.querySelectorAll(`.puck[data-person="${id}"]`)].find(x => x.getBoundingClientRect().width > 0) || document.querySelector(`.puck[data-person="${id}"]`)
    if (!e) return null
    const c = e.cloneNode(true); c.removeAttribute('tabindex'); c.classList.add('sm'); c.classList.remove('warn', 'hard', 'note', 'sel', 'on')
    ;[...c.classList].filter(k => /^box/.test(k)).forEach(k => c.classList.remove(k)); c.querySelectorAll('.lchip').forEach(x => x.remove())
    return c.outerHTML
  }, id)
  note('pucks', Object.entries(PUCKS).map(([k, v]) => k + ':' + !!v).join(' '))
}
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* the title as ruled (D3137 the days, D3152 the code's box, D3153 the puck): read from the app's own "Cutter · LL · Dec 1 → Dec 3" */
async function gTitle(p, pid) {
  await p.evaluate(([html]) => {
    document.querySelectorAll('.vn-title, .vn-sub').forEach(e => e.remove())
    const t0 = document.querySelector('#docViewTitle'); const raw = t0.textContent.trim(); t0.classList.add('vf-gone')
    const [who, code, when] = raw.split(' · ')
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const pd = s => { const m = (s || '').trim().match(/([A-Z][a-z]{2}) (\d+)/); return m ? { m: MON.indexOf(m[1]), d: +m[2] } : null }
    const [a, b] = (when || '').split('→').map(pd)
    let rest = ''
    if (a && b && (a.m !== b.m || a.d !== b.d)) { const n = a.m === b.m ? b.d - a.d + 1 : 0; rest = (a.m === b.m ? `${a.d}–${b.d} ${MON[b.m]}` : `${a.d} ${MON[a.m]} – ${b.d} ${MON[b.m]}`) + (n ? ` · ${n} days` : '') }
    else if (a) rest = `${a.d} ${MON[a.m]} · 1 day`
    /* the pager row's height, measured from the app's own button, so its place is kept with a single file */
    { const box = document.querySelector('#docViewPop .docviewbox'), pb = document.createElement('button'); pb.className = 'abtn'; pb.textContent = '‹'; pb.style.cssText = 'position:absolute;visibility:hidden'; box.appendChild(pb); box.style.setProperty('--g-nav-h', Math.ceil(pb.getBoundingClientRect().height) + 'px'); pb.remove() }
    const t = document.createElement('b'); t.className = 'vn-title'
    const w = document.createElement('span'); if (html) w.innerHTML = html; else w.textContent = who
    const bx = document.createElement('span'); bx.className = 'vn-box' + (code === 'LL' ? ' k-ll' : ['ATT B', 'ATT C', 'OML', 'HL'].includes(code) ? ' k-med' : ''); bx.textContent = ({ 'ATT B': 'B', 'ATT C': 'C' })[code] || code /* as the grid's box reads (codes.ts MEDICAL_SHORT) */
    const r = document.createElement('span'); r.textContent = rest
    t.append(w, bx, r); t0.after(t)
    const s0 = document.querySelector('.docview-sub')
    if (s0) { let left = s0.textContent.trim(); if (/^local leave/i.test(left)) left = left.replace(/^local leave\s*[—·]?\s*/i, ''); s0.classList.add('vf-gone'); const s1 = document.createElement('div'); s1.className = 'docview-sub vn-sub'; s1.textContent = left; s0.after(s1) }
  }, [PUCKS[pid] || null])
}
/* the foot: sit A (from a list, may change), B (from a list, look only), C (from the input's own window); k of n (n < 2: no
   Previous / Next row — nothing to step to); `card` hangs "Remove this file?" from Remove */
async function gFoot(p, sit, { k = 1, n = 1, card = false } = {}) {
  return p.evaluate(([sit, k, n, card, PHONE]) => {
    const R = e => e.getBoundingClientRect(), foot = document.querySelector('#docViewPop .airpop-foot')
    document.querySelectorAll('.g-foot, .g-card').forEach(e => e.remove())
    ;[...foot.children].forEach(c => c.classList.add('vf-gone'))
    const B = (h, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn ' + cls; b.innerHTML = h; return b }
    const prev = B('‹ Previous'), next = B('Next ›'), count = document.createElement('span'); count.className = 'g-count'; count.textContent = `Input ${k} of ${n}`
    if (k <= 1) prev.disabled = true; if (k >= n) next.disabled = true
    const rm = B('Remove', 'danger'), ed = B('Edit input', 'ghost'), add = B('＋ Add')
    const nav = n > 1 && (sit === 'A' || sit === 'B')
    const wrap = document.createElement('div'); wrap.className = 'g-foot'; foot.appendChild(wrap)
    const all = []
    if (PHONE) {
      if (sit === 'A' || sit === 'C') { const up = document.createElement('div'); up.className = 'g-row'; const gap = document.createElement('span'); gap.style.width = '1px'; up.append(rm, sit === 'A' ? ed : gap, add); wrap.appendChild(up); all.push(rm, add); if (sit === 'A') all.push(ed) }
      if (nav) { const lo = document.createElement('div'); lo.className = 'g-row'; lo.append(prev, count, next); wrap.appendChild(lo); all.push(prev, next) }
    } else {
      wrap.classList.add('g-desk'); wrap.style.minHeight = '28px'
      const left = document.createElement('div'), right = document.createElement('div'); right.className = 'g-right'
      if (sit === 'A' || sit === 'C') { left.append(rm); right.append(...(sit === 'A' ? [ed, add] : [add])); all.push(rm, add); if (sit === 'A') all.push(ed) }
      wrap.append(left, right)
      if (nav) { const mid = document.createElement('div'); mid.className = 'g-mid'; mid.append(prev, count, next); wrap.appendChild(mid); all.push(prev, next) }
    }
    if (!all.length) { foot.classList.add('vf-gone'); return { empty: true } }
    const probe = document.createElement('div'); probe.style.cssText = 'position:absolute;left:0;top:0;display:flex;align-items:flex-start;visibility:hidden'
    document.querySelector('#docViewPop .docviewbox').appendChild(probe)
    const ts = ['‹ Previous', 'Next ›', 'Remove', 'Edit input', '＋ Add'].map(x => { const b = B(x); probe.appendChild(b); return b })
    const w = Math.ceil(Math.max(...ts.map(b => R(b).width))), h = Math.ceil(Math.min(...ts.map(b => R(b).height))); probe.remove()
    if (!PHONE) wrap.style.height = h + 'px'
    all.forEach(b => Object.assign(b.style, { width: w + 'px', height: h + 'px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', flex: '0 0 auto', margin: '0' }))
    rm.dataset.g = 'rm'; add.dataset.g = 'add'; ed.dataset.g = 'ed'; next.dataset.g = 'next'; prev.dataset.g = 'prev'
    if (card) {
      const c = document.createElement('div'); c.className = 'g-card'; c.innerHTML = '<p>Remove this file?</p><div class="g-btns"></div>'
      const yes = B('Remove', 'danger'), no = B('Cancel', 'ghost'); [yes, no].forEach(b => Object.assign(b.style, { width: w + 'px', height: h + 'px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }))
      /* inside the window, so it stands over it (on the page's body it went under the window's shade) */
      c.querySelector('.g-btns').append(yes, no); document.querySelector('#docViewPop .docviewbox').appendChild(c)
      const rr = R(rm), cr = R(c)
      c.style.left = (rr.left - 11) + 'px'; c.style.top = (rr.top - cr.height - 10) + 'px'; c.style.setProperty('--pt', (rr.width / 2 + 6) + 'px')
    }
    const box = R(document.querySelector('#docViewPop .docviewbox'))
    /* on the SCREEN, not inside the window: the window itself must not move either */
    const fileEl = document.querySelector('#docViewPop :is(.docview-img,.docview-frame,.docview-none)')
    return { w, h, fileTop: fileEl ? Math.round(R(fileEl).top - box.top) : null, boxTop: Math.round(box.top), boxH: Math.round(box.height), nextX: nav ? Math.round(R(next).left) : null, nextY: nav ? Math.round(R(next).top) : null }
  }, [sit, k, n, card, PHONE])
}
/* whose input the window shows, read from its own title */
const NAMES = { Cutter: CUT, Dash: DASH, Diesel: DIESEL, Ranger: RAN, Ghost: GHOST }
const whoOf = async p => NAMES[(await vfacts(p)).title.split(' · ')[0]] || null
const NEXTS = []
let FLOW = ''
async function gDraw(p, pid, sit, o = {}) {
  const seen = await whoOf(p); if (seen && seen !== pid) { note('g', `WRONG INPUT: expected ${pid}, the window shows ${seen}`); pid = seen } await gTitle(p, pid); const f = await gFoot(p, sit, o); const vf = await vfacts(p); NEXTS.push({ flow: FLOW, who: vf.title.split(' · ')[0], file: vf.count, ...f }); note('g', JSON.stringify({ sit, ...o, ...f, ...vf })); return f }

/* the one Document button, drawn in place of the window's file chips (draw-one.mjs's A, VARIANT=clip) */
const CLIP_SVG = '<svg class="btnglyph" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>'
async function oneButton(p) {
  return p.evaluate(CLIP => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
    document.querySelectorAll('.d1-btn').forEach(e => e.remove())
    let out = null
    for (const f of document.querySelectorAll('.docfield')) {
      if (!vis(f) && !f.closest('.d1-hide-sect')) continue
      const proto = f.querySelector('.docbtn'); if (!proto) continue
      const n = f.querySelectorAll('.docchip').length
      const b = proto.cloneNode(true); b.removeAttribute('id'); b.classList.add('d1-btn'); b.classList.toggle('has', n > 0)
      if (n) { b.querySelector('svg')?.remove(); b.insertAdjacentHTML('afterbegin', CLIP) }
      const sp = b.querySelector('span'); if (sp) sp.textContent = n ? String(n) : 'Add'
      b.style.width = '90px'
      const sect = f.closest('.inped-f')
      const rmk = sect && sect.parentElement && sect.parentElement.querySelector('.inped-rmk:has(#inpEditRmk)')
      if (sect && rmk) { sect.classList.add('vf-gone', 'd1-hide-sect'); rmk.appendChild(b) }
      else { [...f.children].forEach(c => c.classList.add('vf-gone')); f.appendChild(b) }
      out = n
    }
    for (const row of document.querySelectorAll('.bp-words')) {
      const t = row.querySelector('textarea'), till = row.querySelector('.inped-tl'), doc = row.querySelector('.bp-doc')
      if (!t || !doc || !vis(row)) continue
      const w = row.clientWidth - doc.getBoundingClientRect().width - (till ? till.getBoundingClientRect().width : 0) - 20
      t.style.width = Math.max(80, Math.floor(w)) + 'px'; t.style.flex = '0 0 auto'; t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'
    }
    return out
  }, CLIP_SVG)
}

/* ---- lists: which lines Next steps across ---- */
/* every visible line of `line` numbered in the list's own order: a number where it has a paperclip (`clip`), "no file —
   skipped" where it has none; returns the lines with files, in order */
async function numberLines(p, line, clip, { only } = {}) {
  return p.evaluate(([line, clip, only]) => {
    document.querySelectorAll('.cd-tag').forEach(t => t.remove()); document.querySelectorAll('.cd-mark').forEach(e => e.classList.remove('cd-mark'))
    document.querySelectorAll('[data-flow]').forEach(e => e.removeAttribute('data-flow'))
    const ls = [...document.querySelectorAll(line)].filter(l => l.getBoundingClientRect().height > 0)
    /* scrolled first, the numbers placed after: a tag is pinned to the screen, so a scroll after it leaves it behind */
    const first = only ? ls.find(l => only.some(w => l.textContent.includes(w))) : ls.find(l => l.querySelector(clip))
    if (first) first.scrollIntoView({ block: only ? 'start' : 'center' })
    let k = 0; const order = []
    for (const l of ls) {
      const c = l.querySelector(clip); const txt = l.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)
      if (c) k++
      order.push((c ? k : '–') + ' ' + txt)
      if (only && !only.some(w => l.textContent.includes(w))) continue
      l.setAttribute('data-flow', c ? String(k) : 'skip')
      const t = document.createElement('span'); t.className = 'cd-tag' + (c ? '' : ' skip'); t.textContent = c ? String(k) : 'no file — skipped'
      document.body.appendChild(t)
      const r = (c || l).getBoundingClientRect(); if (c) c.classList.add('cd-mark')
      t.style.left = Math.max(2, (c ? r.left : r.right - 120) - 8) + 'px'; t.style.top = Math.max(2, r.top - 8) + 'px'
    }
    return { n: k, order }
  }, [line, clip, only || null])
}
/* the k-th line (1-based, counting only lines with a paperclip): its paperclip pressed */
async function openK(p, line, clip, k) {
  const i = await p.evaluate(([line, clip, k]) => {
    const ls = [...document.querySelectorAll(line)].filter(l => l.getBoundingClientRect().height > 0)
    /* every old mark cleared, the whole page's: one left on the List's line opened the wrong input from the calendar */
    document.querySelectorAll('[data-k]').forEach(x => x.removeAttribute('data-k'))
    let n = 0; for (let i = 0; i < ls.length; i++) if (ls[i].querySelector(clip) && ++n === k) { ls[i].setAttribute('data-k', '1'); return i }
    return -1
  }, [line, clip, k])
  if (i < 0) throw new Error(`no line ${k} with a file`)
  await p.evaluate(c => document.querySelector(`[data-k="1"] ${c}`).click(), clip); await sleep(800)
}
const kOf = async (p, line, clip, word) => p.evaluate(([line, clip, word]) => {
  const ls = [...document.querySelectorAll(line)].filter(l => l.getBoundingClientRect().height > 0 && l.querySelector(clip))
  return ls.findIndex(l => l.textContent.includes(word)) + 1
}, [line, clip, word])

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
const LINE = PHONE ? '.icard' : '#inBody tr'
const CLIP = PHONE ? '.icard-doc' : '.rclip'
async function openInput(p, word) {
  await toList(p)
  const line = p.locator(LINE).filter({ hasText: word }).first()
  await line.scrollIntoViewIfNeeded()
  if (PHONE) await press(p, line.locator('.icard-open').first())
  else { const nb = line.locator('td').first().locator('button').first(); if (await nb.count()) await press(p, nb); else await press(p, line.locator('td').first()) }
  await p.locator(WIN).waitFor({ timeout: 8000 }); await sleep(500)
}
async function saveWindow(p) {
  await press(p, '#inpEditSave'); await sleep(700)
  for (const s of ['[data-testid="oilconf"] [data-testid="oil-no"]', '[data-testid="oilconf"] [data-testid="oil-none"]']) if (await p.locator(s + ':visible').count()) { await press(p, s); await sleep(400) }
  if (await p.locator(`${WIN}:visible`).count()) { note('save', 'window still open after Save'); await p.keyboard.press('Escape'); await sleep(300) }
}

/* ---- the people and their inputs: a few, all weekdays of December ---- */
const E = {
  cut: { pid: CUT, d: 'Dec 1', end: 'Dec 3', rmk: 'Dental surgery', files: 'three', tag: 'cutter' },
  dash: { pid: DASH, d: 'Dec 3', rmk: 'Brother wedding', files: 'two', tag: 'dash' },
  ghost: { pid: GHOST, d: 'Dec 3', rmk: 'Family day', files: null },
  diesel: { pid: DIESEL, d: 'Dec 8', rmk: 'Moving house', files: 'one', tag: 'diesel' },
}
const WAR = [[DASH, '2026-12-21', 'two', 'dash 21'], [DIESEL, '2026-12-22', 'one', 'diesel 22']]
const MEM = [['2026-12-21', 'one'], ['2026-12-23', 'three']]

async function bid(p, who, iso, files) {
  await tap(p, who, iso)
  const sw = p.locator('[data-testid="bid-approve-tick"]').first()
  if (await sw.count()) { const on = (await sw.getAttribute('aria-checked')) === 'true' || (await sw.getAttribute('aria-pressed')) === 'true'; if (on) { await press(p, sw); await sleep(250) } }
  if (files) { await p.locator('[data-testid="bid-picker"] .docfield input[type=file]').first().setInputFiles(files); await sleep(600) }
  await press(p, '[data-testid="bid-picker"] [data-testid="bid-LL"]'); await sleep(900); await closeAll(p)
}
async function setup(ctx) {
  const p = await ctx.newPage(); CUR = p; p.setDefaultTimeout(10000)
  await signIn(p, 'ad', 'a'); await style(p)
  await makeFiles(ctx)
  await toWar(p)
  await step('setup: December open', async () => {
    await press(p, '[data-testid="open-chip"]'); await p.waitForSelector('[data-testid="open-dates"]')
    if ((await p.locator('[data-testid="od-month-2026-12"]').getAttribute('aria-pressed')) !== 'true') { await press(p, '[data-testid="od-month-2026-12"]'); await sleep(500) }
    await press(p, '[data-testid="open-dates-close"]'); await sleep(400)
  })
  await step('setup: pending bids for Approvals', async () => { for (const [who, iso, f, n] of WAR) await bid(p, who, iso, F[f](n)) })
  await step('setup: the Inputs page\'s leaves', async () => {
    for (const k of Object.keys(E)) await p.evaluate(o => window.fileInput(o), { person: E[k].pid, date: E[k].d, ...(E[k].end ? { endDate: E[k].end } : {}), yr: 2026, type: 'LL', remarks: E[k].rmk, allday: true })
    await sleep(800)
  })
  for (const k of Object.keys(E).filter(k => E[k].files)) await step(`setup: files on "${E[k].rmk}"`, async () => {
    await openInput(p, E[k].rmk); await p.locator(`${WIN} .docfield input[type=file]`).first().setInputFiles(F[E[k].files](E[k].tag)); await sleep(600); await saveWindow(p)
  })
  await sleep(800); await p.close()
  const m = await ctx.newPage(); CUR = m; m.setDefaultTimeout(10000)
  await signIn(m, 'us', 'us'); await style(m); await toWar(m)
  await step('setup: Ranger\'s own bids with files', async () => { for (const [iso, f] of MEM) await bid(m, RAN, iso, F[f]('ranger ' + iso.slice(8))) })
  await sleep(800); await m.close()
}

/* ---- chat 245: the medical entry's window (D3152's open part) — the line under the title, three ways: today (the
   app's own), A (the kind's long words gone, as leave: the remark and the file's name), B (short words of what the
   person may do, the "medically down —" gone). Cropped to the top of the window, the part the question is about. ---- */
const MEDNAME = { 'ATT B': 'medically down — no flying, may still work', 'ATT C': 'medically down — cannot report to work' }
const MEDSHORT = { 'ATT B': 'No flying, may still work', 'ATT C': 'Cannot report to work' }
async function grabPuckByName(p, cs) {
  return p.evaluate(cs => {
    const all = [...document.querySelectorAll('.puck')]
    const e = all.find(x => x.getBoundingClientRect().width > 0 && x.textContent.trim().startsWith(cs)) || all.find(x => x.textContent.trim().startsWith(cs))
    if (!e) return null
    const c = e.cloneNode(true); c.removeAttribute('tabindex'); c.classList.add('sm'); c.classList.remove('warn', 'hard', 'note', 'sel', 'on')
    ;[...c.classList].filter(k => /^box/.test(k)).forEach(k => c.classList.remove(k)); c.querySelectorAll('.lchip').forEach(x => x.remove())
    return { id: e.dataset.person, html: c.outerHTML }
  }, cs)
}
async function medSub(p, mode, code) {
  return p.evaluate(([mode, name, short]) => {
    const s0 = document.querySelector('#docViewPop .docview-sub'), s1 = document.querySelector('#docViewPop .vn-sub')
    let rest = s0.textContent.trim()
    if (rest.toLowerCase().startsWith(name.toLowerCase())) rest = rest.slice(name.length).replace(/^\s*—\s*/, '')
    if (mode === 'A0') { s1.textContent = ' '; return { today: s0.textContent.trim(), now: '(no remark typed: the line is empty)' } }
    if (mode === 'B0') { s1.textContent = ''; const b = document.createElement('b'); b.style.cssText = 'color:var(--ink);font-weight:600'; b.textContent = short; s1.append(b); return { today: s0.textContent.trim(), now: short } }
    if (mode === 'A') s1.textContent = rest || ' '
    else { s1.textContent = ''; const b = document.createElement('b'); b.style.cssText = 'color:var(--ink);font-weight:600'; b.textContent = short; s1.append(b, document.createTextNode(rest ? ' · ' + rest.replace(/^·\s*/, '') : '')) }
    return { today: s0.textContent.trim(), now: s1.textContent }
  }, [mode, MEDNAME[code], MEDSHORT[code]])
}
const TOP = [`${VIEW} .airpop-head`, `${VIEW} .docview-body > .docview-sub:not(.vf-gone)`, `${VIEW} .docview-placed`, `${VIEW} .docview-nav`]
async function flowMedical(p) {
  const T = 'f8'
  await toWar(p)
  for (const cs of ['Zenith', 'Grit']) { const g = await grabPuckByName(p, cs); note(T, `puck ${cs}: ${!!g}`); if (g) { PUCKS[g.id] = g.html; NAMES[cs] = g.id } }
  await toList(p)
  const lines = await numberLines(p, LINE, CLIP, { only: ['Dental surgery', 'Brother wedding', 'Family day', 'Moving house'] })
  await mark(p, [])
  for (const [code, word, k0] of [['ATT B', 'Grounded', 1], ['ATT C', 'ATT C', 4]]) {
    const k = (await kOf(p, LINE, CLIP, word)) || k0
    await openK(p, LINE, CLIP, k)
    const f = await vfacts(p); note(T, `${code}: ${JSON.stringify(f)}`)
    if (!f.title.includes(code)) { note(T, `WRONG INPUT for ${code}: ${f.title}`); await closeViewer(p); continue }
    const slug = code === 'ATT B' ? 'attb' : 'attc'
    if (code === 'ATT B') {
      /* today's app wraps the line; the drawing's one-line rule (G) is lifted for this one picture */
      await p.evaluate(() => { const s = document.createElement('style'); s.id = 'cd-today'; s.textContent = '#docViewPop .docview-sub{white-space:normal !important;overflow:visible !important;min-height:0 !important}'; document.head.appendChild(s) })
      await shot(p, `${T}-${slug}-today`, [`${VIEW} .airpop-head`, `${VIEW} .docview-sub`, `${VIEW} .docview-placed`, `${VIEW} .docview-nav`])
      await p.evaluate(() => document.getElementById('cd-today')?.remove())
    }
    const pid = NAMES[f.title.split(' · ')[0]] || null
    await gTitle(p, pid); await gFoot(p, 'A', { k, n: lines.n })
    for (const mode of code === 'ATT C' ? ['A', 'B', 'A0', 'B0'] : ['A', 'B']) { note(T, `${code} ${mode}: ${JSON.stringify(await medSub(p, mode, code))}`); await shot(p, `${T}-${slug}-${mode.toLowerCase()}`, TOP) }
    await closeViewer(p)
  }
}

/* ---- the flows ---- */
async function flowInputsList(p) {
  /* F1 — the Inputs list, a scheduler (who may change every input) */
  const T = 'f1'
  await toList(p)
  const lines = await numberLines(p, LINE, CLIP, { only: ['Dental surgery', 'Brother wedding', 'Family day', 'Moving house'] })
  note(T, 'order: ' + JSON.stringify(lines))
  await shot(p, `${T}-01-list`, ['[data-flow]'], { all: true })
  await mark(p, [])
  const kc = await kOf(p, LINE, CLIP, 'Dental surgery'), kd = await kOf(p, LINE, CLIP, 'Brother wedding'), kz = await kOf(p, LINE, CLIP, 'Moving house')
  const n = lines.n
  note(T, `cutter ${kc}, dash ${kd}, diesel ${kz} of ${n}`)
  await openK(p, LINE, CLIP, kc)
  await gDraw(p, CUT, 'A', { k: kc, n }); await shot(p, `${T}-02-cutter-file1`, [VIEW])
  await press(p, '#docViewNext'); await sleep(600)
  await gDraw(p, CUT, 'A', { k: kc, n }); await mark(p, [['.docview-nav', '1']]); await shot(p, `${T}-03-cutter-file2`, [VIEW]); await mark(p, [])
  await closeViewer(p); await openK(p, LINE, CLIP, kd)
  await gDraw(p, DASH, 'A', { k: kd, n }); await mark(p, [['[data-g="next"]', '1']]); await shot(p, `${T}-04-dash`, [VIEW]); await mark(p, [])
  await gFoot(p, 'A', { k: kd, n, card: true }); await shot(p, `${T}-05-dash-remove-asks`, [VIEW])
  /* the removal made in the app itself, so the window after it is the app's own */
  await closeViewer(p); await openInput(p, 'Brother wedding')
  const before = await p.locator(`${WIN} .docchip`).count()
  await press(p, `${WIN} .docchip .docdel`); await sleep(300); await saveWindow(p)
  note(T, `dash files ${before} -> ${before - 1}`)
  await toList(p); await openK(p, LINE, CLIP, await kOf(p, LINE, CLIP, 'Brother wedding'))
  await gDraw(p, DASH, 'A', { k: kd, n }); await mark(p, [['[data-g="add"]', '1']]); await shot(p, `${T}-06-dash-after-remove`, [VIEW]); await mark(p, [])
  /* Edit input: the app's own button (hidden under G's foot) pressed */
  await p.evaluate(() => document.querySelector('#docViewEdit')?.click()); await p.locator(WIN).waitFor({ timeout: 6000 }); await sleep(500)
  await oneButton(p); await mark(p, [[`${WIN} .d1-btn`, '1']])
  await shot(p, `${T}-07-dash-edit-input`, [`${WIN} .airpop-box`, WIN])
  await mark(p, []); await p.keyboard.press('Escape'); await sleep(400)
  await toList(p); await openK(p, LINE, CLIP, kz)
  await gDraw(p, DIESEL, 'A', { k: kz, n }); await mark(p, [['[data-g="next"]', '1']]); await shot(p, `${T}-08-diesel-last`, [VIEW]); await mark(p, [])
  await closeViewer(p)
}
async function flowOwnWindow(p) {
  /* F3 — the input's own window: the one button, then the file window from it (C), Remove asking nothing (Cancel puts it back) */
  const T = 'f3'
  await openInput(p, 'Dental surgery')
  await oneButton(p); await mark(p, [[`${WIN} .d1-btn`, '1']])
  await shot(p, `${T}-01-window`, [`${WIN} .airpop-box`, WIN]); await mark(p, [])
  await p.evaluate(w => document.querySelector(`${w} .docchip .docopen`).click(), WIN); await sleep(800)
  await gDraw(p, CUT, 'C'); await shot(p, `${T}-02-files`, [VIEW])
  await closeViewer(p)
  /* Remove, here: no question — the file goes from the window at once, kept only on Save */
  await p.evaluate(w => document.querySelector(`${w} .docchip .docdel`).click(), WIN); await sleep(400)
  await oneButton(p); await mark(p, [[`${WIN} .d1-btn`, '1'], ['#inpEditSave', '2'], ['#inpEditCancel, [data-testid="inped-cancel"]', '3']])
  await shot(p, `${T}-03-after-remove`, [`${WIN} .airpop-box`, WIN]); await mark(p, [])
  await p.keyboard.press('Escape'); await sleep(400)
  for (const s of ['[data-testid="discard-yes"]', 'button:has-text("Discard")']) if (await p.locator(s + ':visible').count()) { await press(p, s); await sleep(300) }
}
async function flowCalendar(p) {
  /* F4 — the Inputs calendar: one day's cards; Previous / Next across that day's inputs with files (recommended, not ruled) */
  const T = 'f4'
  await toInputs(p)
  if (await p.locator('#inCalBtn[aria-pressed="false"]').count()) { await press(p, '#inCalBtn'); await sleep(700) }
  for (let i = 0; i < 12 && !(await p.locator('#inpCal [data-icday="2026-12-03"]').count()); i++) { const nx = p.locator('#icNext').first(); if (!(await nx.count())) break; await press(p, nx); await sleep(400) }
  const cell = p.locator('#inpCal [data-icday="2026-12-03"]').first()
  if (PHONE) await cell.tap({ position: { x: 8, y: 8 }, force: true }); else await cell.click({ position: { x: 8, y: 8 }, force: true })
  const DAY = '[data-testid="win-inputsday"]'
  await p.locator(DAY).waitFor({ timeout: 6000 }); await sleep(500)
  const CL = `${DAY} [data-testid^="idy-row-"]`
  const lines = await numberLines(p, CL, '.icard-doc'); note(T, 'order: ' + JSON.stringify(lines))
  await shot(p, `${T}-01-day`, [`${DAY} .airpop-box`, DAY])
  await mark(p, [])
  await openK(p, CL, '.icard-doc', 1)
  await gDraw(p, await whoOf(p), 'A', { k: 1, n: lines.n }); await mark(p, [['[data-g="next"]', '1']]); await shot(p, `${T}-02-first`, [VIEW]); await mark(p, [])
  await closeViewer(p); await openK(p, CL, '.icard-doc', 2)
  await gDraw(p, await whoOf(p), 'A', { k: 2, n: lines.n }); await shot(p, `${T}-03-second`, [VIEW])
  await closeViewer(p); await p.keyboard.press('Escape'); await sleep(300)
}
async function flowApprovals(p) {
  /* F5 — Approvals: look only (an approver never changes a man's files), Previous / Next across the lines with files (D3138) */
  const T = 'f5'
  await toWar(p); await press(p, '[data-testid="lw-tab-approvals"]'); await sleep(1200)
  const AL = '[data-testid^="appr-line-"]'
  const lines = await numberLines(p, AL, '.appr-clip', { only: ['21 Dec', '22 Dec', '23 Dec'] }); note(T, 'order: ' + JSON.stringify(lines))
  await shot(p, `${T}-01-approvals`, ['[data-flow]'], { all: true })
  await mark(p, [])
  for (const k of [...new Set([1, 2, lines.n])]) {
    await openK(p, AL, '.appr-clip', k)
    await gDraw(p, await whoOf(p), 'B', { k, n: lines.n }); await mark(p, [['[data-g="next"]', '1']]); await shot(p, `${T}-0${k + 1}-input${k}`, [VIEW]); await mark(p, [])
    await closeViewer(p)
  }
  await press(p, '[data-testid="lw-tab-grid"]'); await sleep(800)
}
async function flowMember(ctx) {
  /* F6 — Ranger, a member, on the Leave War: his own leave's window (the one button, then the file window from it, C); F7 — his
     My leave list: Previous / Next across his own leaves with files (recommended, not ruled) */
  const m = await ctx.newPage(); CUR = m; m.setDefaultTimeout(10000)
  await signIn(m, 'us', 'us'); await style(m); await toWar(m)
  await step('f6 own leave window', async () => {
    await tap(m, RAN, '2026-12-23')
    const w = await m.evaluate(() => ['bid-picker', 'raptor-sheet', 'daylist-sheet'].map(t => `[data-testid="${t}"]`).find(s => { const e = document.querySelector(s); return e && e.getBoundingClientRect().width > 0 }) || null)
    note('f6', 'window ' + w); if (!w) throw new Error('no window')
    await oneButton(m); await mark(m, [[`${w} .d1-btn`, '1']]); await shot(m, 'f6-01-window', [w]); await mark(m, [])
    await m.evaluate(w => document.querySelector(`${w} .docchip .docopen`).click(), w); await sleep(800)
    await gDraw(m, RAN, 'C'); await shot(m, 'f6-02-files', [VIEW])
    await closeViewer(m); await closeAll(m)
  })
  await step('f7 my leave', async () => {
    await press(m, '[data-testid="my-leave"]'); await m.locator('[data-testid="pw-list"]').waitFor({ timeout: 6000 }); await sleep(600)
    const PL = '[data-testid^="pw-line-"]'
    const lines = await numberLines(m, PL, '.m5-clip', { only: ['Dec'] }); note('f7', 'order: ' + JSON.stringify(lines))
    await shot(m, 'f7-01-my-leave', ['[data-testid="pw-list"]'])
    await mark(m, [])
    await openK(m, PL, '.m5-clip', 1)
    /* his own pending leave: he may change its files (as in its own window, f6), so G gives him Remove, Edit input, ＋ Add */
    await gDraw(m, RAN, 'A', { k: 1, n: lines.n }); await mark(m, [['[data-g="next"]', '1']]); await shot(m, 'f7-02-first', [VIEW]); await mark(m, [])
    await closeViewer(m)
  })
  await m.close()
}

/* ---- chat 248: his idea of 4 Dec, "What if we move the 2 of 3 buttons below", drawn two ways on the Inputs list
   (question T): A, his — the one leave's "‹ 1 of 3 ›" row moved under the file, Next still going leave to leave; B, the
   agent's, to go with R's A — no small arrows, Next stepping through every file, the count "Input 7 of 9 · File 1 of 3"
   between Previous and Next (two lines on a phone). The app's own row is moved or hidden, never rewritten. ---- */
async function navBelow(p) {
  return p.evaluate(() => {
    const body = document.querySelector('#docViewPop .docview-body'), nav = document.querySelector('#docViewPop .docview-nav')
    const file = body && body.querySelector(':is(.docview-img,.docview-frame,.docview-none)')
    if (!nav || !file) return false
    file.after(nav); nav.style.marginTop = '10px'; nav.style.marginBottom = '0'; return true
  })
}
/* C (his second idea, 4 Dec: "what if we put the 1 of 3 1 row down"): on a phone the small row goes one row lower still,
   into the foot between Remove · Edit input · ＋ Add and ‹ Previous · Next ›, so the two kinds of stepping sit together; on
   a desktop the foot is one row, so the small row stays directly above it, as B */
async function navInFoot(p) {
  return p.evaluate(PHONE => {
    const nav = document.querySelector('#docViewPop .docview-nav'), wrap = document.querySelector('#docViewPop .g-foot')
    if (!nav || !wrap) return false
    if (!PHONE) { const file = document.querySelector('#docViewPop :is(.docview-img,.docview-frame,.docview-none)'); file.after(nav); nav.style.marginTop = '10px'; nav.style.marginBottom = '0'; return 'above the foot' }
    const rows = wrap.querySelectorAll(':scope > .g-row'); if (rows.length < 2) return false
    rows[1].before(nav); nav.style.margin = '0'; nav.style.height = 'auto'
    /* the place kept for the row at the top is given back to the file (that place is only kept while the row is up there) */
    const file = document.querySelector('#docViewPop :is(.docview-img,.docview-frame,.docview-none)'); if (file) file.style.marginTop = '0'
    return 'in the foot'
  }, PHONE)
}
/* every control's size and the gaps between them, in the screen's points, for the look at button size and spacing */
async function geom(p) {
  return p.evaluate(() => {
    const R = e => e.getBoundingClientRect(), box = document.querySelector('#docViewPop .docviewbox'), bx = R(box)
    const v = s => [...box.querySelectorAll(s)].filter(e => R(e).width > 0 && !e.closest('.vf-gone'))
    const btn = e => { const r = R(e), cs = getComputedStyle(e); return { t: (e.textContent || '').trim() || e.getAttribute('aria-label') || '?', x: Math.round(r.left - bx.left), y: Math.round(r.top - bx.top), w: Math.round(r.width), h: Math.round(r.height), font: cs.fontSize + ' ' + cs.fontWeight } }
    const foot = v('.g-foot button').map(btn), arrows = v('.docview-nav button').map(btn)
    const cnt = v('.docview-count, .g-count').map(btn)
    const close = v('#docViewClose').map(btn)
    const rowsOf = [...v('.g-foot > .g-row'), ...v('.docview-nav')].map(e => { const r = R(e); return { top: Math.round(r.top - bx.top), bottom: Math.round(r.bottom - bx.top) } }).sort((a, b) => a.top - b.top)
    const gaps = rowsOf.slice(1).map((r, i) => r.top - rowsOf[i].bottom)
    const file = v('.docview-img, .docview-frame, .docview-none').map(e => { const r = R(e); return { top: Math.round(r.top - bx.top), h: Math.round(r.height) } })[0]
    return { window: { w: Math.round(bx.width), h: Math.round(bx.height) }, file, foot, arrows, count: cnt, close, rows: rowsOf, gapsBetweenRows: gaps }
  })
}
async function countTwoLevels(p, k, n) {
  return p.evaluate(([k, n, PHONE]) => {
    const nav = document.querySelector('#docViewPop .docview-nav'); if (nav) nav.classList.add('vf-gone')
    const c = document.querySelector('#docViewPop .g-count'), raw = (document.querySelector('.docview-count')?.textContent || '1 of 1').trim()
    const m = raw.match(/(\d+)\s*of\s*(\d+)/), file = m ? `File ${m[1]} of ${m[2]}` : 'File 1 of 1'
    c.textContent = ''
    const a = document.createElement('span'), b = document.createElement('span'); a.textContent = `Input ${k} of ${n}`; b.textContent = file
    if (PHONE) { c.style.display = 'flex'; c.style.flexDirection = 'column'; c.style.lineHeight = '1.25'; c.append(a, b) }
    /* on a desktop the longer count takes room on both sides: the middle group moves left into the empty space beside Remove, so Next keeps its gap to Edit input */
    else { c.style.padding = '0 14px'; c.parentElement.style.transform = 'translate(calc(-50% - 40px), -50%)'; c.append(a, document.createTextNode(' · '), b) }
    const r = c.getBoundingClientRect(), pr = c.previousElementSibling.getBoundingClientRect(), nr = c.nextElementSibling.getBoundingClientRect()
    return { text: c.textContent, room: Math.round(nr.left - pr.right), width: Math.round(r.width), fits: r.left >= pr.right && r.right <= nr.left && c.scrollWidth <= c.clientWidth + 1 }
  }, [k, n, PHONE])
}
async function flowT(p, v) {
  const T = 'f9' + v
  await toList(p)
  const lines = await numberLines(p, LINE, CLIP, { only: ['Dental surgery', 'Brother wedding', 'Family day', 'Moving house'] })
  await mark(p, [])
  const kc = await kOf(p, LINE, CLIP, 'Dental surgery'), kd = await kOf(p, LINE, CLIP, 'Brother wedding'), n = lines.n
  note(T, `cutter ${kc}, dash ${kd} of ${n}`)
  await openK(p, LINE, CLIP, kc)
  /* D's small arrows widened to 44 (his "make the arrow button bigger", 4 Dec): the same height as the foot's buttons,
     still centred beside "1 of 3", so they never line up under Next as a twin of it */
  const wide = () => p.evaluate(() => document.querySelectorAll('#docViewPop .docview-nav button').forEach(b => { b.style.width = '44px'; b.style.minWidth = '44px' }))
  /* E (his "it feels as if it's not centralised", 4 Dec): the desktop foot in the phone's three rows, every row symmetric
     — Remove · Edit input · ＋ Add spread across, the wider ‹ 2 of 3 › centred, ‹ Previous · Input 7 of 9 · Next › spread
     across — where the one desktop row had one button left and two right, so its middle looked pushed right */
  /* F: as E, but ‹ Previous · Input 7 of 9 · Next › pulled in to the middle, a tight block under the file arrows */
  if (v === 'e' || v === 'f') {
    const stack = () => p.evaluate(tight => {
      const wrap = document.querySelector('#docViewPop .g-foot'), nav = document.querySelector('#docViewPop .docview-nav'); if (!wrap || !nav) return false
      const q = s => wrap.querySelector(s), row = (...xs) => { const r = document.createElement('div'); r.className = 'g-row'; r.append(...xs); return r }
      const rm = q('[data-g="rm"]'), ed = q('[data-g="ed"]'), add = q('[data-g="add"]'), prev = q('[data-g="prev"]'), next = q('[data-g="next"]'), count = q('.g-count')
      wrap.classList.remove('g-desk'); wrap.style.height = 'auto'; wrap.style.minHeight = '0'
      nav.style.margin = '0'; nav.style.height = 'auto'
      const lo = row(prev, count, next); if (tight) { lo.style.justifyContent = 'center'; lo.style.gap = '16px' }
      wrap.replaceChildren(row(rm, ed, add), nav, lo)
      const file = document.querySelector('#docViewPop :is(.docview-img,.docview-frame,.docview-none)'); if (file) file.style.marginTop = '0'
      return true
    }, v === 'f')
    await gDraw(p, CUT, 'A', { k: kc, n }); note(T, 'stacked: ' + await stack()); await wide(); note(T, 'geom ' + JSON.stringify(await geom(p)))
    await mark(p, [['.docview-nav', '1'], ['[data-g="next"]', '2']]); await shot(p, `${T}-01-cutter-file1`, [VIEW]); await mark(p, [])
    await press(p, '#docViewNext'); await sleep(600)
    await navBelow(p)
    await gDraw(p, CUT, 'A', { k: kc, n }); note(T, 'stacked: ' + await stack()); await wide()
    await mark(p, [['.docview-nav', '1']]); await shot(p, `${T}-02-cutter-file2`, [VIEW]); await mark(p, [])
  } else if (v === 'd') {
    await gDraw(p, CUT, 'A', { k: kc, n }); note(T, 'moved: ' + await navInFoot(p)); await wide(); note(T, 'geom ' + JSON.stringify(await geom(p)))
    await mark(p, [['.docview-nav', '1'], ['[data-g="next"]', '2']]); await shot(p, `${T}-01-cutter-file1`, [VIEW]); await mark(p, [])
    await press(p, '#docViewNext'); await sleep(600)
    await navBelow(p)
    await gDraw(p, CUT, 'A', { k: kc, n }); note(T, 'moved: ' + await navInFoot(p)); await wide()
    await mark(p, [['.docview-nav', '1']]); await shot(p, `${T}-02-cutter-file2`, [VIEW]); await mark(p, [])
  } else if (v === 'c') {
    await gDraw(p, CUT, 'A', { k: kc, n }); note(T, 'moved: ' + await navInFoot(p)); note(T, 'geom ' + JSON.stringify(await geom(p)))
    await mark(p, [['.docview-nav', '1'], ['[data-g="next"]', '2']]); await shot(p, `${T}-01-cutter-file1`, [VIEW]); await mark(p, [])
    await press(p, '#docViewNext'); await sleep(600)
    await navBelow(p) /* out of the drawn foot first: the redraw below removes that foot, and the app's own row with it */
    await gDraw(p, CUT, 'A', { k: kc, n }); note(T, 'moved: ' + await navInFoot(p))
    await mark(p, [['.docview-nav', '1']]); await shot(p, `${T}-02-cutter-file2`, [VIEW]); await mark(p, [])
  } else if (v === 'a') {
    await gDraw(p, CUT, 'A', { k: kc, n }); note(T, 'moved: ' + await navBelow(p)); note(T, 'geom ' + JSON.stringify(await geom(p)))
    await mark(p, [['.docview-nav', '1'], ['[data-g="next"]', '2']]); await shot(p, `${T}-01-cutter-file1`, [VIEW]); await mark(p, [])
    await press(p, '#docViewNext'); await sleep(600)
    await gDraw(p, CUT, 'A', { k: kc, n }); note(T, 'moved: ' + await navBelow(p))
    await mark(p, [['.docview-nav', '1']]); await shot(p, `${T}-02-cutter-file2`, [VIEW]); await mark(p, [])
  } else {
    for (let f = 1; f <= 3; f++) {
      if (f > 1) { await p.evaluate(() => document.querySelector('#docViewNext')?.click()); await sleep(600) }
      await gDraw(p, CUT, 'A', { k: kc, n }); note(T, `file ${f}: ` + JSON.stringify(await countTwoLevels(p, kc, n))); if (f === 1) note(T, 'geom ' + JSON.stringify(await geom(p)))
      if (f !== 2) { await mark(p, [['.g-count', '1'], ['[data-g="next"]', '2']]); await shot(p, `${T}-0${f}-cutter-file${f}`, [VIEW]); await mark(p, []) }
    }
    await closeViewer(p); await openK(p, LINE, CLIP, kd)
    await gDraw(p, DASH, 'A', { k: kd, n }); note(T, 'dash: ' + JSON.stringify(await countTwoLevels(p, kd, n)))
    await mark(p, [['.g-count', '1']]); await shot(p, `${T}-04-dash-file1`, [VIEW]); await mark(p, [])
  }
  await closeViewer(p)
}

/* ---- chat 252: his D3218 as ruled, with its label drawn — "‹ File 2 of 3 ›" in the foot's middle row (a phone as D, a
   desktop as F), in the look and the room of "Input 7 of 9" under it, so the two counts sit one over the other and the
   arrows never move however long the numbers (his D1122); and a leave with ONE file drawn three ways, the row's place
   kept in each (D3156): empty, the count alone, the count between two greyed arrows. The app's own row is moved and its
   count hidden beside the drawn one, never rewritten. ---- */
async function threeRows(p, one = 'keep') {
  return p.evaluate(([PHONE, one]) => {
    const pop = document.querySelector('#docViewPop'), wrap = pop && pop.querySelector('.g-foot'); if (!wrap) return 'no foot'
    pop.querySelectorAll('.g-fake, .g-filecount').forEach(e => e.remove())
    let nav = pop.querySelector('.docview-nav'); const real = !!nav
    if (!nav) {
      nav = document.createElement('div'); nav.className = 'docview-nav g-fake'
      const B = t => { const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn'; b.textContent = t; b.disabled = true; return b }
      const c = document.createElement('span'); c.className = 'docview-count'; c.textContent = '1 of 1'
      if (one === 'arrows') nav.append(B('‹'), c, B('›')); else if (one === 'count') nav.append(c)
    }
    const q = s => wrap.querySelector(s), row = (...xs) => { const r = document.createElement('div'); r.className = 'g-row'; r.append(...xs); return r }
    nav.style.margin = '0'
    if (PHONE) { const rows = wrap.querySelectorAll(':scope > .g-row'); if (rows.length < 2) return 'one row only'; rows[1].before(nav) }
    else {
      const rm = q('[data-g="rm"]'), ed = q('[data-g="ed"]'), add = q('[data-g="add"]'), prev = q('[data-g="prev"]'), next = q('[data-g="next"]'), count = q('.g-count')
      wrap.classList.remove('g-desk'); wrap.style.height = 'auto'; wrap.style.minHeight = '0'
      const lo = row(prev, count, next); lo.style.justifyContent = 'center'; lo.style.gap = '16px'
      wrap.replaceChildren(row(rm, ed, add), nav, lo)
    }
    const file = pop.querySelector(':is(.docview-img,.docview-frame,.docview-none)'); if (file) file.style.marginTop = '0'
    /* his D3219: the line under the title reads the remark, then the file's name, with one file too (the app adds the name
       only from two files up) — the name read from the file shown */
    const sub = pop.querySelector('.vn-sub'), fname = file && (file.getAttribute('alt') || file.getAttribute('title'))
    if (sub && fname && !sub.textContent.includes(fname)) sub.textContent = (sub.textContent.trim() ? sub.textContent.trim() + ' · ' : '') + fname
    nav.querySelectorAll('button').forEach(b => { b.style.width = '44px'; b.style.minWidth = '44px' })
    const c0 = nav.querySelector('.docview-count'); let label = null
    if (c0) { const m = c0.textContent.match(/(\d+)\s*of\s*(\d+)/); c0.classList.add('vf-gone'); const c = document.createElement('span'); c.className = 'g-count g-filecount'; label = c.textContent = m ? `File ${m[1]} of ${m[2]}` : c0.textContent; c0.after(c) }
    /* the row as tall as the foot's buttons, so its kept place is the same with nothing in it */
    nav.style.height = Math.round(q('[data-g="next"]').getBoundingClientRect().height) + 'px'
    const R = e => e.getBoundingClientRect(), fc = nav.querySelector('.g-filecount'), ic = wrap.querySelector('.g-count:not(.g-filecount)')
    return { real, one, label, fileCount: fc ? { x: Math.round(R(fc).left), w: Math.round(R(fc).width) } : null, inputCount: ic ? { x: Math.round(R(ic).left), w: Math.round(R(ic).width) } : null, arrows: [...nav.querySelectorAll('button')].map(b => Math.round(R(b).left)) }
  }, [PHONE, one])
}
/* the measure taken again once the three rows stand (gDraw measured the foot before the file row moved into it) */
async function remeasure(p) {
  const m = await p.evaluate(() => {
    const R = e => e.getBoundingClientRect(), box = R(document.querySelector('#docViewPop .docviewbox'))
    const fe = document.querySelector('#docViewPop :is(.docview-img,.docview-frame,.docview-none)'), nx = document.querySelector('#docViewPop [data-g="next"]'), rm = document.querySelector('#docViewPop [data-g="rm"]')
    return { fileTop: fe ? Math.round(R(fe).top - box.top) : null, fileH: fe ? Math.round(R(fe).height) : null, boxTop: Math.round(box.top), boxH: Math.round(box.height), nextX: Math.round(R(nx).left), nextY: Math.round(R(nx).top), removeY: Math.round(R(rm).top) }
  })
  Object.assign(NEXTS[NEXTS.length - 1], m); return m
}
async function flowLabel(p) {
  const T = 'f10'
  await toList(p)
  const lines = await numberLines(p, LINE, CLIP, { only: ['Dental surgery', 'Brother wedding', 'Family day', 'Moving house'] })
  await mark(p, [])
  const kc = await kOf(p, LINE, CLIP, 'Dental surgery'), kz = await kOf(p, LINE, CLIP, 'Moving house'), n = lines.n
  note(T, `cutter ${kc}, diesel ${kz} of ${n}`)
  await openK(p, LINE, CLIP, kc)
  await gDraw(p, CUT, 'A', { k: kc, n }); note(T, 'file 1: ' + JSON.stringify(await threeRows(p))); note(T, 'measure ' + JSON.stringify(await remeasure(p))); note(T, 'geom ' + JSON.stringify(await geom(p)))
  await mark(p, [['.docview-nav', '1']]); await shot(p, `${T}-01-cutter-file1`, [VIEW]); await mark(p, [])
  await press(p, '#docViewNext'); await sleep(600)
  await navBelow(p) /* out of the drawn foot first: the redraw below removes that foot, and the app's own row with it */
  await gDraw(p, CUT, 'A', { k: kc, n }); note(T, 'file 2: ' + JSON.stringify(await threeRows(p))); note(T, 'measure ' + JSON.stringify(await remeasure(p)))
  await mark(p, [['.docview-nav', '1']]); await shot(p, `${T}-02-cutter-file2`, [VIEW]); await mark(p, [])
  await navBelow(p); await closeViewer(p)
  /* today's fact for the one-file question: the app's own window on Diesel's one file, nothing drawn in and this script's
     own styles off for the picture (they hold the window at one height, which the app does not do yet) */
  const drawn = on => p.evaluate(on => { const s = [...document.querySelectorAll('style')].find(x => x.textContent.includes('.cd-tag{')); if (s) s.disabled = !on }, on)
  await openK(p, LINE, CLIP, kz); await drawn(false); await sleep(300)
  await shot(p, `${T}-00-diesel-today`, [VIEW]); await drawn(true); await closeViewer(p)
  for (const [one, slug] of [['keep', 'a-empty'], ['count', 'b-count'], ['arrows', 'c-arrows']]) {
    await openK(p, LINE, CLIP, kz)
    await gDraw(p, DIESEL, 'A', { k: kz, n }); note(T, `one file, ${one}: ` + JSON.stringify(await threeRows(p, one))); note(T, 'measure ' + JSON.stringify(await remeasure(p)))
    await mark(p, [['.docview-nav', '1']]); await shot(p, `${T}-03${slug}-diesel-onefile`, [VIEW]); await mark(p, [])
    await closeViewer(p)
  }
}

/* ---- chat 257: the four questions of the build plan's section 8 that need a picture — U (the Medical page: what Previous /
   Next go through), V (where a Pending Upchit card's "Upchit" button goes in the new foot), X (which window "Edit input"
   opens from a Leave War place), Y (the drag window's Document button). Each: today's window first, the app's own (this
   script's styles off), then each choice drawn into the real window as his D3218 foot — Remove · Edit input · ＋ Add, the
   ‹ File 2 of 3 › row (his D3240: one file reads "File 1 of 1", no arrows), ‹ Previous · Input 7 of 9 · Next › (hidden where
   only one entry of the list has a file, D3159). The foot is built afresh here (foot2), not by gFoot, so a foot with no
   Previous / Next and an extra "Upchit" can be drawn too. ---- */
const drawnStyles = (p, on) => p.evaluate(on => { const s = [...document.querySelectorAll('style')].find(x => x.textContent.includes('.cd-tag{')); if (s) s.disabled = !on }, on)
/* o: { row1: ['Remove','Edit input','＋ Add'] | null, file: { k, n }, nav: { k, n, word } | null, top: 'Upchit' | null } */
async function foot2(p, o) {
  return p.evaluate(([o, PHONE]) => {
    const pop = document.querySelector('#docViewPop'), foot = pop.querySelector('.airpop-foot'), R = e => e.getBoundingClientRect()
    pop.querySelectorAll('.g-foot, .g-card').forEach(e => e.remove())
    ;[...foot.children].forEach(c => c.classList.add('vf-gone')); foot.classList.remove('vf-gone')
    const nav0 = pop.querySelector('.docview-nav'); if (nav0) nav0.classList.add('vf-gone')
    const file = pop.querySelector(':is(.docview-img,.docview-frame,.docview-none)'); if (file) file.style.marginTop = '0'
    /* one line each: on a phone the narrow window wrapped "Edit input" and "‹ Previous" in this chat's first run */
    const B = (h, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn ' + cls; b.innerHTML = h; b.style.whiteSpace = 'nowrap'; return b }
    const probe = document.createElement('div'); probe.style.cssText = 'position:absolute;left:0;top:0;display:flex;align-items:flex-start;visibility:hidden;width:max-content'
    pop.querySelector('.docviewbox').appendChild(probe)
    const ts = ['‹ Previous', 'Next ›', 'Remove', 'Edit input', '＋ Add', 'Upchit'].map(x => { const b = B(x); probe.appendChild(b); return b })
    const w = Math.ceil(Math.max(...ts.map(b => R(b).width))), h = Math.ceil(Math.min(...ts.map(b => R(b).height))); probe.remove()
    const size = (b, ww = w) => Object.assign(b.style, { width: ww + 'px', height: h + 'px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', flex: '0 0 auto', margin: '0', whiteSpace: 'nowrap' })
    const row = (...xs) => { const r = document.createElement('div'); r.className = 'g-row'; r.append(...xs); return r }
    const wrap = document.createElement('div'); wrap.className = 'g-foot'; foot.appendChild(wrap)
    const G = { Remove: 'rm', 'Edit input': 'ed', '＋ Add': 'add', Upchit: 'up' }
    if (o.top) { const u = B(o.top); size(u); u.style.width = '100%'; u.dataset.g = 'up'; wrap.appendChild(row(u)) }
    if (o.row1) { const bs = o.row1.map(t => { const b = B(t, t === 'Remove' ? 'danger' : t === 'Edit input' ? 'ghost' : ''); size(b); b.dataset.g = G[t] || ''; return b }); wrap.appendChild(row(...bs)) }
    if (o.file) {
      const f = document.createElement('div'); f.className = 'g-row g-filerow'; f.style.justifyContent = 'center'; f.style.gap = '8px'; f.style.height = h + 'px'
      const c = document.createElement('span'); c.className = 'g-count g-filecount'; c.textContent = `File ${o.file.k} of ${o.file.n}`
      if (o.file.n > 1) { const a = B('‹'), z = B('›'); size(a, 44); size(z, 44); a.disabled = o.file.k <= 1; z.disabled = o.file.k >= o.file.n; f.append(a, c, z) } else f.append(c)
      wrap.appendChild(f)
    }
    if (o.nav) {
      const prev = B('‹ Previous'), next = B('Next ›'); size(prev); size(next); prev.disabled = o.nav.k <= 1; next.disabled = o.nav.k >= o.nav.n; next.dataset.g = 'next'; prev.dataset.g = 'prev'
      const c = document.createElement('span'); c.className = 'g-count'; c.textContent = `${o.nav.word || 'Input'} ${o.nav.k} of ${o.nav.n}`
      const lo = row(prev, c, next); if (!PHONE) { lo.style.justifyContent = 'center'; lo.style.gap = '16px' }
      wrap.appendChild(lo)
    }
    /* his D3219: the line under the title reads the remark, then the file's name, one file too */
    const sub = pop.querySelector('.vn-sub'), fname = file && (file.getAttribute('alt') || file.getAttribute('title'))
    if (sub && fname && !sub.textContent.includes(fname)) sub.textContent = (sub.textContent.trim() ? sub.textContent.trim() + ' · ' : '') + fname
    return { w, h, rows: wrap.children.length }
  }, [o, PHONE])
}
/* the medical line under the title, as his D3179: the kind's long words gone, only the remark (the file's name added by foot2) */
async function medLine(p) {
  return p.evaluate(() => {
    const s0 = document.querySelector('#docViewPop .docview-sub'), s1 = document.querySelector('#docViewPop .vn-sub'); if (!s0 || !s1) return null
    /* the kind's own words hold a dash themselves ("medically down — cannot report to work"): the remark follows the last */
    const t = s0.textContent.trim(), i = t.lastIndexOf(' — ')
    let rest = i >= 0 ? t.slice(i + 3) : ''
    const fn = s0.querySelector('.docview-fname'); if (fn) rest = rest.replace(fn.textContent, '').trim()
    s1.textContent = rest; return { today: t, now: rest }
  })
}
const MEDP = {}
/* each card marked with its person's callsign, so a plain selector finds it (the marks are drawn with querySelectorAll) */
async function toMedical(p) {
  await toInputs(p); await press(p, '#inMedBtn'); await sleep(900)
  /* the card's text runs the callsign into its qualification box ("GritC…"), so it is matched by its start */
  await p.evaluate(() => document.querySelectorAll('[data-medcard]').forEach(c => { const n = ['Grit', 'Vector', 'Quill', 'Zenith'].find(x => c.textContent.trim().startsWith(x)); if (n) c.dataset.cdname = n }))
}
const cardSel = name => `[data-medcard][data-cdname="${name}"]`
async function openCard(p, name) { await press(p, p.locator(cardSel(name)).first()); await p.locator('#docViewPop:not([hidden])').waitFor({ timeout: 6000 }); await sleep(700) }
async function medSetup(ctx, p) {
  await toWar(p)
  for (const cs of ['Grit', 'Vector', 'Quill']) { const g = await grabPuckByName(p, cs); note('med', `puck ${cs}: ${g ? g.id : null}`); if (g) { PUCKS[g.id] = g.html; NAMES[cs] = g.id; MEDP[cs] = g.id } }
  for (const who of ['Grit', 'Vector', 'Quill']) for (const [h, t] of [['Medical certificate', '#eef4f8'], ['Appointment slip', '#f4f1e8']]) await slip(ctx, h, who, t)
  const I = (n, h, who) => ({ name: n, mimeType: 'image/png', buffer: IMGS[h + '|' + who] })
  /* Grit's ATT B the three days before his ATT C (13–17 Jul): one episode, two entries — the card holds both entries' files */
  await p.evaluate(o => window.fileInput(o), { person: MEDP.Grit, date: 'Jul 10', endDate: 'Jul 12', yr: 2026, type: 'ATT B', remarks: 'Fever', allday: true }); await sleep(600)
  await openInput(p, 'Fever'); await p.locator(`${WIN} .docfield input[type=file]`).first().setInputFiles([I('MC Grit 10 Jul.jpg', 'Medical certificate', 'Grit')]); await sleep(500); await saveWindow(p)
  for (const [who, files] of [['Grit', [I('MC Grit 13 Jul.jpg', 'Medical certificate', 'Grit'), I('Appointment slip Grit.jpg', 'Appointment slip', 'Grit')]], ['Vector', [I('MC Vector 13 Jul.jpg', 'Medical certificate', 'Vector')]], ['Quill', [I('MC Quill 6 Jul.jpg', 'Medical certificate', 'Quill')]]]) {
    await toMedical(p); await openCard(p, who)
    await p.evaluate(() => document.querySelector('#docViewEdit')?.click()); await p.locator(WIN).waitFor({ timeout: 6000 }); await sleep(500)
    await p.locator(`${WIN} .docfield input[type=file]`).first().setInputFiles(files); await sleep(500); await saveWindow(p)
    note('med', `${who}: ${files.length} file(s) added`)
  }
}
async function flowU(p) {
  const T = 'u'
  await toMedical(p)
  await mark(p, [[cardSel('Grit'), '1'], [cardSel('Vector'), '2']])
  await shot(p, `${T}-00-page`, ['#medView .med-down', '#medView .med-pend']); await mark(p, [])
  await openCard(p, 'Grit')
  note(T, 'today ' + JSON.stringify(await vfacts(p)))
  await drawnStyles(p, false); await sleep(300); await shot(p, `${T}-01-today`, [VIEW]); await drawnStyles(p, true)
  const G = MEDP.Grit
  /* the card opens on the ATT C it stands for (page 2 of 4: the ATT B's one file, then the ATT C's three — the demo's own
     "document" and the two filed above); Previous on today's pager steps back to the ATT B */
  await p.evaluate(() => document.querySelector('#docViewPrev')?.click()); await sleep(600)
  note(T, 'page 1 ' + JSON.stringify(await vfacts(p)))
  /* A — Previous / Next through the section's entries with files, card by card (Grit's ATT B, Grit's ATT C, Vector's OML) */
  await gTitle(p, G); await medLine(p); await foot2(p, { row1: ['Remove', 'Edit input', '＋ Add'], file: { k: 1, n: 1 }, nav: { k: 1, n: 3 } })
  await mark(p, [['[data-g="next"]', '1']]); await shot(p, `${T}-a1-grit-attb`, [VIEW]); await mark(p, [])
  await p.evaluate(() => document.querySelector('#docViewNext')?.click()); await sleep(600)
  note(T, 'page 2 ' + JSON.stringify(await vfacts(p)))
  await gTitle(p, G); await medLine(p); await foot2(p, { row1: ['Remove', 'Edit input', '＋ Add'], file: { k: 1, n: 3 }, nav: { k: 2, n: 3 } })
  await mark(p, [['.g-filerow', '1'], ['[data-g="next"]', '2']]); await shot(p, `${T}-a2-grit-attc`, [VIEW]); await mark(p, [])
  /* B — only through the one card's entries */
  await gTitle(p, G); await medLine(p); await foot2(p, { row1: ['Remove', 'Edit input', '＋ Add'], file: { k: 1, n: 3 }, nav: { k: 2, n: 2 } })
  await mark(p, [['[data-g="next"]', '1']]); await shot(p, `${T}-b-grit-attc`, [VIEW]); await mark(p, [])
  /* C — no Previous / Next; the file row through every file on the card, both entries (today's "2 of 4") */
  await gTitle(p, G); await medLine(p); await foot2(p, { row1: ['Remove', 'Edit input', '＋ Add'], file: { k: 2, n: 4 }, nav: null })
  await mark(p, [['.g-filerow', '1']]); await shot(p, `${T}-c-grit-attc`, [VIEW]); await mark(p, [])
  await closeViewer(p)
}
async function flowV(p) {
  const T = 'v'
  await toMedical(p)
  await mark(p, [[cardSel('Quill'), '1']]); await shot(p, `${T}-00-card`, ['#medView .med-pend']); await mark(p, [])
  await openCard(p, 'Quill')
  note(T, 'today ' + JSON.stringify(await vfacts(p)))
  await drawnStyles(p, false); await sleep(300); await mark(p, [['#docViewUpchit', '1']]); await shot(p, `${T}-01-today`, [VIEW]); await mark(p, []); await drawnStyles(p, true)
  const Q = MEDP.Quill
  /* A — Upchit in Edit input's place on that card */
  await gTitle(p, Q); await medLine(p); await foot2(p, { row1: ['Remove', 'Upchit', '＋ Add'], file: { k: 1, n: 2 }, nav: null })
  await mark(p, [['[data-g="up"]', '1']]); await shot(p, `${T}-a-in-place`, [VIEW]); await mark(p, [])
  /* B — a row of its own over the foot, on a Pending Upchit card only */
  await gTitle(p, Q); await medLine(p); await foot2(p, { top: 'Upchit', row1: ['Remove', 'Edit input', '＋ Add'], file: { k: 1, n: 2 }, nav: null })
  await mark(p, [['[data-g="up"]', '1']]); await shot(p, `${T}-b-own-row`, [VIEW]); await mark(p, [])
  await closeViewer(p)
}
const OPENW = ['bid-picker', 'raptor-sheet', 'daylist-sheet', 'select-sheet']
const openWin = p => p.evaluate(ids => ids.map(t => `[data-testid="${t}"]`).find(s => { const e = document.querySelector(s); return e && e.getBoundingClientRect().width > 0 }) || null, OPENW)
async function flowX(p) {
  const T = 'x'
  await toWar(p)
  /* Cutter's window on the Leave War: his leave of 1–3 Dec (an Inputs-page leave, three files) */
  let hit = null
  for (const s of [`[data-testid="row-${CUT}"] .whoedit`, `[data-band-id="${CUT}"] .whoedit`, `[data-testid="row-${CUT}"] td.who button`]) { const l = p.locator(s).first(); if (await l.count()) { await press(p, l); hit = s; break } }
  note(T, 'name pressed by ' + hit)
  await p.locator('[data-testid="person-window"]').waitFor({ timeout: 6000 }); await sleep(700)
  const PL = '[data-testid^="pw-line-"]'
  const lines = await numberLines(p, PL, '.m5-clip', { only: ['Dec'] }); note(T, 'lines ' + JSON.stringify(lines))
  await shot(p, `${T}-00-window`, ['[data-testid="person-window"]']); await mark(p, [])
  const k = (await kOf(p, PL, '.m5-clip', '1 Dec')) || (await kOf(p, PL, '.m5-clip', 'Dec 1')) || 1
  await openK(p, PL, '.m5-clip', k)
  note(T, 'today ' + JSON.stringify(await vfacts(p)))
  await drawnStyles(p, false); await sleep(300); await shot(p, `${T}-01-today`, [VIEW]); await drawnStyles(p, true)
  await gTitle(p, CUT); await foot2(p, { row1: ['Remove', 'Edit input', '＋ Add'], file: { k: 1, n: 3 }, nav: lines.n > 1 ? { k, n: lines.n } : null })
  await mark(p, [['[data-g="ed"]', '1']]); await shot(p, `${T}-02-edit-input`, [VIEW]); await mark(p, [])
  await closeViewer(p); await closeAll(p)
  /* the person's window is not among the sheets closeAll knows; on a phone it covers the grid */
  if (await p.locator('[data-testid="pw-close"]:visible').count()) { await press(p, '[data-testid="pw-close"]'); await sleep(400) }
  /* A — the leave's own window on the Leave War: what a tap on its day in the grid opens */
  await tap(p, CUT, '2026-12-01')
  const w = await openWin(p)
  note(T, 'A window ' + w + ' / inputs window open: ' + await p.locator(`${WIN}:visible`).count())
  if (w) { await oneButton(p); await shot(p, `${T}-a-war-window`, [w, `[data-testid="cell-${CUT}-2026-12-01"]`]) }
  else if (await p.locator(`${WIN}:visible`).count()) { await oneButton(p); await shot(p, `${T}-a-war-window`, [`${WIN} .airpop-box`, WIN]) }
  await closeAll(p); await p.keyboard.press('Escape').catch(() => {}); await sleep(300)
  /* B — the Inputs page's window (drawn on the Inputs page: a page change closes it, seen in this chat's first run, so it
     cannot be shown over the Leave War without a build; the picture is cropped to the window) */
  await openInput(p, 'Dental surgery')
  await oneButton(p); await shot(p, `${T}-b-inputs-window`, [`${WIN} .airpop-box`, WIN])
  await p.keyboard.press('Escape'); await sleep(400)
  for (const s of ['[data-testid="discard-yes"]', 'button:has-text("Discard")']) if (await p.locator(s + ':visible').count()) { await press(p, s); await sleep(300) }
}
/* W — today's History line for a file change on an input (Grit's ATT C, given its files in medSetup): the line a pending bid
   would gain. Edit Schedule's week of 13 Jul, the admin's Changes window. */
async function flowW(p) {
  const T = 'w'
  await p.evaluate(() => window.go('editsched')); await sleep(1500)
  await press(p, '#histBtn'); await p.locator('.chgwin:not([hidden])').waitFor({ timeout: 6000 }); await sleep(600)
  const has = () => p.evaluate(() => [...document.querySelectorAll('.chgwin .cw-txt, .chgwin .cw-det')].some(e => /document/.test(e.textContent)))
  if (!(await has())) for (const t of ['All', 'Everything', 'Week']) { const b = p.locator('.chgwin button').filter({ hasText: new RegExp('^' + t) }).first(); if (await b.count()) { await press(b.page(), b); await sleep(500); if (await has()) break } }
  const line = await p.evaluate(() => {
    const e = [...document.querySelectorAll('.chgwin .cw-txt, .chgwin .cw-det')].find(x => /document/.test(x.textContent)); if (!e) return null
    const row = e.closest('li, .cw-row, .cw-item, div'); row.setAttribute('data-wline', '1'); row.scrollIntoView({ block: 'center' }); return row.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)
  })
  note(T, 'line ' + JSON.stringify(line))
  await mark(p, line ? [['[data-wline="1"]', '1']] : []); await shot(p, `${T}-01-history`, ['.chgwin']); await mark(p, [])
  await p.keyboard.press('Escape').catch(() => {})
}
async function dragSel(p, [w1, d1, w2, d2]) {
  await R.reach(p, w1, d1)
  const box = async (w, d) => (await p.locator(`[data-testid="cell-${w}-${d}"]`).first().boundingBox())
  const a = await box(w1, d1), b = await box(w2, d2)
  const A = { x: a.x + a.width / 2, y: a.y + a.height / 2 }, Bp = { x: b.x + b.width / 2, y: b.y + b.height / 2 }
  if (!PHONE) { await p.mouse.move(A.x, A.y); await p.mouse.down(); await p.mouse.move(A.x + 8, A.y); await p.mouse.move(Bp.x, Bp.y, { steps: 8 }); await p.mouse.up() }
  else {
    const c = await p.context().newCDPSession(p)
    const t = (type, pt) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [{ x: pt.x, y: pt.y }] : [] })
    await t('touchStart', A); await sleep(300)
    for (let i = 1; i <= 10; i++) { await t('touchMove', { x: A.x + (Bp.x - A.x) * i / 10, y: A.y + (Bp.y - A.y) * i / 10 }); await sleep(30) }
    await t('touchEnd'); await c.detach()
  }
  await p.locator('[data-testid="select-sheet"]').waitFor({ state: 'visible', timeout: 4000 }); await sleep(500)
}
async function flowY(p) {
  const T = 'y', S = '[data-testid="select-sheet"]'
  await toWar(p)
  /* Ranger's own bids of 21 Dec (one file) and 23 Dec (three files), and the day between, picked in one drag */
  await dragSel(p, [RAN, '2026-12-21', RAN, '2026-12-23'])
  note(T, 'window: ' + JSON.stringify(await p.evaluate(s => (document.querySelector(s)?.textContent || '').replace(/\s+/g, ' ').slice(0, 300), S)))
  await drawnStyles(p, false); await sleep(300); await shot(p, `${T}-01-today`, [S, `[data-testid="cell-${RAN}-2026-12-21"]`, `[data-testid="cell-${RAN}-2026-12-23"]`]); await drawnStyles(p, true)
  const inp = p.locator(`${S} .docfield input[type=file]`).first()
  if (await inp.count()) { await inp.setInputFiles(F.one('ranger 21-23')); await sleep(600) } else note(T, 'NO FILE INPUT in the drag window')
  await oneButton(p); await mark(p, [[`${S} .d1-btn`, '1']]); await shot(p, `${T}-a-file-added`, [S]); await mark(p, [])
  /* B — no Document button in the drag window: files only from each leave's own window */
  await p.evaluate(s => { const d = document.querySelector(`${s} .d1-btn`); if (d) d.classList.add('vf-gone'); const bp = document.querySelector(`${s} .bp-doc`); if (bp) bp.classList.add('vf-gone') }, S)
  await shot(p, `${T}-b-no-button`, [S])
  await p.keyboard.press('Escape'); await sleep(400); await closeAll(p)
}

/* ---- chat 261: the readings of the plan's section 8 (R1, R3–R6) and the stop at 20 files, the parts no earlier picture
   shows — `--only r`. R4: Approvals for an admin with his D3218 foot, look only. R5: the Inputs list's "No document" beside
   a paperclip. R1 and R6: Ranger, a member, on a day of his own with nothing on it — "Add", then a file picked (the
   paperclip and 1, no file window, no bid yet), then the leave tapped. 20: his 23 Dec bid's button drawn reading 20. ---- */
async function flowR(ctx, p) {
  const T = 'r'
  await step('r4 approvals, an admin', async () => {
    await toWar(p); await press(p, '[data-testid="lw-tab-approvals"]'); await sleep(1200)
    const AL = '[data-testid^="appr-line-"]'
    const lines = await numberLines(p, AL, '.appr-clip', { only: ['21 Dec', '22 Dec', '23 Dec'] }); note(T, 'approvals order: ' + JSON.stringify(lines))
    await shot(p, `${T}4-01-approvals`, ['[data-flow]'], { all: true }); await mark(p, [])
    await openK(p, AL, '.appr-clip', 1)
    const v = await vfacts(p); note(T, 'approvals window ' + JSON.stringify(v))
    const n = +((v.count.match(/of (\d+)/) || [])[1] || 1)
    await gTitle(p, await whoOf(p)); await foot2(p, { row1: null, file: { k: 1, n }, nav: { k: 1, n: lines.n } })
    await mark(p, [['#docViewPop .g-foot', '1']]); await shot(p, `${T}4-02-window`, [VIEW]); await mark(p, [])
    await closeViewer(p); await press(p, '[data-testid="lw-tab-grid"]'); await sleep(800)
  })
  await step('r5 the Inputs list', async () => {
    await toList(p)
    const got = await p.evaluate(([line, clip]) => {
      const ls = [...document.querySelectorAll(line)].filter(l => l.getBoundingClientRect().height > 0)
      const a = ls.find(l => l.textContent.includes('Brother wedding')), b = ls.find(l => l.textContent.includes('Family day'))
      if (a) { a.scrollIntoView({ block: 'center' }); a.dataset.r5 = 'a'; a.querySelector(clip)?.setAttribute('data-r5c', '1') }
      if (b) { b.dataset.r5 = 'b'; b.querySelector('.in-nodoc, .icard-nodoc')?.setAttribute('data-r5n', '1') }
      return { a: !!a, b: !!b, words: b?.querySelector('.in-nodoc, .icard-nodoc')?.textContent || null }
    }, [LINE, CLIP])
    note(T, 'list ' + JSON.stringify(got)); await sleep(300)
    await mark(p, [['[data-r5c]', '1'], ['[data-r5n]', '2']])
    /* the numbers moved clear of the words they point at ("No document" lost its first letters under the 2) */
    await p.evaluate(() => document.querySelectorAll('.cd-tag').forEach(t => { t.style.left = (parseFloat(t.style.left) - 14) + 'px'; t.style.top = (parseFloat(t.style.top) - 6) + 'px' }))
    await shot(p, `${T}5-01-list`, ['[data-r5]'], { all: true }); await mark(p, [])
  })
  const m = await ctx.newPage(); CUR = m; m.setDefaultTimeout(10000)
  await signIn(m, 'us', 'us'); await style(m); await toWar(m)
  const W = '[data-testid="bid-picker"]', DAY = '2026-12-29'
  await step('r1 a new bid', async () => {
    await tap(m, RAN, DAY)
    note(T, 'empty day window: ' + JSON.stringify(await m.evaluate(s => (document.querySelector(s)?.textContent || '').replace(/\s+/g, ' ').slice(0, 200), W)))
    await oneButton(m); await mark(m, [[`${W} .d1-btn`, '1']]); await shot(m, `${T}1-01-empty-day`, [W]); await mark(m, [])
    await m.locator(`${W} .docfield input[type=file]`).first().setInputFiles(F.one('ranger 29')); await sleep(600)
    note(T, 'file window open after the pick: ' + await viewerUp(m))
    await oneButton(m); await mark(m, [[`${W} .d1-btn`, '1'], [`${W} [data-testid="bid-LL"]`, '2']]); await shot(m, `${T}1-02-file-held`, [W]); await mark(m, [])
    await press(m, `${W} [data-testid="bid-LL"]`); await sleep(900); await closeAll(m)
    await tap(m, RAN, DAY)
    note(T, 'after the tap: ' + JSON.stringify(await m.evaluate(s => (document.querySelector(s)?.textContent || '').replace(/\s+/g, ' ').slice(0, 200), W)))
    await oneButton(m); await mark(m, [[`${W} .d1-btn`, '1']]); await shot(m, `${T}1-03-placed`, [W]); await mark(m, [])
    await closeAll(m)
  })
  await step('r20 the button at 20 files', async () => {
    await tap(m, RAN, '2026-12-23')
    await oneButton(m)
    await m.evaluate(s => { const sp = document.querySelector(`${s} .d1-btn span`); if (sp) sp.textContent = '20' }, W)
    await mark(m, [[`${W} .d1-btn`, '1']]); await shot(m, `${T}20-01-twenty`, [W]); await mark(m, [])
    await closeAll(m)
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
  await setup(ctx)
  const p = await ctx.newPage(); CUR = p; p.setDefaultTimeout(10000)
  await signIn(p, 'ad', 'a'); await style(p); await toWar(p); await grabPucks(p)
  if (want('f1')) await step('f1 inputs list', () => flowInputsList(p))
  if (want('f3')) await step('f3 own window', () => flowOwnWindow(p))
  if (want('f4')) await step('f4 calendar', () => flowCalendar(p))
  if (want('f5')) await step('f5 approvals', () => flowApprovals(p))
  if (want('f8')) await step('f8 medical', () => flowMedical(p))
  if (want('f9')) { await step('f9a his idea', () => flowT(p, 'a')); await step('f9b next through every file', () => flowT(p, 'b')); await step('f9c one row lower', () => flowT(p, 'c')); await step('f9d wider arrows', () => flowT(p, 'd')); if (!PHONE) { await step('f9e desktop stacked', () => flowT(p, 'e')); await step('f9f desktop stacked tight', () => flowT(p, 'f')) } }
  if (want('f10')) await step('f10 the label', () => flowLabel(p))
  /* chat 257: U, V, W, X, Y — the Medical entries and their files filed first (for U, V and W) */
  if (want('u') || want('v') || want('w')) await step('med setup', () => medSetup(ctx, p))
  if (want('u')) await step('u medical', () => flowU(p))
  if (want('v')) await step('v upchit', () => flowV(p))
  if (want('w')) await step('w history', () => flowW(p))
  if (want('x')) await step('x edit input from the war', () => flowX(p))
  if (want('y')) await step('y drag window', () => flowY(p))
  if (ONLY && ONLY.includes('r')) await flowR(ctx, p)   /* chat 261: only when asked for by name */
  await p.close()
  if (want('f6') || want('f7')) await flowMember(ctx)
  console.log('\nDONE')
} catch (e) { console.log('FAILED', String(e.message || e).split('\n')[0]) }
finally {
  /* a run of only f9 (chat 248) writes its own facts and measure files, so the full run's stay as they were */
  const SUF = ONLY && ONLY.length === 1 && /^f(9|10)$/.test(ONLY[0]) ? '-' + ONLY[0] : ONLY && ONLY.every(k => /^[uvwxy]$/.test(k)) ? '-uvxy' : ONLY && ONLY.length === 1 && ONLY[0] === 'r' ? '-r' : '' /* f10: chat 252, the same; u v x y: chat 257; r: chat 261 */
  writeFileSync(path.join(IMG, `facts-${DEV}${SUF}.json`), JSON.stringify({ pics, notes, errs }, null, 1))
  /* the measure (chat 245): within each flow the window and Next stay put on the screen at every step */
  const byFlow = {}; for (const x of NEXTS) (byFlow[x.flow] ||= []).push(x)
  const still = {}
  for (const [fl, xs] of Object.entries(byFlow)) {
    const nav = xs.filter(x => x.nextX !== null)
    const same = k => new Set((k.startsWith('next') ? nav : xs).map(x => x[k])).size <= 1
    still[fl] = { unmoved: ['boxTop', 'boxH', 'nextX', 'nextY', 'fileTop'].every(same), steps: xs.map(x => `${x.who} ${x.file ? 'file ' + x.file : '1 file'}: window top ${x.boxTop} tall ${x.boxH}, file box ${x.fileTop} down it, Next at ${x.nextX},${x.nextY}`) }
    console.log('MEASURE', fl, still[fl].unmoved ? 'NEXT NEVER MOVES' : 'MOVED'); still[fl].steps.forEach(l => console.log('   ', l))
  }
  writeFileSync(path.join(IMG, `measure-${DEV}${SUF}.json`), JSON.stringify(still, null, 1))
  console.log('pictures:', pics.length, '| errors:', errs.length, errs.slice(0, 6))
  await browser.close()
}
