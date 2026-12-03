/* [SEL-JUMP] ONE standard for the day head's controls (his D3079, 3 Dec 26) — the fresh Fable's drawing, on the real app.
   View-only Sched: issued / working draft / an earlier version.  Edit Schedule: published with nothing waiting / a change
   waiting (Publish AL) / a look back at an issued version / that look armed to load / after the load / a day never
   published (Publish day). Desktop 1536 at 2x and his iPhone 402 (WebKit) at 2x.
   The standard, in short (STANDARD.md beside this file says it in full):
     line 1 — the day: name, date … version tag, count, [desktop: selector, ⓘ]
     line 2 — phone only: the selector at the right, the ⓘ after it
     Edit Schedule's buttons line — Templates (and Unpublish) at the left, the one publish / load button at the right
     the "Changed in" line — what is waiting: "ALn waiting", "Not yet signed", "N pending"; or, on a look at an earlier
       version, "Replaced by ALn" and the way back
   The page's own parts are moved in the page (nothing saved, no file under src changed); only the look-back's mark and
   way back, the armed sentence and "same as AL1" are drawn in. Settings: ALW_URL. Run from raptor-port/. */
import * as L from '../../../../scripts/handpass/alw-lib.mjs'
import path from 'node:path'
const OUT = path.resolve('docs/mock/2026-12-03-sel-jump/fable/img')
console.log('draw-std v1')
L.SIZES.D.opts.deviceScaleFactor = 2
const KS = ['font', 'letterSpacing', 'color', 'background', 'borderWidth', 'borderStyle', 'borderColor', 'borderRadius', 'padding', 'lineHeight', 'display', 'alignItems', 'gap', 'whiteSpace', 'textTransform', 'opacity', 'boxShadow', 'maxWidth']
const sect = (w, di) => `#${w}Week section.day[data-day="${di}"]`

