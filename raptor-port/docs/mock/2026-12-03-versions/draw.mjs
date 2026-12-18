/* Seeing older published versions, and going back to one (his two questions of 3 Dec 26) — a fresh Fable's drawings.
   Monday is published Original -> AL1 -> AL2 with one edit waiting, on the real app; the page's own parts are then
   redrawn in the page (nothing saved, no file under src changed).
   Q2 (Edit Schedule): the look at the issued Original armed to load — as built, and with the new sentence; the day after
       the load — as built, and with "AL3 waiting · same as the Original"; then AL3 published and seen on View-only Sched.
   Q1 (View-only Sched): the version selector's list with the earlier versions in it (the list is a sketch: a phone and a
       desktop draw their own), and AL1 picked — the head as it would read while an earlier version is shown.
   View-only's head is drawn in the [SEL-JUMP] fresh Fable's design A (../2026-12-03-sel-jump/fable/draw-fable.mjs).
   Settings: ALW_URL, ALW_OUT. Run from raptor-port/. */
import * as L from '../../../scripts/handpass/alw-lib.mjs'
import path from 'node:path'
const OUT = path.resolve('docs/mock/2026-12-03-versions/img')
const DI = 0
console.log('draw versions v2')
L.SIZES.D.opts.deviceScaleFactor = 2

const sect = (p, root) => `#${root} section.day[data-day="${DI}"]`
async function shot(p, root, name, extra = 6) {
  const box = await p.evaluate(([s, extra]) => {
    const sec = document.querySelector(s), h = sec.querySelector('.day-head')
    const a = h.getBoundingClientRect(), z = sec.querySelector('.day-body').getBoundingClientRect()
    return { x: a.x, y: a.y, width: a.width, height: z.y - a.y + extra }
  }, [sect(p, root), extra])
  await p.screenshot({ path: `${OUT}/${name}.png`, clip: box })
}
const dump = (p, root) => p.evaluate(s => {
  const sec = document.querySelector(s); const out = []
  for (const e of sec.children) { if (e.classList.contains('day-body')) break; out.push(e.outerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '<svg/>').slice(0, 1500)) }
  return out.join('\n---\n')
}, sect(p, root))

/* Q2 — the armed look's new sentence */
const armedNew = p => p.evaluate(s => {
  const bar = document.querySelector(s + ' .dprev-bar'); if (!bar) return 'no bar'
  const btn = bar.querySelector('.dprev-restore'), n = (btn.textContent.match(/\d+/) || ['1'])[0]
  for (const nd of [...bar.childNodes]) if (nd.nodeType === 3 || nd.nodeName === 'B') nd.remove()
  const sp = document.createElement('span')
  sp.innerHTML = ` Load the <b>Original</b> onto your working copy? Your ${n} waiting edit${n === '1' ? ' is' : 's are'} discarded. Viewers keep AL2 until you sign and publish it as AL3.`
  bar.insertBefore(sp, btn)
  btn.textContent = `Discard ${n} edit${n === '1' ? '' : 's'} & load`
  return 'ok'
}, sect(p, 'eWeek'))

/* Q2 — after the load: the waiting key says what the working copy now is */
const afterNew = p => p.evaluate(s => {
  const w = document.querySelector(s + ' .alkey .alk.w'); if (!w) return 'no waiting key'
  w.textContent = 'AL3 waiting · same as the Original'; w.style.textTransform = 'none'
  return 'ok'
}, sect(p, 'eWeek'))

/* View-only's head in the [SEL-JUMP] design A, then this job's parts */
const viewRedraw = (p, what) => p.evaluate(([s, what, phone, st]) => {
  const sec = document.querySelector(s), h = sec.querySelector('.day-head'), key = sec.querySelector('.alkey'), sel = h.querySelector('select.dver')
  h.querySelector('.dbeak.work')?.remove(); sec.querySelector('.dprev-bar.work')?.remove()
  if (phone && sel) sel.style.marginLeft = 'auto'
  const nw = key.querySelector('.alk.nw')
  /* the selector's list: the two as built, then the earlier versions */
  sel.options[0].textContent = 'AL3 — as issued'
  if (!sel.querySelector('optgroup')) {
    const g = document.createElement('optgroup'); g.label = 'Earlier versions'
    for (const t of ['AL2', 'AL1', 'Original']) { const o = document.createElement('option'); o.value = 'old' + t; o.textContent = t + ' — replaced'; g.appendChild(o) }
    sel.appendChild(g)
  }
  if (what === 'same' || what === 'list') {   /* AL3 out, the same as the Original */
    const q = document.createElement('span'); q.textContent = 'same as the Original'
    q.style.cssText = 'margin-left:6px;font:inherit;text-transform:none;letter-spacing:0;color:var(--ink-2,#aeb7c4)'
    nw.after(q)
  }
  if (what === 'list') {   /* a sketch of the open list, hung from the selector */
    const r = sel.getBoundingClientRect(), a = sec.getBoundingClientRect()
    const m = document.createElement('div')
    m.style.cssText = `position:absolute;z-index:50;left:${r.left - a.left}px;top:${r.bottom - a.top + 4}px;width:${Math.max(r.width, 230)}px;background:#1d2330;border:1px solid #3a4354;border-radius:10px;padding:6px 0;font:500 14px/1.2 -apple-system,"Segoe UI",Helvetica,Arial,sans-serif;color:#e8edf5;box-shadow:0 10px 30px rgba(0,0,0,.55)`
    if (phone) { m.style.left = 'auto'; m.style.right = (a.right - r.right) + 'px' }
    const row = (t, on, sub) => `<div style="padding:9px 14px;${sub ? 'color:#8e99ab;font-size:11px;letter-spacing:.08em;text-transform:uppercase;padding-top:10px;border-top:1px solid #333c4c;margin-top:4px' : ''}">${on ? '✓ ' : sub ? '' : '<span style="visibility:hidden">✓ </span>'}${t}</div>`
    m.innerHTML = row('AL3 — as issued', 1) + row('Working draft — not issued') + row('Earlier versions', 0, 1) + row('AL2 — replaced') + row('AL1 — replaced') + row('Original — replaced')
    sec.style.position = 'relative'; sec.appendChild(m)
  }
  if (what === 'back') {   /* AL1 picked: an earlier version on screen */
    sel.value = 'oldAL1'
    for (const c of sec.querySelectorAll('.signedln .verchip')) { c.dataset.alc = '1'; c.textContent = 'AL1' }
    for (const k of [...key.querySelectorAll('.alk')]) { const n = +(k.dataset.alc || k.dataset.aln || 0); if (n > 1) k.remove(); else if (n === 1) k.classList.add('nw') }
    const grp = document.createElement('span'); grp.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:-3px 0 -3px ' + (phone ? 'auto' : '6px')
    const mk = document.createElement('span'); mk.textContent = 'Replaced by AL3'; Object.assign(mk.style, st.nys, { margin: '0', textTransform: 'none' })
    const bt = document.createElement('button'); bt.textContent = 'Back to AL3'; Object.assign(bt.style, st.pend, { margin: '0', textTransform: 'none', cursor: 'pointer' })
    grp.append(mk, bt); key.appendChild(grp)
  }
  return 'ok'
}, [sect(p, 'vWeek'), what, p.size !== 'D', p.st])

