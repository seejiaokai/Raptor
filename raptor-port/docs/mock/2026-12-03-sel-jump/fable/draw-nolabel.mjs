/* [SEL-JUMP] the final set (his question of 3 Dec 26: "assuming I'm picking all as recommended, how would it look") —
   Monday really published to AL3, and in a second world to AL5, each with one more change waiting; View-only Sched "as
   issued" and "Working draft", and Edit Schedule with the change waiting; desktop 1536 at 2x and his iPhone 402 (WebKit).
   As recommended and since ruled: the head the same in every state; "N pending" at the left of the selector's line on a
   phone and on the "Changed in" line on a desktop; "Not yet signed" after "ALn waiting"; the "Working draft" chip and the
   band gone; both AL chips kept; each selector its own look, untouched. The page's own parts are moved (nothing saved).
   Settings: ALW_URL. Run from raptor-port/.
   draw-nolabel: a copy of draw-final.mjs with ONE change — the words "Changed in" are left off the line of AL buttons,
   so it reads ORIG · AL1 · … · ALn waiting, then the marks; only four pictures, prefixed nolabel-. Each logs the AL
   line's height and rows with the words and without them. */
import * as L from '../../../../scripts/handpass/alw-lib.mjs'
import path from 'node:path'
const OUT = path.resolve('docs/mock/2026-12-03-sel-jump/fable/img')
console.log('draw-nolabel: the ALs as buttons, no "Changed in"')
L.SIZES.D.opts.deviceScaleFactor = 2
const DI = 0
const KS = ['font', 'letterSpacing', 'color', 'background', 'borderWidth', 'borderStyle', 'borderColor', 'borderRadius', 'padding', 'lineHeight', 'display', 'alignItems', 'gap', 'whiteSpace', 'textTransform', 'opacity', 'boxShadow', 'maxWidth']
const sect = w => `#${w}Week section.day[data-day="${DI}"]`

/* his answer 27 "B" (D3124): the ALs of the "Changed in" line are buttons, each opening that version; "ALn waiting" opens the
   working draft; the Original gets a button too, before the words "Changed in"; the one on screen wears the app's "picked"
   look (pale cyan fill, cyan edge), the underline keeping its own meaning (solid: the newest issued; dotted: waiting). */
const defTags = p => p.evaluate(() => {
  window.__tags = (sec, phone, N, picked) => {
    const key = sec.querySelector('.alkey'), head = key.querySelector('.alk-h')
    if (!key.querySelector('.alk.w')) { const w = document.createElement('span'); w.className = 'alk w'; w.dataset.aln = String(N + 1); w.textContent = 'AL' + (N + 1) + ' waiting'; key.appendChild(w) }
    const og = document.createElement('span'); og.className = 'alk'; og.textContent = 'ORIG'; og.style.color = 'var(--ink-2,#aeb7c4)'; key.insertBefore(og, head)
    const H = phone ? 28 : 22, W = phone ? 36 : 30
    key.style.gap = phone ? '6px' : '5px 6px'; key.style.paddingTop = key.style.paddingBottom = phone ? '7px' : '5px'
    head.style.margin = '0 2px'
    for (const t of key.querySelectorAll('.alk')) {
      t.style.cssText += ';display:inline-flex;align-items:center;justify-content:center;min-width:' + W + 'px;height:' + H + 'px;padding:0 ' + (phone ? 7 : 6) + 'px;border:1px solid var(--edge,#333c4c);border-radius:7px;background:rgba(255,255,255,.04);box-sizing:border-box;cursor:pointer'
      const on = picked === 'w' ? t.classList.contains('w') : (t.dataset.alc === String(picked))
      if (on) { t.style.borderColor = 'var(--accent,#3BC6E8)'; t.style.background = 'rgba(59,198,232,.16)' }
    }
    window.__label = head.cloneNode(true)
    head.remove()
    return Math.round(key.getBoundingClientRect().height)
  }
})

const viewFinal = (p, N, picked) => p.evaluate(([s, phone, KS, N, picked]) => {
  const sec = document.querySelector(s), h = sec.querySelector('.day-head'), key = sec.querySelector('.alkey'), sel = h.querySelector('select.dver')
  const keep = e => { const c = getComputedStyle(e); for (const k of KS) e.style[k] = c[k]; e.style.margin = '0'; e.style.textTransform = 'none'; return e }
  h.querySelector('.dbeak.work')?.remove(); sec.querySelector('.dprev-bar.work')?.remove()
  const nys = h.querySelector('.nysmark'), pend = h.querySelector('.dpend')
  if (phone) { sel.style.marginLeft = 'auto'; if (pend) sel.before(pend) }
  const grp = document.createElement('span'); grp.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:-3px 0 -3px -4px'
  for (const e of [nys, phone ? null : pend]) if (e) grp.appendChild(keep(e))
  window.__tags(sec, phone, N, picked); grp.style.margin = '0'
  if (key && grp.children.length) key.appendChild(grp)
  return 'ok'
}, [sect('v'), p.size !== 'D', KS, N, picked])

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
  if (phone) rows.push(add(row('margin-top:6px'), pend, sp(), ps, info))          // the count at the left of the selector's line
  rows.push(add(row(`margin-top:${phone ? 6 : 7}px;min-height:${phone ? 24 : 27}px`), tpl, unpub, sp(), pub))
  while (h.firstChild) h.firstChild.remove()
  h.style.display = 'block'; for (const r of rows) h.appendChild(r)
  const grp = document.createElement('span'); grp.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:-3px 0 -3px -4px'
  for (const e of [nys, phone ? null : pend]) if (e) { e.style.textTransform = 'none'; grp.appendChild(e) }
  window.__tags(sec, phone, N, 'w'); grp.style.margin = '0'
  if (key && grp.children.length) key.appendChild(grp)
  return 'ok'
}, [sect('e'), p.size !== 'D', KS, N])

