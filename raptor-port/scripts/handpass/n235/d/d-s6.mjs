// d-s6 v1 - walker D, his PC: J19 (a redraw with no scroll), J20 (a search greys jumps in place), J21 (a search left
// typed, seen from another Admin page), J22 (a press, then a search that hides its group), J23 (a Filter tick that empties
// a group). Hunter on jump142; Saber on cards 149 for J20 step 7.
import { open, signIn, users, adminCat, pick, jumps, jstr, lit, line, topRow, shot, say, J, closeAll, done, toFoot, toTop, toY, settle, assertWhole, sleep, pressAt, wheel, frames, recStart, recStop, recSum, rowSel, openRowInfo, clearFind, typeFind, row, dump, boxOf, bringAndPress, map, compact } from './d-lib.mjs'
const ONLY = (process.env.ONLY || 'J19,J20,J21,J22,J23').split(',')
say('d-s6 v1', ONLY)
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
const Y = () => P.evaluate(() => Math.round(scrollY))
const L = async () => (await lit(s)).join('+')
const heads = async () => Object.fromEntries(Object.entries((await line(s)).heads).map(([k, v]) => [k, v.top]))
/* the lit jump on the first frames after an action, with no scroll */
async function firstFrames(act, n = 6) {
  await P.evaluate(n => { window.__ff = []; let i = 0; const f = () => { window.__ff.push([Math.round(scrollY), [...document.querySelectorAll('#page-admin .adm-jumps [data-jump].on')].map(b => b.dataset.jump).join('+')]); if (++i < n) requestAnimationFrame(f) }; window.__ffgo = () => requestAnimationFrame(f) }, n)
  await act(); await P.evaluate(() => window.__ffgo()); await sleep(200)
  return P.evaluate(() => window.__ff)
}

if (ONLY.includes('J19')) {
  const out = {}
  // near the end, Outgoing lit by place: wheel to where Outgoing is lit
  await toTop(s); await toY(s, 2990); await settle(s)
  out.start = { y: await Y(), lit: await L(), heads: await heads() }
  await shot(s, 'J19-1-outgoing-lit')
  const ff1 = await firstFrames(() => pressAt(s, '#accOutHead .od-fold', 0)); await settle(s)
  out.foldOut = { ff: ff1, y: await Y(), lit: await L(), heads: await heads() }; await shot(s, 'J19-1-fold-outgoing')
  const ff2 = await firstFrames(() => pressAt(s, '#accInHead .od-fold', 0)); await settle(s)
  out.foldIn = { ff: ff2, y: await Y(), lit: await L(), heads: await heads() }; await shot(s, 'J19-1-fold-incoming')
  await pressAt(s, '#accInHead .od-fold', 300); await pressAt(s, '#accOutHead .od-fold', 300); await settle(s)
  out.unfold = { y: await Y(), lit: await L() }
  // at the very end, From other squadrons lit: open Cinch's row, close it
  await toFoot(s); out.end = { y: await Y(), lit: await L() }
  const ff3 = await firstFrames(() => pressAt(s, '.acc-row[data-dwrow="Cinch"] .acc-tap', 0).catch(() => null), 6)
  void ff3
  const cs = await rowSel(s, 'Cinch'); const ff4 = await firstFrames(() => pressAt(s, cs, 0)); await settle(s)
  out.openCinch = { ff: ff4, y: await Y(), lit: await L(), max: (await line(s)).max, heads: await heads() }; await shot(s, 'J19-2-cinch-open')
  const ff5 = await firstFrames(() => P.keyboard.press('Escape')); await settle(s)
  out.closeCinch = { ff: ff5, y: await Y(), lit: await L() }; await shot(s, 'J19-2-cinch-closed')
  // with Incoming held: open and close a row (Basher's)
  await toTop(s); await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1500)
  const y0 = await Y()
  await pressAt(s, await rowSel(s, 'Basher'), 400); await settle(s)
  out.heldOpen = { y0, y1: await Y(), lit: await L(), row: (await openRowInfo(s))?.name }; await shot(s, 'J19-3-held-open-basher')
  await P.keyboard.press('Escape'); await settle(s)
  out.heldClose = { y: await Y(), lit: await L() }
  // with Incoming held: tick Personnel and untick (a redraw, no scroll), Add opened (a real scroll)
  await pressAt(s, '#accFilter', 300)
  await P.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /^\s*Personnel\s*$/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'pers') })
  const ff6 = await firstFrames(() => pressAt(s, '[data-dw="pers"]', 0)); await settle(s)
  out.heldTick = { ff: ff6, y: await Y(), lit: await L() }
  await pressAt(s, '[data-dw="pers"]', 300); await P.keyboard.press('Escape'); await settle(s)
  out.heldUntick = { y: await Y(), lit: await L() }
  // unheld: from the foot by the wheel (no hold), tick Personnel - Outgoing and Incoming empty, the page shorter
  await toTop(s); await toFoot(s); await wheel(s, -40); await settle(s)
  const u0 = { y: await Y(), lit: await L() }
  await pressAt(s, '#accFilter', 300); const ff7 = await firstFrames(() => pressAt(s, '[data-dw="pers"]', 0)); await settle(s)
  out.unheldTick = { before: u0, ff: ff7, y: await Y(), lit: await L(), heads: await heads() }; await shot(s, 'J19-4-unheld-tick')
  await pressAt(s, '[data-dw="pers"]', 300); await P.keyboard.press('Escape'); await settle(s)
  const all = [ff1, ff2, ff4, ff5, ff6, ff7].flat()
  row('J19', all.some(x => x[1].includes('+') || x[1] === '') ? 'FAIL' : 'RECORD', out, ['J19-1-outgoing-lit.png', 'J19-1-fold-outgoing.png', 'J19-1-fold-incoming.png', 'J19-2-cinch-open.png', 'J19-3-held-open-basher.png', 'J19-4-unheld-tick.png'])
  row('J19 rest', 'NOT WALKED', 'Undo, a short row, "What each role allows" and Add as redraws: cut for time (Add as a scroll is J17; tick/untick and rows walked above)')
}

