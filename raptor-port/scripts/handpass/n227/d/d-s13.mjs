// d-s13 v1 (chat 227, walker D) - S13: the gap on a desktop (1536 wide, Chromium STARTED at 125%), every state of the
// first line under the top row (Fable's a-j), with Astra's A11-A14 folded. Kestrel on 149 (world.json: no request at
// first; Nova's request made by its own door mid-run), then Saber on 142 and 149, Mako on 150.
// Measured in the page: the top row's (#accTop, .od-top) foot to the box of the first thing under it, and to its words'
// ink (the text's line box top + the font's ascent - the words' own ascent, drawn on a canvas in the same font).
// node scripts/handpass/n227/d/d-s13.mjs   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, pick, hit, vis, sleep, say, J, map, compact, find, clearFind,
  filterOpen, filterClose, tick, clearTicks, pShot, shot, topBoxes, row, want, TMP, FB } from './d-lib.mjs'
import { request } from './d-world.mjs'
say('d-s13 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)

/* the measure: every shown child of the top row's parent after it, in order, with its gap to the element before it */
const gaps = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 0.5 && getComputedStyle(e).display !== 'none' }
  const top = document.querySelector('#accTop'); if (!top) return null
  const tb = top.getBoundingClientRect()
  const ink = el => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode()) && !n.textContent.trim()) {}
    if (!n) return null
    const rg = document.createRange(); rg.selectNodeContents(n); const rr = rg.getClientRects()[0]; if (!rr) return null
    const cs = getComputedStyle(n.parentElement)
    const cv = document.createElement('canvas').getContext('2d'); cv.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    const mt = cv.measureText(n.textContent.trim())
    return { lineTop: rr.top, inkTop: rr.top + mt.fontBoundingBoxAscent - mt.actualBoundingBoxAscent, font: cs.fontSize + ' ' + cs.fontWeight, text: n.textContent.trim().slice(0, 30) }
  }
  const out = []
  let prev = top
  for (let e = top.nextElementSibling; e; e = e.nextElementSibling) {
    if (!shown(e)) continue
    const r = e.getBoundingClientRect(), pr = prev.getBoundingClientRect()
    const k = e.id ? '#' + e.id : e.tagName === 'HR' ? 'RULE' : '.' + (e.className || e.tagName).toString().split(' ')[0]
    const item = { k, top: Math.round((r.top + scrollY) * 100) / 100, left: Math.round(r.left * 100) / 100, gapPrev: Math.round((r.top - pr.bottom) * 100) / 100, mt: getComputedStyle(e).marginTop }
    if (prev === top) { item.boxGap = Math.round((r.top - tb.bottom) * 100) / 100; const i = ink(e); if (i) { item.wordsGap = Math.round((i.inkTop - tb.bottom) * 100) / 100; item.lineGap = Math.round((i.lineTop - tb.bottom) * 100) / 100; item.font = i.font; item.text = i.text } item.rule = e.matches('#page-admin .od-top + #accNoMatch') }
    out.push(item); prev = e
    if (out.length >= 5) break
  }
  /* "Nobody matches." wherever it stands, its gap to what is before it */
  const nm = document.querySelector('#accNoMatch')
  let nmInfo = null
  if (nm && shown(nm)) { const r = nm.getBoundingClientRect(); let p = nm.previousElementSibling; while (p && !shown(p)) p = p.previousElementSibling; const i = ink(nm); nmInfo = { inList: !!nm.closest('#accList'), parent: nm.parentElement.id || nm.parentElement.className, prev: p ? (p.id ? '#' + p.id : p.tagName === 'HR' ? 'RULE' : '.' + p.className.split(' ')[0]) : null, gapPrev: p ? Math.round((r.top - p.getBoundingClientRect().bottom) * 100) / 100 : null, mt: getComputedStyle(nm).marginTop, left: Math.round(r.left * 100) / 100, top: Math.round((r.top + scrollY) * 100) / 100, words: i ? Math.round((i.inkTop - r.top) * 100) / 100 : null, rule: nm.matches('#page-admin .od-top + #accNoMatch'), count: document.querySelectorAll('#accNoMatch').length } }
  return { topCls: top.className, topBottom: Math.round((tb.bottom + scrollY) * 100) / 100, first: out[0] || null, seq: out.map(o => o.k + '(' + o.gapPrev + ')').join(' '), nm: nmInfo }
})
const tb = async s => { const t = await topBoxes(s); return ['find', 'filter', 'add'].map(k => t[k] ? `${k}:${t[k].x},${t[k].y},${t[k].w}x${t[k].h}` : k + ':none').join(' ') }
const near = (v, w, tol = 0.6) => typeof v === 'number' && Math.abs(v - w) <= tol
const firstNM = g => g.first && g.first.k === '#accNoMatch'
const at1822 = g => firstNM(g) && near(g.first.boxGap, 18) && near(g.first.wordsGap, 22, 1.0)
const T = (g) => `first ${g.first?.k} box ${g.first?.boxGap} words(ink) ${g.first?.wordsGap} line-box ${g.first?.lineGap} ${g.first?.font} rule-applies ${g.first?.rule}; seq ${g.seq}; NM ${J(g.nm)}`
const pic = (s, name) => pShot(s, name, { maxH: 300 })

