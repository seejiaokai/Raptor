// 3 Dec 26, chat 235 — his D3137 and D3138 drawn on the real app, beside today's look: the document viewer's top line with
// the leave's dates and number of days ("Cutter · LL · 1–3 Dec · 3 days"), and, opened from a list (the Inputs list,
// Approvals), "‹ Previous" and "Next ›" at its foot going through that list's inputs that have files ("Input 2 of 4"),
// the top arrows still stepping one input's own files.
// 3 Dec 26, chat 237 — his idea (3 Dec, "/impeccable perhaps the top title could use the coloured chip like for what is
// displayed for e.g LL"): a third picture of each, "-box", the top line's code drawn as the grid's coloured box (his D1327
// names every place the app names a kind in words) and, by D1328, the line under it without the kind's long words. Before each "new" picture the page is changed in the browser only;
// nothing under raptor-port/src changes. Entries are filed by the test bridge's Inputs writer and their files attached in
// each entry's own window, as draw-docs.mjs does; Ranger's bids with files are placed by his own war window. Run from
// raptor-port/, one size a process:
//   node docs/mock/2026-12-02-documents-everywhere/draw-viewer.mjs --size p|d --url http://localhost:4235/
process.env.RC_LIB = '1'
import path from 'node:path'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const HERE = path.dirname(fileURLToPath(import.meta.url))
const R = await import('../2026-11-27-war-window-states/rollcall-today.mjs')
const { PW, PHONE, sleep, press, tap, closeAll, signIn, toWar, CUT, RAN } = R
const IMG = path.join(HERE, 'img-viewer')
mkdirSync(IMG, { recursive: true })
/* VW=375 (chat 242, his "Will there be issues for other phone sizes?"): a smaller iPhone's width (the mini / SE); NOCLOSE=1
   (his "Or do we need close? since theres a X at the top"): the last row without Close, the ✕ at the top closing */
const VW = Number(process.env.VW || 0), NOCLOSE = process.env.NOCLOSE === '1'
const DEV = (PHONE ? 'phone' : 'desktop') + (VW ? VW : '') + (NOCLOSE ? '-noclose' : '')
/* `--only E` (chat 242): draw only his question E's pictures; the setup still runs */
const ONLY = (i => i > 0 ? process.argv[i + 1] : null)(process.argv.indexOf('--only'))

const CSS = `
.cd-tag{position:fixed;z-index:99999;font:700 12px/18px system-ui,sans-serif;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#FFD60A;color:#000;text-align:center;box-sizing:border-box;pointer-events:none}
.cd-mark{outline:2px dashed #FFD60A !important;outline-offset:2px;border-radius:6px}
*{scroll-behavior:auto !important}
/* the proposal: Previous / Next across the list's inputs, its count between them */
.vn-nav{display:inline-flex;align-items:center;gap:8px}
.vn-count{font-size:13px;color:var(--ink-2);white-space:nowrap;font-variant-numeric:tabular-nums;min-width:8.5em;text-align:center}
/* one width for "Input 2 of 2" and "Input 10 of 10", so Next never moves under the mouse as it is clicked through */
.airpop-foot.vn-on{flex-wrap:wrap;row-gap:10px}
.airpop-foot.vn-on .vn-nav.own{flex:1 1 100%;justify-content:space-between}
/* desktop (3 Dec 26, his "is this centralised"): centred on the window itself, under the top file arrows, whatever the
   widths of Edit input and Close at the ends */
/* the foot is already sticky to the window's bottom (16-medical.css), which also anchors the centred row — overriding it to
   relative dropped the foot below an overflowing window (the first centred run, Approvals) */
/* the code as the grid's box (matrix.css .c.k-ll / .c.s-a; the size of Approvals' .appr-box), copied, not imported */
.vn-title{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}
.vn-box{display:inline-flex;align-items:center;justify-content:center;height:22px;min-width:34px;padding:0 4px;border-radius:4px;box-sizing:border-box;font-size:11px;font-weight:700;background:rgba(var(--h),var(--fill));color:var(--bx-ink);box-shadow:inset 0 0 0 1px rgba(var(--h),.85)}
.vn-box.k-ll{--h:var(--k-ll);--bx-ink:var(--k-ll-ink);--fill:var(--k-ll-fill)}
.vf-row{display:flex;gap:8px;align-items:center;flex:1 1 100%}
.vf-row.vf-mid{flex:0 0 auto;margin:0 auto}
.vf-gone{display:none !important}
.airpop-foot:has(.vf-row){flex-wrap:wrap;row-gap:10px}
.airpop-foot.vn-on.vn-mid .vn-nav{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}
`
async function style(p) { await p.addStyleTag({ content: CSS }) }

const pdf = w => Buffer.from(`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 400]>>endobj\n% ${w}\ntrailer<</Root 1 0 R>>\n%%EOF`)
let PNG = null
const F = {}
function makeFiles() {
  const P = (name, w) => ({ name, mimeType: 'application/pdf', buffer: pdf(w) })
  const I = name => ({ name, mimeType: 'image/png', buffer: PNG })
  F.one = [P('Leave approval Cutter 1 Dec 2026 dental appointment.pdf', 'a')]
  F.three = [P('Leave approval Cutter 1 Dec 2026 dental appointment.pdf', 'a'), I('Dental clinic appointment slip.jpg'), P('MC.pdf', 'b')]
}

async function mark(p, list) {
  return p.evaluate(list => {
    document.querySelectorAll('.cd-tag').forEach(t => t.remove()); document.querySelectorAll('.cd-mark').forEach(e => e.classList.remove('cd-mark'))
    for (const [sel, text] of list) {
      const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) continue
      e.classList.add('cd-mark')
      const r = e.getBoundingClientRect(), t = document.createElement('span'); t.className = 'cd-tag'; t.textContent = text; document.body.appendChild(t)
      t.style.left = Math.max(2, r.left - 8) + 'px'; t.style.top = Math.max(2, r.top - 8) + 'px'
    }
  }, list)
}
const pics = [], notes = []
const note = (k, s) => { notes.push(`${k}-${DEV}: ${s}`); console.log('  NOTE', k, s) }
async function clip(p, name) {
  await sleep(350)
  const file = `${name}-${DEV}.png`
  const box = await p.evaluate(() => {
    const els = [document.querySelector('#docViewPop .docviewbox'), ...document.querySelectorAll('.cd-tag')].filter(Boolean)
    const rs = els.map(e => e.getBoundingClientRect())
    const x = Math.max(0, Math.min(...rs.map(r => r.left)) - 6), y = Math.max(0, Math.min(...rs.map(r => r.top)) - 6)
    return { x, y, width: Math.min(innerWidth, Math.max(...rs.map(r => r.right)) + 6) - x, height: Math.min(innerHeight, Math.max(...rs.map(r => r.bottom)) + 6) - y }
  })
  await p.screenshot({ path: path.join(IMG, file), clip: box })
  pics.push(file); console.log('  picture', file, Math.round(box.width) + 'x' + Math.round(box.height))
}
const facts = async p => p.evaluate(() => {
  const t = s => (document.querySelector(s)?.textContent || '').trim()
  return { title: t('#docViewTitle'), sub: t('.docview-sub'), count: t('.docview-count'), foot: t('#docViewPop .airpop-foot') }
})
async function closeViewer(p) {
  for (let i = 0; i < 2; i++) {
    const up = await p.evaluate(() => { const e = document.querySelector('#docViewPop'); return !!e && !e.hidden })
    if (!up) return
    const b = p.locator('#docViewDone:visible, #docViewClose:visible').first()
    if (await b.count()) await press(p, b); else await p.keyboard.press('Escape')
    await sleep(350)
  }
}
async function step(name, fn) {
  console.log(`\n== ${name}`)
  try { await fn() } catch (e) { console.log('  STEP FAILED', name, String(e.message || e).split('\n')[0]); notes.push(`${name}-${DEV}: FAILED ${String(e.message || e).split('\n')[0]}`) }
}

