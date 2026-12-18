/* [SEL-JUMP] everything as recommended (his question of 3 Dec 26, chat 236: "Assuming I accept all as recommended. Could u
   show me the mock up of 3 amendments and 5 amendments published"). Drawn by Opus (D3125). A copy of draw-nolabel.mjs with:
   - every picture of draw-final.mjs (AL3 and AL5; View-only "as issued", View-only "Working draft", Edit Schedule with the
     change waiting; desktop 1536 at 2x and his iPhone 402) — prefix rec-;
   - 29 A: no words "Changed in" — the line reads ORIG · AL1 · … · ALn waiting, then the marks;
   - his D3129: View-only Sched's version selector drawn as Edit Schedule's plans selector — the app's own button (a copy
     of Edit Schedule's own button, its look copied from the page), its words what the phone's list says today, one width
     for its longest wording so it never shifts (the standard's rule 2). The agent's reading, named to him: the size and
     look of Edit Schedule's pill; its open menu is not drawn.
   - 24 A and 25 A as in the final set (25 A changes no picture of a published day's head: the older versions are in the
     same selector and on the AL buttons).
   The page's own parts are moved (nothing saved). Settings: ALW_URL. Run from raptor-port/. */
import * as L from '../../../../scripts/handpass/alw-lib.mjs'
import path from 'node:path'
const OUT = path.resolve('docs/mock/2026-12-03-sel-jump/fable/img')
/* HP / HD: the AL buttons' height on a phone / a PC (28 / 22 as drawn for D3124); PRE: the pictures' prefix. His question
   of 3 Dec 26 ("could we make the AL buttons at the top thinner vertically") is drawn with HP=22 HD=18 PRE=thin22 and
   HP=20 HD=16 PRE=thin20. */
const HP = +(process.env.HP || 28), HD = +(process.env.HD || 22), PRE = process.env.PRE || 'rec'
console.log('draw-recommended: no "Changed in", the selectors matching (D3129); AL buttons', HP, '/', HD, 'tall; prefix', PRE)
L.SIZES.D.opts.deviceScaleFactor = 2
const DI = 0
const KS = ['font', 'letterSpacing', 'color', 'background', 'borderWidth', 'borderStyle', 'borderColor', 'borderRadius', 'padding', 'lineHeight', 'display', 'alignItems', 'gap', 'whiteSpace', 'textTransform', 'opacity', 'boxShadow', 'maxWidth']
const sect = w => `#${w}Week section.day[data-day="${DI}"]`

/* the AL buttons as draw-final (D3124), the words "Changed in" left off (29 A) */
const defTags = p => p.evaluate(([HP, HD]) => {
  window.__tags = (sec, phone, N, picked) => {
    const key = sec.querySelector('.alkey'), head = key.querySelector('.alk-h')
    if (!key.querySelector('.alk.w')) { const w = document.createElement('span'); w.className = 'alk w'; w.dataset.aln = String(N + 1); w.textContent = 'AL' + (N + 1) + ' waiting'; key.appendChild(w) }
    const og = document.createElement('span'); og.className = 'alk'; og.textContent = 'ORIG'; og.style.color = 'var(--ink-2,#aeb7c4)'; key.insertBefore(og, head)
    const H = phone ? HP : HD, W = phone ? 36 : 30
    key.style.gap = phone ? '6px' : '5px 6px'; key.style.paddingTop = key.style.paddingBottom = phone ? '7px' : '5px'
    for (const t of key.querySelectorAll('.alk')) {
      t.style.cssText += ';display:inline-flex;align-items:center;justify-content:center;min-width:' + W + 'px;height:' + H + 'px;padding:0 ' + (phone ? 7 : 6) + 'px;border:1px solid var(--edge,#333c4c);border-radius:7px;background:rgba(255,255,255,.04);box-sizing:border-box;cursor:pointer'
      const on = picked === 'w' ? t.classList.contains('w') : (t.dataset.alc === String(picked))
      if (on) { t.style.borderColor = 'var(--accent,#3BC6E8)'; t.style.background = 'rgba(59,198,232,.16)' }
    }
    head.remove()
    return Math.round(key.getBoundingClientRect().height)
  }
  /* a deep copy of an element with every computed style written inline, so it looks the same outside its own page */
  window.__inline = (src) => {
    const KEYS = ['font', 'letterSpacing', 'color', 'background', 'border', 'borderRadius', 'padding', 'lineHeight', 'display', 'alignItems', 'justifyContent', 'gap', 'whiteSpace', 'textTransform', 'verticalAlign', 'boxSizing', 'height', 'boxShadow']
    const copy = src.cloneNode(true)
    const walk = (a, b) => { const c = getComputedStyle(a); for (const k of KEYS) b.style[k] = c[k]; [...a.children].forEach((ch, i) => walk(ch, b.children[i])) }
    walk(src, copy); copy.style.maxWidth = 'none'; copy.style.margin = '0'
    return copy
  }
}, [HP, HD])

