/* [AL-LOOK] walker C — H1 + A37: the dense phone week does not grow for its marks. Monday (the busiest demo day) is
   published, measured, then one amendment marks as much as it can through the controls (typed times, a callsign, two
   remarks — each the same length as before — a desk man replaced, three men taken off: a desk, a rear seat, a sim
   passenger in the middle of a row that keeps others); measured waiting, newest (AL1 out), older (an unrelated AL2 out).
   Made in a phone-sized Chromium with touch (size PC — WebKit's driver cannot drag); each state saved and measured
   again in WebKit at the phone's size (P). ALW_SCR=<scratch> node scripts/handpass/alw-c-dense.mjs */
import { L } from './alw-c-lib.mjs'
import path from 'node:path'
const SCR = process.env.ALW_SCR
const DI = 0
const MODE = process.env.ALW_MODE || 'make'
const measure = (p, root) => p.evaluate(root => {
  const R = document.querySelector(root); const out = { els: {}, cells: {}, cut: [], dayH: 0 }
  if (!R) return out
  const rr = R.getBoundingClientRect(); out.dayH = Math.round(rr.height)
  const cellOf = e => e.parentElement && e.parentElement.closest('tr, td, .ppl, .row, .frow, .drow, .srow, .grow, .arow, li, .cell') || e.parentElement
  for (const e of R.querySelectorAll('[data-txt], .seat[data-slot], .algone, [data-fill]')) {
    const r = e.getBoundingClientRect(); if (r.width <= 0) continue
    let k = e.getAttribute('data-txt') || e.getAttribute('data-slot') || e.getAttribute('data-fill') || 'gone'
    if (e.classList.contains('algone')) k = 'gone:' + k
    let kk = k, i = 1; while (out.els[kk]) kk = k + '#' + (++i); k = kk
    out.els[k] = [Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10, Math.round((r.top - rr.top) * 10) / 10]
    const c = cellOf(e); if (c) { const cr = c.getBoundingClientRect(); out.cells[k] = Math.round(cr.height * 10) / 10 }
    if (e.hasAttribute('data-txt') && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible') out.cut.push(k)
  }
  /* rows: every table row and every list item inside the day, by order and first key */
  out.rows = [...R.querySelectorAll('tr, .frow, .drow, .srow, .grow, .arow')].filter(e => e.getBoundingClientRect().width > 0).map(e => { const k = e.querySelector('[data-txt],[data-slot],[data-fill]'); return [(k && (k.getAttribute('data-txt') || k.getAttribute('data-slot') || k.getAttribute('data-fill'))) || '?', Math.round(e.getBoundingClientRect().height * 10) / 10] })
  out.sideways = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  return out
}, root)
function compare(a, b) {
  const grow = []
  for (const [k, v] of Object.entries(a.els)) { const w = b.els[k]; if (!w) continue; if (Math.abs(w[1] - v[1]) > 1 || Math.abs(w[0] - v[0]) > 1.5) grow.push(`${k} ${v.slice(0, 2).join('x')}→${w.slice(0, 2).join('x')} at y${v[2]}`) }
  /* where the page below moves down: each element's top against the day's top, in order; a jump in the shift names the place that grew */
  const seq = Object.entries(a.els).filter(([k]) => b.els[k]).map(([k, v]) => [k, v[2], b.els[k][2] - v[2]]).sort((x, y) => x[1] - y[1])
  const shifts = []; let last = 0, prevK = 'top'
  for (const [k, y, d] of seq) { if (Math.abs(d - last) > 1) { shifts.push(`between ${prevK} and ${k} (y${y}): +${Math.round((d - last) * 10) / 10}`); last = d } prevK = k }
  const cells = []
  for (const [k, v] of Object.entries(a.cells)) { const w = b.cells[k]; if (w == null) continue; if (w - v > 1) cells.push(`${k} cell ${v}→${w}`) }
  const ra = Object.fromEntries(a.rows.map(r => [r[0], r[1]])), rows = []
  for (const [k, h] of b.rows) if (ra[k] != null && h - ra[k] > 1) rows.push(`${k} row ${ra[k]}→${h}`)
  return { dayH: `${a.dayH}→${b.dayH}`, shifts, grow, cells: [...new Set(cells)], rows, newCut: b.cut.filter(k => !a.cut.includes(k)), sideways: b.sideways }
}
const root = L.daySel(DI)
if (MODE === 'make') {
  const { b, ctx, p } = await L.world('PC')
  await L.signIn(p)
  const pub = await L.publishDay(p, DI)
  L.check('H1-0', pub.st.orig === true, 'Monday published (Original)', pub)
  await L.weekDay(p, DI)
  await ctx.storageState({ path: path.join(SCR, 'mon-orig.json') })
  const m0 = await measure(p, root); L.log('baseline: els', Object.keys(m0.els).length, 'rows', m0.rows.length, 'dayH', m0.dayH, 'cut', m0.cut)
  await L.pic(p, 'H1-PC-orig-top', root + ' [data-txt="ap:0.0.str"]', 140)
  const val = k => p.evaluate(k => { const e = document.querySelector(`#eWeek [data-txt="${k}"]`); return e ? e.textContent.trim() : null }, k)
  const made = []
  /* six times, each 5 minutes earlier, same length */
  for (const k of ['ap:0.1.str', 'ap:0.3.end', 'ff:0.0.0.to', 'ff:0.0.1.ld', 'ff:0.1.0.br', 'dr:0.0.0.str']) {
    const v = await val(k); if (!v || !/^\d\d:\d\d$/.test(v)) { made.push(k + ' skipped (' + v + ')'); continue }
    let [h, m] = v.split(':').map(Number); let t = h * 60 + m - 5; const nv = String(Math.floor(t / 60)).padStart(2, '0') + String(t % 60).padStart(2, '0')
    await L.typeKey(p, k, nv); made.push(`${k} ${v}→${await val(k)}`)
  }
  /* a callsign and two remarks, the last letter changed (same length) */
  for (const k of ['ff:0.0.0.cs', 'ff:0.1.0.cs', 'fr:0.0.0.0', 'ap:0.2.rmks']) {
    const v = await val(k); if (!v) { made.push(k + ' empty, skipped'); continue }
    const nv = v.slice(0, -1) + (v.slice(-1) === 'X' ? 'Y' : 'X'); await L.typeKey(p, k, nv); made.push(`${k} "${v}"→"${await val(k)}"`)
  }
  /* three men off, a desk man replaced — each by the app's right-click on his puck (in this phone-sized Chromium: a drag
     "onto nothing" moved a man onto the row below in the first try, so the right-click is used and said) */
  const who = s => p.evaluate(s => { const e = document.querySelector(`#eWeek .seat[data-slot="${s}"] [data-person]`); return e ? e.getAttribute('data-person') : null }, s)
  for (const s of ['d:0.0.0', 's:0.oft.4.pax.1', 's:0.amt.1.pax.3', 'd:0.1.0']) {
    const w0 = await who(s)
    p.size = 'D'; const n = await L.takeOff(p, s); p.size = 'PC'
    made.push(`${s} (${w0}) off by a right-click: ${n}; the seat now holds ${await who(s)}`)
  }
  const r = await L.put(p, '[data-fill^="d:0.1.0"]', ['vinci', 'krait', 'pike', 'spanner'])
  made.push('desk d:0.1 put: ' + r)
  L.log('made:', JSON.stringify(made, null, 1))
  const st1 = await L.dayState(p, DI); L.log('waiting', st1)
  await L.weekDay(p, DI)
  const m1 = await measure(p, root)
  const c1 = compare(m0, m1)
  L.check('H1-PC-waiting', !c1.grow.length && !c1.shifts.some(x => /: [+]/.test(x) && !/: [+]-/.test(x)) && !c1.cells.length && !c1.rows.length && !c1.newCut.length && !c1.sideways, 'waiting: no box, cell or row grew, nothing newly cut, no sideways page', c1)
  await ctx.storageState({ path: path.join(SCR, 'mon-w1.json') })
  for (const k of ['ap:0.0.str', 'ff:0.0.0.to', 'fr:0.0.0.0', 's:0.amt.1.pax.0']) await L.pic(p, `H1-PC-waiting-${k.replace(/[:.]/g, '_')}`, `${root} [data-txt="${k}"], ${root} .seat[data-slot="${k}"]`, 80)
  await L.pic(p, 'H1-PC-waiting-desks', `${root} .algone`, 120)
  const a1 = await L.publishAL(p, DI); L.check('H1-AL1', a1.st.als.length === 1, 'AL1 out', a1)
  await L.weekDay(p, DI)
  const m2 = await measure(p, root); const c2 = compare(m0, m2)
  L.check('H1-PC-newest', !c2.grow.length && !c2.shifts.some(x => /: [+]/.test(x) && !/: [+]-/.test(x)) && !c2.cells.length && !c2.rows.length && !c2.newCut.length && !c2.sideways, 'newest: no box, cell or row grew, nothing newly cut, no sideways page', c2)
  await ctx.storageState({ path: path.join(SCR, 'mon-al1.json') })
  await L.pic(p, 'H1-PC-newest-desks', `${root} .algone`, 120)
  const v2 = await val('ap:0.0.end'); let [hh, mm] = v2.split(':').map(Number); let tt = hh * 60 + mm - 5
  await L.typeKey(p, 'ap:0.0.end', String(Math.floor(tt / 60)).padStart(2, '0') + String(tt % 60).padStart(2, '0'))
  const a2 = await L.publishAL(p, DI); L.check('H1-AL2', a2.st.als.length === 2, 'an unrelated AL2 out', a2)
  await L.weekDay(p, DI)
  const m3 = await measure(p, root); const c3 = compare(m0, m3)
  L.check('H1-PC-older', !c3.grow.length && !c3.shifts.some(x => /: [+]/.test(x) && !/: [+]-/.test(x)) && !c3.cells.length && !c3.rows.length && !c3.newCut.length && !c3.sideways, 'older: no box, cell or row grew, nothing newly cut, no sideways page', c3)
  await ctx.storageState({ path: path.join(SCR, 'mon-al2.json') })
  await L.pic(p, 'H1-PC-older-desks', `${root} .algone`, 120)
  await L.pic(p, 'H1-PC-older-wave1', `${root} [data-txt="ff:0.0.0.to"]`, 150)
  L.log('errors', p.errs)
  L.saveResults(path.join(SCR, 'dense-make.json'))
  await b.close()
} else {
  /* WebKit at the phone's size: each saved state measured against the saved Original */
  const states = ['mon-orig', 'mon-w1', 'mon-al1', 'mon-al2']
  let m0 = null
  for (const s of states) {
    const { b, p } = await L.world('P', path.join(SCR, s + '.json'))
    await L.signIn(p); await L.weekDay(p, DI)
    const st = await L.dayState(p, DI)
    const m = await measure(p, root)
    if (s === 'mon-orig') { m0 = m; L.log('P baseline', st, 'els', Object.keys(m.els).length) }
    else { const c = compare(m0, m); L.check(`H1-P-${s}`, !c.grow.length && !c.shifts.some(x => /: [+]/.test(x) && !/: [+]-/.test(x)) && !c.cells.length && !c.rows.length && !c.newCut.length && !c.sideways, `${s}: no box, cell or row grew, nothing newly cut, no sideways page (WebKit)`, { st, ...c }) }
    for (const k of ['ff:0.0.0.to', 'fr:0.0.0.0']) await L.pic(p, `H1-P-${s}-${k.replace(/[:.]/g, '_')}`, `${root} [data-txt="${k}"]`, 90)
    if (s !== 'mon-orig') await L.pic(p, `H1-P-${s}-desks`, `${root} .algone`, 110)
    L.log(s, 'errors', p.errs)
    await b.close()
  }
  L.saveResults(path.join(SCR, 'dense-measure.json'))
}