/* EDIT SCHEDULE's head, rebuilt to the standard from its own parts */
const editStd = (p, di, mode) => p.evaluate(([s, mode, phone, KS, st]) => {
  const sec = document.querySelector(s), h = sec.querySelector('.day-head'), key = sec.querySelector('.alkey'), bar = sec.querySelector('.dprev-bar')
  if (!h.querySelector('.dstat')) return 'NOT PRISTINE'
  const keep = e => { if (!e) return e; const c = getComputedStyle(e); for (const k of KS) e.style[k] = c[k]; e.style.margin = '0'; e.style.order = '0'; e.style.flex = '0 0 auto'; return e }
  const g = (q, root = h) => root.querySelector(q)
  const dow = g('.dow'), dt = g('.dt'), badge = g('.badge')
  const tpl = keep(g('.dhbtn')), ps = keep(g('.planselbtn')), tag = keep(g('.dhver .verchip')), nys = keep(g('.nysmark'))
  const pend = keep(g('.dpend')), info = keep(g('.dinfobtn')), pubday = keep(g('[data-beak]')), alpub = keep(g('.dalpub')), unpub = keep(g('.dunpub'))
  const load = bar && keep(g('.dprev-restore', bar)), cancel = bar && keep(g('.dprev-cancel', bar))
  for (const e of [dow, dt, badge]) keep(e)
  /* the selector keeps one width whatever it reads, so nothing beside it moves (lesson 16) */
  if (ps && st.selw) { ps.style.minWidth = st.selw + 'px'; ps.style.justifyContent = 'space-between'; ps.style.boxSizing = 'border-box' }
  const row = css => { const d = document.createElement('div'); d.style.cssText = `display:flex;align-items:center;gap:${phone ? 6 : 8}px;` + css; return d }
  const sp = () => { const x = document.createElement('span'); x.style.cssText = 'flex:1 1 auto'; return x }
  const mid = e => { if (e) e.style.alignSelf = 'center'; return e }
  const add = (r, ...es) => { for (const e of es) if (e) r.appendChild(e); return r }
  /* line 1 — the day; on a desktop the selector and the ⓘ end it */
  const r1 = add(row('align-items:baseline'), dow, dt, sp(), mid(tag), mid(badge))
  if (!phone) add(r1, mid(ps), mid(info))
  const rows = [r1]
  /* line 2 — phone: the selector at the right, the ⓘ after it */
  if (phone) rows.push(add(row('margin-top:6px'), sp(), ps, info))
  /* the buttons line — Templates (and Unpublish) left, the one publish / load button right */
  const ra = row(`margin-top:${phone ? 6 : 7}px;min-height:${phone ? 24 : 27}px`)
  if (mode === 'look' || mode === 'armed') {
    if (mode === 'armed' && load) load.textContent = load.textContent.replace(/\s*—\s*confirm/, '')
    add(ra, sp(), mode === 'armed' ? cancel : null, load)
  } else add(ra, tpl, key ? null : pend, unpub, sp(), pubday || alpub)
  rows.push(ra)
  if (mode === 'armed') {   /* the question hangs under the button that raised it (the words: the third Fable's review) */
    const n = (load.textContent.match(/\d+/) || ['1'])[0], q = document.createElement('div')
    q.style.cssText = `margin-top:6px;text-align:right;font:500 ${phone ? 12 : 12.5}px/1.4 inherit;font-family:inherit;color:var(--ink-2,#aeb7c4)`
    q.innerHTML = `Load <b style="color:var(--ink,#e8edf5)">${st.look}</b> onto your working copy? Your ${n} pending edit${n === '1' ? '' : 's'} will be discarded. Viewers still see ${st.cur} until you sign and publish ${st.dow} as ${st.next}.`
    rows.push(q)
  }
  while (h.firstChild) h.firstChild.remove()
  h.style.display = 'block'; for (const r of rows) h.appendChild(r)
  /* the "Changed in" line — what is waiting, or what this earlier version was replaced by */
  const grp = document.createElement('span'); grp.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:-3px 0 -3px ' + (phone ? 'auto' : '-4px')
  if (mode === 'look' || mode === 'armed') {
    const mk = document.createElement('span'); mk.textContent = 'Replaced by ' + st.cur; Object.assign(mk.style, st.nys, { margin: '0', textTransform: 'none' })
    const bt = document.createElement('button'); bt.textContent = '← Back to live copy'; Object.assign(bt.style, st.pend, { margin: '0', textTransform: 'none', cursor: 'pointer' })
    grp.append(mk, bt); bar?.remove()
  } else for (const e of [nys, key ? pend : null]) if (e) { e.style.textTransform = 'none'; grp.appendChild(e) }
  if (key && grp.children.length) key.appendChild(grp)
  if (mode === 'loaded' && key) {
    const w = key.querySelector('.alk.w'), q = document.createElement('span'); q.textContent = 'same as ' + st.look
    q.style.cssText = 'margin-left:-6px;font:inherit;text-transform:none;letter-spacing:0;color:var(--ink-2,#aeb7c4)'
    w?.after(q)
  }
  return 'ok' + (key ? '' : ' (no Changed-in line)')
}, [sect('e', di), mode, p.size !== 'D', KS, p.st || {}])

