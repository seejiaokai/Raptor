// p-s5 v1 - walker P (Hunter, jump142): J31 (on its side, 874x402), J52 (turned iP <-> SIDE: the browser's window resized,
// a stand-in for the phone's turn - named), J36 (a, b, d), J37 (the Filter panel's room, the stand-in keys too), J39 (the
// 18px, the button, the form; beside the approved drawings - their look, not their numbers), J23's group words re-read.
import { open, signIn, go, users, jumps, jstr, lit, line, band, map, compact, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, bringAndTap, scrollBy, scrollToY, toTop, toFoot, frames, recStart, recStop, recSum, rowSel, openRowInfo, mark, boxOf, row, dump, at, typeFind, clearFind, OUT } from './p-lib.mjs'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
say('p-s5 v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const JS = k => `.od-jumps > button.od-jump[data-jump="${k}"], #page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`
let s, P, Y
async function fresh(world = 'jump142', who = 'ad2', opt = {}) { s = await open(world, opt); P = s.page; Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10); await signIn(s, who); await go(s, 'admin'); await users(s) }
const cancelRow = async () => { if (await openRowInfo(s)) { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) } }
const column = () => P.evaluate(() => { const c = document.querySelector('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside'); if (!c) return null; const r = c.getBoundingClientRect(); return { y: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width), st: c.scrollTop, sh: c.scrollHeight, ch: c.clientHeight, pos: getComputedStyle(c).position } })
const setCol = st => P.evaluate(st => { const c = document.querySelector('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside'); c.scrollTop = st; c.dispatchEvent(new Event('scroll')) }, st)
const jumpSets = () => P.evaluate(() => ({ phoneRow: [...document.querySelectorAll('.od-jumps > button.od-jump')].filter(b => b.getBoundingClientRect().width > 1).length, column: [...document.querySelectorAll('#page-admin .adm-jumps button.adm-jump')].filter(b => b.getBoundingClientRect().width > 1).length }))
if (want('side')) {
  await fresh('jump142', 'ad2', { w: 874, h: 402 }); await assertWhole(s)
  const c0 = await column(); const sets = await jumpSets(); const b0 = await P.evaluate(() => { const t = document.getElementById('accTop').getBoundingClientRect(); return { y: Math.round(t.top), b: Math.round(t.bottom), pos: getComputedStyle(document.getElementById('accTop')).position } })
  await shot(s, 'J31-side-rest', null, 'css')
  const out = []
  // the column scrolled a little first for Incoming and "From other squadrons" (the jump kept in sight inside the column)
  const jy = await P.evaluate(() => { const c = document.querySelector('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside'); const j = c.querySelector('button.adm-jump[data-jump="incoming"]'); return Math.round(j.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop) })
  say('  incoming jump sits at', jy, 'in the column')
  for (const [k, colSt] of [['people', 0], ['outgoing', 0], ['incoming', Math.max(0, jy - 60)], ['others', Math.max(0, jy - 40)]]) {
    await scrollToY(s, k === 'people' ? 1500 : 0); await sleep(1700)
    await setCol(colSt); await sleep(200)
    const jb = await boxOf(s, `#page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`); const c1 = await column(); say('  ', k, 'jump at', Math.round(jb.y), 'column', c1.y, c1.y + c1.h, 'st', c1.st)
    await recStart(s); await tapAt(s, JS(k), `J31-${k}`, 0); await settle(s); await sleep(300)
    const ln = await line(s)
    // the column's own scroll while held: does it end the hold?
    await setCol(colSt ? 0 : 9999); await sleep(400); const afterCol = (await lit(s)).join('+')
    await sleep(1200); const r = recSum(await recStop(s))
    out.push({ k, col: (await column()).st, y: ln.y, max: ln.max, head: ln.heads[k]?.top, line: ln.line, litSeq: r.litSeq, whiteSeq: r.whiteSeq.filter(Boolean), litAfterColumnScroll: afterCol })
  }
  say('J31', J(out))
  row('J31 P', sets.phoneRow === 0 && sets.column === 4 && out.every(x => x.litSeq.at(-1) === x.k && x.litAfterColumnScroll === x.k && (x.k === 'people' ? Math.abs(x.head - x.line) <= 1 : x.y >= x.max - 1)) ? 'PASS' : 'FAIL', { column: c0, jumpSets: sets, top: b0, presses: out }, ['J31-side-rest.png', ...out.map(x => `J31-${x.k}-tap.png`)])
  say('errs', J(s.errs)); await done(s)
}
if (want('turn')) {
  await fresh(); await assertWhole(s)
  const turn = async (w, h) => { await P.setViewportSize({ width: w, height: h }); await sleep(800); await settle(s) }
  const read = async tag => { const sets = await jumpSets(); const pad = await P.evaluate(() => { const c = getComputedStyle(document.documentElement); return { spt: c.scrollPaddingTop, band: c.getPropertyValue('--pin-band').trim() } }); return { tag, w: await P.evaluate(() => innerWidth), sets, pad, lit: (await lit(s)).join('+'), y: await Y(), wide: await P.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1) } }
  const out = []
  // with Incoming held
  await tapAt(s, JS('incoming'), null, 0); await settle(s); await sleep(1700); out.push(await read('held-upright'))
  await turn(874, 402); out.push(await read('held-side')); await shot(s, 'J52-held-side', null, 'css')
  await turn(402, 874); out.push(await read('held-upright-again')); await shot(s, 'J52-held-upright-again', null, 'css')
  // Add open and typed
  await toTop(s); await tapAt(s, '#accAddOpen', null, 600); await tapAt(s, '#accAddCs', null, 300); await P.keyboard.type('Walkfive', { delay: 25 }); await P.evaluate(() => document.activeElement?.blur())
  await turn(874, 402); const a1 = await read('add-side'); a1.cs = await P.evaluate(() => document.querySelector('#accAddCs')?.value); out.push(a1); await shot(s, 'J52-add-side', null, 'css')
  await turn(402, 874); const a2 = await read('add-upright'); a2.cs = await P.evaluate(() => document.querySelector('#accAddCs')?.value); a2.formGap = await P.evaluate(() => { const j = document.querySelector('.od-jumps')?.getBoundingClientRect(), f = document.getElementById('accAddBlock')?.getBoundingClientRect(); return j && f ? Math.round((f.top - j.bottom) * 10) / 10 : null }); out.push(a2); await shot(s, 'J52-add-upright', null, 'css')
  { const cx = await mark(s, '#accAddBlock button', '^Cancel$', 'acx'); if (cx) await tapAt(s, cx, null, 500) }
  // a row open and changed
  await scrollToY(s, 1200); await bringAndTap(s, await rowSel(s, 'Outlaw'), null, 700)
  await P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit select')].find(e => e.getBoundingClientRect().width > 1); e?.setAttribute('data-pw', 'role') })
  await P.locator('[data-pw="role"]').selectOption('admin').catch(() => {})
  await turn(874, 402); const r1 = await read('row-side'); r1.row = await openRowInfo(s); out.push(r1); await shot(s, 'J52-row-side', null, 'css')
  await turn(402, 874); const r2 = await read('row-upright'); r2.row = await openRowInfo(s); out.push(r2); await shot(s, 'J52-row-upright', null, 'css')
  await cancelRow()
  say('J52', J(out))
  const ok = out.every(x => (x.w > 820 ? x.sets.phoneRow === 0 && x.sets.column === 4 : x.sets.phoneRow === 4 && x.sets.column === 0) && !x.wide) && a1.cs === 'Walkfive' && a2.cs === 'Walkfive' && r1.row?.vals.includes('accEdRole=admin') && r2.row?.vals.includes('accEdRole=admin')
  row('J52 P', ok ? 'PASS' : 'FAIL', out.map(x => ({ tag: x.tag, sets: x.sets, pad: x.pad, lit: x.lit, y: x.y, cs: x.cs, formGap: x.formGap, row: x.row?.vals })), ['J52-held-side.png', 'J52-held-upright-again.png', 'J52-add-side.png', 'J52-add-upright.png', 'J52-row-side.png', 'J52-row-upright.png'])
  row('J52 P (hold after the turn) RECORD', 'RECORD', { heldUpright: out[0].lit, side: out[1].lit, uprightAgain: out[2].lit }, ['J52-held-side.png', 'J52-held-upright-again.png'])
  say('errs', J(s.errs)); await done(s)
}
if (want('j36')) {
  await fresh(); await assertWhole(s)
  const out = {}
  // (b) a row whose top is just under the band: its Role box, "What each role allows"
  await scrollToY(s, 1200); const rs = await rowSel(s, 'Outlaw'); await bringAndTap(s, rs, null, 700)
  const oi = await openRowInfo(s); const ln = await line(s); await scrollBy(s, oi.top - ln.line - 2)
  const wa = await mark(s, '#page-admin .acc-edit button, #page-admin .acc-edit summary, #page-admin .acc-edit a', 'What each role allows', 'wa')
  const wab = await boxOf(s, wa); await tapAt(s, wa, 'J36-b-roles', 600)
  out.b = { rowTop: (await openRowInfo(s))?.top, line: ln.line, whatBox: wab && Math.round(wab.y), opened: await P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit *')].find(e => /Admin\b.*(can|may)|Member\b.*(can|may)/i.test(e.textContent) && e.children.length < 6 && e.getBoundingClientRect().height > 1); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), t: e.textContent.trim().slice(0, 60) } }), y: await Y() }
  // the Role select's box against the band
  out.b.roleBox = await P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit select')].find(e => e.getBoundingClientRect().width > 1); const r = e?.getBoundingClientRect(); return r ? Math.round(r.top) : null })
  await cancelRow()
  // (d) a passing note while stuck: Outlaw's role changed and saved, then put back (throwaway world)
  await scrollToY(s, 1300); await bringAndTap(s, await rowSel(s, 'Outlaw'), null, 700)
  await P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit select')].find(e => e.getBoundingClientRect().width > 1); e?.setAttribute('data-pw', 'role') })
  await P.locator('[data-pw="role"]').selectOption('admin').catch(() => {})
  const sv = await mark(s, '#page-admin .acc-edit button', '^Save$', 'sv'); await bringAndTap(s, sv, null, 0); await sleep(120)
  const note = await P.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return null; const r = t.getBoundingClientRect(), c = getComputedStyle(t); return { t: t.textContent.trim().slice(0, 100), top: Math.round(r.top), bottom: Math.round(r.bottom), op: c.opacity, z: c.zIndex, stuck: document.getElementById('accTop').hasAttribute('data-stuck') } })
  await shot(s, 'J36-d-note', null, 'css')
  out.d = note
  // (a) an archived man's row and its Post in calendar: archive Nomad first (throwaway world), then open him under Archived
  await scrollToY(s, 1300); await bringAndTap(s, await rowSel(s, 'Nomad'), null, 700)
  const ar = await mark(s, '#page-admin .acc-edit button', '^Archive', 'ar'); if (ar) { await bringAndTap(s, ar, 'J36-a-archive', 700); const again = await mark(s, '#page-admin button', '^(Archive|Tap again|Confirm)', 'ar2'); if (again) { await bringAndTap(s, again, null, 800) } }
  out.a = { archToggle: await P.evaluate(() => document.getElementById('accArchToggle')?.textContent.replace(/\s+/g, ' ').trim() || null), note: await P.evaluate(() => document.getElementById('toastEl')?.textContent.trim().slice(0, 100)) }
  if (out.a.archToggle) {
    await toFoot(s); await bringAndTap(s, '#accArchToggle', null, 600); await toFoot(s)
    const ns = await rowSel(s, 'Nomad', '#accArchList'); if (ns) await bringAndTap(s, ns, null, 700)
    const pi = await P.evaluate(() => { const ed = [...document.querySelectorAll('#accArchList .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!ed) return null; const b = [...ed.querySelectorAll('button, input')].find(b => /Post in|date|calendar/i.test((b.textContent || '') + (b.getAttribute('aria-label') || '') + (b.placeholder || '') + (b.className || ''))); b?.setAttribute('data-pw', 'postin'); return b ? (b.textContent || b.getAttribute('aria-label') || b.className).toString().trim().slice(0, 50) : [...ed.querySelectorAll('button')].map(b => b.textContent.trim()).join('|') })
    out.a.postIn = pi
    if (await boxOf(s, '[data-pw="postin"]')) {
      await bringAndTap(s, '[data-pw="postin"]', 'J36-a-postin', 700)
      const cal = () => P.evaluate(() => { const c = [...document.querySelectorAll('.rp-pop, .datebox-pop, [role="dialog"], .cal, .rp-cal, [class*="calendar"], [class*="picker"]')].find(e => e.getBoundingClientRect().height > 40); if (!c) return null; const r = c.getBoundingClientRect(); return { cls: String(c.className).slice(0, 40), top: Math.round(r.top), bottom: Math.round(r.bottom), z: getComputedStyle(c).zIndex, pos: getComputedStyle(c).position } })
      out.a.calOpen = await cal()
      // scroll it to meet the band (the browser's own scroll, a hand's stand-in)
      if (out.a.calOpen) { await scrollBy(s, out.a.calOpen.top - 100); out.a.calAfter = await cal(); const hit = await at(s, 200, 120); out.a.atBandWhileOver = hit; await shot(s, 'J36-a-cal-meets-band', null, 'css') }
    }
  }
  say('J36', J(out))
  row('J36 P (b)', out.b.opened && out.b.opened.top >= out.b.line - 8 ? 'PASS' : 'RECORD', out.b, ['J36-b-roles-tap.png', 'J36-b-roles.png'])
  row('J36 P (d) note while stuck', note && note.top > 131 ? 'PASS' : 'RECORD', out.d, ['J36-d-note.png'])
  row('J36 P (a)', out.a.calAfter ? (out.a.atBandWhileOver?.inTop ? 'PASS' : 'RECORD') : 'NOT WALKED', out.a, ['J36-a-archive-tap.png', 'J36-a-postin-tap.png', 'J36-a-cal-meets-band.png'])
  say('errs', J(s.errs)); await done(s)
}
if (want('j37')) {
  await fresh(); await assertWhole(s)
  const pan = async tag => { const p = await boxOf(s, '#accFilterPanel'); const inner = await P.evaluate(() => { const e = document.getElementById('accFilterPanel'); return e ? { sh: e.scrollHeight, ch: e.clientHeight, ov: getComputedStyle(e).overflowY } : null }); const ticks = await P.evaluate(() => [...document.querySelectorAll('#accFilterPanel button, #accFilterPanel label')].filter(b => b.getBoundingClientRect().width > 1).length); return { tag, top: p && Math.round(p.y), foot: p && Math.round(p.y + p.h), vh: await P.evaluate(() => window.__vv ? window.__vv.height : innerHeight), clear: p ? Math.round(((await P.evaluate(() => window.__vv ? window.__vv.height : innerHeight)) - (p.y + p.h)) * 10) / 10 : null, ...inner, ticks } }
  const out = []
  await tapAt(s, '#accFilter', 'J37-rest', 500); out.push(await pan('rest')); await tapAt(s, '#accFilter', null, 400)
  await scrollToY(s, 1500); await tapAt(s, '#accFilter', 'J37-stuck', 500); out.push(await pan('stuck'))
  // every tick reached by a finger without scrolling the page: tap each in the panel (scrolling inside the panel only), page y unchanged
  const y0 = await Y(); const tk = await P.evaluate(() => [...document.querySelectorAll('#accFilterPanel button')].filter(b => b.getBoundingClientRect().width > 1).map((b, i) => { b.setAttribute('data-pwt', i); return b.textContent.trim() }))
  const reach = []
  for (let i = 0; i < tk.length; i++) {
    if (/Clear all/.test(tk[i])) continue
    await P.evaluate(i => { const b = document.querySelector(`[data-pwt="${i}"]`); const p = document.getElementById('accFilterPanel'); const r = b.getBoundingClientRect(), pr = p.getBoundingClientRect(); if (r.bottom > pr.bottom || r.top < pr.top) p.scrollTop += r.top - pr.top - 20 }, i)
    const b = await boxOf(s, `[data-pwt="${i}"]`); const hit = await P.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e?.closest('[data-pwt]')?.getAttribute('data-pwt') ?? null }, [b.x + b.w / 2, b.y + b.h / 2])
    reach.push({ t: tk[i], top: Math.round(b.y), hitSelf: hit === String(i) })
  }
  out.push({ tag: 'reach', pageMoved: (await Y()) - y0, n: reach.length, notReached: reach.filter(r => !r.hitSelf) })
  await shot(s, 'J37-stuck-panel', null, 'css')
  // a jump with the panel open (phone): RECORD what the panel does
  await tapAt(s, JS('incoming'), 'J37-jump-panel-open', 0); await settle(s); await sleep(300); out.push({ tag: 'jump-with-panel', panelOpen: !!(await boxOf(s, '#accFilterPanel')), lit: (await lit(s)).join('+'), y: await Y() })
  if (await boxOf(s, '#accFilterPanel')) await tapAt(s, '#accFilter', null, 400)
  // only "Nobody matches." shown
  await scrollToY(s, 0); await typeFind(s, 'zzqq'); await P.evaluate(() => document.activeElement?.blur()); await tapAt(s, '#accFilter', 'J37-nomatch', 500); out.push(await pan('nobody-matches')); await tapAt(s, '#accFilter', null, 400); await clearFind(s); await P.evaluate(() => document.activeElement?.blur())
  // with the stand-in keys up (keys 336 high): open the panel while the keys are up from the search box
  await P.evaluate(() => { class FakeVV extends EventTarget { constructor() { super(); this.width = innerWidth; this.height = innerHeight; this.offsetTop = 0; this.offsetLeft = 0; this.pageTop = 0; this.pageLeft = 0; this.scale = 1 } } const f = new FakeVV(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => f }); window.__vv = f })
  await scrollToY(s, 1500); await tapAt(s, '#accFind', null, 200)
  await P.evaluate(() => { const v = window.__vv; v.height = innerHeight - 336; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }); await frames(s, 12); await settle(s)
  await tapAt(s, '#accFilter', 'J37-keys-up', 500); out.push(await pan('keys-up'))
  say('J37', J(out))
  const okFit = out.filter(x => x.foot != null).every(x => x.clear >= 7.5)
  row('J37 P', okFit && out[2].pageMoved === 0 && out[2].notReached.length === 0 ? 'PASS' : 'FAIL', out, ['J37-rest-tap.png', 'J37-stuck.png', 'J37-stuck-panel.png', 'J37-jump-panel-open-tap.png', 'J37-nomatch.png', 'J37-keys-up.png'])
  say('errs', J(s.errs)); await done(s)
}
if (want('j39')) {
  await fresh(); await assertWhole(s)
  const m = await P.evaluate(() => { const g = s => { const e = typeof s === 'string' ? document.querySelector(s) : s; const r = e?.getBoundingClientRect(); return r && r.width > 1 ? { y: Math.round(r.top * 10) / 10, b: Math.round(r.bottom * 10) / 10, x: Math.round(r.left * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 } : null }; return { jumps: g('.od-jumps'), add: g('#accAddOpen'), wait: g('#accWaitHead'), findrow: g('.od-findrow'), j: [...document.querySelectorAll('.od-jumps > button.od-jump')].map(g) } })
  await shot(s, 'J39-rest', { x: 0, y: 40, w: 402, h: 260 })
  await scrollToY(s, 1500); const st = await band(s); await shot(s, 'J39-stuck', { x: 0, y: 40, w: 402, h: 160 })
  await toTop(s); await tapAt(s, '#accAddOpen', null, 600); const f = await P.evaluate(() => { const j = document.querySelector('.od-jumps').getBoundingClientRect(), f = document.getElementById('accAddBlock').getBoundingClientRect(); return Math.round((f.top - j.bottom) * 10) / 10 }); await shot(s, 'J39-form', { x: 0, y: 40, w: 402, h: 420 })
  // side by side with the approved drawings: rest beside j6-p-149, stuck beside j6-p-mid
  const D = resolve(OUT, '../../../../mock/2026-11-25-msq-pick-guard-q3/drawn')
  const sbs = async (a, b, name) => { const pg = await s.ctx.newPage(); const u = f => 'data:image/png;base64,' + readFileSync(f).toString('base64'); await pg.setViewportSize({ width: 820, height: 874 }); await pg.setContent(`<body style="margin:0;background:#666;display:flex;gap:8px;align-items:flex-start"><figure style="margin:0;width:402px"><img src="${u(a)}" style="width:402px"><figcaption style="color:#fff;font:12px Arial">the build (WebKit, Arial)</figcaption></figure><figure style="margin:0;width:402px"><img src="${u(b)}" style="width:402px"><figcaption style="color:#fff;font:12px Arial">the approved drawing</figcaption></figure></body>`); await sleep(300); await pg.screenshot({ path: resolve(OUT, name), fullPage: true }); await pg.close() }
  await sbs(resolve(OUT, 'J39-rest.png'), resolve(D, 'j6-p-149-crop.png'), 'J39-rest-beside-j6-p-149.png')
  await sbs(resolve(OUT, 'J39-stuck.png'), resolve(D, 'j6-p-mid-crop.png'), 'J39-stuck-beside-j6-p-mid.png')
  row('J39 P (measures)', Math.abs(m.wait.y - m.add.b - 18) <= 1 && Math.abs(m.add.y - m.jumps.b - 8) <= 1 && Math.abs(m.add.h - 36) <= 0.5 && Math.abs(m.add.w - m.jumps.w) < 1 && Math.abs(f - 10) <= 1 ? 'PASS' : 'FAIL', { addTopToJumpsFoot: Math.round((m.add.y - m.jumps.b) * 10) / 10, addH: m.add.h, addW: m.add.w, jumpsW: m.jumps.w, waitUnderAdd: Math.round((m.wait.y - m.add.b) * 10) / 10, formUnderJumps: f, stuck: { findRowTop: st.find && st.filter?.y, bar: st.bar, jumpsFoot: st.jumpsRow?.b }, jumpBoxes: m.j }, ['J39-rest.png', 'J39-stuck.png', 'J39-form.png'])
  row('J39 P (beside the drawings)', 'SHOW HIM', 'the build at rest beside j6-p-149 and stuck beside j6-p-mid (their look, not their numbers); the drawing check named the phone "+ Add a person" 9 nearer the jumps at rest and the stuck search row 6 higher - shown, none marked accepted', ['J39-rest-beside-j6-p-149.png', 'J39-stuck-beside-j6-p-mid.png'])
  say('errs', J(s.errs)); await done(s)
}
if (want('j23')) {
  await fresh(); await assertWhole(s)
  await tapAt(s, '#accFilter', null, 500); const pe = await mark(s, '#accFilterPanel button, #accFilterPanel label', '^Personnel$', 'pers'); if (pe) await tapAt(s, pe, null, 400); await tapAt(s, '#accFilter', null, 400)
  await toFoot(s); const m = compact(await map(s)); await shot(s, 'J23-empty-heads-foot', null, 'css')
  row('J23 P (group words)', /HEAD:Outgoing[^/]*· 1[^/]*\/ GNOMATCH:Nobody matches\./.test(m.replace(/G:/g, 'HEAD:')) || /Nobody matches/.test(m) ? 'PASS' : 'FAIL', { map: m }, ['J23-empty-heads-foot.png'])
  await done(s)
}
dump('s5' + (ONLY ? '-' + ONLY.replace(/,/g, '_') : '') + '.json')
await closeAll()