/* Edit Schedule's own plans selector, copied once from the page (inline styles), for View-only's selector to wear */
const grabPlanSel = (p) => p.evaluate(s => {
  const b = document.querySelector(s).querySelector('.planselbtn')
  if (!b) return 'NO PLANS SELECTOR'
  window.__ps = window.__inline(b)
  const psl = window.__ps.querySelector('.psl'); if (psl) psl.style.maxWidth = 'none'
  return 'ok ' + Math.round(b.getBoundingClientRect().width) + 'x' + Math.round(b.getBoundingClientRect().height)
}, sect('e'))

/* View-only's native list swapped for the app's button: its words the picked option's, its width the longest option's */
const swapSel = (sec, phone) => {
  const sel = sec.querySelector('select.dver'); if (!sel) return 'NO SELECT'
  const btn = window.__ps.cloneNode(true), psl = btn.querySelector('.psl')
  btn.removeAttribute('data-planmenu'); btn.classList.add('dver-btn')
  const labels = [...sel.options].map(o => o.textContent.trim())
  sel.after(btn); sel.style.display = 'none'
  let w = 0; for (const l of labels) { psl.textContent = l; w = Math.max(w, btn.getBoundingClientRect().width) }
  psl.textContent = sel.options[sel.selectedIndex].textContent.trim()
  btn.style.minWidth = Math.ceil(w) + 'px'; btn.style.justifyContent = 'space-between'
  if (phone) btn.style.marginLeft = 'auto'
  return labels.join(' | ')
}

const viewFinal = (p, N, picked) => p.evaluate(([s, phone, KS, N, picked, swapSrc]) => {
  const swap = new Function('return ' + swapSrc)()
  const sec = document.querySelector(s), h = sec.querySelector('.day-head'), key = sec.querySelector('.alkey'), sel = h.querySelector('select.dver')
  const keep = e => { const c = getComputedStyle(e); for (const k of KS) e.style[k] = c[k]; e.style.margin = '0'; e.style.textTransform = 'none'; return e }
  h.querySelector('.dbeak.work')?.remove(); sec.querySelector('.dprev-bar.work')?.remove()
  const nys = h.querySelector('.nysmark'), pend = h.querySelector('.dpend')
  if (phone) { sel.style.marginLeft = 'auto'; if (pend) sel.before(pend) }
  const grp = document.createElement('span'); grp.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:-3px 0 -3px -4px'
  for (const e of [nys, phone ? null : pend]) if (e) grp.appendChild(keep(e))
  window.__tags(sec, phone, N, picked); grp.style.margin = '0'
  if (key && grp.children.length) key.appendChild(grp)
  return swap(sec, phone)
}, [sect('v'), p.size !== 'D', KS, N, picked, swapSel.toString()])

const editFinal = (p, N) => p.evaluate(([s, phone, KS, N]) => {
  const sec = document.querySelector(s), h = sec.querySelector('.day-head'), key = sec.querySelector('.alkey')
  if (!h.querySelector('.dstat')) return 'NOT PRISTINE'
  const keep = e => { if (!e) return e; const c = getComputedStyle(e); for (const k of KS) e.style[k] = c[k]; e.style.margin = '0'; e.style.order = '0'; e.style.flex = '0 0 auto'; return e }
  const g = q => h.querySelector(q)
  const dow = keep(g('.dow')), dt = keep(g('.dt')), badge = keep(g('.badge'))
  const tpl = keep(g('.dhbtn')), ps = keep(g('.planselbtn')), tag = keep(g('.dhver .verchip')), nys = keep(g('.nysmark'))
  const pend = keep(g('.dpend')), info = keep(g('.dinfobtn')), pub = keep(g('[data-beak]') || g('.dalpub')), unpub = keep(g('.dunpub'))
  const row = css => { const d = document.createElement('div'); d.style.cssText = `display:flex;align-items:center;gap:${phone ? 6 : 8}px;` + css; return d }
  const sp = () => { const x = document.createElement('span'); x.style.cssText = 'flex:1 1 auto'; return x }
  const mid = e => { if (e) e.style.alignSelf = 'center'; return e }
  const add = (r, ...es) => { for (const e of es) if (e) r.appendChild(e); return r }
  const r1 = add(row('align-items:baseline'), dow, dt, sp(), mid(tag), mid(badge))
  if (!phone) add(r1, mid(ps), mid(info))
  const rows = [r1]
  if (phone) rows.push(add(row('margin-top:6px'), pend, sp(), ps, info))
  rows.push(add(row(`margin-top:${phone ? 6 : 7}px;min-height:${phone ? 24 : 27}px`), tpl, unpub, sp(), pub))
  while (h.firstChild) h.firstChild.remove()
  h.style.display = 'block'; for (const r of rows) h.appendChild(r)
  const grp = document.createElement('span'); grp.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:-3px 0 -3px -4px'
  for (const e of [nys, phone ? null : pend]) if (e) { e.style.textTransform = 'none'; grp.appendChild(e) }
  window.__tags(sec, phone, N, 'w'); grp.style.margin = '0'
  if (key && grp.children.length) key.appendChild(grp)
  return 'ok'
}, [sect('e'), p.size !== 'D', KS, N])