/* ---- the proposal, drawn into the open viewer ---- */
async function propose(p, title, k, n) {
  await p.evaluate(([title, k, n, PHONE]) => {
    /* beside the app's own nodes, never rewriting them: React removes its own on close (a rewritten one broke the page) */
    const t0 = document.querySelector('#docViewTitle')
    t0.style.display = 'none'
    const t1 = document.createElement('b'); t1.className = 'vn-title'; t1.textContent = title; t0.after(t1)
    const foot = document.querySelector('#docViewPop .airpop-foot')
    foot.querySelectorAll('.vn-nav, .vn-spacer').forEach(e => e.remove())
    const nav = document.createElement('span'); nav.className = 'vn-nav' + (PHONE ? ' own' : '')
    nav.innerHTML = `<button type="button" class="abtn"${k <= 1 ? ' disabled' : ''}>‹ Previous</button><span class="vn-count">Input ${k} of ${n}</span><button type="button" class="abtn"${k >= n ? ' disabled' : ''}>Next ›</button>`
    foot.classList.add('vn-on')
    if (PHONE) foot.prepend(nav)
    else {
      /* desktop: centred on the window, the foot's own row left as it is */
      foot.classList.add('vn-mid'); foot.appendChild(nav)
    }
    /* his lesson 176 (D3154, 3 Dec): the pair one width — the longer word's — so the count sits exactly between them */
    const bs = [...nav.querySelectorAll('button')]; bs.forEach(b => { b.style.width = '' })
    const w = Math.ceil(Math.max(...bs.map(b => b.getBoundingClientRect().width))); bs.forEach(b => { b.style.width = w + 'px'; b.style.justifyContent = 'center'; b.style.textAlign = 'center' })
  }, [title, k, n, PHONE])
}
/* lesson 176's check: each pair's widths, and how far the count sits from the middle between its two buttons */
async function evenness(p) {
  return p.evaluate(() => {
    const R = e => e.getBoundingClientRect(), mid = r => (r.left + r.right) / 2
    const nb = [...document.querySelectorAll('.vn-nav button')], c = document.querySelector('.vn-count')
    const fb = [...document.querySelectorAll('#docViewPop .abtn')].filter(b => /Add|Remove/.test(b.textContent))
    const out = {}
    if (nb.length === 2 && c) { const [a, b] = nb.map(R); out.navW = [Math.round(a.width), Math.round(b.width)]; out.countOff = Math.round((mid(R(c)) - (a.right + b.left) / 2) * 10) / 10; out.navGaps = [Math.round(R(c).left - a.right), Math.round(b.left - R(c).right)] }
    if (fb.length === 2) { const [a, b] = fb.map(R); out.fileW = [Math.round(a.width), Math.round(b.width)]; const ar = document.querySelector('.docview-nav'); if (ar && Math.abs(R(ar).top - a.top) < 30) out.fileGaps = [Math.round(R(ar).left - a.right), Math.round(b.left - R(ar).right)] }
    const row = document.querySelector('#docViewDone')?.parentElement
    if (row) { const items = [...row.children].filter(e => e.tagName === 'BUTTON' && R(e).width > 0 && Math.abs(R(e).top - R(document.querySelector('#docViewDone')).top) < 4).map(R).sort((x, y) => x.left - y.left); out.lastRowGaps = items.slice(1).map((r, i) => Math.round(r.left - items[i].right)) }
    return out
  })
}
/* his idea of 3 Dec: the title's code as the grid's box, and the line under it without the kind's long words (D1328) */
async function boxTitle(p, who, code, kind, rest, long) {
  await p.evaluate(([who, code, kind, rest, long]) => {
    const t = document.querySelector('.vn-title'); if (!t) return
    t.textContent = ''
    const a = document.createElement('span'); a.textContent = who
    const b = document.createElement('span'); b.className = 'vn-box k-' + kind; b.textContent = code
    const c = document.createElement('span'); c.textContent = rest
    t.append(a, b, c)
    const s0 = document.querySelector('.docview-sub'); if (!s0) return
    let left = s0.textContent.trim()
    if (left.toLowerCase().startsWith(long)) left = left.slice(long.length).replace(/^\s*[—·]\s*/, '')
    s0.style.display = 'none'
    const s1 = document.createElement('div'); s1.className = 'docview-sub vn-sub'; s1.textContent = left; s0.after(s1)
  }, [who, code, kind, rest, long])
}
/* his next idea of 3 Dec ("If we also use puck design for the name?"): the name as his puck, the schedule's own (taken
   whole from the Leave War's page, as puckHtml draws it for Approvals and the day list — lesson 25, never a look-alike) */
const PUCKS = {}
async function grabPucks(p) {
  await toWar(p); await sleep(800)
  for (const id of [CUT, RAN]) PUCKS[id] = await p.evaluate(id => {
    const e = [...document.querySelectorAll(`.puck[data-person="${id}"]`)].find(x => x.getBoundingClientRect().width > 0) || document.querySelector(`.puck[data-person="${id}"]`)
    if (!e) return null
    /* as puckHtml draws it (no warning): the grid's copy wears the week's flags — a red conflict ring, a "C" chip */
    const c = e.cloneNode(true); c.removeAttribute('tabindex'); c.classList.add('sm'); c.classList.remove('warn', 'hard', 'note', 'sel', 'on')
    ;[...c.classList].filter(k => /^box/.test(k)).forEach(k => c.classList.remove(k)); c.querySelectorAll('.lchip').forEach(x => x.remove())
    return c.outerHTML
  }, id)
  note('pucks', JSON.stringify(Object.fromEntries(Object.entries(PUCKS).map(([k, v]) => [k, v ? v.slice(0, 160) : null]))))
}
async function puckName(p, id) {
  await p.evaluate(html => {
    const t = document.querySelector('.vn-title'); if (!t || !html) return
    const w = document.createElement('span'); w.className = 'vn-puck'; w.innerHTML = html
    t.firstElementChild.replaceWith(w)
  }, PUCKS[id])
  return p.evaluate(() => { const e = document.querySelector('.vn-puck .puck'); if (!e) return null; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { w: Math.round(r.width), h: Math.round(r.height), bg: s.backgroundColor } })
}
/* Q1–Q4 of 2 Dec put again with everything ruled since (chat 237): "＋ Add file" / "Remove file" (Fable's words, 2 Dec) placed
   two ways — A, a row of their own at the foot (2 Dec's phone drawing, now on both sizes: on a desktop the foot's left end
   would run into the centred Previous / Next); B, at the top either side of the file arrows "‹ 1 of 3 ›", which step the
   same files. Placed beside the app's nodes, never moving them. */
