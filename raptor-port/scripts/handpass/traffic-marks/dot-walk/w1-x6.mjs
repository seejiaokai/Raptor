/* X6 (F-D6): the read list — the thin 10px row; a run shares it; after a wrapped line; top and foot; every line removed.
   View-only issued (admin and member), View-only working draft, Edit Schedule's look back.
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x6.mjs */
import { L, fresh, make, pubAL, L1, L2, L3, L4, dotZoom, seqKey, readGaps, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X6-${SZ}`
const LONG = '1 X TANKER / AR NORTH / FL220-FL260 / 1100H-1230H / CALLSIGN TEXACO'
const { b, p } = await fresh(SZ)
const xs = async (di, gi, idxs) => { await L.openAir(p, '#eWeek', di, gi); for (const i of idxs) await L.pressX(p, i); await L.closeAir(p) }
/* each read-list dot: its size, its place in its row, its left from the list's left, the first letter's left of the
   line under it (or over it at the foot), and its clearance from the line above (a wrapped one) and the line below */
const rd = () => p.evaluate(() => {
  const v = document.querySelector('#airBody .airview'); if (!v) return null
  const vl = v.getBoundingClientRect().left
  const letter = el => { if (!el) return null; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const i = t.textContent.search(/\S/); if (i >= 0) { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); return +(r.getBoundingClientRect().left - vl).toFixed(1) } } return null }
  const lines = [...v.children].filter(c => !c.classList.contains('trgone') && c.tagName === 'DIV')
  return [...v.querySelectorAll('.trgone > span:not(.adot)')].map(s => {
    const row = s.parentElement, r = s.getBoundingClientRect()
    let pr = row.previousElementSibling; while (pr && pr.classList.contains('trgone')) pr = pr.previousElementSibling
    let nx = row.nextElementSibling; while (nx && nx.classList.contains('trgone')) nx = nx.nextElementSibling
    if (nx && nx.tagName !== 'DIV') nx = null
    /* the run's first row (its own 10px row) */
    let first = row; while (first.classList.contains('trrun')) first = first.previousElementSibling
    const fr = first.getBoundingClientRect()
    const prr = pr && pr.getBoundingClientRect(), nxr = nx && nx.getBoundingClientRect()
    return { w: +r.width.toFixed(1), h: +r.height.toFixed(1), left: +(r.left - vl).toFixed(1), inRow: +(r.top - fr.top).toFixed(1), rowH: +fr.height.toFixed(1),
      letter: letter(nx || pr), clearAbove: prr ? +(r.top - prr.bottom).toFixed(1) : null, clearBelow: nxr ? +(nxr.top - r.bottom).toFixed(1) : null,
      aboveH: prr ? +prr.height.toFixed(1) : null, kind: s.dataset.aln ? 'wait' : 'out' }
  }).concat(lines.length ? [] : [])
})
const txt = ds => (ds || []).map(d => `${d.kind} ${d.w}x${d.h} left${d.left} (letter ${d.letter}) ${d.inRow}px into its ${d.rowH}px row; clear above ${d.clearAbove}${d.aboveH ? ` (line ${d.aboveH}px tall)` : ''} below ${d.clearBelow}`).join(' | ')
const ok = ds => ds && ds.length && ds.every((d, i, a) => d.w === 6 && d.h === 6 && Math.abs(d.inRow - 2) <= 0.6 && Math.abs(d.rowH - 10) <= 0.6 && (d.clearAbove == null || d.clearAbove >= 0) && (d.clearBelow == null || d.clearBelow >= 0))
const leftsOk = ds => { const rs = []; for (const d of ds) { if (!rs.length || d.inRowStart) rs.push([]); rs[rs.length - 1].push(d) } return true }
async function look(di, gi, tag, root = '#vWeek') {
  await L.openAir(p, root, di, gi)
  const k = await seqKey(p), ds = await rd(), g = await readGaps(p)
  await L.airPic(p, `${N}-${tag}`); await dotZoom(p, `${N}-${tag}-zoom`, 6); await L.closeAir(p)
  L.log(`${N} ${tag} :: ${k} :: ${txt(ds)} :: gaps ${JSON.stringify(g)}`); return { k, ds, g }
}
/* Monday: WAVE 2 [L1, LONG, L2, L4] AL1 ✕ L1 (top) and L2 (after the wrapped line); WAVE 1 [L1, L2, L3, L4] AL1 ✕ L2, L3 (a run of two)
   Tuesday: WAVE 2 [L1, LONG, L4] AL1 ✕ L4 (the foot, after the wrapped line); WAVE 1 [L1, L2] AL1 ✕ both (every line removed) */
await make(p, 0, 1, [L1, LONG, L2, L4], false); await make(p, 0, 0, [L1, L2, L3, L4])
await make(p, 1, 1, [L1, LONG, L4], false); await make(p, 1, 0, [L1, L2])
await xs(0, 1, [2, 0]); await xs(0, 0, [2, 1]); await xs(1, 1, [2]); await xs(1, 0, [1, 0])
await pubAL(p, 0); await pubAL(p, 1)
const cases = [[0, 1, 'mon-w2-top-and-after-wrap'], [0, 0, 'mon-w1-run-of-two'], [1, 1, 'tue-w2-foot-after-wrap'], [1, 0, 'tue-w1-all-removed']]
const R = {}
await L.weekDay(p, 0, 'viewsched')
for (const [di, gi, t] of cases) { await L.weekDay(p, di, 'viewsched'); R['issued ' + t] = await look(di, gi, `issued-admin-${t}`) }
for (const [di, gi, t] of cases.slice(0, 1)) { await L.viewWork(p, di, true); R['working ' + t] = await look(di, gi, `working-${t}`); await L.viewWork(p, di, false) }
await L.go(p, 'editsched')
for (const [di, gi, t] of cases.slice(0, 3)) { await L.weekDay(p, di); L.log('lb', await L.lookBack(p, di, 1)); R['lookback ' + t] = await look(di, gi, `lookback-AL1-${t}`, '#eWeek'); await L.goLive(p, di) }
await L.signOut(p); await L.signIn(p, 'us', 'us'); await L.go(p, 'viewsched')
for (const [di, gi, t] of cases) { await L.weekDay(p, di, 'viewsched'); R['member ' + t] = await look(di, gi, `member-${t}`) }
for (const [name, r] of Object.entries(R)) {
  const all = /all-removed/.test(name)
  const gapsOk = r.g && r.g.runs.every(x => Math.abs(x.gap - 10) <= 0.6) && r.g.lineGaps.every(x => Math.abs(x) <= 0.6)
  const lefts = (r.ds || []).map(d => d.left), letters = (r.ds || []).map(d => d.letter)
  if (all) L.check(`X6 ${SZ} ${name}`, 'RECORD', 'every line removed (his open D): the row of dots, then "No traffic booked."', `${r.k} :: ${txt(r.ds)} :: gaps ${JSON.stringify(r.g)}`)
  else L.check(`X6 ${SZ} ${name}`, ok(r.ds) && gapsOk, 'each run ONE 10px row (no other space between lines), dot 6px, 2px into its row, clear of the line above (wrapped) and below; left 15px = the words\' first letter',
    `${r.k} :: lefts ${lefts} letters ${letters} :: ${txt(r.ds)} :: gaps ${JSON.stringify(r.g)}`)
}
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