/* his D3131: on a phone the four sign-off boxes two by two, CUR CK and SKED CK left, PLANNED and APPROVED right, no "BY" */
const signoffPhone = (p) => p.evaluate(s => {
  const ls = [...document.querySelectorAll(s + ' label.sgn')]
  if (ls.length !== 4) return 'NO SIGN-OFF ' + ls.length
  const sked = ls[1], plan = ls[2], mark = document.createComment('x')
  sked.replaceWith(mark); plan.replaceWith(sked); mark.replaceWith(plan)
  const walk = el => { for (const c of el.childNodes) { if (c.nodeType === 3 && /\b(PLANNED|APPROVED) BY\b/i.test(c.textContent)) c.textContent = c.textContent.replace(/ BY\b/i, ''); else if (c.nodeType === 1) walk(c) } }
  for (const l of ls) walk(l)
  return new Set(ls.map(l => Math.round(l.getBoundingClientRect().y))).size + ' rows'
}, sect('e'))

/* his D3132: View-only's list opened — the app's own darker list, as Edit Schedule's plans list (`.wavemenu`, its rows
   `.wm`, the picked one `.sa` with its dot, a `.wm-hdr` heading), its rows the select's own options and groups; placed
   under the button, its right edge on the button's. The agent's reading: the heading "Versions — <day>". */
const menuOpen = (p, N) => p.evaluate(([s, N]) => {
  const sec = document.querySelector(s), sel = sec.querySelector('select.dver'), btn = sec.querySelector('.dver-btn')
  if (!sel || !btn) return 'NO SELECTOR'
  const dow = (sec.querySelector('.day-head .dow')?.textContent || 'Monday').trim()
  const row = o => `<button class="wm${o.selected ? ' sa' : ''}">${o.textContent.trim()}${o.selected ? ' ●' : ''}</button>`
  const col = h => `<div class="wm-row" style="flex-direction:column;align-items:stretch">${h}</div>`
  let html = `<h5>Versions — ${dow}</h5>`, loose = ''
  for (const c of sel.children) {
    if (c.tagName === 'OPTGROUP') { if (loose) { html += col(loose); loose = '' } html += `<div class="wm-hdr">${c.label}</div>` + col([...c.children].map(row).join('')) }
    else loose += row(c)
  }
  if (loose) html += col(loose)
  /* 25 A (everyone opens older amendments): where this build's list has no earlier versions, they are drawn in his
     picture's words — "Earlier versions", then "AL2 — replaced" … "Original — replaced" */
  if (!sel.querySelector('optgroup')) {
    const old = []; for (let n = N - 1; n >= 1; n--) old.push('AL' + n + ' — replaced'); old.push('Original — replaced')
    html += `<div class="wm-hdr">Earlier versions</div>` + col(old.map(t => `<button class="wm">${t}</button>`).join(''))
  }
  document.querySelectorAll('.wavemenu').forEach(x => x.remove())
  const box = document.createElement('div'); box.className = 'wavemenu'; box.innerHTML = html
  document.body.appendChild(box)
  const r = btn.getBoundingClientRect()
  box.style.position = 'absolute'; box.style.top = (r.bottom + scrollY + 4) + 'px'
  box.style.left = Math.max(8, r.right + scrollX - box.offsetWidth) + 'px'
  return [...sel.options].map(o => o.textContent.trim()).join(' | ')
}, [sect('v'), N])
async function shotMenu(p, name) {
  const box = await p.evaluate(s => {
    const a = document.querySelector(s + ' .day-head').getBoundingClientRect(), m = document.querySelector('.wavemenu').getBoundingClientRect()
    const x = Math.min(a.x, m.x), r = Math.max(a.right, m.right)
    return { x, y: a.y, width: r - x, height: m.bottom - a.y + 8 }
  }, sect('v'))
  await p.screenshot({ path: `${OUT}/${name}.png`, clip: box })
  await p.evaluate(() => document.querySelectorAll('.wavemenu').forEach(x => x.remove()))
}

