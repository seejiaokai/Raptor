// p-s3 v1 - walker P (Hunter, jump142, his iPhone): the re-checks p-s2 left open, each read on its frames:
//  X1r  the pinned search box tapped mid-list, then the stand-in keys up: the page's place and the list's rows before and
//       after, pictured (reproduces p-s2's X1 a second time, on a fresh world)
//  X2   a row whose top half stands under the band, tapped at the middle of its visible half (below the band's painted foot)
//  J36e taps on the band's blank parts: the 8 between the two pinned rows, the strip under the jumps, the band's sides
//  J08c / J10a the frame times of the whites; J11's jump box from mid-list (stuck); J35e with a long search; leave and back
import { open, signIn, go, users, jumps, jstr, lit, line, band, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, bringAndTap, scrollBy, scrollToY, toTop, toFoot, frames, recStart, recStop, recSum, rowSel, openRowInfo, mark, boxOf, row, dump, at, typeFind, clearFind } from './p-lib.mjs'
say('p-s3 v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const s = await open('jump142')
const P = s.page
await signIn(s, 'ad2')
await go(s, 'admin'); await users(s); await assertWhole(s)
const Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10)
const JS = k => `.od-jumps > button.od-jump[data-jump="${k}"]`
const rowsAt = () => P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].map(r => [r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), Math.round(r.getBoundingClientRect().top)]).filter(x => x[1] > 140 && x[1] < 400).slice(0, 3))
const KB = 336
async function standIn() { await P.evaluate(() => { class FakeVV extends EventTarget { constructor() { super(); this.width = innerWidth; this.height = innerHeight; this.offsetTop = 0; this.offsetLeft = 0; this.pageTop = 0; this.pageLeft = 0; this.scale = 1 } } const f = new FakeVV(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => f }); window.__vv = f }) }
const keys = async up => { await P.evaluate(([h, up]) => { const v = window.__vv; v.height = up ? innerHeight - h : innerHeight; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }, [KB, up]); await frames(s, 12); await settle(s) }
if (want('x1')) {
  await standIn()
  const out = []
  for (const y of [1500, 2200]) {
    await scrollToY(s, y)
    const y0 = await Y(); const r0 = await rowsAt(); const l0 = (await lit(s)).join('+'); const fb = await boxOf(s, '#accFind')
    await shot(s, `X1r-${y}-1-before`, null, 'css')
    await tapAt(s, '#accFind', `X1r-${y}-2`, 300)
    const y1 = await Y()
    await recStart(s); await keys(true); const rec = recSum(await recStop(s))
    const y2 = await Y(); const r2 = await rowsAt(); const l2 = (await lit(s)).join('+'); const fb2 = await boxOf(s, '#accFind')
    await shot(s, `X1r-${y}-3-keys-up`, null, 'css')
    out.push({ y0, rowsBefore: r0, litBefore: l0, findBoxBefore: Math.round(fb.y * 10) / 10, afterTap: y1, keysUp: y2, moved: Math.round((y2 - y0) * 10) / 10, rowsAfter: r2, litAfter: l2, findBoxAfter: Math.round(fb2.y * 10) / 10, keysTop: 874 - KB, scrolls: rec.scrolls })
    await P.evaluate(() => document.activeElement?.blur()); await keys(false)
  }
  // a box that is NOT pinned and in sight under the band (an open row's sign-in box): the same keys - does it move? (control)
  await scrollToY(s, 1200); const rs = await rowSel(s, 'Outlaw'); await bringAndTap(s, rs, null, 700)
  await P.evaluate(() => { const i = [...document.querySelectorAll('#page-admin .acc-edit input')].find(i => i.getBoundingClientRect().width > 1); i?.setAttribute('data-pw', 'si') })
  const sb = await boxOf(s, '[data-pw="si"]'); const yc0 = await Y()
  await tapAt(s, '[data-pw="si"]', null, 300); await keys(true); const yc1 = await Y(); const sb1 = await boxOf(s, '[data-pw="si"]')
  out.push({ control: 'an open row sign-in box in sight', boxTop: Math.round(sb.y), y0: yc0, keysUp: yc1, boxTopAfter: Math.round(sb1.y), keysTop: 874 - KB })
  await P.evaluate(() => document.activeElement?.blur()); await keys(false)
  { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) }
  say('X1r', J(out))
  row('X1r (repeat: pinned search tapped, keys up)', out.slice(0, 2).some(x => Math.abs(x.moved) > 1) ? 'FAIL' : 'PASS', out, out.slice(0, 2).flatMap(x => [`X1r-${x.y0}-1-before.png`, `X1r-${x.y0}-2-tap.png`, `X1r-${x.y0}-3-keys-up.png`]))
  await P.evaluate(() => { delete window.visualViewport }).catch(() => {})
}
if (want('x2')) {
  const out = []
  for (const cs of ['Outlaw', 'Nomad', 'Kraken']) {
    await scrollToY(s, 1000); const rsel = await rowSel(s, cs); const rowBox = () => boxOf(s, '.acc-row[data-pwrow]')
    let b = await rowBox(); const bd = await band(s); const painted = bd.top.b + 10 // the band's painted foot (its background reaches 10 under the jumps)
    await scrollBy(s, b.y - painted + b.h * 0.45); b = await rowBox()
    const y0 = await Y(); const ty = (Math.max(painted + 1, b.y) + b.y + b.h) / 2
    const hit = await at(s, 100, ty)
    const t = await tapAt(s, { x: 100, y: ty, w: 0, h: 0 }, `X2-${cs}`, 700)
    const o = await openRowInfo(s); const y1 = await Y()
    const fx = await P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!ed) return null; const i = [...ed.querySelectorAll('input,select')].find(i => i.getBoundingClientRect().width > 1); const r = i?.getBoundingClientRect(); return { first: i ? (i.id || i.tagName) : null, firstTop: r ? Math.round(r.top) : null, edTop: Math.round(ed.getBoundingClientRect().top) } })
    out.push({ cs, rowTop: Math.round(b.y), rowBottom: Math.round(b.y + b.h), paintedFoot: painted, tapY: Math.round(ty), hit, opened: o?.name || null, y0, y1, moved: Math.round((y1 - y0) * 10) / 10, rowTopAfter: o?.top, ...fx })
    if (o) { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) }
  }
  say('X2', J(out))
  row('X2 (row half under the band tapped)', out.every(x => x.opened === x.cs && x.firstTop >= x.paintedFoot && x.firstTop < 874) ? (out.some(x => x.rowTopAfter < x.paintedFoot) ? 'SHOW HIM' : 'PASS') : 'FAIL', out, out.flatMap(x => [`X2-${x.cs}-tap.png`, `X2-${x.cs}.png`]))
}
if (want('j36e')) {
  await scrollToY(s, 1500); const bd = await band(s)
  const fr = await boxOf(s, '.od-findrow'), jr = await boxOf(s, '.od-jumps')
  const pts = [
    ['between-rows', 200, (fr.y + fr.h + jr.y) / 2],
    ['under-jumps-2', 200, jr.y + jr.h + 2], ['under-jumps-5', 200, jr.y + jr.h + 5], ['under-jumps-8', 200, jr.y + jr.h + 8],
    ['between-two-jumps', (await boxOf(s, JS('outgoing'))).x - 2, jr.y + jr.h / 2],
    ['left-side', 18, jr.y + jr.h / 2], ['right-side', 385, fr.y + fr.h / 2],
    ['search-to-filter-gap', (await boxOf(s, '#accFilter')).x - 4, fr.y + fr.h / 2],
  ]
  const out = []
  for (const [nm, x, y] of pts) {
    await scrollToY(s, 1500); await sleep(1700)
    const y0 = await Y(); const hit = await at(s, x, y); const l0 = (await lit(s)).join('+')
    await P.touchscreen.tap(x, y); await sleep(60); await shot(s, `J36-e-${nm}-tap`, { x: 0, y: 40, w: 402, h: 140 }, 'css'); await settle(s); await sleep(300)
    const y1 = await Y(); const o = await openRowInfo(s); const fp = await boxOf(s, '#accFilterPanel'); const foc = await P.evaluate(() => document.activeElement?.id || document.activeElement?.tagName)
    out.push({ nm, x: Math.round(x), y: Math.round(y * 10) / 10, hit, y0, y1, moved: Math.round(y1 - y0), litBefore: l0, litAfter: (await lit(s)).join('+'), rowOpened: o?.name || null, filterOpen: !!fp, focus: foc })
    if (o) { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) }
    if (fp) await tapAt(s, '#accFilter', null, 400)
    await P.evaluate(() => document.activeElement?.blur())
  }
  say('J36e', J(out))
  row('J36 P (e) blank parts of the band', out.every(x => !x.moved && !x.rowOpened && !x.filterOpen) ? 'PASS' : 'RECORD', out, out.map(x => `J36-e-${x.nm}-tap.png`))
}
if (want('j08')) {
  const out = []
  for (const [dy, wait] of [[-200, 60], [200, 60], [-200, 130]]) {
    await toTop(s); await sleep(1700)
    await recStart(s)
    await tapAt(s, JS('others'), null, 0); await sleep(wait)
    const tCut = await P.evaluate(() => Math.round(performance.now() - window.__prec ? 0 : 0))
    await P.evaluate(dy => { window.__cutAt = performance.now(); window.scrollBy({ top: dy, behavior: 'instant' }) }, dy)
    await settle(s); await sleep(1600)
    const raw = await recStop(s); const cutAt = await P.evaluate(() => window.__cutAt)
    const t0 = cutAt - (await P.evaluate(() => performance.now())) // not used
    const r = recSum(raw)
    const fr = raw.frames
    const whites = fr.filter(x => x[3]).map(x => x[0]); const cutFrame = fr.findIndex((x, i) => i > 0 && Math.abs(x[1] - fr[i - 1][1]) > 150)
    out.push({ dy, wait, y0: r.y0, y1: r.y1, litSeq: r.litSeq, whiteSeq: r.whiteSeq, firstWhiteMs: whites[0] ?? null, lastWhiteMs: whites.at(-1) ?? null, cutAtMs: cutFrame >= 0 ? fr[cutFrame][0] : null, frames: fr.slice(0, 30).map(x => x.slice(0, 4).join(':')) })
    await shot(s, `J08-c2-${dy}-${wait}`, null, 'css')
  }
  say('J08', J(out))
  row('J08 P (c) frames', 'RECORD', out.map(x => ({ dy: x.dy, cutAfterMs: x.wait, y0: x.y0, y1: x.y1, litSeq: x.litSeq, whiteSeq: x.whiteSeq, firstWhiteMs: x.firstWhiteMs, lastWhiteMs: x.lastWhiteMs, cutSeenAtMs: x.cutAtMs, frames: x.frames.slice(0, 16) })), out.map(x => `J08-c2-${x.dy}-${x.wait}.png`))
}
if (want('j10')) {
  const out = []
  for (const gap of [60, 200]) {
    await toTop(s); await sleep(1700)
    await recStart(s); await tapAt(s, JS('others'), null, 0); await sleep(gap); await P.evaluate(() => { window.__p2 = performance.now() }); await tapAt(s, JS('people'), null, 0); await settle(s); await sleep(1700)
    const raw = await recStop(s); const r = recSum(raw)
    const firstOthersWhite = raw.frames.find(x => x[3].includes('others'))?.[0] ?? null
    const firstPeopleLit = raw.frames.find(x => x[2] === 'people')?.[0] ?? null
    out.push({ gap, litSeq: r.litSeq, whiteSeq: r.whiteSeq, firstOthersWhiteMs: firstOthersWhite, peopleLitFromMs: firstPeopleLit, othersRunEndMs: raw.frames.find(x => x[1] >= 2840)?.[0] ?? null, y1: r.y1 })
  }
  say('J10a', J(out))
  row('J10 P (a) frames', out.every(x => x.firstOthersWhiteMs === null || (x.othersRunEndMs !== null && x.firstOthersWhiteMs <= x.peopleLitFromMs)) ? 'PASS' : 'FAIL', out)
}
if (want('j11')) {
  // Outgoing folded, then from mid-list (the band stuck) its jump: its box before, right after, at rest
  await toFoot(s); const fb = await boxOf(s, '#accOutHead button, #accOutHead'); await tapAt(s, fb, null, 500)
  const w1 = await P.evaluate(() => document.getElementById('accOutHead').textContent.replace(/\s+/g, ' ').trim())
  await scrollToY(s, 1400); await sleep(300)
  const jb = () => P.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return [Math.round(r.left * 10) / 10, Math.round(r.top * 10) / 10] }, JS('outgoing'))
  const b0 = await jb(); await tapAt(s, JS('outgoing'), null, 0); const b1 = await jb(); await frames(s, 3); const b2 = await jb(); await settle(s); const b3 = await jb()
  const w2 = await P.evaluate(() => document.getElementById('accOutHead').textContent.replace(/\s+/g, ' ').trim()); const ln = await line(s)
  await shot(s, 'J11-mid-opened', null, 'css')
  // the heading pressed itself near the foot, to compare
  await toFoot(s); const fb2 = await boxOf(s, '#accOutHead button, #accOutHead'); const y0 = await Y(); await tapAt(s, fb2, null, 500); const yA = await Y(); const fb3 = await boxOf(s, '#accOutHead button, #accOutHead'); await tapAt(s, fb3, null, 500); const yB = await Y()
  row('J11 P (from mid-list)', b0.every((v, i) => [b1, b2, b3].every(b => Math.abs(b[i] - v) < 0.5)) && /▾/.test(w2) ? 'PASS' : 'FAIL', { folded: w1, jumpBox: { before: b0, rightAfter: b1, threeFrames: b2, rest: b3 }, opened: w2, y: ln.y, max: ln.max, headingTop: ln.heads.outgoing?.top, headPressedAtFoot: { y0, afterFold: yA, afterUnfold: yB } }, ['J11-mid-opened.png'])
  // leave Admin for another page and back
  const pages = await P.evaluate(() => [...document.querySelectorAll('#drawerNav a[data-page]')].map(a => a.dataset.page))
  const other = pages.find(p => p !== 'admin')
  await go(s, other); await go(s, 'admin'); await users(s)
  const heads = await P.evaluate(() => [document.getElementById('accOutHead')?.textContent.replace(/\s+/g, ' ').trim(), document.getElementById('accOtherHead')?.textContent.replace(/\s+/g, ' ').trim()])
  await shot(s, 'J11-left-and-back', null, 'css')
  row('J11 P (RECORD: left Admin and back)', 'RECORD', { went: other, heads }, ['J11-left-and-back.png'])
}
if (want('j35e')) {
  await toTop(s); await typeFind(s, 'a'); await P.evaluate(() => document.activeElement?.blur())
  const mx = await P.evaluate(() => document.scrollingElement.scrollHeight - innerHeight); const bad = []; let st = 0
  for (let y = 0; y <= Math.min(mx, 700); y += 10) { await P.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y); await frames(s, 2); const r = await P.evaluate(() => { const top = document.getElementById('accTop'), w = document.querySelector('#accTop > .od-topwrap').getBoundingClientRect(), bar = document.querySelector('.topbar').getBoundingClientRect().bottom; const hits = []; for (let x = 2; x < innerWidth; x += 8) for (let y = bar + 0.5; y < w.top; y += 2) { const e = document.elementFromPoint(x, y); if (e && !e.closest('#accTop') && !e.closest('.topbar') && e.closest('#admUsers')) hits.push(Math.round(x) + ',' + Math.round(y)) } for (let x = 2; x < innerWidth; x += 8) for (let y = w.bottom + 0.5; y < w.bottom + 11; y += 2) { const e = document.elementFromPoint(x, y); if (e && !e.closest('#accTop') && e.closest('#admUsers')) hits.push('foot ' + Math.round(x) + ',' + Math.round(y)) } return { stuck: top.hasAttribute('data-stuck'), hits } }); if (r.stuck) st++; if (r.stuck && r.hits.length) bad.push({ y, hits: r.hits.slice(0, 3) }) }
  await shot(s, 'J35-e-search-a-stuck', { x: 0, y: 40, w: 402, h: 160 }, 'css')
  row('J35 P (e) search typed', bad.length === 0 && st > 0 ? 'PASS' : 'FAIL', { search: 'a', max: mx, stuckReads: st, leaks: bad.slice(0, 3) }, ['J35-e-search-a-stuck.png'])
  await toTop(s); await clearFind(s)
}
say('errs', J(s.errs))
row('p-s3 errors', s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump('s3' + (ONLY ? '-' + ONLY.replace(/,/g, '_') : '') + '.json')
await done(s); await closeAll()