/* VIEW-ONLY SCHED's head: design A, and the earlier version (the second Fable's third state) */
const viewStd = (p, di, mode) => p.evaluate(([s, mode, phone, KS, st]) => {
  const sec = document.querySelector(s), h = sec.querySelector('.day-head'), key = sec.querySelector('.alkey'), sel = h.querySelector('select.dver')
  const keep = e => { const c = getComputedStyle(e); for (const k of KS) e.style[k] = c[k]; e.style.margin = '0'; e.style.textTransform = 'none'; return e }
  h.querySelector('.dbeak.work')?.remove(); sec.querySelector('.dprev-bar.work')?.remove()
  if (phone && sel) sel.style.marginLeft = 'auto'
  const grp = document.createElement('span'); grp.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:-3px 0 -3px ' + (phone ? 'auto' : '-4px')
  if (mode === 'earlier') {
    const o = document.createElement('option'); o.value = 'old'; o.textContent = st.look + ' — replaced'; sel.appendChild(o); sel.value = 'old'
    for (const c of sec.querySelectorAll('.signedln .verchip')) { c.dataset.alc = '1'; c.textContent = st.look }
    for (const k of [...key.querySelectorAll('.alk')]) { const n = +(k.dataset.alc || k.dataset.aln || 0); if (n > 1) k.remove(); else if (n === 1) k.classList.add('nw') }
    const mk = document.createElement('span'); mk.textContent = 'Replaced by ' + st.cur; Object.assign(mk.style, st.nys, { margin: '0', textTransform: 'none' })
    const bt = document.createElement('button'); bt.textContent = 'Back to ' + st.cur; Object.assign(bt.style, st.pend, { margin: '0', textTransform: 'none', cursor: 'pointer' })
    grp.append(mk, bt)
  } else for (const q of ['.nysmark', '.dpend']) { const e = h.querySelector(q); if (e) grp.appendChild(keep(e)) }
  if (key && grp.children.length) key.appendChild(grp)
  return 'ok'
}, [sect('v', di), mode, p.size !== 'D', KS, p.st || {}])

const place = (p, w, di) => p.evaluate(s => {
  const sec = document.querySelector(s), h = sec.querySelector('.day-head'), a = h.getBoundingClientRect()
  const r = q => { const e = sec.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [b.x - a.x, b.y - a.y, b.width, b.height].map(Math.round).join(',') }
  return { sel: r('select.dver, .planselbtn'), tag: r('.day-head .verchip'), info: r('.dinfobtn'), badge: r('.day-head .badge'), tpl: r('.dhbtn'), unpub: r('.dunpub'), pub: r('.dalpub, [data-beak]'), head: r('.day-head'), body: Math.round(sec.querySelector('.day-body').getBoundingClientRect().y - a.y) }
}, sect(w, di))
async function shot(p, w, di, name) {
  const box = await p.evaluate(s => {
    const sec = document.querySelector(s), a = sec.querySelector('.day-head').getBoundingClientRect(), z = sec.querySelector('.day-body').getBoundingClientRect()
    return { x: a.x, y: a.y, width: a.width, height: z.y - a.y + 6 }
  }, sect(w, di))
  await p.screenshot({ path: `${OUT}/${name}.png`, clip: box })
}
const moved = (a, b, ks) => { const m = ks.filter(k => a[k] && b[k] && a[k] !== b[k]); return m.length ? 'MOVED: ' + m.join(' ') : 'nothing moves' }
const grab = (p, di) => p.evaluate(([s, KS]) => {
  const sec = document.querySelector(s), g = e => { if (!e) return {}; const c = getComputedStyle(e), o = {}; for (const k of KS) o[k] = c[k]; return o }
  return { nys: g(sec.querySelector('.nysmark')), pend: g(sec.querySelector('.dpend')), selw: Math.ceil(sec.querySelector('.planselbtn').getBoundingClientRect().width) }
}, [sect('e', di), KS])