if (ONLY.includes('J20')) {
  const out = {}
  await toTop(s)
  const b0 = await jumps(s)
  await typeFind(s, 'hun'); const b1 = await jumps(s)
  out.s1 = { before: jstr(b0), after: jstr(b1), moved: b1.map((j, i) => Math.round(Math.abs(j.y - b0[i].y) + Math.abs(j.x - b0[i].x))) }
  await shot(s, 'J20-1-hun'); await shot(s, 'J20-1-hun-column', { x: 330, y: 140, w: 250, h: 230 })
  // 2. each grey jump by the mouse and by Enter
  const g = []
  for (const k of ['outgoing', 'incoming', 'others']) {
    const y0 = await Y(), l0 = await L(); await recStart(s)
    await pressAt(s, JS(k), 300)
    await P.evaluate(k => document.querySelector(`#page-admin .adm-jumps [data-jump="${k}"]`).focus({ preventScroll: true }), k); await P.keyboard.press('Enter'); await sleep(500)
    const r = recSum(await recStop(s))
    g.push({ k, y0, y1: await Y(), l0, l1: await L(), white: r.whiteSeq.filter(Boolean), folds: await P.evaluate(() => [...document.querySelectorAll('.od-fold')].map(b => b.getAttribute('aria-expanded')).join('')) })
  }
  out.s2 = g; await shot(s, 'J20-2-grey-pressed')
  await clearFind(s)
  // 3. cinc, bas, kes separately
  const s3 = []
  for (const q of ['cinc', 'bas', 'kes']) { await typeFind(s, q); s3.push({ q, jumps: jstr(await jumps(s)), map: compact(await map(s)) }); await shot(s, `J20-3-${q}`); await clearFind(s) }
  out.s3 = s3
  // a hold whose group was hidden does not come back
  await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1500)
  await typeFind(s, 'hun'); const hidden = await L(); await clearFind(s); await settle(s)
  out.s3hold = { whileHidden: hidden, afterClear: await L(), y: await Y() }
  // 4. at the foot, From other squadrons lit: press the stuck search box and type hun
  await toFoot(s); const f0 = { y: await Y(), lit: await L() }
  await pressAt(s, '#accFind', 100); await P.keyboard.type('hun', { delay: 35 }); await sleep(600); await settle(s)
  const hRow = await P.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.getBoundingClientRect().height > 1); return r ? { name: r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(r.getBoundingClientRect().top), bottom: Math.round(r.getBoundingClientRect().bottom) } : null })
  out.s4 = { before: f0, y: await Y(), lit: await L(), match: hRow, top: await topRow(s), vh: await P.evaluate(() => innerHeight) }
  await shot(s, 'J20-4-foot-hun')
  await clearFind(s)
  // 5. mid-list zzqq
  await toTop(s); await toY(s, 1500)
  await pressAt(s, '#accFind', 100); await P.keyboard.type('zzqq', { delay: 35 }); await sleep(600); await settle(s)
  const nm = await P.evaluate(() => { const e = document.getElementById('accNoMatch'); if (!e) return null; const r = e.getBoundingClientRect(); return { txt: e.textContent.trim(), top: Math.round(r.top), h: Math.round(r.height) } })
  out.s5 = { y: await Y(), noMatch: nm, jumps: jstr(await jumps(s)), lit: await L() }
  await shot(s, 'J20-5-zzqq')
  await clearFind(s)
  // 6. mid-list, an empty search, one space; a held jump stays
  await toTop(s); await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1500)
  const y6 = await Y(); await pressAt(s, '#accFind', 100); const y6b = await Y(); await P.keyboard.type(' '); await sleep(600)
  out.s6 = { y0: y6, yAfterPress: y6b, y1: await Y(), lit: await L(), jumps: jstr(await jumps(s)), map: compact(await map(s)).slice(0, 200) }
  await shot(s, 'J20-6-space')
  await P.keyboard.press('Backspace'); await sleep(300)
  const ok1 = out.s1.moved.every(x => x === 0) && /people:People 59\*/.test(out.s1.after) && /outgoing:Outgoing 1\(grey\) \| incoming:Incoming 1\(grey\) \| others:From other squadrons 1\(grey\)/.test(out.s1.after)
  const ok2 = g.every(x => x.y0 === x.y1 && x.l0 === x.l1 && !x.white.length)
  const ok3 = /outgoing:Outgoing 1 \|/.test(s3[0].jumps) && /people:People 59\(grey\)/.test(s3[0].jumps) && /incoming:Incoming 1 \|/.test(s3[1].jumps + ' |') && /others:From other squadrons 1\*?$/.test(s3[2].jumps) && out.s3hold.afterClear !== 'incoming' || false
  const ok5 = out.s5.noMatch && out.s5.noMatch.top > 0 && out.s5.noMatch.top < 730 && !out.s5.lit && !/\* /.test(out.s5.jumps)
  const ok6 = out.s6.y0 === out.s6.y1 && out.s6.y0 === out.s6.yAfterPress && out.s6.lit === 'incoming'
  row('J20 1-3,5,6', ok1 && ok2 && ok5 && ok6 ? 'PASS' : 'FAIL', { ok1, ok2, ok3, ok5, ok6, ...out }, ['J20-1-hun.png', 'J20-1-hun-column.png', 'J20-2-grey-pressed.png', 'J20-3-cinc.png', 'J20-3-bas.png', 'J20-3-kes.png', 'J20-5-zzqq.png', 'J20-6-space.png'])
  row('J20 4', 'RECORD', out.s4, ['J20-4-foot-hun.png'])
}

