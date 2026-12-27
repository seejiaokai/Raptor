// p-s1 v1 - walker P, PU-P steps 1-6 (Hunter, jump142, his iPhone 402x874) and J04 (each jump from the top, mid-list and
// the foot), J06 (the lit jump follows the list with no press), J34's phone part (the leak look while scrolling slowly
// and by the browser's smooth scroll). WebKit takes no outside drag: a "slow drag" is the browser's own instant scroll
// in 40px steps, a frame read after each; "the flick" is the browser's own smooth scroll - each named.
import { open, signIn, go, users, adminEntries, jumps, jstr, lit, line, band, map, compact, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, bringAndTap, scrollBy, scrollToY, toTop, toFoot, frames, recStart, recStop, recSum, rowSel, openRowInfo, mark, boxOf, row, dump, at } from './p-lib.mjs'
say('p-s1 v1')
const s = await open('jump142')
const P = s.page
await signIn(s, 'ad2')
/* the leak look: every 12px across the strip between the bar and the band, beside the band (both edges), between the
   two pinned rows, and the band's own background foot - anything of the list (a row, a heading, a fold) there is a leak */
const leak = () => P.evaluate(() => {
  const wrap = document.querySelector('#accTop > .od-topwrap'); if (!wrap) return { none: true }
  const w = wrap.getBoundingClientRect(), bar = document.querySelector('#shell > .topbar, .topbar').getBoundingClientRect().bottom
  const fr = document.querySelector('.od-findrow').getBoundingClientRect(), jr = document.querySelector('.od-jumps').getBoundingClientRect()
  const pts = []
  for (let x = 2; x < innerWidth; x += 12) { for (let y = bar + 1; y < w.top; y += 3) pts.push([x, y, 'above']); for (let y = fr.bottom + 0.5; y < jr.top; y += 2) pts.push([x, y, 'between']); for (let y = w.bottom + 0.5; y < w.bottom + 10; y += 3) pts.push([x, y, 'foot']) }
  for (let y = w.top; y < w.bottom; y += 6) { for (let x = 1; x < w.left; x += 4) pts.push([x, y, 'left']); for (let x = w.right + 1; x < innerWidth; x += 4) pts.push([x, y, 'right']) }
  const hits = []
  for (const [x, y, where] of pts) { const e = document.elementFromPoint(x, y); if (!e) continue; if (e.closest('.acc-row, .od-head, h4, [data-fold], #accAddBlock, #accWaitHead, .adm-back, button:not(.od-jump)') && !e.closest('#accTop') && !e.closest('.topbar')) hits.push(where + '@' + Math.round(x) + ',' + Math.round(y) + ':' + (e.id || e.className || e.tagName).toString().slice(0, 30)) }
  return { n: pts.length, hits: hits.slice(0, 8), nHits: hits.length, wrapTop: Math.round(w.top), wrapBot: Math.round(w.bottom), bar: Math.round(bar) }
})
const R = {}
// ---- PU-P 1: the first Admin screen
await go(s, 'admin')
const ent = await adminEntries(s); const js1 = await jumps(s)
const sub1 = await P.evaluate(() => [...document.querySelectorAll('#page-admin .adm-jumps')].filter(e => e.getBoundingClientRect().height > 1).length)
await shot(s, 'PU-P-1-admin-first', null, 'css')
row('PU-P 1', ent.length === 4 && js1.length === 0 && sub1 === 0 ? 'PASS' : 'FAIL', { entries: ent, jumpsDrawn: js1.length, listsUnderUsers: sub1 }, ['PU-P-1-admin-first.png'])
// ---- PU-P 2: tap Users
const t2 = await tapAt(s, (await mark(s, '#page-admin button.adm-cat', '^Users', 'users')), 'PU-P-2-users', 900)
await assertWhole(s)
const b2 = await band(s); const js2 = await jumps(s); const l2 = await line(s)
const wait2 = await P.evaluate(() => { const w = document.getElementById('accWaitHead')?.getBoundingClientRect(), a = document.getElementById('accAddOpen')?.getBoundingClientRect(), back = [...document.querySelectorAll('#page-admin .adm-back')].find(e => e.getBoundingClientRect().width > 1), hd = back?.parentElement; return { waitTop: w ? Math.round(w.top * 10) / 10 : null, addBottom: a ? Math.round(a.bottom * 10) / 10 : null, gap: w && a ? Math.round((w.top - a.bottom) * 10) / 10 : null, usersHead: hd ? hd.textContent.replace(/\s+/g, ' ').trim().slice(0, 30) : null, headBox: hd ? Math.round(hd.getBoundingClientRect().width) : null } })
const widths = js2.map(j => j.w); const eqW = Math.max(...widths) - Math.min(...widths) <= 1
const oneRow = b2.find && b2.filter && Math.abs((b2.find.y + b2.find.h / 2) - (b2.filter.y + b2.filter.h / 2)) < 2
await shot(s, 'PU-P-2-users-top', { x: 0, y: 49, w: 402, h: 260 })
row('PU-P 2', eqW && oneRow && js2[0].on && js2.length === 4 && b2.add && Math.abs(b2.add.w - b2.jumpsRow.w) < 1 && !b2.stuck && b2.hair === 'none' ? (Math.abs(wait2.gap - 18) <= 1 ? 'PASS' : 'FAIL') : 'FAIL', { jumps: jstr(js2), widths, band: b2, wait2, line: l2.line }, [...t2.pics, 'PU-P-2-users-top.png'])
R.pu2 = { b2, wait2 }
// ---- PU-P 3 + J06 + J34: slow to the foot and back, then the smooth scroll
const seen = []; let lastLit = (await lit(s)).join('+'); const leaks = []; let stuckAt = null, hairAt = null
const l0 = await line(s)
for (const dir of [1, -1]) {
  for (let i = 0; i < 200; i++) {
    const [y, m] = await P.evaluate(() => [scrollY, document.scrollingElement.scrollHeight - innerHeight])
    if ((dir > 0 && y >= m - 0.5) || (dir < 0 && y <= 0)) break
    await P.evaluate(d => window.scrollBy({ top: d, behavior: 'instant' }), 40 * dir); await frames(s, 3)
    const l = (await lit(s)).join('+'); const b = await band(s)
    if (dir > 0 && b.stuck && stuckAt === null) { stuckAt = b.y; hairAt = b.hair; await shot(s, 'PU-P-3-stuck', { x: 0, y: 40, w: 402, h: 140 }) }
    if (i % 5 === 0) { const lk = await leak(); if (lk.nHits) leaks.push({ y: b.y, ...lk }) }
    if (l !== lastLit) {
      const ln = await line(s)
      const heads = Object.fromEntries(Object.entries(ln.heads).map(([k, v]) => [k, v.top]))
      seen.push({ dir, y: b.y, from: lastLit, to: l, line: ln.line, heads })
      await shot(s, `J06-${dir > 0 ? 'down' : 'up'}-${seen.length}-${l || 'none'}`, null, 'css')
      lastLit = l
    }
  }
  await settle(s)
  if (dir > 0) { R.foot = { band: await band(s), lit: await lit(s), line: await line(s) }; await shot(s, 'PU-P-3-foot', null, 'css') }
}
const bBack = await band(s)
await shot(s, 'PU-P-3-back-top', { x: 0, y: 49, w: 402, h: 260 })
// the smooth scroll (the flick's stand-in) to the foot and back, every frame recorded
await recStart(s); await P.evaluate(() => window.scrollTo({ top: document.scrollingElement.scrollHeight, behavior: 'smooth' })); await settle(s)
const fl1 = recSum(await recStop(s)); const lkf = await leak(); await shot(s, 'J34-flick-foot', null, 'css')
await recStart(s); await P.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await settle(s)
const fl2 = recSum(await recStop(s)); const lkt = await leak()
const back = await band(s)
say('seen', J(seen)); say('leaks', J(leaks))
const neverPeopleAtLast = !seen.some(x => x.dir > 0 && x.to === 'people' && x.from !== '')
row('PU-P 3', R.foot.band.stuck && R.foot.band.add === null || (R.foot.band.add && R.foot.band.add.b < R.foot.band.bar) ? 'PASS' : 'RECORD', { stuckAtY: stuckAt, hairWhenStuck: hairAt, foot: { band: R.foot.band, lit: R.foot.lit }, backAtTop: { stuck: bBack.stuck, hair: bBack.hair } }, ['PU-P-3-stuck.png', 'PU-P-3-foot.png', 'PU-P-3-back-top.png'])
row('J06 P', seen.filter(x => x.dir > 0).map(x => x.to).join('>') === 'outgoing>incoming>others' && seen.filter(x => x.dir < 0).map(x => x.to).join('>') === 'incoming>outgoing>people' ? 'PASS' : 'RECORD', { changes: seen, flickDown: { litSeq: fl1.litSeq, twoLit: fl1.twoLit, noneLit: fl1.noneLit, ms: fl1.lastScroll }, flickUp: { litSeq: fl2.litSeq, twoLit: fl2.twoLit, noneLit: fl2.noneLit } }, seen.map((x, i) => `J06-${x.dir > 0 ? 'down' : 'up'}-${i + 1}-${x.to || 'none'}.png`))
row('J34 P (scroll)', leaks.length === 0 && !lkf.nHits && !lkt.nHits ? 'PASS' : 'FAIL', { slowLeakSamples: leaks.length, leaks: leaks.slice(0, 3), atFoot: lkf, backTop: lkt, pointsPerRead: lkf.n }, ['PU-P-3-stuck.png', 'J34-flick-foot.png'])
// ---- J04: each jump from the top, mid-list and the exact foot; PU-P 4's "tap each jump"
const out4 = []
for (const start of ['top', 'mid', 'foot']) {
  for (const k of ['people', 'outgoing', 'incoming', 'others']) {
    if (start === 'top') await toTop(s); else if (start === 'mid') await scrollToY(s, 1400); else await toFoot(s)
    await sleep(1700) // any earlier white gone
    const y0 = await P.evaluate(() => Math.round(scrollY))
    await recStart(s)
    const sel = (await jumps(s)).find(j => j.k === k) ? `.od-jumps > button.od-jump[data-jump="${k}"]` : null
    const nm = `J04-${start}-${k}`
    const tp = await tapAt(s, sel, nm, 0)
    await settle(s)
    const l1 = await line(s); const p1 = await shot(s, nm + '-stop', null, 'css')
    await sleep(1600)
    const r = recSum(await recStop(s)); const l2 = await line(s)
    out4.push({ start, k, y0, y1: l1.y, max: l1.max, head: l1.heads[k]?.top, line: l1.line, litSeq: r.litSeq, whiteSeq: r.whiteSeq, twoLit: r.twoLit, noneLit: r.noneLit, runMs: r.lastScroll, whiteAfter: l2.heads[k]?.white, colorStop: l1.heads[k]?.color, litEnd: (await lit(s)).join('+') })
  }
}
say('J04', J(out4))
const ok4 = out4.every(x => x.litSeq.at(-1) === x.k && !x.twoLit && !x.noneLit && x.whiteSeq.includes(x.k) && !x.whiteAfter && (x.k === 'people' ? Math.abs(x.head - x.line) <= 1 : x.y1 >= x.max - 1))
row('J04 P', ok4 ? 'PASS' : 'FAIL', out4.map(x => `${x.start}/${x.k}: y ${x.y0}->${x.y1}/${x.max} head ${x.head} line ${x.line} lit ${x.litSeq.join('>')} white ${x.whiteSeq.join('>')} run ${x.runMs}ms end-lit ${x.litEnd} whiteAfter ${x.whiteAfter}`), out4.map(x => `J04-${x.start}-${x.k}-tap.png, J04-${x.start}-${x.k}-stop.png`))
// ---- PU-P 4: a row tapped open and closed three ways (Cancel, the row, a tap on its head)
await scrollToY(s, 1200)
const out4b = []
for (const how of ['cancel', 'row', 'head']) {
  const sel = await rowSel(s, 'Outlaw')
  const t = await bringAndTap(s, sel, `PU-P-4-open-${how}`, 600)
  const o = await openRowInfo(s)
  if (how === 'cancel') { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) }
  if (how === 'row') await bringAndTap(s, await rowSel(s, 'Outlaw'), null, 500)
  if (how === 'head') { const h = await P.evaluate(() => { const r = document.querySelector('.acc-row[data-pwrow] .acc-tap, .acc-row[data-pwrow] .acc-name'); return !!r }); await bringAndTap(s, '.acc-row[data-pwrow] .acc-name', null, 500) }
  const c = await openRowInfo(s); await shot(s, `PU-P-4-closed-${how}`, null, 'css')
  out4b.push({ how, opened: !!o, name: o?.name, closed: !c, lit: (await lit(s)).join('+') })
}
row('PU-P 4 (row)', out4b.every(x => x.opened && x.closed) ? 'PASS' : 'FAIL', out4b, out4b.map(x => [`PU-P-4-open-${x.how}.png`, `PU-P-4-closed-${x.how}.png`]))
// Filter: open, tick, Clear all, close by Filter and by a tap outside
const js5a = jstr(await jumps(s)); const out5 = []
for (const how of ['filter', 'outside']) {
  await tapAt(s, '#accFilter', `PU-P-4-filter-open-${how}`, 500)
  const panel = await boxOf(s, '#accFilterPanel')
  const pil = await mark(s, '#accFilterPanel button, #accFilterPanel label', '^Pilots$', 'pil')
  if (pil) await tapAt(s, pil, null, 400)
  const ticked = jstr(await jumps(s)); const fl = await P.evaluate(() => document.querySelector('#accFilter').textContent.replace(/\s+/g, ' ').trim())
  await shot(s, `PU-P-4-filter-ticked-${how}`, null, 'css')
  const ca = await mark(s, '#accFilterPanel button', 'Clear all', 'ca'); if (ca) await tapAt(s, ca, null, 400)
  const stillOpen = !!(await boxOf(s, '#accFilterPanel'))
  if (how === 'filter') await tapAt(s, '#accFilter', null, 400)
  else { const b = await band(s); await P.touchscreen.tap(200, Math.min(860, (b.top?.b || 300) + 300)); await sleep(500) }
  const closed = !(await boxOf(s, '#accFilterPanel'))
  out5.push({ how, opened: !!panel, panel, pil: !!pil, ticked, filterWords: fl, clearAllKeptOpen: stillOpen, closed, rowOpened: !!(await openRowInfo(s)), after: jstr(await jumps(s)) })
}
row('PU-P 4 (Filter)', out5.every(x => x.opened && x.closed && x.clearAllKeptOpen && !x.rowOpened && x.after === js5a) ? 'PASS' : 'FAIL', { js5a, out5 }, out5.map(x => [`PU-P-4-filter-open-${x.how}-tap.png`, `PU-P-4-filter-ticked-${x.how}.png`]))
// + Add a person at the top, Cancel (PU-P 6 measures it)
await toTop(s)
const ta = await tapAt(s, '#accAddOpen', 'PU-P-6-add', 700)
const f6 = await P.evaluate(() => { const j = document.querySelector('.od-jumps').getBoundingClientRect(), f = document.getElementById('accAddBlock')?.getBoundingClientRect(); return { y: Math.round(scrollY), jumpsFoot: Math.round(j.bottom * 10) / 10, formTop: f ? Math.round(f.top * 10) / 10 : null, gap: f ? Math.round((f.top - j.bottom) * 10) / 10 : null, active: document.activeElement?.id, addShown: (document.getElementById('accAddOpen')?.getBoundingClientRect().width || 0) > 1, jumps: document.querySelectorAll('.od-jumps > button.od-jump').length } })
const cx = await mark(s, '#accAddBlock button', '^Cancel$', 'acx'); const tc = cx ? await tapAt(s, cx, 'PU-P-6-cancel', 600) : null
const b6 = await band(s)
row('PU-P 6', f6.gap >= 9 && f6.gap <= 11 && !f6.addShown && f6.jumps === 4 && b6.add && Math.abs(b6.add.w - b6.jumpsRow.w) < 1 ? 'PASS' : 'FAIL', { f6, afterCancel: { add: b6.add, jumpsRow: b6.jumpsRow } }, [...ta.pics, ...(tc?.pics || [])])
// ---- PU-P 5: "‹" then Users again
await scrollToY(s, 1500)
const tb = await tapAt(s, '.adm-back', 'PU-P-5-back', 700)
const ent5 = await adminEntries(s); const js5 = await jumps(s)
const tu = await tapAt(s, (await mark(s, '#page-admin button.adm-cat', '^Users', 'users')), 'PU-P-5-users', 900)
const b5 = await band(s); const js5b = await jumps(s)
row('PU-P 5', ent5.length === 4 && js5.length === 0 && b5.y === 0 && js5b[0]?.on && !b5.stuck && b5.hair === 'none' ? 'PASS' : 'FAIL', { firstScreen: ent5, jumpsOnFirst: js5.length, back: { y: b5.y, stuck: b5.stuck, hair: b5.hair, jumps: jstr(js5b) } }, [...tb.pics, ...tu.pics])
say('errs', J(s.errs))
row('p-s1 errors', s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump('s1.json')
await done(s); await closeAll()