const place = (p, w) => p.evaluate(s => {
  const sec = document.querySelector(s), h = sec.querySelector('.day-head'), a = h.getBoundingClientRect()
  const r = q => { const e = sec.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [b.x - a.x, b.y - a.y, b.width, b.height].map(Math.round).join(',') }
  return { sel: r('select.dver, .planselbtn'), tag: r('.day-head .verchip'), info: r('.dinfobtn'), badge: r('.day-head .badge'), head: r('.day-head'), key: r('.alkey'), body: Math.round(sec.querySelector('.day-body').getBoundingClientRect().y - a.y), pend: r('.dpend'), nys: r('.nysmark'), right: Math.round(a.width) }
}, sect(w))
/* the AL line's height and rows as drawn, then with the words "Changed in" put back after ORIG for the comparison */
const measure = (p, w) => p.evaluate(s => {
  const key = document.querySelector(s).querySelector('.alkey')
  const m = () => {
    const ys = [...key.children].map(c => c.getBoundingClientRect()).sort((a, b) => a.top - b.top)
    let rows = 0, last = -1e9
    for (const r of ys) if (r.top > last + 8) { rows++; last = r.top }
    return { h: Math.round(key.getBoundingClientRect().height), rows }
  }
  const without = m()
  const lab = window.__label.cloneNode(true); key.children[0].after(lab)
  const withLabel = m(); lab.remove()
  return { without, withLabel }
}, sect(w))
async function shot(p, w, name) {
  const box = await p.evaluate(([s, w]) => {
    const sec = document.querySelector(s), a = sec.querySelector('.day-head').getBoundingClientRect(), k = sec.querySelector('.alkey').getBoundingClientRect(), z = sec.querySelector('.day-body').getBoundingClientRect()
    return { x: a.x, y: a.y, width: a.width, height: (w === 'e' ? z.y : k.bottom) - a.y + 4 }
  }, [sect(w), w])
  await p.screenshot({ path: `${OUT}/${name}.png`, clip: box })
}

for (const [N, size] of [[3, 'D'], [5, 'P']]) {
  const tag = `al${N}-${size === 'D' ? 'desk' : 'phone'}`
  const { b, p } = await L.world(size)
  await L.signIn(p, 'ad', 'a'); await defTags(p); await L.go(p, 'editsched')
  const chg = t => L.typeKey(p, 'ff:0.1.0.msn', t)
  await L.publishDay(p, DI)
  for (let n = 1; n <= N; n++) { await chg(`AL${n} CHANGE`); await L.wait(p, 300); await L.publishAL(p, DI) }
  await chg(`AL${N + 1} WAITING`); await L.wait(p, 400)
  L.log(tag, 'day', JSON.stringify(await L.dayState(p, DI)))
  /* Edit Schedule, the change waiting — a head drawn afresh */
  await L.go(p, 'viewsched'); await L.go(p, 'editsched'); await L.weekDay(p, DI); await p.evaluate(() => window.scrollBy(0, -80)); await L.wait(p, 300)
  L.log(tag, 'edit', await editFinal(p, N)); await L.wait(p, 200); L.log(tag, 'edit place', JSON.stringify(await place(p, 'e'))); L.log(tag, 'edit AL line', JSON.stringify(await measure(p, 'e'))); await shot(p, 'e', `nolabel-edit-waiting-${tag}`)
  /* View-only Sched */
  await L.go(p, 'viewsched'); await L.wait(p, 600)
  const sel = () => p.locator(`${sect('v')} select.dver`).first()
  await sel().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -60)); await L.wait(p, 300)
  await sel().selectOption('working'); await L.wait(p, 500); await sel().selectOption('issued'); await L.wait(p, 600)
  await viewFinal(p, N, N); await L.wait(p, 200); const a = await place(p, 'v')   // the issued state drawn as draw-final does, not shot
  await sel().selectOption('working'); await L.wait(p, 700)
  await viewFinal(p, N, 'w'); await L.wait(p, 200); const w = await place(p, 'v'); L.log(tag, 'view AL line', JSON.stringify(await measure(p, 'v'))); await shot(p, 'v', `nolabel-view-working-${tag}`)
  const m = ['sel', 'tag', 'info', 'badge', 'head', 'key', 'body'].filter(k => a[k] !== w[k])
  L.log(tag, 'view issued -> working', m.length ? 'MOVED: ' + m.join(' ') : 'nothing moves', JSON.stringify({ a, w }))
  L.log(tag, 'errors', p.errs)
  await b.close()
}