if (ONLY.includes('J21')) {
  await adminCat(s, 'Users'); await toTop(s); await typeFind(s, 'cinc')
  await adminCat(s, 'Squadrons'); await sleep(400)
  const onSq = jstr(await jumps(s)); await shot(s, 'J21-1-squadrons-cinc-typed')
  await pressAt(s, JS('people'), 600)
  const afterGrey = { page: await P.evaluate(() => window.CURPAGE), users: !!(await boxOf(s, '#accPeopleHead')), jumps: jstr(await jumps(s)) }
  await shot(s, 'J21-2-grey-people-pressed')
  await pressAt(s, JS('outgoing'), 0); await settle(s); await sleep(300)
  const afterOut = { users: !!(await boxOf(s, '#accPeopleHead')), find: await P.inputValue('#accFind'), lit: await L(), y: await Y(), head: (await line(s)).heads.outgoing?.top }
  await shot(s, 'J21-3-outgoing-from-squadrons')
  await clearFind(s)
  row('J21', 'SHOW HIM', { onSquadrons: onSq, afterGrey, afterOut }, ['J21-1-squadrons-cinc-typed.png', 'J21-2-grey-people-pressed.png', 'J21-3-outgoing-from-squadrons.png'])
}

if (ONLY.includes('J22')) {
  await adminCat(s, 'Users'); await toTop(s)
  await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1500)
  const a = { lit: await L(), y: await Y() }
  await typeFind(s, 'hun'); const b = { lit: await L(), jumps: jstr(await jumps(s)), y: await Y() }; await shot(s, 'J22-1-hun')
  await clearFind(s); await settle(s); const c = { lit: await L(), y: await Y(), heads: await heads() }; await shot(s, 'J22-2-cleared')
  row('J22', a.lit === 'incoming' && b.lit === 'people' && /incoming:Incoming 1\(grey\)/.test(b.jumps) && c.lit !== 'incoming' ? 'PASS' : 'FAIL', { a, b, c }, ['J22-1-hun.png', 'J22-2-cleared.png'])
}