/* the working draft's two marks lend their look to the look-back's mark and button */
const grabStyles = p => p.evaluate(s => {
  const sec = document.querySelector(s), ks = ['font', 'letterSpacing', 'color', 'background', 'border', 'borderRadius', 'padding', 'lineHeight', 'display', 'alignItems', 'gap', 'whiteSpace']
  const g = e => { if (!e) return {}; const c = getComputedStyle(e), o = {}; for (const k of ks) o[k] = c[k]; return o }
  return { nys: g(sec.querySelector('.nysmark')), pend: g(sec.querySelector('.dpend')) }
}, sect(p, 'vWeek'))

for (const size of ['D', 'P']) {
  const tag = size === 'D' ? 'desk' : 'phone'
  const { b, p } = await L.world(size)
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  const chg = t => L.typeKey(p, 'ff:0.1.0.msn', t)
  await L.publishDay(p, DI); await chg('AL1 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI)
  await chg('AL2 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI); await chg('AL3 WAITING'); await L.wait(p, 400)

  /* the working draft's marks, for their look (View-only, working draft picked) */
  await L.go(p, 'viewsched'); await L.wait(p, 500)
  const vsel = () => p.locator(`${sect(p, 'vWeek')} select.dver`).first()
  await vsel().selectOption('working'); await L.wait(p, 600); p.st = await grabStyles(p)
  await vsel().selectOption('issued'); await L.wait(p, 400)

  /* Q2 — look at the issued Original, arm the load */
  await L.go(p, 'editsched'); await L.weekDay(p, DI)
  await p.locator(`#eWeek [data-planmenu="${DI}"]`).first().click(); await L.wait(p, 500)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^(ORIG|Original)/i }).first().click(); await L.wait(p, 800)
  const rest = () => p.locator(`${sect(p, 'eWeek')} .dprev-restore`).first()
  await rest().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -80)); await L.wait(p, 300)
  await rest().click(); await L.wait(p, 500)
  if (size === 'D') L.log('EDIT armed DOM', await dump(p, 'eWeek'))
  await shot(p, 'eWeek', `q2-1-armed-today-${tag}`)
  L.log('armedNew', await armedNew(p)); await L.wait(p, 200)
  await shot(p, 'eWeek', `q2-2-armed-new-${tag}`)
  /* confirm — the real load (the button is the app's own; only its words were redrawn) */
  await rest().click(); await L.wait(p, 1000)
  L.log('note after load', await L.note(p), JSON.stringify(await L.dayState(p, DI)))
  await L.weekDay(p, DI); await p.evaluate(() => window.scrollBy(0, -80)); await L.wait(p, 2500)
  if (size === 'D') L.log('EDIT after DOM', await dump(p, 'eWeek'))
  await shot(p, 'eWeek', `q2-3-after-today-${tag}`, 150)
  L.log('afterNew', await afterNew(p)); await L.wait(p, 200)
  await shot(p, 'eWeek', `q2-4-after-new-${tag}`, 150)

  /* publish it as AL3, then View-only Sched */
  await L.publishAL(p, DI); L.log('after AL3', JSON.stringify(await L.dayState(p, DI)))
  await L.go(p, 'viewsched'); await L.wait(p, 600)
  await vsel().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -60)); await L.wait(p, 300)
  if (size === 'D') L.log('VIEW DOM', await dump(p, 'vWeek'))
  const fresh = async () => { await vsel().selectOption('working'); await L.wait(p, 500); await vsel().selectOption('issued'); await L.wait(p, 600) }
  await fresh(); L.log('same', await viewRedraw(p, 'same')); await L.wait(p, 200); await shot(p, 'vWeek', `q2-5-view-al3-${tag}`, 60)
  await fresh(); L.log('list', await viewRedraw(p, 'list')); await L.wait(p, 200); await shot(p, 'vWeek', `q1-1-list-${tag}`, 170)
  await fresh(); L.log('back', await viewRedraw(p, 'back')); await L.wait(p, 200); await shot(p, 'vWeek', `q1-2-lookback-${tag}`, 60)
  L.log('errors', p.errs)
  await b.close()
}