for (const size of ['D', 'P']) {
  const tag = size === 'D' ? 'desk' : 'phone', DI = 0
  const { b, p } = await L.world(size)
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  const chg = t => L.typeKey(p, 'ff:0.1.0.msn', t)
  const front = async (di, w = 'editsched') => { await L.weekDay(p, di, w); await p.evaluate(() => window.scrollBy(0, -80)); await L.wait(p, 300) }
  /* a head the app has drawn afresh: leave the page and come back */
  const fresh = async di => { await L.go(p, 'viewsched'); await L.go(p, 'editsched'); await front(di) }
  await L.publishDay(p, DI); await chg('AL1 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI)
  await chg('AL2 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI)

  /* EDIT — published, nothing waiting */
  await fresh(DI); L.log('edit published', await editStd(p, DI, 'live')); await L.wait(p, 200)
  const e1 = await place(p, 'e', DI); await shot(p, 'e', DI, `std-edit-published-${tag}`)
  /* EDIT — a day never published (Tuesday) */
  await front(1); L.log('edit draft', await editStd(p, 1, 'live')); await L.wait(p, 200); await shot(p, 'e', 1, `std-edit-draft-${tag}`)
  L.log('draft place', JSON.stringify(await place(p, 'e', 1)))
  /* EDIT — a change waiting */
  await fresh(DI); await chg('AL3 WAITING'); await L.wait(p, 400); await fresh(DI)
  p.st = { ...(await grab(p, DI)), look: 'AL1', cur: 'AL2', next: 'AL3', dow: 'Monday' }
  L.log('edit waiting', await editStd(p, DI, 'live')); await L.wait(p, 200)
  const e2 = await place(p, 'e', DI); await shot(p, 'e', DI, `std-edit-waiting-${tag}`)
  L.log(`edit published -> waiting (${tag})`, moved(e1, e2, ['sel', 'tag', 'info', 'badge', 'tpl', 'unpub', 'head', 'body']), JSON.stringify({ e1, e2 }))

  /* VIEW — issued, working draft, an earlier version */
  await L.go(p, 'viewsched'); await L.wait(p, 600)
  const vsel = () => p.locator(`${sect('v', DI)} select.dver`).first()
  await vsel().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -60)); await L.wait(p, 300)
  const again = async () => { await vsel().selectOption('working'); await L.wait(p, 500); await vsel().selectOption('issued'); await L.wait(p, 600) }
  await again(); await viewStd(p, DI, 'issued'); await L.wait(p, 200); const v1 = await place(p, 'v', DI); await shot(p, 'v', DI, `std-view-issued-${tag}`)
  await vsel().selectOption('working'); await L.wait(p, 700); await viewStd(p, DI, 'working'); await L.wait(p, 200); const v2 = await place(p, 'v', DI); await shot(p, 'v', DI, `std-view-working-${tag}`)
  await again(); await viewStd(p, DI, 'earlier'); await L.wait(p, 200); const v3 = await place(p, 'v', DI); await shot(p, 'v', DI, `std-view-earlier-${tag}`)
  L.log(`view issued -> working (${tag})`, moved(v1, v2, ['sel', 'tag', 'info', 'badge', 'head', 'body']), '| issued -> earlier', moved(v1, v3, ['sel', 'tag', 'info', 'badge', 'head', 'body']), JSON.stringify({ v1, v2, v3 }))
  await again()

  /* EDIT — a look back at AL1 */
  await fresh(DI)
  await p.locator(`#eWeek [data-planmenu="${DI}"]`).first().click(); await L.wait(p, 500)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL1/ }).first().click(); await L.wait(p, 800)
  await fresh(DI); L.log('edit lookback', await editStd(p, DI, 'look')); await L.wait(p, 200)
  const e3 = await place(p, 'e', DI); await shot(p, 'e', DI, `std-edit-lookback-${tag}`)
  L.log(`edit waiting -> lookback (${tag})`, moved(e2, e3, ['sel', 'tag', 'info', 'badge', 'head']), JSON.stringify(e3))
  /* …armed to load */
  await fresh(DI); await p.locator(`${sect('e', DI)} .dprev-restore`).first().click(); await L.wait(p, 500)
  L.log('edit armed', await editStd(p, DI, 'armed')); await L.wait(p, 200); await shot(p, 'e', DI, `std-edit-armed-${tag}`)
  /* …and after the real load (the button is the app's own, moved) */
  await p.locator(`${sect('e', DI)} .dprev-restore`).first().click(); await L.wait(p, 1200)
  L.log('note after load', await L.note(p)); await L.wait(p, 2500)
  await fresh(DI); L.log('edit loaded', await editStd(p, DI, 'loaded')); await L.wait(p, 200); await shot(p, 'e', DI, `std-edit-loaded-${tag}`)
  L.log('errors', p.errs)
  await b.close()
}