async function fileButtons(p, where) {
  return p.evaluate(where => {
    document.querySelectorAll('.vf-row, .vf-b').forEach(e => e.remove())
    const nav0 = document.querySelector('.vn-nav'); if (nav0) nav0.style.top = ''
    document.querySelectorAll('.vf-gone').forEach(e => { e.classList.remove('vf-gone') })
    const foot0 = document.querySelector('#docViewPop .airpop-foot'); if (foot0) { foot0.style.justifyContent = ''; foot0.style.columnGap = '' }
    const B = (t, g) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn' + (g ? ' ghost' : ''); b.textContent = t; b.style.justifyContent = 'center'; b.style.textAlign = 'center'; return b }
    /* lesson 176: a pair one width, the longer word's — and, where `also` is given, the same width as that pair too */
    /* …and one height: the "＋" glyph made "＋ Add file" two points taller than "Remove file"; both take the plainer button's */
    const pair = (bs, also = []) => { const all = [...bs, ...also]; all.forEach(b => { b.style.width = ''; b.style.height = '' }); const w = Math.ceil(Math.max(...all.map(b => b.getBoundingClientRect().width))); const h = Math.min(...bs.map(b => b.getBoundingClientRect().height)); all.forEach(b => { b.style.width = w + 'px' }); bs.forEach(b => { b.style.height = h + 'px'; b.style.boxSizing = 'border-box'; b.style.display = 'inline-flex'; b.style.alignItems = 'center' }); return w }
    if (where === 'last' || where === 'last2') {
      /* C, his idea (3 Dec, "/impeccable can the add file and remove file go to the middle of the last row?"): between Edit
         input and Close, each its own item of the row so the row's four buttons are spaced evenly (lesson 176) */
      const done = document.querySelector('#docViewDone'); const foot = done.parentElement
      /* last2: his own shorter words of 2 Dec, "＋ Add" / "Remove" (Q1), to see whether they fit where the longer do not */
      const a = B(where === 'last2' ? '＋ Add' : '＋ Add file'), r = B(where === 'last2' ? 'Remove' : 'Remove file', true)
      for (const b of [a, r]) { b.classList.add('vf-b'); foot.insertBefore(b, done) }
      pair([a, r])
      /* the four spaced evenly by hand: the app's row keeps its own gap and margins, so space-between alone left 24 / 8 / 8 */
      const R = e => e.getBoundingClientRect()
      const ed = document.querySelector('#docViewEdit'), four = [ed, a, r, done].filter(Boolean)
      /* the row's own gap set to nothing while measuring: three of the app's gaps are wider than a phone's spare room */
      four.forEach(x => { x.style.marginLeft = '0px'; x.style.marginRight = '0px' }); foot.style.justifyContent = 'flex-start'; foot.style.columnGap = '0px'
      /* packed to the left first, the gaps the app's own row leaves measured, then each widened so all three are equal and Close
         ends where it stood */
      const fcs = getComputedStyle(foot), right = R(foot).right - parseFloat(fcs.paddingRight || 0)
      const oneRow = four.every(x => Math.abs(R(x).top - R(four[0]).top) < 4)
      if (oneRow) {
        const d = four.slice(1).map((x, i) => R(x).left - R(four[i]).right)
        const g = (d.reduce((s, v) => s + v, 0) + (right - R(four[3]).right)) / 3
        four.slice(1).forEach((x, i) => { x.style.marginLeft = Math.max(0, g - d[i]) + 'px' })
      }
      const edit = document.querySelector('#docViewEdit'), nav = document.querySelector('.vn-nav')
      const d = R(done), m = { left: R(a).left, right: R(r).right, top: R(a).top, bottom: R(a).bottom }, e = edit && R(edit), n = nav && R(nav)
      return { gapEdit: e ? Math.round(m.left - e.right) : null, gapClose: Math.round(d.left - m.right), sameRow: Math.abs(R(r).top - d.top) < 4 && Math.abs(R(a).top - d.top) < 4, hitsNav: !!(n && m.right > n.left && m.left < n.right && m.bottom > n.top && m.top < n.bottom) }
    }
    if (where === 'foot') {
      /* A: a row of their own above Previous / Next, the four one width so they stand in two columns, Add over Previous and
         Remove over Next — on a phone at the row's ends, on a desktop over the centred pair */
      const foot = document.querySelector('#docViewPop .airpop-foot')
      const a = B('＋ Add file'), r = B('Remove file', true)
      const row = document.createElement('div'); row.className = 'vf-row'; row.append(a, r)
      foot.classList.add('vn-on'); foot.prepend(row)
      const nav = foot.querySelector('.vn-nav'), nb = nav ? [...nav.querySelectorAll('button')] : []
      pair([a, r], nb)
      if (nav && foot.classList.contains('vn-mid')) {
        /* desktop: the pair over Previous / Next, the count's width between them */
        const sp = document.createElement('span'); sp.className = 'vf-sp'; sp.style.width = nav.querySelector('.vn-count').getBoundingClientRect().width + 'px'
        a.after(sp); row.style.justifyContent = 'center'
        const done = document.querySelector('#docViewDone')
        if (done) { const fr = foot.getBoundingClientRect(), c = done.getBoundingClientRect(); nav.style.top = (c.top + c.height / 2 - fr.top) + 'px' }
      } else row.style.justifyContent = 'space-between'
    } else {
      /* B: either side of the file arrows "‹ 1 of 3 ›", the same gap on each side, the group centred with the arrows; the two one
         width and the arrows' height, their middles on the arrows' middle */
      const nav = document.querySelector('.docview-nav'); const host = nav.parentElement
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
      const a = B('＋ Add file'), r = B('Remove file', true)
      for (const b of [a, r]) { b.classList.add('vf-b'); b.style.position = 'absolute'; host.appendChild(b) }
      const w = pair([a, r])
      const arrow = nav.querySelector('button'), ah = arrow ? arrow.getBoundingClientRect().height : a.offsetHeight
      for (const b of [a, r]) { b.style.height = ah + 'px'; b.style.boxSizing = 'border-box' }
      const hr = host.getBoundingClientRect()
      /* the arrows' own extent (their first and last button), not the row they sit in */
      const btns = [...nav.querySelectorAll('button')].map(x => x.getBoundingClientRect())
      const nl = Math.min(...btns.map(x => x.left)), nrr = Math.max(...btns.map(x => x.right)), cy = (btns[0].top + btns[0].bottom) / 2
      const box = document.querySelector('.docview-body') || host, br = box.getBoundingClientRect(), cs = getComputedStyle(box)
      const lim = { l: br.left + parseFloat(cs.paddingLeft || 0), r: br.right - parseFloat(cs.paddingRight || 0) }
      const gap = Math.max(0, Math.min(12, nl - lim.l - w, lim.r - nrr - w))
      a.style.left = (nl - gap - w - hr.left) + 'px'; r.style.left = (nrr + gap - hr.left) + 'px'
      for (const b of [a, r]) b.style.top = (cy - ah / 2 - hr.top) + 'px'
      a.dataset.gap = r.dataset.gap = String(Math.round(gap))
    }
    const R = e => e && e.getBoundingClientRect()
    const add = R([...document.querySelectorAll('#docViewPop .abtn')].find(b => b.textContent === '＋ Add file')), rm = R([...document.querySelectorAll('#docViewPop .abtn')].find(b => b.textContent === 'Remove file'))
    const arrows = [...document.querySelectorAll('.docview-nav button')].map(x => x.getBoundingClientRect())
    const al = arrows.length ? Math.min(...arrows.map(x => x.left)) : null, ar = arrows.length ? Math.max(...arrows.map(x => x.right)) : null
    return where === 'top' ? { gapAddToArrows: Math.round(al - add.right), gapArrowsToRemove: Math.round(rm.left - ar), add: Math.round(add.width), rm: Math.round(rm.width) } : { add: add && Math.round(add.width), rm: rm && Math.round(rm.width) }
  }, where)
}
/* the middles of the window, the top file arrows and the new Previous / Next, and whether they touch the end buttons */
async function centres(p) {
  return p.evaluate(() => {
    const c = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return Math.round((r.left + r.right) / 2) }
    const R = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null }
    const nav = R('.vn-nav'), edit = R('#docViewEdit'), done = R('#docViewDone')
    return { window: c('#docViewPop .docviewbox'), fileArrows: c('.docview-nav'), inputArrows: c('.vn-nav'),
      gapToEdit: nav && edit ? Math.round(nav.left - edit.right) : null, gapToClose: nav && done ? Math.round(done.left - nav.right) : null,
      box: (b => b && [Math.round(b.top), Math.round(b.bottom)])(R('#docViewPop .docviewbox')), foot: (b => b && [Math.round(b.top), Math.round(b.bottom)])(R('#docViewPop .airpop-foot')),
      navY: nav && [Math.round(nav.top), Math.round(nav.bottom)], vh: innerHeight }
  })
}
async function unpropose(p) {
  await p.evaluate(() => {
    document.querySelectorAll('.vn-title, .vn-nav, .vn-spacer, .vn-sub, .vn-puck, .vf-row, .vf-b').forEach(e => e.remove())
    const t0 = document.querySelector('#docViewTitle'); if (t0) t0.style.display = ''
    const s0 = document.querySelector('.docview-sub'); if (s0) s0.style.display = ''
    document.querySelector('#docViewPop .airpop-foot')?.classList.remove('vn-on', 'vn-mid')
  })
}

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
  else {
    const nameBtn = line.locator('td').first().locator('button').first()
    if (await nameBtn.count()) await press(p, nameBtn); else await press(p, line.locator('td').first())
  }
  await p.locator(WIN).waitFor({ timeout: 8000 }); await sleep(500)
}
async function saveWindow(p) {
  await press(p, '#inpEditSave'); await sleep(700)
  for (const s of ['[data-testid="oilconf"] [data-testid="oil-no"]', '[data-testid="oilconf"] [data-testid="oil-none"]']) if (await p.locator(s + ':visible').count()) { await press(p, s); await sleep(400) }
  if (await p.locator(`${WIN}:visible`).count()) { console.log('  window still open after Save'); await p.keyboard.press('Escape'); await sleep(300) }
}
/* where an input stands among the List's lines that carry a paperclip, in the List's order */
async function listPlace(p, word) {
  return p.evaluate(([LINE, CLIP, word]) => {
    const lines = [...document.querySelectorAll(LINE)].filter(l => l.getBoundingClientRect().height > 0 && l.querySelector(CLIP))
    return { k: lines.findIndex(l => l.textContent.includes(word)) + 1, n: lines.length, order: lines.map(l => l.textContent.trim().replace(/\s+/g, ' ').slice(0, 50)) }
  }, [LINE, CLIP, word])
}