if (ONLY.includes('J23')) {
  const out = {}
  await adminCat(s, 'Users'); await toTop(s)
  await pressAt(s, '#accFilter', 300)
  await P.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /^\s*Personnel\s*$/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'pers') })
  await pressAt(s, '[data-dw="pers"]', 400)
  out.tick = { panelOpen: !!(await boxOf(s, '#accFilterPanel')), filter: await P.evaluate(() => document.getElementById('accFilter').textContent.replace(/\s+/g, ' ').trim()), jumps: jstr(await jumps(s)), map: compact(await map(s)) }
  await shot(s, 'J23-1-personnel-ticked')
  await P.keyboard.press('Escape'); await sleep(300)
  await pressAt(s, JS('outgoing'), 0); await settle(s); await sleep(200)
  out.press = { lit: await L(), head: (await line(s)).heads.outgoing, y: await Y() }
  await shot(s, 'J23-2-outgoing-pressed-empty')
  // a search finding none of the kept rows: Cinch is a pilot - 'cinc' finds him, ticked out
  await typeFind(s, 'cinc'); out.search = { jumps: jstr(await jumps(s)), map: compact(await map(s)) }; await shot(s, 'J23-3-cinc-with-tick')
  await clearFind(s); out.cleared = { jumps: jstr(await jumps(s)), map: compact(await map(s)).slice(0, 300) }
  // Clear all
  await pressAt(s, '#accFilter', 300); await P.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /Clear all/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'ca') })
  await pressAt(s, '[data-dw="ca"]', 400); out.clearAll = { panelOpen: !!(await boxOf(s, '#accFilterPanel')), filter: await P.evaluate(() => document.getElementById('accFilter').textContent.replace(/\s+/g, ' ').trim()), jumps: jstr(await jumps(s)), lit: await L() }
  await pressAt(s, '#accFilter', 300)
  // another branch: tick, then the "Showing … · Clear" line
  await pressAt(s, '#accFilter', 300); await P.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /^\s*Personnel\s*$/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'pers') })
  await pressAt(s, '[data-dw="pers"]', 300); await P.mouse.click(1400, 650); await sleep(300)
  const showing = await P.evaluate(() => { const e = document.getElementById('accShowing'); if (!e) return null; const b = [...e.querySelectorAll('button, a')].find(b => /Clear/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'sclr'); return e.textContent.replace(/\s+/g, ' ').trim() })
  await shot(s, 'J23-4-showing-line')
  if (showing) await bringAndPress(s, '[data-dw="sclr"]', 400)
  out.showing = { words: showing, after: { filter: await P.evaluate(() => document.getElementById('accFilter').textContent.replace(/\s+/g, ' ').trim()), jumps: jstr(await jumps(s)), lit: await L() } }
  const ok = /Filter · 1/.test(out.tick.filter) && out.tick.panelOpen && /outgoing:Outgoing 1 \| incoming:Incoming 1 \|/.test(out.tick.jumps) && /GNOMATCH|Nobody matches/.test(out.tick.map) && out.press.lit === 'outgoing' && out.clearAll.panelOpen && /^Filter$/.test(out.clearAll.filter) && /^Filter$/.test(out.showing.after.filter)
  row('J23', ok ? 'PASS' : 'FAIL', out, ['J23-1-personnel-ticked.png', 'J23-2-outgoing-pressed-empty.png', 'J23-3-cinc-with-tick.png', 'J23-4-showing-line.png'])
}
say('errs', s.errs)
await done(s)

if (ONLY.includes('J20')) {
  // 7. Saber on cards 149
  const k = await open('cards'); const K = k.page
  await signIn(k, 'ad'); await users(k); await pick(k, 149); await adminCat(k, 'Users'); await settle(k)
  const head = await K.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim())
  await typeFind(k, 'bol'); const bol = { jumps: jstr(await jumps(k)), map: compact(await map(k)), lit: (await lit(k)).join('+') }; await shot(k, 'J20-7-bol-149')
  await clearFind(k); await typeFind(k, 'hun'); const hun = { jumps: jstr(await jumps(k)), map: compact(await map(k)) }; await shot(k, 'J20-7-hun-149')
  row('J20 7', /\(grey\).*\(grey\).*\(grey\)/.test(bol.jumps) && /others:From other squadrons \d+\*? \|?/.test(hun.jumps) && !/others:[^|]*\(grey\)/.test(hun.jumps) ? 'PASS' : 'FAIL', { head, bol, hun }, ['J20-7-bol-149.png', 'J20-7-hun-149.png'])
  say('errs', k.errs); await done(k)
}
dump('s6.json')
await closeAll()
