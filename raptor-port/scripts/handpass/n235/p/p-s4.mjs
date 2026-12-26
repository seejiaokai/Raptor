// p-s4 v1 - walker P (his iPhone): J12 J15 J17 J19 J20 J22 J23 (Hunter, jump142); J13 (less motion, its own context);
// J05 (Kestrel, cards 149) and J20 step 7 (Saber, cards 149). The role picked by the driver's select on a row's select
// (an iPhone's own picker wheel cannot be driven here - named); every other press a tap at the part's own place.
import { open, signIn, go, users, jumps, jstr, lit, line, band, map, compact, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, bringAndTap, scrollBy, scrollToY, toTop, toFoot, frames, recStart, recStop, recSum, rowSel, openRowInfo, mark, boxOf, row, dump, at, typeFind, clearFind } from './p-lib.mjs'
say('p-s4 v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const JS = k => `.od-jumps > button.od-jump[data-jump="${k}"]`
const heads = ln => Object.fromEntries(Object.entries(ln.heads).map(([k, v]) => [k, v.top]))
const undoState = s => s.page.evaluate(() => { const b = document.querySelector('#undoBtn'); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true', title: b.getAttribute('title') || b.getAttribute('aria-label') } : null })
let s, P, Y
async function fresh(world = 'jump142', who = 'ad2', opt = {}) { s = await open(world, opt); P = s.page; Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10); await signIn(s, who); await go(s, 'admin'); await users(s) }
const cancelRow = async () => { if (await openRowInfo(s)) { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) } }
if (want('a')) {
  await fresh(); await assertWhole(s)
  // ---------- J12: a row open and changed, then every jump
  {
    const u0 = await undoState(s)
    await scrollToY(s, 1200); await bringAndTap(s, await rowSel(s, 'Outlaw'), null, 700)
    const sel = await P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit select')].find(e => e.getBoundingClientRect().width > 1); if (!e) return null; e.setAttribute('data-pw', 'role'); return [...e.options].map(o => o.value) })
    await P.locator('[data-pw="role"]').selectOption('admin').catch(e => say('select err', String(e).slice(0, 80)))
    const inp = await P.evaluate(() => { const i = [...document.querySelectorAll('#page-admin .acc-edit input')].find(i => i.getBoundingClientRect().width > 1); i?.setAttribute('data-pw', 'si'); return i?.id })
    await tapAt(s, '[data-pw="si"]', null, 200); await P.keyboard.press('End'); await P.keyboard.type('x'); await P.evaluate(() => document.activeElement?.blur())
    const o0 = await openRowInfo(s); await shot(s, 'J12-changed', null, 'css')
    const out = []
    for (const k of ['outgoing', 'incoming', 'others', 'people']) {
      await tapAt(s, JS(k), `J12-${k}`, 0); await settle(s); await sleep(1800)
      await scrollBy(s, -300); await sleep(300)
      const o = await openRowInfo(s); out.push({ k, open: o?.name, vals: o?.vals, same: o && J(o.vals) === J(o0.vals), note: await P.evaluate(() => { const t = document.getElementById('toastEl'); return t && getComputedStyle(t).opacity !== '0' ? t.textContent.trim().slice(0, 80) : '' }) })
    }
    const u1 = await undoState(s)
    await bringAndTap(s, '.acc-edit', null, 0).catch(() => {}); await shot(s, 'J12-after-jumps', null, 'css')
    await cancelRow()
    // the open row under Outgoing while Outgoing is pressed
    await toFoot(s); await bringAndTap(s, await rowSel(s, 'Cinch'), null, 700); await toTop(s); await sleep(300)
    await tapAt(s, JS('outgoing'), 'J12-cinch-outgoing', 0); await settle(s); await sleep(300)
    const ln = await line(s); const oc = await openRowInfo(s)
    await cancelRow()
    row('J12 P', out.every(x => x.open === 'Outlaw' && x.same && !x.note) && J(u0) === J(u1) ? 'PASS' : 'FAIL', { opts: sel, changed: o0?.vals, after: out, undoBefore: u0, undoAfter: u1, cinchUnderOutgoing: { y: ln.y, max: ln.max, outHead: ln.heads.outgoing?.top, line: ln.line, rowTop: oc?.top, rowBottom: oc?.bottom, vh: 874 } }, ['J12-changed.png', 'J12-outgoing-tap.png', 'J12-people.png', 'J12-after-jumps.png', 'J12-cinch-outgoing.png'])
  }
  // ---------- J15: a jump while the list still glides (the browser's smooth scroll standing in)
  {
    const out = []
    for (const [dir, k] of [[1, 'incoming'], [-1, 'incoming']]) {
      if (dir > 0) await toTop(s); else await toFoot(s); await sleep(1700)
      await recStart(s)
      await P.evaluate(d => window.scrollTo({ top: d > 0 ? document.scrollingElement.scrollHeight : 0, behavior: 'smooth' }), dir)
      await sleep(70); await tapAt(s, JS(k), `J15-${dir > 0 ? 'down' : 'up'}`, 0); await settle(s); await sleep(1700)
      const r = recSum(await recStop(s)); const ln = await line(s)
      out.push({ dir, litSeq: r.litSeq, whiteSeq: r.whiteSeq, y0: r.y0, y1: r.y1, max: ln.max, litEnd: (await lit(s)).join('+') })
    }
    row('J15 P', 'RECORD', out, ['J15-down-tap.png', 'J15-up-tap.png'])
  }
  // ---------- J17: the Add form stays open while jumping
  {
    const r = {}
    await tapAt(s, JS('incoming'), null, 0); await settle(s); await sleep(1700); r.held = (await lit(s)).join('+')
    await toTop(s); r.afterTopByHand = (await lit(s)).join('+') // the phone's button scrolls away: a hand brings the page to its top first
    await tapAt(s, '#accAddOpen', 'J17-add', 700); r.addOpenLit = (await lit(s)).join('+'); r.y = await Y()
    await tapAt(s, '#accAddCs', null, 300); await P.keyboard.type('Walkfour', { delay: 30 })
    const si = await boxOf(s, '#accAddName') ? '#accAddName' : null
    const roleShown = () => P.evaluate(() => [...document.querySelectorAll('#accAddBlock select')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id || e.getAttribute('aria-label')))
    r.selsBefore = await roleShown()
    if (si) { await tapAt(s, si, null, 300); await P.keyboard.type('wkfour@mail', { delay: 25 }); r.selsWithSignIn = await roleShown(); await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); for (let i = 0; i < 15; i++) await P.keyboard.press('Backspace'); await sleep(300); r.selsCleared = await roleShown() }
    await shot(s, 'J17-form-typed', null, 'css')
    const b0 = await band(s); const f0 = await boxOf(s, '#accAddBlock')
    r.jumps = []
    for (const k of ['people', 'outgoing', 'incoming', 'others']) {
      await tapAt(s, JS(k), `J17-${k}`, 0); await settle(s); await sleep(300)
      const ln = await line(s); r.jumps.push({ k, y: ln.y, head: ln.heads[k]?.top, line: ln.line, formOpen: !!(await boxOf(s, '#accAddBlock')), cs: await P.evaluate(() => document.querySelector('#accAddCs')?.value), people: await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim()) })
    }
    await toTop(s); const f1 = await P.evaluate(() => { const j = document.querySelector('.od-jumps').getBoundingClientRect(), f = document.getElementById('accAddBlock')?.getBoundingClientRect(); return { gap: f ? Math.round((f.top - j.bottom) * 10) / 10 : null, add: (document.getElementById('accAddOpen')?.getBoundingClientRect().width || 0) > 1 } })
    await shot(s, 'J17-back-to-form', null, 'css')
    const cx = await mark(s, '#accAddBlock button', '^Cancel$', 'acx'); await tapAt(s, cx, 'J17-cancel', 600)
    const b1 = await band(s)
    row('J17 P', r.jumps.every(x => x.formOpen && x.cs === 'Walkfour' && /59/.test(x.people)) && f1.gap >= 9 && f1.gap <= 11 && !f1.add && b1.add && Math.abs(b1.add.w - b1.jumpsRow.w) < 1 ? 'PASS' : 'FAIL', { ...r, formBack: f1, afterCancel: { add: b1.add, jumpsRow: b1.jumpsRow }, peopleRow: r.jumps[0] }, ['J17-add-tap.png', 'J17-form-typed.png', 'J17-people-tap.png', 'J17-others-tap.png', 'J17-back-to-form.png', 'J17-cancel.png'])
  }
  // ---------- J19: a redraw with no scroll
  {
    const out = {}
    await toFoot(s); await scrollBy(s, -150); out.start = { y: await Y(), lit: (await lit(s)).join('+') }
    const foldAt = async id => { const b = await boxOf(s, `#${id} button, #${id}`); await tapAt(s, b, null, 0); await frames(s, 1); const l = (await lit(s)).join('+'); const y = await Y(); await settle(s); return { y, lit: l, litRest: (await lit(s)).join('+'), words: await P.evaluate(id => document.getElementById(id).textContent.replace(/\s+/g, ' ').trim(), id) } }
    out.foldOut = await foldAt('accOutHead'); await shot(s, 'J19-fold-out', null, 'css')
    out.foldIn = await foldAt('accInHead'); await shot(s, 'J19-fold-in', null, 'css')
    out.unfoldIn = await foldAt('accInHead'); out.unfoldOut = await foldAt('accOutHead')
    await toFoot(s); out.atEnd = { y: await Y(), lit: (await lit(s)).join('+') }
    await bringAndTap(s, await rowSel(s, 'Cinch'), 'J19-cinch-open', 0); await frames(s, 1); out.cinchOpen = { lit1: (await lit(s)).join('+'), y: await Y() }; await settle(s); const ln = await line(s); out.cinchOpen.max = ln.max; out.cinchOpen.litRest = (await lit(s)).join('+')
    await cancelRow(); out.cinchClosed = { lit: (await lit(s)).join('+'), y: await Y() }
    // held Incoming, open and close a row
    await tapAt(s, JS('incoming'), null, 0); await settle(s); await sleep(1700)
    const y0 = await Y(); await bringAndTap(s, await rowSel(s, 'Basher'), null, 600); const y1 = await Y(); out.heldOpen = { lit: (await lit(s)).join('+'), moved: y1 - y0 }
    await cancelRow(); out.heldClosed = { lit: (await lit(s)).join('+'), moved: (await Y()) - y0 }
    say('J19', J(out))
    const ok = !/\+/.test(J(out)) && out.foldOut.lit && out.heldOpen.lit === 'incoming'
    row('J19 P', ok ? 'RECORD' : 'FAIL', out, ['J19-fold-out.png', 'J19-fold-in.png', 'J19-cinch-open-tap.png', 'J19-cinch-open.png'])
  }
  // ---------- J20 (1-6) and J22
  {
    const out = {}
    await toTop(s)
    const jb0 = await jumps(s)
    await typeFind(s, 'hun', 'J20-1-tap-find'); const jb1 = await jumps(s); await shot(s, 'J20-1-hun', null, 'css')
    out.s1 = { before: jstr(jb0), after: jstr(jb1), moved: jb1.map((j, i) => Math.round((j.x - jb0[i].x) * 10) / 10 + '/' + Math.round((j.y - jb0[i].y) * 10) / 10) }
    out.s2 = []
    for (const k of ['outgoing', 'incoming', 'others']) { const y0 = await Y(); await recStart(s); await tapAt(s, JS(k), `J20-2-${k}`, 500); const r = recSum(await recStop(s)); out.s2.push({ k, moved: (await Y()) - y0, litSeq: r.litSeq, whiteSeq: r.whiteSeq, heads: await P.evaluate(() => [...document.querySelectorAll('.od-head .adm-sub, [id^=acc][id$=Head]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 4)) }) }
    await clearFind(s)
    out.s3 = []
    for (const q of ['cinc', 'bas', 'kes']) { await typeFind(s, q); out.s3.push({ q, jumps: jstr(await jumps(s)) }); await shot(s, `J20-3-${q}`, { x: 0, y: 40, w: 402, h: 200 }, 'css'); await clearFind(s) }
    await P.evaluate(() => document.activeElement?.blur()); out.s3cleared = jstr(await jumps(s))
    // 4: at the foot with others lit, tap the stuck search box, type hun
    await toFoot(s); await sleep(300); const l4 = (await lit(s)).join('+')
    await typeFind(s, 'hun', 'J20-4-tap'); await settle(s)
    out.s4 = { litBefore: l4, y: await Y(), lit: (await lit(s)).join('+'), hunter: await P.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() === 'Hunter' && r.getBoundingClientRect().height > 1); return r ? Math.round(r.getBoundingClientRect().top) : null }), band: (await band(s)).top }
    await shot(s, 'J20-4-hun', null, 'css'); await clearFind(s); await P.evaluate(() => document.activeElement?.blur())
    // 5: mid-list zzqq
    await scrollToY(s, 1400); await typeFind(s, 'zzqq'); const nm = await P.evaluate(() => { const e = document.getElementById('accNoMatch'); if (!e) return null; const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), top: Math.round(r.top), h: Math.round(r.height) } })
    out.s5 = { y: await Y(), noMatch: nm, jumps: jstr(await jumps(s)), lit: (await lit(s)).join('+') }
    await shot(s, 'J20-5-zzqq', null, 'css'); await clearFind(s); await P.evaluate(() => document.activeElement?.blur())
    // 6: mid-list, a held jump, an empty search, one space
    await tapAt(s, JS('people'), null, 0); await settle(s); await sleep(1700); await scrollToY(s, 1400)
    const y6 = await Y(); const l6 = (await lit(s)).join('+'); await tapAt(s, '#accFind', null, 300); const y6b = await Y(); await P.keyboard.type(' '); await sleep(500); const y6c = await Y()
    out.s6 = { y0: y6, afterTap: y6b, afterSpace: y6c, litBefore: l6, litAfter: (await lit(s)).join('+'), rows: await P.evaluate(() => document.querySelectorAll('#page-admin .acc-row[data-person]').length) }
    await clearFind(s); await P.evaluate(() => document.activeElement?.blur())
    // J22: press Incoming, type hun, clear
    await tapAt(s, JS('incoming'), null, 0); await settle(s); await sleep(1700)
    await typeFind(s, 'hun'); const j22a = jstr(await jumps(s)); await shot(s, 'J22-hun', { x: 0, y: 40, w: 402, h: 200 }, 'css')
    await clearFind(s); await P.evaluate(() => document.activeElement?.blur()); const j22b = jstr(await jumps(s)); const ln22 = await line(s)
    await shot(s, 'J22-cleared', null, 'css')
    say('J20', J(out))
    const s1ok = /people:People 59\*/.test(out.s1.after) && /outgoing:Outgoing 1\(grey\)/.test(out.s1.after) && /incoming:Incoming 1\(grey\)/.test(out.s1.after) && /others:Others 1\(grey\)/.test(out.s1.after) && out.s1.moved.every(m => m === '0/0')
    const s2ok = out.s2.every(x => !x.moved && x.litSeq.join() === 'people' && !x.whiteSeq.some(w => w))
    const s3ok = /outgoing:Outgoing 1\*?(?!\(grey)/.test(out.s3[0].jumps) && !/outgoing:Outgoing 1\*?\(grey/.test(out.s3[0].jumps) && !/incoming:Incoming 1\*?\(grey/.test(out.s3[1].jumps) && !/others:Others 1\*?\(grey/.test(out.s3[2].jumps) && !/grey/.test(out.s3cleared)
    const s5ok = out.s5.noMatch && out.s5.noMatch.top > 131 && out.s5.noMatch.top < 874 && (out.s5.jumps.match(/grey/g) || []).length === 4 && !out.s5.lit
    const s6ok = out.s6.afterTap === out.s6.y0 && out.s6.afterSpace === out.s6.y0 && out.s6.litAfter === out.s6.litBefore
    row('J20 P (1-6)', s1ok && s2ok && s3ok && s5ok && s6ok ? 'PASS' : 'FAIL', { ...out, okParts: { s1ok, s2ok, s3ok, s5ok, s6ok } }, ['J20-1-hun.png', 'J20-2-outgoing-tap.png', 'J20-3-cinc.png', 'J20-3-bas.png', 'J20-3-kes.png', 'J20-4-hun.png', 'J20-5-zzqq.png'])
    row('J20 P (4) RECORD', 'RECORD', out.s4, ['J20-4-tap-tap.png', 'J20-4-hun.png'])
    row('J22 P', /incoming:Incoming 1\(grey\)/.test(j22a) && /people:People 59\*/.test(j22a) && !/incoming:Incoming 1\*/.test(j22b) ? 'PASS' : 'FAIL', { withHun: j22a, cleared: j22b, y: ln22.y, heads: heads(ln22) }, ['J22-hun.png', 'J22-cleared.png'])
  }
  // ---------- J23: a Filter tick that empties a group
  {
    const out = {}
    await toTop(s)
    await tapAt(s, '#accFilter', null, 500)
    const pe = await mark(s, '#accFilterPanel button, #accFilterPanel label', '^Personnel$', 'pers'); if (pe) await tapAt(s, pe, 'J23-tick', 500)
    out.panelOpenAfterTick = !!(await boxOf(s, '#accFilterPanel'))
    await tapAt(s, '#accFilter', null, 400)
    out.filterWords = await P.evaluate(() => document.querySelector('#accFilter').textContent.replace(/\s+/g, ' ').trim())
    out.jumps = jstr(await jumps(s)); out.map = compact(await map(s))
    await tapAt(s, JS('incoming'), 'J23-incoming', 0); await settle(s); await sleep(300); const ln = await line(s); out.runToEmpty = { y: ln.y, max: ln.max, head: ln.heads.incoming?.top, white: ln.heads.incoming?.white, lit: (await lit(s)).join('+') }
    await shot(s, 'J23-empty-heads', null, 'css')
    await toTop(s); await typeFind(s, 'zzqq'); out.withSearch = { jumps: jstr(await jumps(s)), map: compact(await map(s)) }; await shot(s, 'J23-search-none', null, 'css')
    await clearFind(s); await P.evaluate(() => document.activeElement?.blur()); out.searchCleared = { jumps: jstr(await jumps(s)), map: compact(await map(s)).slice(0, 300) }
    // the "Showing ... · Clear" line
    const sh = await P.evaluate(() => { const e = document.getElementById('accShowing'); if (!e || e.getBoundingClientRect().height < 1) return null; const b = [...e.querySelectorAll('button, a')].find(b => /Clear/.test(b.textContent)); b?.setAttribute('data-pw', 'shclr'); return e.textContent.replace(/\s+/g, ' ').trim() })
    out.showing = sh
    if (sh) { await bringAndTap(s, '[data-pw="shclr"]', 'J23-showing-clear', 500) }
    out.afterShowingClear = { filterWords: await P.evaluate(() => document.querySelector('#accFilter').textContent.replace(/\s+/g, ' ').trim()), jumps: jstr(await jumps(s)), lit: (await lit(s)).join('+') }
    // the other road: Clear all
    await toTop(s); await tapAt(s, '#accFilter', null, 500); const pe2 = await mark(s, '#accFilterPanel button, #accFilterPanel label', '^Personnel$', 'pers'); if (pe2) await tapAt(s, pe2, null, 400)
    const ca = await mark(s, '#accFilterPanel button', 'Clear all', 'ca'); if (ca) await tapAt(s, ca, 'J23-clear-all', 400)
    out.afterClearAll = { panelOpen: !!(await boxOf(s, '#accFilterPanel')), filterWords: await P.evaluate(() => document.querySelector('#accFilter').textContent.replace(/\s+/g, ' ').trim()), jumps: jstr(await jumps(s)) }
    if (await boxOf(s, '#accFilterPanel')) await tapAt(s, '#accFilter', null, 400)
    say('J23', J(out))
    const ok = out.panelOpenAfterTick && /Filter · 1/.test(out.filterWords) && /outgoing:Outgoing 1/.test(out.jumps) && !/grey/.test(out.jumps) && /GNOMATCH|NOMATCH/.test(out.map) && out.runToEmpty.lit === 'incoming' && /outgoing:Outgoing 1\(grey\)/.test(out.withSearch.jumps) && !/grey/.test(out.searchCleared.jumps) && !/·/.test(out.afterClearAll.filterWords)
    row('J23 P', ok ? 'PASS' : 'FAIL', out, ['J23-tick-tap.png', 'J23-incoming-tap.png', 'J23-empty-heads.png', 'J23-search-none.png', 'J23-showing-clear.png', 'J23-clear-all.png'])
  }
  say('errs', J(s.errs)); row('p-s4 a errors', s.errs.length ? 'FAIL' : 'PASS', s.errs)
  await done(s)
}
if (want('b')) {
  // ---------- J13: less motion
  await fresh('jump142', 'ad2', { reducedMotion: true })
  const out = []
  for (const k of ['people', 'outgoing', 'incoming', 'others']) {
    await scrollToY(s, k === 'people' ? 1400 : 0); await sleep(1700)
    await recStart(s); await tapAt(s, JS(k), `J13-${k}`, 0); await settle(s); await sleep(1700)
    const raw = await recStop(s); const r = recSum(raw)
    const ys = [...new Set(raw.frames.map(x => x[1]))]
    const wf = raw.frames.filter(x => x[3].includes(k)); const colors = [...new Set(raw.frames.map(x => (x[4].split(' ').find(c => c.startsWith(k[0] === 'o' && k === 'others' ? 'x' : k[0])) || '')))]
    out.push({ k, distinctY: ys.length, ys: ys.slice(0, 4), whiteFromMs: wf[0]?.[0] ?? null, whiteToMs: wf.at(-1)?.[0] ?? null, colours: colors.slice(0, 8), litSeq: r.litSeq })
  }
  say('J13', J(out))
  row('J13 P', out.every(x => x.distinctY <= 2 && x.whiteFromMs !== null && x.whiteFromMs < 120 && x.colours.length <= 3) ? 'PASS' : 'FAIL', out, out.map(x => `J13-${x.k}-tap.png`))
  say('errs', J(s.errs)); row('p-s4 b errors', s.errs.length ? 'FAIL' : 'PASS', s.errs)
  await done(s)
}
if (want('c')) {
  // ---------- J05: the short page (Kestrel, cards 149); then J20 step 7 (Saber on 149)
  await fresh('cards', 'ad9')
  const js = await jumps(s); const ln0 = await line(s)
  await shot(s, 'J05-149-top', null, 'css')
  const out = { jumps: jstr(js), max: ln0.max }
  out.lit = []
  for (const at of ['0', 'half', 'full']) { const y = at === '0' ? 0 : at === 'half' ? Math.round(ln0.max / 2) : ln0.max; await scrollToY(s, y); out.lit.push({ at, y: await Y(), lit: (await lit(s)).join('+'), heads: heads(await line(s)) }) }
  out.presses = []
  for (const st of ['top', 'mid', 'foot']) for (const j of js) {
    const y = st === 'top' ? 0 : st === 'mid' ? Math.round(ln0.max / 2) : ln0.max; await scrollToY(s, y); await sleep(1700)
    await recStart(s); await tapAt(s, JS(j.k), null, 0); await settle(s); await sleep(300); const ln = await line(s); await sleep(1400); const r = recSum(await recStop(s))
    out.presses.push(`${st}/${j.k}: y ${y}->${ln.y}/${ln.max} head ${ln.heads[j.k]?.top} line ${ln.line} lit ${r.litSeq.join('>')} white ${r.whiteSeq.filter(Boolean).join('>')}`)
  }
  await shot(s, 'J05-149-last', null, 'css')
  say('J05', J(out))
  row('J05 P', 'RECORD', out, ['J05-149-top.png', 'J05-149-last.png'])
  // J20 step 7: Saber on cards 149
  await toTop(s)
  const so = await P.evaluate(() => !!document.querySelector('#roleBadge'))
  await (async () => { // sign out by the drawer
    await tapAt(s, '#burger', null, 700); const lo = await boxOf(s, '#drawerLogout'); if (lo) await tapAt(s, '#drawerLogout', null, 900)
  })()
  await signIn(s, 'ad'); await go(s, 'admin'); await users(s)
  await (await import('./p-lib.mjs')).pick(s, 149); await go(s, 'admin'); await users(s)
  const head = await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim())
  await typeFind(s, 'bol'); const j7a = jstr(await jumps(s)); const m7a = compact(await map(s)); await shot(s, 'J20-7-bol', null, 'css')
  await clearFind(s); await typeFind(s, 'hun'); const j7b = jstr(await jumps(s)); await shot(s, 'J20-7-hun', { x: 0, y: 40, w: 402, h: 200 }, 'css')
  await clearFind(s)
  row('J20 P (7) Saber 149', head && /People · 9/.test(head) && (j7a.match(/grey/g) || []).length === js.length && /others:[^|]*\*?$/.test(j7b) && !/others:Others 3\(grey\)/.test(j7b) ? 'PASS' : 'FAIL', { head, bol: j7a, bolMap: m7a, hun: j7b }, ['J20-7-bol.png', 'J20-7-hun.png'])
  say('errs', J(s.errs)); row('p-s4 c errors', s.errs.length ? 'FAIL' : 'PASS', s.errs)
  await done(s)
}
dump('s4' + (ONLY ? '-' + ONLY.replace(/,/g, '_') : '') + '.json')
await closeAll()