const E = {
  range: { d: 'Dec 1', end: 'Dec 3', rmk: 'Sierra three days', title: 'Cutter · LL · 1–3 Dec · 3 days' },
  one: { d: 'Dec 7', rmk: 'Kilo one file' },
  three: { d: 'Dec 9', rmk: 'Lima three files' },
  half: { d: 'Dec 15', rmk: 'November three files', title: 'Cutter · LL · 15 Dec AM · ½ day' },
}

async function setup(ctx) {
  const p = await ctx.newPage(); p.setDefaultTimeout(10000)
  await signIn(p, 'ad', 'a'); await style(p)
  PNG = await p.screenshot({ clip: { x: 0, y: 0, width: PHONE ? 400 : 600, height: PHONE ? 520 : 780 }, type: 'png' })
  makeFiles()
  await toWar(p)
  await step('setup: December open', async () => {
    await press(p, '[data-testid="open-chip"]'); await p.waitForSelector('[data-testid="open-dates"]')
    if ((await p.locator('[data-testid="od-month-2026-12"]').getAttribute('aria-pressed')) !== 'true') { await press(p, '[data-testid="od-month-2026-12"]'); await sleep(500) }
    await press(p, '[data-testid="open-dates-close"]'); await sleep(400)
  })
  await step('setup: entries filed', async () => {
    const f = o => p.evaluate(o => window.fileInput(o), o)
    await f({ person: CUT, date: E.range.d, endDate: E.range.end, yr: 2026, type: 'LL', remarks: E.range.rmk, allday: true })
    for (const k of ['one', 'three']) await f({ person: CUT, date: E[k].d, yr: 2026, type: 'LL', remarks: E[k].rmk, allday: true })
    await f({ person: CUT, date: E.half.d, yr: 2026, type: 'LL', remarks: E.half.rmk, allday: false, half: 'am', s: 0, e: 720 })
    await sleep(800)
  })
  for (const [k, files] of [['range', F.three], ['one', F.one], ['three', F.three], ['half', F.three]]) {
    await step(`setup: attach to "${E[k].rmk}"`, async () => { await openInput(p, E[k].rmk); await p.locator(`${WIN} .docfield input[type=file]`).first().setInputFiles(files); await sleep(600); await saveWindow(p) })
  }
  await sleep(800); await p.close()
  /* Ranger's two bids with files, for Approvals */
  const m = await ctx.newPage(); m.setDefaultTimeout(10000)
  await signIn(m, 'us', 'us'); await style(m); await toWar(m)
  await step('setup: Ranger bids 21 and 23 Dec with files', async () => {
    for (const [iso, files] of [['2026-12-21', F.one], ['2026-12-23', F.three]]) {
      await tap(m, RAN, iso)
      await m.locator('[data-testid="bid-picker"] .docfield input[type=file]').first().setInputFiles(files); await sleep(600)
      await press(m, '[data-testid="bid-picker"] [data-testid="bid-LL"]'); await sleep(900); await closeAll(m)
    }
  })
  await sleep(800); await m.close()
}