const place = (p, w) => p.evaluate(s => {
  const sec = document.querySelector(s), h = sec.querySelector('.day-head'), a = h.getBoundingClientRect()
  const r = q => { const e = sec.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [b.x - a.x, b.y - a.y, b.width, b.height].map(Math.round).join(',') }
  return { sel: r('.dver-btn, .planselbtn'), tag: r('.day-head .verchip'), info: r('.dinfobtn'), badge: r('.day-head .badge'), head: r('.day-head'), key: r('.alkey'), body: Math.round(sec.querySelector('.day-body').getBoundingClientRect().y - a.y) }
}, sect(w))
async function shot(p, w, name) {
  const box = await p.evaluate(([s, w]) => {
    const sec = document.querySelector(s), a = sec.querySelector('.day-head').getBoundingClientRect(), k = sec.querySelector('.alkey').getBoundingClientRect(), z = sec.querySelector('.day-body').getBoundingClientRect()
    return { x: a.x, y: a.y, width: a.width, height: (w === 'e' ? z.y : k.bottom) - a.y + 4 }
  }, [sect(w), w])
  await p.screenshot({ path: `${OUT}/${name}.png`, clip: box })
}

for (const N of [3, 5]) for (const size of ['D', 'P']) {
  const tag = `al${N}-${size === 'D' ? 'desk' : 'phone'}`
  const { b, p } = await L.world(size)
  await L.signIn(p, 'ad', 'a'); await defTags(p); await L.go(p, 'editsched')
  const chg = t => L.typeKey(p, 'ff:0.1.0.msn', t)
  await L.publishDay(p, DI)
  for (let n = 1; n <= N; n++) { await chg(`AL${n} CHANGE`); await L.wait(p, 300); await L.publishAL(p, DI) }
  await chg(`AL${N + 1} WAITING`); await L.wait(p, 400)
  L.log(tag, 'day', JSON.stringify(await L.dayState(p, DI)))
  /* Edit Schedule, the change waiting */
  await L.go(p, 'viewsched'); await L.go(p, 'editsched'); await L.weekDay(p, DI); await p.evaluate(() => window.scrollBy(0, -80)); await L.wait(p, 300)
  L.log(tag, 'plans selector', await grabPlanSel(p))
  L.log(tag, 'edit', await editFinal(p, N)); await L.wait(p, 200)
  if (size === 'P' && process.env.SIGNOFF) L.log(tag, 'sign-off (D3131)', await signoffPhone(p))
  await shot(p, 'e', `${PRE}-edit-waiting-${tag}`)
  /* View-only Sched */
  await L.go(p, 'viewsched'); await L.wait(p, 600)
  const sel = () => p.locator(`${sect('v')} select.dver`).first()
  await sel().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -60)); await L.wait(p, 300)
  await sel().selectOption('working'); await L.wait(p, 500); await sel().selectOption('issued'); await L.wait(p, 600)
  L.log(tag, 'view options', await viewFinal(p, N, N)); await L.wait(p, 200); const a = await place(p, 'v'); await shot(p, 'v', `${PRE}-view-issued-${tag}`)
  if (process.env.MENU) { L.log(tag, 'menu (D3132)', await menuOpen(p, N)); await L.wait(p, 200); await shotMenu(p, `${PRE}-view-menu-${tag}`) }
  await p.evaluate(s => { const x = document.querySelector(s + ' select.dver'); x.style.display = ''; document.querySelector(s + ' .dver-btn')?.remove() }, sect('v'))
  await sel().selectOption('working'); await L.wait(p, 700)
  await viewFinal(p, N, 'w'); await L.wait(p, 200); const w = await place(p, 'v'); await shot(p, 'v', `${PRE}-view-working-${tag}`)
  const m = ['sel', 'tag', 'info', 'badge', 'head', 'key', 'body'].filter(k => a[k] !== w[k])
  L.log(tag, 'view issued -> working', m.length ? 'MOVED: ' + m.join(' ') : 'nothing moves', JSON.stringify({ a, w }))
  L.log(tag, 'errors', p.errs)
  await b.close()
}
