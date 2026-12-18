/* X5 (F-D5 = A-D6 = A-D17): top, middle, foot, every line removed — each dot whole, in sight, clear of the head, the foot
   and "No traffic booked yet"; an 18-line list scrolled; waiting and issued.
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x5.mjs */
import { L, fresh, make, pubAL, COMMON, dots, dotZoom, seqKey, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X5-${SZ}`, ONLY = process.env.ONLY || ''
const { b, p } = await fresh(SZ)
const xs = async (di, gi, idxs) => { await L.openAir(p, '#eWeek', di, gi); for (const i of idxs) await L.pressX(p, i); await L.closeAir(p) }
/* where each dot sits against everything round it */
const place = () => p.evaluate(() => {
  const R = e => e ? e.getBoundingClientRect() : null
  const head = R(document.querySelector('#airpop .airpop-head')), box = R(document.querySelector('#airpop .airpop-box')), foot = R(document.querySelector('#airpop .airpop-foot'))
  const body = document.getElementById('airBody'), bb = R(body)
  const none = [...body.querySelectorAll(':scope > div, .airview > span')].find(e => /No traffic booked/.test(e.textContent))
  const nr = R(none)
  return [...body.querySelectorAll('.trgone > span:not(.adot)')].map(s => {
    const r = R(s), row = s.parentElement
    let prev = row.previousElementSibling; while (prev && prev.classList.contains('trgone')) prev = prev.previousElementSibling
    let next = row.nextElementSibling; while (next && next.classList.contains('trgone')) next = next.nextElementSibling
    const pi = prev && (prev.querySelector('input') || prev), ni = next && next.querySelector && (next.querySelector('input') || null)
    const above = pi ? R(pi).bottom : null, below = ni ? R(ni).top : null
    return { y: +r.top.toFixed(1), b: +r.bottom.toFixed(1), x: +r.left.toFixed(1),
      clearHead: +(r.top - head.bottom).toFixed(1), clearFoot: foot ? +(foot.top - r.bottom).toFixed(1) : null,
      inBody: r.top >= bb.top - 0.5 && r.bottom <= bb.bottom + 0.5, inBox: r.top >= box.top && r.bottom <= box.bottom && r.top >= 0 && r.bottom <= innerHeight,
      spaceAbove: above != null ? +(r.top - above).toFixed(1) : null, spaceBelow: below != null ? +(below - r.bottom).toFixed(1) : null,
      noTraffic: nr ? { top: +nr.top.toFixed(1), gap: +(nr.top - r.bottom).toFixed(1), text: none.textContent.trim() } : null }
  })
})
const plTxt = ps => ps.map(q => `y${q.y} head+${q.clearHead} foot+${q.clearFoot} inBody:${q.inBody} inBox:${q.inBox} above ${q.spaceAbove} below ${q.spaceBelow}${q.noTraffic ? ` noTraffic "${q.noTraffic.text}" ${q.noTraffic.gap}px under` : ''}`).join(' | ')
const read = async (di, gi, tag) => {
  await L.weekDay(p, di); await L.openAir(p, '#eWeek', di, gi)
  const k = await seqKey(p), ps = await place(); await L.airPic(p, `${N}-${tag}`); if (ps.length) await dotZoom(p, `${N}-${tag}-zoom`)
  await L.closeAir(p); L.log(`${N} ${tag} :: ${k} :: ${plTxt(ps)}`); return { k, ps }
}
const whole = ps => ps.length && ps.every(q => q.inBody && q.inBox && q.clearHead >= 0 && (q.clearFoot == null || q.clearFoot >= 0))
if (!ONLY || ONLY === 'abcd') {
  /* (a) Monday WAVE 2 ✕ L1; (b) Monday WAVE 1 ✕ L2; (c) Tuesday WAVE 2 ✕ L4; (d) Tuesday WAVE 1 ✕ all four */
  await make(p, 0, 0, COMMON, false); await make(p, 0, 1, COMMON)
  await make(p, 1, 0, COMMON, false); await make(p, 1, 1, COMMON)
  await xs(0, 1, [0]); await xs(0, 0, [1]); await xs(1, 1, [3]); await xs(1, 0, [3, 2, 1, 0])
  for (const st of ['wait', 'out']) {
    if (st === 'out') { await pubAL(p, 0); await pubAL(p, 1) }
    const a = await read(0, 1, `a-top-${st}`), m = await read(0, 0, `b-middle-${st}`), c = await read(1, 1, `c-foot-${st}`), d = await read(1, 0, `d-all-${st}`)
    L.check(`X5 ${SZ} a top ${st}`, whole(a.ps) && a.ps.length === 1 && a.ps[0].spaceAbove == null && a.ps[0].spaceBelow >= 0 && a.ps[0].spaceBelow <= 1, 'above the first line (in the 6px over its box, as in a gap), wholly below the head\'s line, inside the window', `${a.k} :: ${plTxt(a.ps)}`)
    L.check(`X5 ${SZ} b middle ${st}`, whole(m.ps) && m.ps.length === 1 && Math.abs(m.ps[0].spaceAbove - m.ps[0].spaceBelow) <= 1, 'in the middle of the 6px gap: space above = below within 1px (look only)', `${m.k} :: ${plTxt(m.ps)}`)
    L.check(`X5 ${SZ} c foot ${st}`, whole(c.ps) && c.ps.length === 1 && c.ps[0].spaceBelow == null && c.ps[0].spaceAbove >= 0, 'below the last line, wholly above the foot\'s line', `${c.k} :: ${plTxt(c.ps)}`)
    L.check(`X5 ${SZ} d all ${st}`, 'RECORD', 'every line removed (his open D): the dots and the words under them — whole, not touching the words, not cut by the head', `${d.k} :: ${plTxt(d.ps)} :: whole ${whole(d.ps)}`)
  }
}
if (!ONLY || ONLY === 'long') {
  /* Wednesday WAVE 2: 18 lines published; ✕ the first and the last (waiting); scroll the window's list to its foot and back */
  const di = 2, gi = 1
  const LN = +(process.env.LONGN || 18), NL = `${N}-n${LN}`
  const T = Array.from({ length: LN }, (_, i) => `LINE ${String(i + 1).padStart(2, '0')} / 1 X TRANSPORT / WEST HIGH / FL240`)
  await make(p, di, gi, T)
  await xs(di, gi, [LN - 1, 0])
  await L.weekDay(p, di); await L.openAir(p, '#eWeek', di, gi)
  const sc = () => p.evaluate(() => {
    const out = []; let e = document.getElementById('airBody'); while (e) { if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)) out.push((e.id || e.className || e.tagName) + ':' + e.scrollTop); e = e.parentElement } out.push('window:' + scrollY); return out.join(' ')
  })
  const rel = () => p.evaluate(() => [...document.querySelectorAll('#airBody .trgone > span:not(.adot)')].map(s => {
    const row = s.parentElement; let n = row.nextElementSibling; while (n && n.classList.contains('trgone')) n = n.nextElementSibling
    let pr = row.previousElementSibling; while (pr && pr.classList.contains('trgone')) pr = pr.previousElementSibling
    const nb = (n && n.querySelector('input')) || (pr && pr.querySelector('input'))
    return { y: +s.getBoundingClientRect().top.toFixed(1), toLine: +(s.getBoundingClientRect().top - nb.getBoundingClientRect().top).toFixed(1) }
  }))
  const s0 = await sc(), r0 = await rel(), p0 = await place()
  await L.airPic(p, `${NL}-L1-long-top`)
  const bx = await p.locator('#airBody').boundingBox()
  /* mobile WebKit takes no wheel and its scripted touches drive no scroll (walk-scripts §4): on P every scroller round the
     list is set to its foot instead — said so in the report */
  const scrollAll = dir => p.evaluate(dir => { let e = document.getElementById('airBody'); while (e) { if (e.scrollHeight > e.clientHeight + 1) e.scrollTop = dir > 0 ? e.scrollHeight : 0; e = e.parentElement } window.scrollTo(0, dir > 0 ? document.body.scrollHeight : 0) }, dir)
  if (SZ === 'P') { await scrollAll(1); await L.wait(p, 500) } else { await p.mouse.move(bx.x + bx.width / 2, bx.y + Math.min(bx.height / 2, 200)); await p.mouse.wheel(0, 3000); await L.wait(p, 700) }
  const s1 = await sc(), r1 = await rel(), p1 = await place()
  await L.airPic(p, `${NL}-L2-long-wheel-down`); await L.pic(p, `${NL}-L2-long-wheel-down-screen`)
  /* the last box brought into view as a person tapping into it would (the keys' own route) */
  await p.locator('#airBody [data-airi]').last().evaluate(e => e.scrollIntoView({ block: 'end' })); await L.wait(p, 500)
  const s2 = await sc(), r2 = await rel(), p2 = await place()
  await L.pic(p, `${NL}-L3-long-last-box-in-view-screen`)
  if (SZ === 'P') { await scrollAll(-1); await L.wait(p, 500) } else { await p.mouse.wheel(0, -3000); await L.wait(p, 700) }
  const s3 = await sc(), r3 = await rel()
  await L.pic(p, `${NL}-L4-long-back-up-screen`)
  L.log(`${N} long: scrollers ${s0} -> wheel ${s1} -> last box ${s2} -> back ${s3}`)
  L.log(`${N} long dots vs their line: ${JSON.stringify([r0, r1, r2, r3])}`)
  L.log(`${N} long places: top ${plTxt(p0)} || wheel ${plTxt(p1)} || last-box ${plTxt(p2)}`)
  const same = [r1, r2, r3].every(r => r.length === r0.length && r.every((q, i) => Math.abs(q.toLine - r0[i].toLine) <= 0.6))
  const fits = p0.every(q => q.inBox) && p0.length === 2
  const moved = JSON.stringify(r1.map(q => q.y)) !== JSON.stringify(r0.map(q => q.y)) || JSON.stringify(r2.map(q => q.y)) !== JSON.stringify(r0.map(q => q.y))
  L.check(`X5 ${SZ} long n${LN}`, !same ? false : moved ? true : 'RECORD', moved ? 'scrolled: each dot moved with its lines (its offset to its line unchanged), never left behind' : 'the window\'s list did not move (nothing of the window scrolled) — the dots stayed with their lines; RECORD',
    `both dots whole in the window at the start: ${fits}; the list's dots moved: ${moved}; scroll ${s0} → ${s1} → ${s2} → ${s3}; offsets ${r0.map(q => q.toLine)} / ${r1.map(q => q.toLine)} / ${r2.map(q => q.toLine)} / ${r3.map(q => q.toLine)}`)
  await L.closeAir(p)
}
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
