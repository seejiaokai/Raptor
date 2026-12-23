// p-s2 v1 - walker P (Hunter, jump142, his iPhone): PU-P 4's "tap on its head" and Filter again, PU-P 5; J34's leak look
// while stuck (slow, 10px steps); the coordinator's two extra checks X1 (a tap on the pinned search box itself with the
// stand-in keys up - does the page move?) and X2 (a tap on a row's visible half under the pinned rows - opens in sight?);
// J07 (what ends a settled hold), J08 (c) (a scroll during the run - the browser's own scroll standing in for a finger),
// J10 (the newest press owns every later effect), J11 (a folded group reached by its jump).
import { open, signIn, go, users, adminEntries, jumps, jstr, lit, line, band, map, compact, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, bringAndTap, scrollBy, scrollToY, toTop, toFoot, frames, recStart, recStop, recSum, rowSel, openRowInfo, mark, boxOf, row, dump, at, typeFind, clearFind } from './p-lib.mjs'
say('p-s2 v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const s = await open('jump142')
const P = s.page
await signIn(s, 'ad2')
await go(s, 'admin'); await users(s); await assertWhole(s)
const Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10)
const JS = k => `.od-jumps > button.od-jump[data-jump="${k}"]`
const leak = () => P.evaluate(() => {
  const top = document.getElementById('accTop'), wrap = document.querySelector('#accTop > .od-topwrap'); if (!wrap) return { none: true }
  const w = wrap.getBoundingClientRect(), bar = document.querySelector('#shell > .topbar, .topbar').getBoundingClientRect().bottom
  const fr = document.querySelector('.od-findrow').getBoundingClientRect(), jr = document.querySelector('.od-jumps').getBoundingClientRect()
  const pts = []
  for (let x = 2; x < innerWidth; x += 8) { for (let y = bar + 0.5; y < w.top; y += 2) pts.push([x, y, 'above']); for (let y = fr.bottom + 0.5; y < jr.top; y += 2) pts.push([x, y, 'between']); for (let y = w.bottom + 0.5; y < w.bottom + 11; y += 2) pts.push([x, y, 'foot']) }
  for (let y = w.top; y < w.bottom; y += 4) { for (let x = 1; x < w.left; x += 3) pts.push([x, y, 'left']); for (let x = w.right + 1; x < innerWidth; x += 3) pts.push([x, y, 'right']) }
  const hits = []
  for (const [x, y, where] of pts) { const e = document.elementFromPoint(x, y); if (!e) continue; if (!e.closest('#accTop') && !e.closest('.topbar') && e.closest('#admUsers')) hits.push(where + '@' + Math.round(x) + ',' + Math.round(y) + ':' + (e.id || e.className || e.tagName).toString().slice(0, 30)) }
  return { stuck: top.hasAttribute('data-stuck'), n: pts.length, hits: hits.slice(0, 6), nHits: hits.length }
})
async function slowLeak(tag, from, to, step = 10) {
  await scrollToY(s, from); const bad = []; let n = 0, stuckN = 0
  for (let y = from; y <= to; y += step) { await P.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y); await frames(s, 2); const lk = await leak(); n++; if (lk.stuck) { stuckN++; if (lk.nHits) bad.push({ y, ...lk }) } }
  return { tag, reads: n, stuckReads: stuckN, leaks: bad.length, first: bad.slice(0, 2) }
}
// ---------- PU-P 4 again
if (want('pu4')) {
  await scrollToY(s, 1200)
  const sel = await rowSel(s, 'Outlaw'); await bringAndTap(s, sel, null, 700)
  const o = await openRowInfo(s); await rowSel(s, 'Outlaw')
  const probe = await P.evaluate(() => { const r = document.querySelector('.acc-row[data-pwrow]'); const n = r.querySelector('.acc-name').getBoundingClientRect(), t = r.querySelector('.acc-tap')?.getBoundingClientRect(); const e = document.elementFromPoint(n.left + n.width / 2, n.top + n.height / 2); return { name: [Math.round(n.left), Math.round(n.top), Math.round(n.width), Math.round(n.height)], tap: t ? [Math.round(t.left), Math.round(t.top), Math.round(t.width), Math.round(t.height)] : null, atName: (e.id || e.className || e.tagName).toString().slice(0, 40), inTap: !!e.closest('.acc-tap') } })
  const tn = await tapAt(s, '.acc-row[data-pwrow] .acc-name', 'PU-P-4-head-name', 600)
  const afterName = await openRowInfo(s)
  // the head's right side (the dots) - the other half of the row's head line
  let afterRight = afterName
  if (afterName) { await rowSel(s, 'Outlaw'); const tb = await boxOf(s, '.acc-row[data-pwrow] .acc-tap'); if (tb) { await tapAt(s, { x: tb.x + tb.w - 30, y: tb.y + 12, w: 0, h: 0 }, 'PU-P-4-head-right', 600); afterRight = await openRowInfo(s) } }
  row('PU-P 4 (head)', !afterName ? 'PASS' : (!afterRight ? 'RECORD' : 'FAIL'), { opened: o?.name, probe, closedByNameTap: !afterName, closedByHeadRightTap: !afterRight }, [...tn.pics, 'PU-P-4-head-right-tap.png', 'PU-P-4-head-right.png'])
  if (await openRowInfo(s)) { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) }
  // Filter again, no row open
  const js5a = jstr(await jumps(s)); const out5 = []
  for (const how of ['filter', 'outside']) {
    await tapAt(s, '#accFilter', `PU-P-4b-filter-open-${how}`, 500)
    const panel = await boxOf(s, '#accFilterPanel')
    const pil = await mark(s, '#accFilterPanel button, #accFilterPanel label', '^Pilots$', 'pil'); if (pil) await tapAt(s, pil, null, 400)
    const ticked = jstr(await jumps(s)); const fl = await P.evaluate(() => document.querySelector('#accFilter').textContent.replace(/\s+/g, ' ').trim())
    await shot(s, `PU-P-4b-filter-ticked-${how}`, null, 'css')
    const ca = await mark(s, '#accFilterPanel button', 'Clear all', 'ca'); if (ca) await tapAt(s, ca, null, 400)
    const stillOpen = !!(await boxOf(s, '#accFilterPanel')); const y0 = await Y()
    if (how === 'filter') await tapAt(s, '#accFilter', `PU-P-4b-filter-close-${how}`, 400)
    else { await P.touchscreen.tap(200, 760); await sleep(80); await shot(s, 'PU-P-4b-filter-close-outside-tap', null, 'css'); await sleep(500) }
    const closed = !(await boxOf(s, '#accFilterPanel'))
    out5.push({ how, opened: !!panel, panelTop: panel?.y, panelFoot: panel ? Math.round(panel.y + panel.h) : null, ticked, filterWords: fl, clearAllKeptOpen: stillOpen, closed, rowOpenedByOutsideTap: (await openRowInfo(s))?.name || null, moved: (await Y()) - y0, after: jstr(await jumps(s)) })
    if (await openRowInfo(s)) { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) }
  }
  row('PU-P 4 (Filter)', out5.every(x => x.opened && x.closed && x.clearAllKeptOpen && x.after === js5a && x.ticked === js5a) ? (out5.some(x => x.rowOpenedByOutsideTap) ? 'RECORD' : 'PASS') : 'FAIL', { js5a, out5 }, out5.map(x => [`PU-P-4b-filter-open-${x.how}-tap.png`, `PU-P-4b-filter-ticked-${x.how}.png`]))
  // PU-P 5: up to the top by hand (the browser's scroll), "‹", then Users
  await toTop(s)
  const tb = await tapAt(s, '#page-admin .adm-back', 'PU-P-5-back', 700)
  const ent5 = await adminEntries(s); const js5 = await jumps(s)
  const tu = await tapAt(s, (await mark(s, '#page-admin button.adm-cat', '^Users', 'users')), 'PU-P-5-users', 900)
  const b5 = await band(s); const js5b = await jumps(s)
  row('PU-P 5', ent5.length === 4 && js5.length === 0 && b5.y === 0 && js5b[0]?.on && !b5.stuck && b5.hair === 'none' ? 'PASS' : 'FAIL', { firstScreen: ent5, jumpsOnFirst: js5.length, back: { y: b5.y, stuck: b5.stuck, hair: b5.hair, jumps: jstr(js5b) } }, [...(tb?.pics || []), ...(tu?.pics || [])])
  // PU-P 2's hairline at rest, judged again with the reader fixed (only the line under the band, ::after)
  row('PU-P 2 (hairline re-read)', b5.hair === 'none' ? 'PASS' : 'FAIL', { hairAtRest: b5.hair }, ['PU-P-5-users.png'])
}
// ---------- J34 / J35: the leak look while stuck, slow (10px steps) through the sticking point and on
if (want('leak')) {
  const L = []
  L.push(await slowLeak('plain', 0, 700))
  await shot(s, 'J34-stuck-700', { x: 0, y: 40, w: 402, h: 160 })
  // J35 (a) the Add form open
  await toTop(s); await tapAt(s, '#accAddOpen', null, 600); L.push(await slowLeak('addOpen', 0, 700)); await shot(s, 'J35-a-add-stuck', { x: 0, y: 40, w: 402, h: 200 })
  await toTop(s); { const c = await mark(s, '#accAddBlock button', '^Cancel$', 'acx'); if (c) await tapAt(s, c, null, 500) }
  // J35 (b) Filter opened at the top, then scrolled until stuck
  await toTop(s); await tapAt(s, '#accFilter', null, 500); L.push(await slowLeak('filterOpen', 0, 400)); await shot(s, 'J35-b-filter-stuck', null, 'css'); const fp = await boxOf(s, '#accFilterPanel'); L.at(-1).panel = fp
  await tapAt(s, '#accFilter', null, 400)
  // J35 (e) a search typed (hun), then scrolled
  await toTop(s); await typeFind(s, 'hun'); await P.evaluate(() => document.activeElement?.blur()); const mx = await P.evaluate(() => document.scrollingElement.scrollHeight - innerHeight); L.push(await slowLeak('search-hun', 0, Math.min(700, mx))); L.at(-1).max = mx; await shot(s, 'J35-e-search', null, 'css')
  await toTop(s); await clearFind(s); await P.evaluate(() => document.activeElement?.blur())
  // J35 (c) a row open just under the band
  await scrollToY(s, 1200); const sel = await rowSel(s, 'Outlaw'); await bringAndTap(s, sel, null, 700)
  const ri = await openRowInfo(s); const ln = await line(s)
  L.push(await slowLeak('rowOpen', Math.max(0, ln.y + ri.top - ln.line - 200), ln.y + ri.top - ln.line + 400)); await shot(s, 'J35-c-row-under-band', null, 'css')
  { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) }
  say('LEAK', J(L))
  row('J34 P (slow, stuck)', L[0].leaks === 0 && L[0].stuckReads > 0 ? 'PASS' : 'FAIL', L[0], ['J34-stuck-700.png'])
  row('J35 P', L.slice(1).every(x => x.leaks === 0 && x.stuckReads > 0) ? 'PASS' : 'FAIL', L.slice(1), ['J35-a-add-stuck.png', 'J35-b-filter-stuck.png', 'J35-c-row-under-band.png', 'J35-e-search.png'])
}
// ---------- X1: the pinned search box itself tapped with the stand-in keys up; X2: a row's half under the band tapped
if (want('x')) {
  await P.evaluate(() => {
    class FakeVV extends EventTarget { constructor() { super(); this.width = innerWidth; this.height = innerHeight; this.offsetTop = 0; this.offsetLeft = 0; this.pageTop = 0; this.pageLeft = 0; this.scale = 1 } }
    const f = new FakeVV(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => f }); window.__vv = f
  })
  const KB = 336
  const keys = async up => { await P.evaluate(([h, up]) => { const v = window.__vv; v.height = up ? innerHeight - h : innerHeight; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }, [KB, up]); await frames(s, 12); await settle(s) }
  const X1 = []
  for (const startY of [1500, 2848, 300]) {
    // (1) keys down, tap the stuck search box at its place, then the keys come up
    await scrollToY(s, startY); const y0 = await Y(); const b0 = await band(s)
    const t = await tapAt(s, '#accFind', `X1-${startY}-tap-keys-down`, 0)
    const y1 = await Y(); await keys(true); const y2 = await Y(); await shot(s, `X1-${startY}-keys-up`, null, 'css')
    const foc = await P.evaluate(() => document.activeElement?.id)
    // (2) with the keys up and the box focused, tap the box again (caret placed), then type a space and Backspace
    await tapAt(s, '#accFind', null, 300); const y3 = await Y()
    await P.keyboard.type(' '); await sleep(300); const y4 = await Y(); await P.keyboard.press('Backspace'); await sleep(300); const y5 = await Y()
    await P.evaluate(() => document.activeElement?.blur()); await keys(false); const y6 = await Y()
    X1.push({ startY, y0, stuck: b0.stuck, afterTap: y1, keysUp: y2, focus: foc, retap: y3, space: y4, backspace: y5, keysDown: y6 })
  }
  // (3) the keys already up from another box (an open row's sign-in), then a tap on the pinned search box
  await scrollToY(s, 1200); const rs = await rowSel(s, 'Outlaw'); await bringAndTap(s, rs, null, 700)
  const inp = await P.evaluate(() => { const i = [...document.querySelectorAll('#page-admin .acc-edit input')].find(i => i.getBoundingClientRect().width > 1); if (!i) return null; i.setAttribute('data-pw', 'si'); return true })
  let X1c = null
  if (inp) {
    await tapAt(s, '[data-pw="si"]', null, 200); await keys(true); const ya = await Y(); const siBox = await boxOf(s, '[data-pw="si"]')
    await tapAt(s, '#accFind', 'X1-other-box-then-find', 0); const yb = await Y(); await frames(s, 12); await settle(s); const yc = await Y()
    X1c = { keysUpOnSignIn: ya, signInBox: siBox && Math.round(siBox.y), afterFindTap: yb, settled: yc, focus: await P.evaluate(() => document.activeElement?.id), rowStillOpen: !!(await openRowInfo(s)) }
    await shot(s, 'X1-other-box-then-find-settled', null, 'css')
    await P.evaluate(() => document.activeElement?.blur()); await keys(false)
  }
  if (await openRowInfo(s)) { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) }
  const moved = X1.some(x => [x.afterTap, x.keysUp, x.retap, x.space, x.backspace].some(v => Math.abs(v - x.y0) > 1)) || (X1c && Math.abs(X1c.settled - X1c.keysUpOnSignIn) > 1)
  row('X1 (pinned search tapped, keys up)', moved ? 'FAIL' : 'PASS', { X1, X1c }, ['X1-1500-tap-keys-down-tap.png', 'X1-1500-keys-up.png', 'X1-2848-keys-up.png', 'X1-other-box-then-find-tap.png', 'X1-other-box-then-find-settled.png'])
  await P.evaluate(() => { delete window.visualViewport }).catch(() => {})
  // X2: a row whose top is under the band, its lower half showing; tapped at the visible half's middle
  const X2 = []
  for (const cs of ['Outlaw', 'Nomad']) {
    await scrollToY(s, 1000); const sel = await rowSel(s, cs)
    let b = await boxOf(s, sel); const ln = await line(s); const foot = (await band(s)).top.b
    // put the row's top half under the band's foot (the browser's own scroll, a hand's stand-in)
    await scrollBy(s, b.y - foot + b.h / 2); b = await boxOf(s, sel)
    const y0 = await Y(); const vis = { rowTop: Math.round(b.y), rowBottom: Math.round(b.y + b.h), bandFoot: foot, line: ln.line }
    const ty = (foot + b.y + b.h) / 2
    const hit = await at(s, 200, ty)
    const t = await tapAt(s, { x: 150, y: ty, w: 0, h: 0 }, `X2-${cs}`, 700)
    const o = await openRowInfo(s); const y1 = await Y()
    const firstBox = await P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!ed) return null; const i = [...ed.querySelectorAll('input,select,button')].find(i => i.getBoundingClientRect().width > 1); const r = i.getBoundingClientRect(); const sv = [...ed.querySelectorAll('button')].find(b => /^Save$/.test(b.textContent.trim()))?.getBoundingClientRect(); return { first: (i.id || i.tagName) + '@' + Math.round(r.top), firstTop: Math.round(r.top), save: sv ? Math.round(sv.top) : null } })
    X2.push({ cs, ...vis, tapY: Math.round(ty), hit, opened: o?.name, y0, y1, moved: Math.round((y1 - y0) * 10) / 10, rowTopAfter: o?.top, nameLineUnderBand: o ? o.top < foot : null, ...firstBox, vh: 874 })
    if (o) { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) }
  }
  row('X2 (row half under the band tapped)', X2.every(x => x.opened === x.cs && x.firstTop >= x.bandFoot && x.firstTop < 874) ? (X2.some(x => x.nameLineUnderBand) ? 'SHOW HIM' : 'PASS') : 'FAIL', X2, X2.map(x => [`X2-${x.cs}-tap.png`, `X2-${x.cs}.png`]))
}
// ---------- J07: what ends a settled hold
async function hold(k = 'incoming') { await toFoot(s); await sleep(200); await tapAt(s, JS(k), null, 0); await settle(s); await sleep(1700); return (await lit(s)).join('+') }
if (want('j07')) {
  const out = []
  const cases = {
    a: async () => { await P.touchscreen.tap(380, 820); await sleep(500) }, // an empty part of the page (right margin of a row area)
    b: async () => { const sel = await rowSel(s, 'Cinch'); await bringAndTap(s, sel, null, 600) },
    c: async () => { await tapAt(s, '#accFind', null, 500) },
    d: async () => { await tapAt(s, '#accFilter', null, 500) },
    e: async () => { await P.evaluate(() => window.scrollBy({ top: 120, behavior: 'instant' })); await frames(s, 4) }, // a scroll at the end that moves nothing
    h: async () => { await typeFind(s, 'bas') },
    i: async () => { await P.evaluate(() => window.scrollBy({ top: -60, behavior: 'instant' })); await frames(s, 4); await settle(s); await sleep(200) },
  }
  for (const [c, fn] of Object.entries(cases)) {
    const h0 = await hold(); const y0 = await Y()
    await fn()
    const y1 = await Y(); const l = (await lit(s)).join('+'); const ln = await line(s)
    await shot(s, `J07-${c}`, null, 'css')
    out.push({ c, heldBefore: h0, y0, y1, moved: Math.round((y1 - y0) * 10) / 10, litAfter: l, heads: Object.fromEntries(Object.entries(ln.heads).map(([k, v]) => [k, v.top])) })
    // undo the case's own state
    if (await openRowInfo(s)) { const cc = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (cc) await bringAndTap(s, cc, null, 500) }
    if (await boxOf(s, '#accFilterPanel')) await tapAt(s, '#accFilter', null, 400)
    if (await P.evaluate(() => document.querySelector('#accFind').value)) { await clearFind(s) }
    await P.evaluate(() => document.activeElement?.blur())
  }
  say('J07', J(out))
  const okA = out.filter(x => 'abcdeh'.includes(x.c)).every(x => x.litAfter === 'incoming' && Math.abs(x.moved) <= 1)
  const i = out.find(x => x.c === 'i')
  row('J07 P', okA ? 'PASS' : 'FAIL', { cases: out, iPlaceDecides: i?.litAfter }, out.map(x => `J07-${x.c}.png`))
}
// ---------- J08 (c): a scroll during the run (the browser's own scroll standing in for a finger)
if (want('j08')) {
  const out = []
  for (const dy of [-200, 200]) {
    await toTop(s); await sleep(1700)
    await recStart(s)
    await tapAt(s, JS('others'), null, 0); await sleep(80)
    await P.evaluate(dy => window.scrollBy({ top: dy, behavior: 'instant' }), dy)
    await settle(s); await sleep(1600)
    const r = recSum(await recStop(s)); const ln = await line(s)
    out.push({ dy, ...r, litEnd: (await lit(s)).join('+'), y: ln.y, max: ln.max, heads: Object.fromEntries(Object.entries(ln.heads).map(([k, v]) => [k, v.top])) })
    await shot(s, `J08-c-${dy}`, null, 'css')
  }
  say('J08', J(out))
  row('J08 P (c)', 'RECORD', out.map(x => ({ dy: x.dy, y0: x.y0, y1: x.y1, max: x.max, litSeq: x.litSeq, whiteSeq: x.whiteSeq, litEnd: x.litEnd, heads: x.heads })), out.map(x => `J08-c-${x.dy}.png`))
}
// ---------- J10: the newest press owns every later effect
if (want('j10')) {
  const out = []
  await toTop(s); await sleep(1700)
  await recStart(s); await tapAt(s, JS('others'), null, 0); await sleep(200); await tapAt(s, JS('people'), 'J10-a-people', 0); await settle(s); await sleep(1700)
  let r = recSum(await recStop(s)); let ln = await line(s); out.push({ c: 'a', ...r, y: ln.y, peopleHead: ln.heads.people?.top, line: ln.line })
  await toTop(s); await sleep(1700)
  await recStart(s); await tapAt(s, JS('outgoing'), null, 0); await settle(s); await sleep(300); await tapAt(s, JS('incoming'), 'J10-b-incoming', 0); await settle(s); await sleep(1700)
  r = recSum(await recStop(s)); out.push({ c: 'b-inWhite', ...r })
  await toTop(s); await sleep(1700)
  await recStart(s); await tapAt(s, JS('outgoing'), null, 0); await settle(s); await sleep(1050); await tapAt(s, JS('incoming'), null, 0); await settle(s); await sleep(1700)
  r = recSum(await recStop(s)); out.push({ c: 'b-inFade', ...r })
  await toTop(s); await sleep(1700)
  await recStart(s); for (let i = 0; i < 3; i++) { await tapAt(s, JS('incoming'), null, 0); await sleep(120) } await settle(s); await sleep(1700)
  r = recSum(await recStop(s)); out.push({ c: 'c-three', ...r })
  // leave Users during a run, come back after its timers would have run
  await toTop(s); await sleep(1700)
  await tapAt(s, JS('others'), null, 0); await sleep(60)
  await scrollToY(s, 0); await tapAt(s, '#page-admin .adm-back', null, 300); await sleep(2500)
  await tapAt(s, (await mark(s, '#page-admin button.adm-cat', '^Users', 'users')), null, 0)
  await recStart(s); await sleep(2200); r = recSum(await recStop(s)); out.push({ c: 'leave-return', ...r, lit: (await lit(s)).join('+') })
  await shot(s, 'J10-leave-return', null, 'css')
  say('J10', J(out))
  const okA = out[0].litSeq.at(-1) === 'people' && !out[0].whiteSeq.some(w => w.includes('others')) && !out[0].whiteSeq.some(w => w.includes('+'))
  const okB = out.slice(1, 3).every(x => x.litSeq.at(-1) === 'incoming' && !x.whiteSeq.some(w => w.includes('+')) && x.whiteSeq.filter(w => w === 'outgoing').length <= 1 && x.whiteSeq.lastIndexOf('outgoing') < x.whiteSeq.indexOf('incoming'))
  const okC = out[3].whiteSeq.filter(w => w === 'incoming').length === 1 && !out[3].twoLit
  const okD = !out[4].whiteSeq.some(w => w)
  row('J10 P', okA && okB && okC && okD ? 'PASS' : 'FAIL', out.map(x => ({ c: x.c, litSeq: x.litSeq, whiteSeq: x.whiteSeq, twoLit: x.twoLit, noneLit: x.noneLit, y1: x.y1 })), ['J10-a-people-tap.png', 'J10-b-incoming-tap.png', 'J10-leave-return.png'])
}
// ---------- J11: a folded group reached by its jump
if (want('j11')) {
  const out = []
  const fold = async id => { await toFoot(s); const b = await boxOf(s, `#${id} button, #${id}`); await tapAt(s, b, null, 500); return P.evaluate(id => document.getElementById(id).textContent.replace(/\s+/g, ' ').trim(), id) }
  const jb = k => boxOf(s, JS(k))
  // Outgoing folded by its heading
  const w1 = await fold('accOutHead'); await shot(s, 'J11-outgoing-folded', null, 'css')
  const j1 = jstr(await jumps(s))
  await toTop(s); await sleep(300)
  const bb = await jb('outgoing'); await tapAt(s, JS('outgoing'), null, 0); const ba = await jb('outgoing'); await settle(s); await sleep(200); const br = await jb('outgoing')
  const w2 = await P.evaluate(() => document.getElementById('accOutHead').textContent.replace(/\s+/g, ' ').trim()); await shot(s, 'J11-outgoing-opened-by-jump', null, 'css')
  await sleep(1500); await tapAt(s, JS('outgoing'), null, 0); await settle(s); await sleep(400)
  const w3 = await P.evaluate(() => document.getElementById('accOutHead').textContent.replace(/\s+/g, ' ').trim())
  out.push({ c: 'outgoing', foldedWords: w1, jumpsFolded: j1, openedByJump: w2, againStays: w3, jumpBox: [bb, ba, br].map(b => b && [Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10]) })
  // "From other squadrons" folded; its jump opens it; View only inside stays folded
  const w4 = await fold('accOtherHead'); await toTop(s); await sleep(300)
  await tapAt(s, JS('others'), null, 0); await settle(s); await sleep(300)
  const w5 = await P.evaluate(() => [document.getElementById('accOtherHead').textContent.replace(/\s+/g, ' ').trim(), document.getElementById('accViewToggle')?.textContent.replace(/\s+/g, ' ').trim()]); await shot(s, 'J11-others-opened-by-jump', null, 'css')
  out.push({ c: 'others', foldedWords: w4, after: w5 })
  // with `cinc` typed and Outgoing folded during the search, its jump opens it; then clear -> RECORD open or folded
  await toTop(s); await typeFind(s, 'cinc'); await P.evaluate(() => document.activeElement?.blur())
  const fb = await boxOf(s, '#accOutHead button, #accOutHead'); await tapAt(s, fb, null, 500)
  const w6 = await P.evaluate(() => document.getElementById('accOutHead').textContent.replace(/\s+/g, ' ').trim())
  await tapAt(s, JS('outgoing'), null, 0); await settle(s); await sleep(300)
  const w7 = await P.evaluate(() => document.getElementById('accOutHead').textContent.replace(/\s+/g, ' ').trim())
  await clearFind(s); await P.evaluate(() => document.activeElement?.blur())
  const w8 = await P.evaluate(() => document.getElementById('accOutHead').textContent.replace(/\s+/g, ' ').trim()); await shot(s, 'J11-cinc-cleared', null, 'css')
  out.push({ c: 'cinc', foldedDuringSearch: w6, openedByJump: w7, afterClear: w8 })
  // leave Admin and come back -> RECORD
  await go(s, 'dashboard').catch(() => {}); await sleep(500)
  await go(s, 'admin'); await users(s)
  const w9 = await P.evaluate(() => [document.getElementById('accOutHead')?.textContent.replace(/\s+/g, ' ').trim(), document.getElementById('accOtherHead')?.textContent.replace(/\s+/g, ' ').trim()])
  out.push({ c: 'left-and-back', heads: w9, page: await P.evaluate(() => window.CURPAGE) })
  say('J11', J(out))
  const ok = /▸/.test(out[0].foldedWords) && /Outgoing 1/.test(out[0].jumpsFolded) && /▾/.test(out[0].openedByJump) && /▾/.test(out[0].againStays) && /▾/.test(out[1].after[0]) && /▸/.test(out[1].after[1] || '▸') && /▾/.test(out[2].openedByJump)
  const jumpStill = out[0].jumpBox.every(b => b && Math.abs(b[1] - out[0].jumpBox[0][1]) < 0.5)
  row('J11 P', ok && jumpStill ? 'PASS' : 'FAIL', out, ['J11-outgoing-folded.png', 'J11-outgoing-opened-by-jump.png', 'J11-others-opened-by-jump.png', 'J11-cinc-cleared.png'])
  row('J11 P (RECORD: cleared search, left and back)', 'RECORD', { afterClear: out[2].afterClear, leftAndBack: out[3] }, ['J11-cinc-cleared.png'])
}
say('errs', J(s.errs))
row('p-s2 errors', s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump('s2' + (ONLY ? '-' + ONLY.replace(/,/g, '_') : '') + '.json')
await done(s); await closeAll()