async function shoot(ctx) {
  const p = await ctx.newPage(); p.setDefaultTimeout(10000)
  await signIn(p, 'ad', 'a'); await style(p)
  await step('pucks', () => grabPucks(p))
  /* the Inputs list's paperclip: a leave of several days, and a half day */
  for (const k of ONLY ? [] : ['range', 'half']) await step(`list ${k}`, async () => {
    await toList(p)
    const place = await listPlace(p, E[k].rmk); note(`list-${k}`, JSON.stringify(place))
    const line = p.locator(LINE).filter({ hasText: E[k].rmk }).first()
    await line.scrollIntoViewIfNeeded(); await press(p, line.locator(CLIP).first()); await sleep(800)
    note(`list-${k}`, 'today: ' + JSON.stringify(await facts(p)))
    await mark(p, [['#docViewTitle', '1'], ['#docViewPop .airpop-foot', '2']])
    await clip(p, `v-list-${k}-today`)
    await mark(p, [])
    await propose(p, E[k].title, place.k, place.n)
    await mark(p, [['#docViewTitle', '1'], ['.vn-nav', '2'], ['.vn-title', '1']])
    note(`list-${k}`, 'centres: ' + JSON.stringify(await centres(p)))
    await clip(p, `v-list-${k}-new`)
    await mark(p, [])
    await boxTitle(p, 'Cutter', 'LL', 'll', E[k].title.split(' · ').slice(2).join(' · '), 'local leave')
    await mark(p, [['.vn-title', '1'], ['.vn-sub', '2']])
    note(`list-${k}`, 'box: ' + JSON.stringify(await p.evaluate(() => ({ sub: document.querySelector('.vn-sub')?.textContent, box: (b => b && [Math.round(b.width), Math.round(b.height)])(document.querySelector('.vn-box')?.getBoundingClientRect()), bg: getComputedStyle(document.querySelector('.vn-box')).backgroundColor }))))
    await clip(p, `v-list-${k}-box`)
    await mark(p, [])
    note(`list-${k}`, 'puck: ' + JSON.stringify(await puckName(p, CUT)))
    await mark(p, [['.vn-title', '1']])
    await clip(p, `v-list-${k}-puck`)
    await mark(p, [])
    if (k === 'range') for (const [w, n] of [['foot', 'A'], ['top', 'B'], ['last', 'C'], ['last2', 'C2']]) {
      note(`list-${k}`, `files ${n}: ` + JSON.stringify(await fileButtons(p, w)) + ' even: ' + JSON.stringify(await evenness(p)))
      await mark(p, [[w === 'top' ? '.docview-nav' : '.vf-row', '1']])
      await clip(p, `v-list-${k}-files${n}`)
      await mark(p, [])
    }
    await mark(p, []); await unpropose(p); await closeViewer(p)
  })
  /* D: his idea (3 Dec, "Can edit input be a function of adding file and removing file?"): files change only while the input
     is being edited — the file window opened from the input's own window (its Document button) carries ＋ Add file and
     Remove file, kept on Save and put back by Cancel; opened from a list it only shows, with Edit input as the way in */
  if (!ONLY) await step('window D', async () => {
    await openInput(p, E.range.rmk)
    await press(p, `${WIN} .docchip .docopen`); await sleep(800)
    note('window-D', 'today: ' + JSON.stringify(await facts(p)))
    await mark(p, [['#docViewPop .airpop-foot', '1']])
    await clip(p, 'v-window-D-today')
    await mark(p, [])
    await propose(p, E.range.title, 1, 1)
    await p.evaluate(() => { document.querySelectorAll('.vn-nav').forEach(e => e.remove()); document.querySelector('#docViewPop .airpop-foot')?.classList.remove('vn-on', 'vn-mid') })
    await boxTitle(p, 'Cutter', 'LL', 'll', E.range.title.split(' · ').slice(2).join(' · '), 'local leave'); await puckName(p, CUT)
    note('window-D', 'new: ' + JSON.stringify(await p.evaluate(() => {
      const foot = document.querySelector('#docViewPop .airpop-foot'), done = document.querySelector('#docViewDone')
      const B = (t, g) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn vf-b' + (g ? ' ghost' : ''); b.textContent = t; b.style.justifyContent = 'center'; return b }
      const a = B('＋ Add file'), r = B('Remove file', true)
      const edit = document.querySelector('#docViewEdit'); if (edit) edit.classList.add('vf-gone')
      foot.insertBefore(a, foot.firstChild); a.after(r)
      const bs = [a, r]; const w = Math.ceil(Math.max(...bs.map(b => b.getBoundingClientRect().width))); const h = Math.min(...bs.map(b => b.getBoundingClientRect().height))
      bs.forEach(b => { b.style.width = w + 'px'; b.style.height = h + 'px'; b.style.boxSizing = 'border-box'; b.style.display = 'inline-flex'; b.style.alignItems = 'center' })
      r.style.marginLeft = '8px'; if (done) done.style.marginLeft = 'auto'
      const R = e => e.getBoundingClientRect()
      return { foot: [...foot.children].filter(e => R(e).width > 0).map(e => e.textContent.trim()), oneRow: Math.abs(R(a).top - R(done).top) < 4, gap: Math.round(R(r).left - R(a).right), editHidden: !!edit }
    })))
    await mark(p, [['.vn-title', '1'], ['#docViewPop .airpop-foot', '2']])
    await clip(p, 'v-window-D-new')
    await mark(p, []); await unpropose(p)
    await p.evaluate(() => { document.querySelectorAll('.vf-b').forEach(e => e.remove()); document.querySelectorAll('.vf-gone').forEach(e => e.classList.remove('vf-gone')); const d = document.querySelector('#docViewDone'); if (d) d.style.marginLeft = '' })
    await closeViewer(p); await p.keyboard.press('Escape').catch(() => {}); await sleep(300)
  })
  /* E: his question (3 Dec, chat 237, "Why can't the person on 2 just close and click on the input if they want to change the
     input dates"): the look-only file window opened from a list without "Edit input" — Previous / Next and Close only. With
     it, the offer named to him: Close brings the list back to the input last shown, ringed in the schedule's own "just
     changed" gold (03-week.css .chgflash, held still for the picture), so he need not hunt for it after Next has moved on. */
  if (!ONLY || ONLY === 'E') await step('window E', async () => {
    await toList(p)
    const place = await listPlace(p, E.range.rmk); note('E', JSON.stringify(place))
    const line = p.locator(LINE).filter({ hasText: E.range.rmk }).first()
    await line.scrollIntoViewIfNeeded(); await press(p, line.locator(CLIP).first()); await sleep(800)
    await propose(p, E.range.title, place.k, place.n)
    await boxTitle(p, 'Cutter', 'LL', 'll', E.range.title.split(' · ').slice(2).join(' · '), 'local leave'); await puckName(p, CUT)
    await p.evaluate(() => document.querySelector('#docViewEdit')?.classList.add('vf-gone'))
    note('E', 'foot: ' + JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#docViewPop .airpop-foot button')].filter(b => b.getBoundingClientRect().width > 0).map(b => b.textContent.trim()))))
    note('E', 'centres: ' + JSON.stringify(await centres(p)) + ' even: ' + JSON.stringify(await evenness(p)))
    await mark(p, [['#docViewPop .airpop-foot', '1']])
    await clip(p, 'v-list-range-E')
    await mark(p, []); await unpropose(p)
    await p.evaluate(() => document.querySelectorAll('.vf-gone').forEach(e => e.classList.remove('vf-gone')))
    await closeViewer(p); await sleep(400)
    /* after Next had moved on to the half day: the list, that line ringed */
    const half = p.locator(LINE).filter({ hasText: E.half.rmk }).first()
    await half.evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(300)
    const box = await half.evaluate(e => {
      e.style.boxShadow = '0 0 0 3px #E5C24A'; e.style.borderRadius = '5px'; e.style.position = 'relative'; e.style.zIndex = '2'
      const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }
    })
    const vw = await p.evaluate(() => innerWidth), vh = await p.evaluate(() => innerHeight)
    const y = Math.max(0, box.top - (PHONE ? 260 : 220)), h = Math.min(vh - y, (box.bottom - box.top) + (PHONE ? 520 : 440))
    const file = `v-list-E-after-close-${DEV}.png`
    await p.screenshot({ path: path.join(IMG, file), clip: { x: 0, y, width: vw, height: h } }); pics.push(file); console.log('  picture', file)
    await half.evaluate(e => { e.style.boxShadow = ''; e.style.borderRadius = ''; e.style.position = ''; e.style.zIndex = '' })
  })
  /* S: his "/impeccable based on what u recommend could u draw something neat and symmetrical" (3 Dec, chat 242) — the two
     windows as recommended (E1 and D), each foot mirror-symmetric about the window's middle line:
     - one width for every button in a foot, the longest word's (lesson 176 widened from a pair to the whole foot), one height
       (lesson 43);
     - the look window (from a list): on a desktop Edit input · ‹ Previous · count · Next › · Close in one row, the outer two
       the same distance from the window's edges; on a phone two columns, Previous over Edit input and Next over Close;
     - the change window (from the input's own window): ＋ Add file · Remove file · Close spread across the row, Remove file
       on the middle line under the file arrows "‹ 1 of 3 ›"; Close at the bottom right in both windows (lesson 28's same
       place). Measured: each button's width, both outer gaps, every centre's offset from the window's middle. */
  const symMeasure = p => p.evaluate(() => {
    const R = e => e.getBoundingClientRect(), box = R(document.querySelector('#docViewPop .docviewbox')), mid = (box.left + box.right) / 2
    const bs = [...document.querySelectorAll('#docViewPop .airpop-foot button')].filter(b => R(b).width > 0)
    const rows = {}; for (const b of bs) { const k = Math.round(R(b).top); (rows[k] = rows[k] || []).push(b) }
    const foot = R(document.querySelector('#docViewPop .airpop-foot'))
    return {
      widths: bs.map(b => b.textContent.trim() + ' ' + Math.round(R(b).width) + 'x' + Math.round(R(b).height)),
      rows: Object.values(rows).map(r => { r.sort((x, y) => R(x).left - R(y).left); const a = R(r[0]), z = R(r[r.length - 1]); return { words: r.map(b => b.textContent.trim()), leftGap: Math.round(a.left - box.left), rightGap: Math.round(box.right - z.right), gaps: r.slice(1).map((b, i) => Math.round(R(b).left - R(r[i]).right)) } }),
      count: (c => c && Math.round((R(c).left + R(c).right) / 2 - mid))(document.querySelector('.vn-count')),
      fileArrows: (c => c && Math.round((R(c).left + R(c).right) / 2 - mid))(document.querySelector('.docview-nav')),
      remove: (c => c && Math.round((R(c).left + R(c).right) / 2 - mid))([...bs].find(b => b.textContent.trim() === 'Remove file')),
      footBottomGap: Math.round(box.bottom - foot.bottom)
    }
  })
  /* one width (the longest word's) and one height (the plainest button's) for the given buttons, centred words */
  /* "＋ Add file" as the app writes its other ＋ buttons ("＋ Event", "＋ Counter"), the sign its own item so the words sit
     on the same middle line as "Remove file" (the sign's taller fallback letter pushed them down — lesson 43) */
  const ADD_HTML = '<span style="display:inline-block;line-height:1;margin-right:5px">＋</span><span>Add file</span>'
  /* the widest word either window's foot can hold, so Close is one size in both (lesson 28's same place, one look) */
  const footWords = p => p.evaluate(ADD_HTML => {
    const foot = document.querySelector('#docViewPop .airpop-foot')
    const t = ['', 'Remove file'].map((s, i) => { const b = document.createElement('button'); b.className = 'abtn'; if (i === 0) b.innerHTML = ADD_HTML; else b.textContent = s; foot.appendChild(b); return b })
    const w = Math.ceil(Math.max(...t.map(b => b.getBoundingClientRect().width))); t.forEach(b => b.remove()); return w
  }, ADD_HTML)
  const oneSize = (p, sel, floor = 0) => p.evaluate(([sel, floor]) => {
    const bs = [...document.querySelectorAll(sel)].filter(b => b.getBoundingClientRect().width > 0)
    bs.forEach(b => { b.style.width = ''; b.style.height = '' })
    const w = Math.max(floor, Math.ceil(Math.max(...bs.map(b => b.getBoundingClientRect().width)))), h = Math.min(...bs.map(b => b.getBoundingClientRect().height))
    bs.forEach(b => { Object.assign(b.style, { width: w + 'px', height: h + 'px', boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', marginLeft: '0px', marginRight: '0px', flex: '0 0 auto' }) })
    return [w, h]
  }, [sel, floor])
  if (!ONLY || ONLY === 'S') await step('symmetric', async () => {
    /* 1. the look window, opened from the Inputs list (E1: Edit input kept) */
    await toList(p)
    const place = await listPlace(p, E.range.rmk)
    const line = p.locator(LINE).filter({ hasText: E.range.rmk }).first()
    await line.scrollIntoViewIfNeeded(); await press(p, line.locator(CLIP).first()); await sleep(800)
    await propose(p, E.range.title, place.k, place.n)
    await boxTitle(p, 'Cutter', 'LL', 'll', E.range.title.split(' · ').slice(2).join(' · '), 'local leave'); await puckName(p, CUT)
    note('S-look', 'before: ' + JSON.stringify(await symMeasure(p)))
    const FLOOR = await footWords(p)
    note('S-look', 'size: ' + JSON.stringify(await oneSize(p, '#docViewPop .airpop-foot button', FLOOR)))
    await p.evaluate(PHONE => {
      const foot = document.querySelector('#docViewPop .airpop-foot'), edit = document.querySelector('#docViewEdit'), done = document.querySelector('#docViewDone')
      foot.style.columnGap = '0px'
      if (PHONE) {
        /* two columns: the nav row's ends and the second row's ends on the same two edges */
        if (edit) edit.style.marginRight = 'auto'
      } else {
        /* the row's two ends each the same distance from the window's edges; the nav stays on the middle line */
        if (edit) edit.style.marginRight = 'auto'
      }
      if (done) done.style.marginLeft = 'auto'
    }, PHONE)
    note('S-look', 'after: ' + JSON.stringify(await symMeasure(p)))
    await mark(p, [['#docViewPop .airpop-foot', '1']])
    await clip(p, 'v-sym-look')
    await mark(p, []); await unpropose(p)
    await p.evaluate(() => document.querySelectorAll('#docViewPop .airpop-foot button').forEach(b => b.removeAttribute('style')))
    await closeViewer(p)
    /* 2. the change window, opened from the input's own window (D) */
    await openInput(p, E.range.rmk)
    await press(p, `${WIN} .docchip .docopen`); await sleep(800)
    await propose(p, E.range.title, 1, 1)
    await p.evaluate(() => { document.querySelectorAll('.vn-nav').forEach(e => e.remove()); document.querySelector('#docViewPop .airpop-foot')?.classList.remove('vn-on', 'vn-mid') })
    await boxTitle(p, 'Cutter', 'LL', 'll', E.range.title.split(' · ').slice(2).join(' · '), 'local leave'); await puckName(p, CUT)
    await p.evaluate(ADD_HTML => {
      const foot = document.querySelector('#docViewPop .airpop-foot'), done = document.querySelector('#docViewDone')
      const B = (t, g) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn vf-b' + (g ? ' ghost' : ''); b.textContent = t; return b }
      const a = B(''), r = B('Remove file', true); a.innerHTML = ADD_HTML
      const edit = document.querySelector('#docViewEdit'); if (edit) edit.classList.add('vf-gone')
      foot.insertBefore(a, foot.firstChild); a.after(r)
      /* the app's row keeps an empty spacer before Close (it pushes Close right); spread evenly, it would sit between them */
      foot.querySelectorAll(':scope > span').forEach(s => { if (!s.textContent.trim()) s.classList.add('vf-gone') })
      foot.style.justifyContent = 'space-between'; foot.style.columnGap = '0px'
    }, ADD_HTML)
    note('S-change', 'size: ' + JSON.stringify(await oneSize(p, '#docViewPop .airpop-foot button')))
    /* lesson 43's check: the middle of each button's last words against the button's own middle */
    note('S-change', 'words middle: ' + JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#docViewPop .airpop-foot button')].filter(b => b.getBoundingClientRect().width > 0).map(b => {
      const n = [...b.querySelectorAll('*'), b].flatMap(e => [...e.childNodes]).filter(x => x.nodeType === 3 && x.textContent.trim()).pop(); const rg = document.createRange(); rg.selectNodeContents(n)
      const t = rg.getBoundingClientRect(), r = b.getBoundingClientRect(); return b.textContent.trim() + ' ' + Math.round(((t.top + t.bottom) / 2 - (r.top + r.bottom) / 2) * 10) / 10
    }))))
    /* any spacer the app's row keeps between its buttons would push the three off their even spread */
    note('S-change', 'foot children: ' + JSON.stringify(await p.evaluate(() => [...document.querySelector('#docViewPop .airpop-foot').children].filter(e => e.getBoundingClientRect().width > 0).map(e => e.tagName + ':' + e.textContent.trim().slice(0, 20)))))
    note('S-change', 'after: ' + JSON.stringify(await symMeasure(p)))
    await mark(p, [['#docViewPop .airpop-foot', '1']])
    await clip(p, 'v-sym-change')
    await mark(p, []); await unpropose(p)
    await p.evaluate(() => { document.querySelectorAll('.vf-b').forEach(e => e.remove()); document.querySelectorAll('.vf-gone').forEach(e => e.classList.remove('vf-gone')); document.querySelectorAll('#docViewPop .airpop-foot button').forEach(b => b.removeAttribute('style')); const f = document.querySelector('#docViewPop .airpop-foot'); if (f) f.removeAttribute('style') })
    await closeViewer(p); await p.keyboard.press('Escape').catch(() => {}); await sleep(300)
  })
  /* A2: his idea (3 Dec, chat 242, "Can we allow editing of all within reach of the 2nd picture?"): the file window opened
     from a list carries ＋ Add file and Remove file itself, for whoever may change that input, beside Edit input — S's one
     width for every button; Add over Previous and Remove over Next, on a phone and a desktop alike (lesson 28). */
  if (ONLY === 'A2') await step('A2', async () => {
    await toList(p)
    const place = await listPlace(p, E.range.rmk)
    const line = p.locator(LINE).filter({ hasText: E.range.rmk }).first()
    await line.scrollIntoViewIfNeeded(); await press(p, line.locator(CLIP).first()); await sleep(800)
    await propose(p, E.range.title, place.k, place.n)
    await boxTitle(p, 'Cutter', 'LL', 'll', E.range.title.split(' · ').slice(2).join(' · '), 'local leave'); await puckName(p, CUT)
    await fileButtons(p, 'foot')
    await p.evaluate(ADD_HTML => { const a = [...document.querySelectorAll('#docViewPop .abtn')].find(b => b.textContent === '＋ Add file'); if (a) a.innerHTML = ADD_HTML }, ADD_HTML)
    const FLOOR = await footWords(p)
    note('A2', 'size: ' + JSON.stringify(await oneSize(p, '#docViewPop .airpop-foot button', FLOOR)))
    note('A2', 'place: ' + JSON.stringify(await p.evaluate(PHONE => {
      const R = e => e.getBoundingClientRect(), foot = document.querySelector('#docViewPop .airpop-foot')
      const edit = document.querySelector('#docViewEdit'), done = document.querySelector('#docViewDone')
      foot.style.columnGap = '0px'; if (edit) edit.style.marginRight = 'auto'; if (done) done.style.marginLeft = 'auto'
      document.querySelectorAll('.vf-sp').forEach(s => s.remove())
      const row = document.querySelector('.vf-row'); row.style.justifyContent = 'flex-start'; row.style.columnGap = '0px'
      /* the desktop's nav is centred on the bottom row by the drawing's own rule; its vertical place was set for the old row */
      const nav = document.querySelector('.vn-nav'); if (nav && !PHONE) nav.style.top = (R(done).top + R(done).height / 2 - R(foot).top) + 'px'
      const [prev, next] = [...nav.querySelectorAll('button')], a = row.children[0], r = row.children[1]
      a.style.transform = `translateX(${R(prev).left - R(a).left}px)`; r.style.transform = `translateX(${R(next).left - R(r).left}px)`
      return { addOverPrev: Math.round(R(a).left - R(prev).left), removeOverNext: Math.round(R(r).left - R(next).left) }
    }, PHONE)))
    note('A2', 'after: ' + JSON.stringify(await symMeasure(p)))
    await mark(p, [['.vf-row', '1']])
    await clip(p, 'v-A2')
    await mark(p, []); await unpropose(p); await closeViewer(p)
  })
  /* C3: his question (3 Dec, chat 242, sending C2's phone picture: "Perhaps this is the solution for all windows? from all
     scenarios?"): one file window everywhere, the last row Edit input · ＋ Add · Remove · Close (his short words), each
     button there only for whoever may use it; ‹ Previous / Next › a row of their own on a desktop too, so a phone and a
     desktop match (lesson 28) and the last row has its whole width. One width where four fit (the row's longest word),
     else each its own width; the gaps equal either way. Two pictures a size: from a list (may change), and from the input's
     own window (no Edit input, no Previous / Next). */
  const ADD_SHORT = '<span style="display:inline-block;line-height:1;margin-right:5px">＋</span><span>Add</span>'
  const lastRow = (p, withEdit) => p.evaluate(([ADD_SHORT, withEdit, NOCLOSE]) => {
    const R = e => e.getBoundingClientRect(), foot = document.querySelector('#docViewPop .airpop-foot'), done = document.querySelector('#docViewDone')
    const edit = document.querySelector('#docViewEdit'); if (edit && !withEdit) edit.classList.add('vf-gone')
    const B = (h, g) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn vf-b' + (g ? ' ghost' : ''); b.innerHTML = h; return b }
    const a = B(ADD_SHORT), r = B('Remove', true)
    foot.insertBefore(a, done); foot.insertBefore(r, done)
    foot.querySelectorAll(':scope > span').forEach(s => { if (!s.textContent.trim()) s.classList.add('vf-gone') })
    if (NOCLOSE && done) done.classList.add('vf-gone')
    const row = [edit && withEdit ? edit : null, a, r, NOCLOSE ? null : done].filter(Boolean)
    row.forEach(b => Object.assign(b.style, { width: '', height: '', marginLeft: '0px', marginRight: '0px', flex: '0 0 auto', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }))
    const h = Math.min(...row.map(b => R(b).height)); row.forEach(b => { b.style.height = h + 'px' })
    const cs = getComputedStyle(foot), avail = R(foot).width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
    const w = Math.ceil(Math.max(...row.map(b => R(b).width))), oneWidth = row.length * w + (row.length - 1) * 8 <= avail
    if (oneWidth) row.forEach(b => { b.style.width = w + 'px' })
    foot.style.columnGap = '0px'; foot.style.justifyContent = 'space-between'
    return { oneWidth, w, avail: Math.round(avail), natural: row.map(b => b.textContent.trim() + ' ' + Math.round(R(b).width)) }
  }, [ADD_SHORT, withEdit, NOCLOSE])
  if (ONLY === 'C3') await step('C3', async () => {
    await toList(p)
    const place = await listPlace(p, E.range.rmk)
    const line = p.locator(LINE).filter({ hasText: E.range.rmk }).first()
    await line.scrollIntoViewIfNeeded(); await press(p, line.locator(CLIP).first()); await sleep(800)
    await propose(p, E.range.title, place.k, place.n)
    await boxTitle(p, 'Cutter', 'LL', 'll', E.range.title.split(' · ').slice(2).join(' · '), 'local leave'); await puckName(p, CUT)
    /* a desktop's Previous / Next to a row of their own, as on a phone */
    await p.evaluate(() => { const foot = document.querySelector('#docViewPop .airpop-foot'), nav = document.querySelector('.vn-nav'); foot.classList.remove('vn-mid'); nav.classList.add('own'); nav.style.top = ''; foot.prepend(nav) })
    note('C3-list', 'row: ' + JSON.stringify(await lastRow(p, true)))
    note('C3-list', 'after: ' + JSON.stringify(await symMeasure(p)))
    await mark(p, [['#docViewPop .airpop-foot', '1']])
    await clip(p, 'v-C3-list')
    await mark(p, []); await unpropose(p)
    await p.evaluate(() => { document.querySelectorAll('.vf-b').forEach(e => e.remove()); document.querySelectorAll('.vf-gone').forEach(e => e.classList.remove('vf-gone')); document.querySelectorAll('#docViewPop .airpop-foot button').forEach(b => b.removeAttribute('style')); document.querySelector('#docViewPop .airpop-foot')?.removeAttribute('style') })
    await closeViewer(p)
    await openInput(p, E.range.rmk)
    await press(p, `${WIN} .docchip .docopen`); await sleep(800)
    await propose(p, E.range.title, 1, 1)
    await p.evaluate(() => { document.querySelectorAll('.vn-nav').forEach(e => e.remove()); document.querySelector('#docViewPop .airpop-foot')?.classList.remove('vn-on', 'vn-mid') })
    await boxTitle(p, 'Cutter', 'LL', 'll', E.range.title.split(' · ').slice(2).join(' · '), 'local leave'); await puckName(p, CUT)
    note('C3-own', 'row: ' + JSON.stringify(await lastRow(p, false)))
    note('C3-own', 'after: ' + JSON.stringify(await symMeasure(p)))
    await mark(p, [['#docViewPop .airpop-foot', '1']])
    await clip(p, 'v-C3-own')
    await mark(p, []); await unpropose(p)
    await p.evaluate(() => { document.querySelectorAll('.vf-b').forEach(e => e.remove()); document.querySelectorAll('.vf-gone').forEach(e => e.classList.remove('vf-gone')); document.querySelectorAll('#docViewPop .airpop-foot button').forEach(b => b.removeAttribute('style')); document.querySelector('#docViewPop .airpop-foot')?.removeAttribute('style') })
    await closeViewer(p); await p.keyboard.press('Escape').catch(() => {}); await sleep(300)
  })
  /* G: Fable's answer (3 Dec, chat 242, to his "/impeccable Fable can u help to think of the best solution"): F kept (one
     window everywhere, buttons by permission, no Close, ✕ and a tap outside close) with Remove on the left and ＋ Add on the
     right (as the input's own window has Delete left, Save right), and on a phone ‹ Previous · count · Next › the BOTTOM row,
     the change row above it, so Next never moves when the change row comes and goes; every foot button one width ("‹
     Previous"'s), three columns. A: from a list, may change; B: from a list, look only; C: from the input's own window;
     Q: A with the "Remove this file?" card hanging from Remove (lesson 77). Drawn beside the app's own foot, which is hidden. */
  const G_CSS = `.g-row{display:flex;justify-content:space-between;align-items:center;flex:1 1 100%}
.g-foot{display:flex;flex-direction:column;gap:10px;width:100%;position:relative}
.g-foot.g-desk{flex-direction:row;justify-content:space-between;align-items:center}
.g-count{font-size:13px;color:var(--ink-2);white-space:nowrap;font-variant-numeric:tabular-nums;text-align:center;min-width:8.5em}
.g-mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:8px;align-items:center}
.g-right{display:flex;gap:8px}
.g-card{position:absolute;z-index:5;background:#1e252e;border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:10px;box-shadow:0 8px 24px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:8px}
.g-card p{margin:0;font-size:13px;color:var(--ink,#e8edf2);white-space:nowrap}
.g-card .g-btns{display:flex;gap:8px}
.g-card::after{content:"";position:absolute;bottom:-6px;width:10px;height:10px;background:#1e252e;border-right:1px solid rgba(255,255,255,.14);border-bottom:1px solid rgba(255,255,255,.14);transform:rotate(45deg)}`
  const gFoot = (p, sit, card) => p.evaluate(([sit, card, ADD_SHORT, PHONE, G_CSS]) => {
    if (!document.querySelector('#g-css')) { const s = document.createElement('style'); s.id = 'g-css'; s.textContent = G_CSS; document.head.appendChild(s) }
    const R = e => e.getBoundingClientRect(), foot = document.querySelector('#docViewPop .airpop-foot')
    ;[...foot.children].forEach(c => c.classList.add('vf-gone'))
    const B = (h, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn ' + cls; b.innerHTML = h; return b }
    const prev = B('‹ Previous'), next = B('Next ›'), count = document.createElement('span'); count.className = 'g-count'; count.textContent = 'Input 7 of 10'
    const rm = B('Remove', 'danger'), ed = B('Edit input', 'ghost'), add = B(ADD_SHORT)
    const wrap = document.createElement('div'); wrap.className = 'g-foot vf-b'; foot.appendChild(wrap)
    const all = []
    if (PHONE) {
      if (sit === 'A' || sit === 'C') { const up = document.createElement('div'); up.className = 'g-row'; const gap = document.createElement('span'); gap.style.width = '1px'; up.append(rm, sit === 'A' ? ed : gap, add); wrap.appendChild(up); all.push(rm, add); if (sit === 'A') all.push(ed) }
      if (sit === 'A' || sit === 'B') { const lo = document.createElement('div'); lo.className = 'g-row'; lo.append(prev, count, next); wrap.appendChild(lo); all.push(prev, next) }
    } else {
      wrap.classList.add('g-desk'); wrap.style.minHeight = '28px'
      const left = document.createElement('div'), right = document.createElement('div'); right.className = 'g-right'
      if (sit === 'A' || sit === 'C') { left.append(rm); right.append(...(sit === 'A' ? [ed, add] : [add])); all.push(rm, add); if (sit === 'A') all.push(ed) }
      wrap.append(left, right)
      if (sit === 'A' || sit === 'B') { const mid = document.createElement('div'); mid.className = 'g-mid'; mid.append(prev, count, next); wrap.appendChild(mid); all.push(prev, next) }
    }
    /* one width, "‹ Previous"'s (measured on a temporary button), one height, centred words */
    /* measured loose, outside the foot (whose column stretched the first run's to 42 tall): the widest of every word the foot
       can hold, so none is cut, and the app's own button height */
    const probe = document.createElement('div'); probe.style.cssText = 'position:absolute;left:0;top:0;display:flex;align-items:flex-start;visibility:hidden'
    document.querySelector('#docViewPop .docviewbox').appendChild(probe)
    const ts = ['‹ Previous', 'Next ›', 'Remove', 'Edit input', ADD_SHORT].map(x => { const b = B(x); probe.appendChild(b); return b })
    const w = Math.ceil(Math.max(...ts.map(b => R(b).width))), h = Math.ceil(Math.min(...ts.map(b => R(b).height))); probe.remove()
    if (!PHONE) wrap.style.height = h + 'px'
    all.forEach(b => Object.assign(b.style, { width: w + 'px', height: h + 'px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', flex: '0 0 auto', margin: '0' }))
    if (card) {
      const c = document.createElement('div'); c.className = 'g-card vf-b'; c.innerHTML = '<p>Remove this file?</p><div class="g-btns"></div>'
      const yes = B('Remove', 'danger'), no = B('Cancel', 'ghost'); [yes, no].forEach(b => Object.assign(b.style, { width: w + 'px', height: h + 'px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }))
      c.querySelector('.g-btns').append(yes, no); document.querySelector('#docViewPop .docviewbox').appendChild(c)
      const box = R(document.querySelector('#docViewPop .docviewbox')), rr = R(rm), cr = R(c)
      /* its Remove straight above the Remove button, the card's point at the button */
      /* placed on the screen itself (the window is not its positioning box): the card's padding and edge, 11, to its left */
      c.style.position = 'fixed'; c.style.left = (rr.left - 11) + 'px'; c.style.top = (rr.top - cr.height - 10) + 'px'
      const st = document.createElement('style'); st.className = 'vf-b'; st.textContent = `.g-card::after{left:${rr.width / 2 + 10 - 5}px}`; document.head.appendChild(st)
    }
    const box = R(document.querySelector('#docViewPop .docviewbox')), mid = (box.left + box.right) / 2
    const rows = [...wrap.querySelectorAll('.g-row')].map(r => { const bs = [...r.querySelectorAll('button')]; const a = R(bs[0]), z = R(bs[bs.length - 1]); return { words: bs.map(b => b.textContent.trim()), left: Math.round(a.left - box.left), right: Math.round(box.right - z.right), top: Math.round(a.top) } })
    return { w, h, rows, mid: Math.round((R(next).left + R(prev).right) / 2 - mid), prevX: Math.round(R(prev).left - box.left), nextX: Math.round(R(next).left - box.left), nextY: Math.round(R(next).top - box.top) }
  }, [sit, card, ADD_SHORT, PHONE, G_CSS])
  const gClear = p => p.evaluate(() => { document.querySelectorAll('.vf-b').forEach(e => e.remove()); document.querySelectorAll('.vf-gone').forEach(e => e.classList.remove('vf-gone')) })
  if (ONLY === 'G') await step('G', async () => {
    const tag = VW ? String(VW) : ''
    await toList(p)
    const line = p.locator(LINE).filter({ hasText: E.range.rmk }).first()
    await line.scrollIntoViewIfNeeded(); await press(p, line.locator(CLIP).first()); await sleep(800)
    await propose(p, E.range.title, 7, 10); await p.evaluate(() => { document.querySelectorAll('.vn-nav').forEach(e => e.remove()); document.querySelector('#docViewPop .airpop-foot')?.classList.remove('vn-on', 'vn-mid') })
    await boxTitle(p, 'Cutter', 'LL', 'll', E.range.title.split(' · ').slice(2).join(' · '), 'local leave'); await puckName(p, CUT)
    for (const [sit, card] of [['A', false], ['B', false], ['A', true]]) {
      if (card && !PHONE) continue
      note(`G-${sit}${card ? 'q' : ''}`, JSON.stringify(await gFoot(p, sit, card)))
      await mark(p, [['#docViewPop .airpop-foot', '1']])
      await clip(p, `v-G-${sit}${card ? 'q' : ''}${tag}`)
      await mark(p, []); await gClear(p)
    }
    await unpropose(p); await closeViewer(p)
    if (VW) return
    await openInput(p, E.range.rmk)
    await press(p, `${WIN} .docchip .docopen`); await sleep(800)
    await propose(p, E.range.title, 1, 1); await p.evaluate(() => { document.querySelectorAll('.vn-nav').forEach(e => e.remove()); document.querySelector('#docViewPop .airpop-foot')?.classList.remove('vn-on', 'vn-mid') })
    await boxTitle(p, 'Cutter', 'LL', 'll', E.range.title.split(' · ').slice(2).join(' · '), 'local leave'); await puckName(p, CUT)
    note('G-C', JSON.stringify(await gFoot(p, 'C', false)))
    await mark(p, [['#docViewPop .airpop-foot', '1']])
    await clip(p, 'v-G-C')
    await mark(p, []); await gClear(p); await unpropose(p)
    await closeViewer(p); await p.keyboard.press('Escape').catch(() => {}); await sleep(300)
  })
  if (ONLY) { await p.close(); return }
  /* Approvals: Ranger's bid of 23 Dec with three files */
  await step('approvals', async () => {
    await toWar(p)
    await press(p, '[data-testid="lw-tab-approvals"]'); await sleep(1200)
    const order = await p.evaluate(() => [...document.querySelectorAll('[data-testid^="appr-line-"]')].filter(l => l.querySelector('.appr-clip')).map(l => l.textContent.trim().replace(/\s+/g, ' ').slice(0, 50)))
    note('approvals', 'lines with files: ' + JSON.stringify(order))
    const k = order.findIndex(t => /23 Dec/.test(t)) + 1
    const line = p.locator(`[data-testid="appr-line-${RAN}"]`).filter({ hasText: '23 Dec' }).first()
    await line.scrollIntoViewIfNeeded(); await press(p, line.locator('.appr-clip')); await sleep(800)
    note('approvals', 'today: ' + JSON.stringify(await facts(p)))
    await mark(p, [['#docViewTitle', '1'], ['#docViewPop .airpop-foot', '2']])
    await clip(p, 'v-approvals-today')
    await mark(p, [])
    await propose(p, 'Ranger · LL · 23 Dec · 1 day', Math.max(1, k), Math.max(order.length, 1))
    await mark(p, [['#docViewTitle', '1'], ['.vn-nav', '2'], ['.vn-title', '1']])
    note('approvals', 'centres: ' + JSON.stringify(await centres(p)))
    await clip(p, 'v-approvals-new')
    await mark(p, [])
    await boxTitle(p, 'Ranger', 'LL', 'll', '23 Dec · 1 day', 'local leave')
    await mark(p, [['.vn-title', '1'], ['.vn-sub', '2']])
    await clip(p, 'v-approvals-box')
    await mark(p, [])
    note('approvals', 'puck: ' + JSON.stringify(await puckName(p, RAN)))
    await mark(p, [['.vn-title', '1']])
    await clip(p, 'v-approvals-puck')
    await mark(p, []); await unpropose(p); await closeViewer(p)
  })
  await p.close()
}

const browser = await PW.chromium.launch()
const ctx = await browser.newContext(PHONE
  ? { viewport: { width: VW || 402, height: VW && VW < 400 ? 812 : 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }
  : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
const errs = []
ctx.on('page', pg => { pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message)) })
try { await setup(ctx); await shoot(ctx); console.log('\nDONE') } catch (e) { console.log('FAILED', String(e.message || e).split('\n')[0]) }
finally {
  /* an `--only` run keeps its own facts file, so the whole run's stays whole */
  writeFileSync(path.join(IMG, `facts-${ONLY ? ONLY + '-' : ''}${DEV}.json`), JSON.stringify({ pics, notes, errs }, null, 1))
  console.log('pictures:', pics.length, '| errors:', errs.length, errs.slice(0, 6))
  await browser.close()
}