const s = await mk({ state: W('world.json') })
try {
  await signIn(s, 'kestrel'); await users(s)
  const tb0 = await tb(s)
  /* a */
  await find(s, 'zzqq'); const ga = await gaps(s); const tba = await tb(s); const pa = await pic(s, 'S13-a-nobody')
  row('S13.a "zzqq", no request, form shut: the page\'s own "Nobody matches." 18 to its box, 22 to its words', at1822(ga) && ga.topCls.includes('od-top') ? 'PASS' : 'FAIL', T(ga) + ` | top row ${tba}`, pa)
  /* A11: clear, a matching name, then zzqq again; the top row's controls in each */
  await clearFind(s); const g11a = await gaps(s); const tb11a = await tb(s)
  await find(s, 'Osprey'); const g11b = await gaps(s); const tb11b = await tb(s)
  await find(s, 'zzqq'); const g11c = await gaps(s); const tb11c = await tb(s)
  row('S13 A11 clear, "Osprey", "zzqq" again: right content and the same gap each time; search, Filter and Add never move', g11a.first?.k === '#accWaitHead' && near(g11a.first.boxGap, 18) && g11b.first?.k !== '#accNoMatch' && at1822(g11c) && new Set([tb0, tba, tb11a, tb11b, tb11c]).size === 1 ? 'PASS' : 'FAIL',
    `cleared: ${T(g11a)} || Osprey: ${g11b.seq} || zzqq: ${T(g11c)} || top rows ${J([...new Set([tb0, tba, tb11a, tb11b, tb11c])])}`)
  /* h: (a), then "+ Add a person" opened and Cancelled */
  await hit(s, '#accAddOpen', 500); const gh0 = await gaps(s); await hit(s, '#accAddCancel', 500); const gh = await gaps(s); const ph = await pic(s, 'S13-h-after-add-cancel')
  row('S13.h (a), then "+ Add a person" opened and Cancelled: back at 18 / 22, not 12', at1822(gh) && near(gh.first.top, ga.first.top) ? 'PASS' : 'FAIL', `form open: ${gh0.seq}; after Cancel: ${T(gh)}; same place as (a) ${gh.first?.top} vs ${ga.first?.top}`, ph)
  /* d: no request, the Add form open, "zzqq" */
  await clearFind(s); await hit(s, '#accAddOpen', 500)
  const gd0 = await gaps(s)
  await find(s, 'zzqq'); const gd = await gaps(s); const pd = await pic(s, 'S13-d-addform-nobody')
  const formSame = gd.first?.k === gd0.first?.k && near(gd.first?.boxGap, gd0.first?.boxGap, 0.01) && near(gd.first?.top, gd0.first?.top, 0.01)
  row('S13.d no request, the Add form open, "zzqq": the form where it was; the line under the form\'s rule, the D3004 rule not applying', formSame && gd.nm && !gd.nm.rule && gd.nm.prev === 'RULE' && gd.nm.count === 1 ? 'PASS' : 'FAIL',
    `form open, no search: ${gd0.seq}; with zzqq: ${T(gd)} (the form's own gap to the top row ${gd.first?.boxGap}, U4's walk measured 10)`, pd)
  /* A13: the Add form's paired fields - equal height and alignment */
  const fields = await s.page.evaluate(() => { const f = document.querySelector('#accAddBlock'); return [...f.querySelectorAll('input, select')].filter(e => e.getBoundingClientRect().width > 1).map(e => { const r = e.getBoundingClientRect(); return { id: e.id, x: Math.round(r.left * 100) / 100, y: Math.round(r.top * 100) / 100, w: Math.round(r.width * 100) / 100, h: Math.round(r.height * 100) / 100 } }) })
  const byRow = {}; for (const f of fields) (byRow[Math.round(f.y)] ||= []).push(f)
  const rowsOk = Object.values(byRow).every(r => r.every(f => near(f.h, r[0].h, 0.6) && near(f.y, r[0].y, 0.6)))
  const hs = new Set(fields.map(f => f.h))
  row('S13 A13 the Add form\'s fields keep equal height and alignment (with "zzqq" typed)', fields.length >= 4 && rowsOk ? 'PASS' : 'FAIL', `${fields.length} fields; rows ${J(Object.values(byRow).map(r => r.map(f => `${f.id}@${f.x},${f.y} ${f.w}x${f.h}`)))}; heights ${J([...hs])}`, await shot(s, 'S13-A13-addform', null))
  /* A13 Cancel Add while zzqq remains: the line takes the new gap */
  await hit(s, '#accAddCancel', 500); const gdc = await gaps(s)
  row('S13 A13 Cancel the Add form while "zzqq" stays: the line now first, at 18 / 22', at1822(gdc) ? 'PASS' : 'FAIL', T(gdc), await pic(s, 'S13-A13-cancel-zzqq'))
  /* e: no search, a tick that empties People (Personnel on 149) */
  await clearFind(s); await tick(s, 'seat', 'Personnel'); const ge = await gaps(s); const me = await map(s); const pe = await pic(s, 'S13-e-personnel-empty-people')
  row('S13.e no search, Personnel: People\'s heading, the Showing line, column heads, People\'s own "Nobody matches." (the D3004 rule not applying)', ge.nm && ge.nm.inList && !ge.nm.rule && /HEAD:People · 10 \/ SHOWING:Showing 0 of 11 · Clear \/ COLS \/ NOMATCH\(in-list\)/.test(C(me)) ? 'PASS' : 'FAIL',
    `${C(me)}; NM ${J(ge.nm)}; first ${ge.first?.k} at ${ge.first?.boxGap}`, pe)
  /* f: that tick on, "zzqq" */
  await find(s, 'zzqq'); const gf = await gaps(s); const fbf = await FB(s); const tbf = await tb(s); const pf = await pic(s, 'S13-f-personnel-zzqq')
  row('S13.f Personnel ticked and "zzqq": the page\'s own line at 18 / 22, "Filter · 1" lit (D2994)', at1822(gf) && fbf === 'Filter · 1*' && gf.nm.count === 1 ? 'PASS' : 'FAIL', `${T(gf)}; ${fbf}; top row ${tbf}`, pf)
  /* g: (f), then the Filter panel opened and left open; then shut */
  await filterOpen(s); const gg = await gaps(s); const pg = await shot(s, 'S13-g-panel-open', { x: 760, y: 60, w: 760, h: 420 })
  await filterClose(s); const gg2 = await gaps(s)
  row('S13.g (f), the Filter panel opened and left open, then shut: the line never jumps', at1822(gg) && at1822(gg2) && near(gg.first.top, gf.first.top, 0.01) && near(gg2.first.top, gf.first.top, 0.01) ? 'PASS' : 'FAIL', `open: ${T(gg)} || shut: ${T(gg2)}`, pg)
  /* A14: the transitions back - clear the search, then the tick */
  await clearFind(s); const m14a = await map(s); const g14a = await gaps(s)
  await clearTicks(s); const m14b = await map(s)
  row('S13 A14 clear the search: People\'s inner empty state back; clear the tick: rows back, no second message, no gap left', /NOMATCH\(in-list\)/.test(C(m14a)) && g14a.nm?.inList && !/NOMATCH/.test(C(m14b)) && /^TOP\[\|Filter\|add\] \/ WAITING \/ NOWAIT/.test(C(m14b)) ? 'PASS' : 'FAIL',
    `search cleared: ${C(m14a)} (NM gap to prev ${g14a.nm?.gapPrev}, mt ${g14a.nm?.mt}, same as (e) ${g14a.nm?.gapPrev === ge.nm?.gapPrev}) || tick cleared: ${C(m14b)}`, await pic(s, 'S13-A14-cleared'))
  /* A14 with the Add form open: Personnel + zzqq - the line under the form's rule */
  await hit(s, '#accAddOpen', 500); await tick(s, 'seat', 'Personnel'); await find(s, 'zzqq'); const g14c = await gaps(s)
  row('S13 A14 with the Add form open, Personnel and "zzqq": only a line straight under the top row takes the new gap', g14c.nm && !g14c.nm.rule && g14c.nm.prev === 'RULE' && g14c.first?.k === '#accAddBlock' ? 'PASS' : 'FAIL', T(g14c), await pic(s, 'S13-A14-addform-personnel'))
  await hit(s, '#accAddCancel', 400); await clearFind(s); await clearTicks(s)

  /* Nova's request through its own door, then b, c, A12, i */
  await signOut(s)
  await request(s, 'nova@mail', 'n1', '149', 'Nova', 'NV', 'Pilot')
  await signIn(s, 'kestrel'); await users(s)
  const gb = await gaps(s); const pb = await pic(s, 'S13-b-waiting')
  row('S13.b search empty, one request waiting: "Waiting for access" at 18 to its box - the same place as (a)\'s line, the left edges lined up', gb.first?.k === '#accWaitHead' && near(gb.first.boxGap, 18) && near(gb.first.top, ga.first.top, 0.01) && near(gb.first.left, ga.first.left, 0.01) ? 'PASS' : 'FAIL',
    `${T(gb)}; (a)'s line top ${ga.first.top} left ${ga.first.left}; Waiting top ${gb.first?.top} left ${gb.first?.left}; Waiting's words ${gb.first?.wordsGap}`, pb)
  await find(s, 'zzqq'); const gc = await gaps(s); const mc = await map(s); const pc = await pic(s, 'S13-c-waiting-nobody')
  row('S13.c request waiting, "zzqq": Waiting at 18; the request whole, its rule, "Nobody matches." under the rule (the D3004 rule not applying)', gc.first?.k === '#accWaitHead' && near(gc.first.boxGap, 18) && /REQ:nova@mail/.test(C(mc)) && gc.nm && !gc.nm.rule && gc.nm.prev === 'RULE' ? 'PASS' : 'FAIL',
    `${C(mc)}; ${T(gc)}`, pc)
  /* A12: Give access opened and shut - the line under Waiting not moving */
  const nm0 = gc.nm?.top
  await hit(s, '#admWaiting [data-approve]', 600); const g12a = await gaps(s); const m12a = await map(s); const p12 = await pic(s, 'S13-A12-give-open')
  await hit(s, '#apvCancel', 500); const g12b = await gaps(s)
  row('S13 A12 Give access opened and shut with "zzqq": the line stays under Waiting\'s rule, never takes the new gap; back where it stood', g12a.nm && !g12a.nm.rule && g12b.nm && !g12b.nm.rule && near(g12b.nm.top, nm0, 0.01) && near(g12b.nm.gapPrev, gc.nm.gapPrev, 0.01) ? 'PASS' : 'FAIL',
    `open: ${C(m12a)} NM ${J(g12a.nm)} || shut: NM ${J(g12b.nm)} (before ${nm0})`, p12)
  /* i: (c), then the request Refused while "zzqq" is still typed */
  await hit(s, '#admWaiting [data-decline]', 900); const gi = await gaps(s); const mi = await map(s); const pi = await pic(s, 'S13-i-refused-nobody')
  row('S13.i (c), then the request Refused with "zzqq" still typed: the line moves up to stand first, at 18 / 22', at1822(gi) && near(gi.first.top, ga.first.top, 0.01) ? 'PASS' : 'FAIL', `${C(mi)}; ${T(gi)}`, pi)
  row('S13 errors (Kestrel)', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))

  /* j: Saber on 142 (and 149), Mako on 150 */
  const j = []
  await as(s, 'saber')
  for (const n of [142, 149]) { await pick(s, n); await users(s); await find(s, 'zzqq'); const g = await gaps(s); j.push({ who: 'Saber', n, ok: at1822(g), t: T(g) }); await pic(s, `S13-j-saber-${n}`); await clearFind(s) }
  await as(s, 'mako'); await users(s); await find(s, 'zzqq'); const gm = await gaps(s); j.push({ who: 'Mako', n: 150, ok: at1822(gm), t: T(gm) }); await pic(s, 'S13-j-mako-150')
  row('S13.j Saber on 142 and 149, Mako on 150, "zzqq": 18 / 22 on every squadron\'s page, a master admin\'s too', j.every(x => x.ok) ? 'PASS' : 'FAIL', j.map(x => `${x.who} ${x.n}: ${x.t}`).join(' || '), ['S13-j-saber-142.png', 'S13-j-saber-149.png', 'S13-j-mako-150.png'])
  row('S13 errors (all)', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
} finally { await done(s); await closeAll() }
