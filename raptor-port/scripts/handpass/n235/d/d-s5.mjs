// d-s5 v1 - walker D, his PC, Hunter on jump142: J11 (a folded group reached by its jump), J12 (a row open and changed,
// then every jump), J14 (a jump pressed from another Admin page), J16 (the keys and the pointer), J17 (the Add form
// open while jumping). Presses at each part's own place; the search emptied by the keys.
import { open, signIn, users, adminCat, go, pick, jumps, jstr, lit, line, topRow, shot, say, J, closeAll, done, toFoot, toTop, toY, settle, assertWhole, sleep, pressAt, wheel, frames, recStart, recStop, recSum, rowSel, openRowInfo, clearFind, typeFind, row, dump, boxOf, bringAndPress, noteNow, compact, map } from './d-lib.mjs'
const ONLY = (process.env.ONLY || 'J11,J12,J14,J16,J17').split(',')
say('d-s5 v1', ONLY)
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
const Y = () => P.evaluate(() => Math.round(scrollY))
const L = async () => (await lit(s)).join('+')
const fold = id => P.evaluate(id => { const b = document.querySelector(`#${id} .od-fold`); return b ? { words: b.textContent.replace(/\s+/g, ' ').trim(), open: b.getAttribute('aria-expanded') } : null }, id)
const jbox = k => boxOf(s, JS(k))
const focusInfo = () => P.evaluate(() => { const a = document.activeElement; if (!a) return null; const r = a.getBoundingClientRect(); const c = getComputedStyle(a); return { id: a.id, cls: String(a.className).slice(0, 40), txt: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30), inHead: a.closest('[id$="Head"]')?.id || null, outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, shadow: c.boxShadow.slice(0, 60), top: Math.round(r.top) } })

if (ONLY.includes('J11')) {
  const out = {}
  // fold Outgoing by its heading at the foot
  await toFoot(s)
  await pressAt(s, '#accOutHead .od-fold', 500)
  out.folded = { head: await fold('accOutHead'), jumps: jstr(await jumps(s)) }
  await shot(s, 'J11-1-outgoing-folded')
  await toTop(s)
  const b0 = await jbox('outgoing')
  await pressAt(s, JS('outgoing'), 0); await frames(s, 1); const b1 = await jbox('outgoing')
  await settle(s); const b2 = await jbox('outgoing')
  out.pressed = { head: await fold('accOutHead'), lit: await L(), line: (await line(s)).heads.outgoing, boxes: [b0, b1, b2].map(b => b && [Math.round(b.x), Math.round(b.y)]) }
  await shot(s, 'J11-2-outgoing-opened-by-jump')
  await sleep(1600); await pressAt(s, JS('outgoing'), 0); await settle(s)
  out.again = { head: await fold('accOutHead'), lit: await L() }
  // From other squadrons folded; its jump opens it; View only stays folded
  await toFoot(s); await pressAt(s, '#accOtherHead .od-fold', 500)
  out.otherFolded = await fold('accOtherHead'); await toTop(s)
  const c0 = await jbox('others'); await pressAt(s, JS('others'), 0); await frames(s, 1); const c1 = await jbox('others'); await settle(s); const c2 = await jbox('others')
  out.others = { head: await fold('accOtherHead'), view: await P.evaluate(() => { const b = document.getElementById('accViewToggle'); return b ? b.textContent.replace(/\s+/g, ' ').trim() + '|' + b.getAttribute('aria-expanded') : null }), lit: await L(), boxes: [c0, c1, c2].map(b => b && [Math.round(b.x), Math.round(b.y)]) }
  await shot(s, 'J11-3-others-opened-by-jump')
  // cinc typed, Outgoing folded during the search, its jump pressed; then the search cleared
  await toTop(s); await typeFind(s, 'cinc')
  await pressAt(s, '#accOutHead .od-fold', 500); out.cincFolded = await fold('accOutHead'); await shot(s, 'J11-4-cinc-folded')
  await pressAt(s, JS('outgoing'), 0); await settle(s); out.cincJump = { head: await fold('accOutHead'), lit: await L() }; await shot(s, 'J11-4-cinc-jumped')
  await clearFind(s); await settle(s); out.cincCleared = { head: await fold('accOutHead'), lit: await L() }; await shot(s, 'J11-4-cleared')
  // leave Admin and return; pick a squadron and back - folds read after (Outgoing folded first by the heading, opened by the jump)
  await toFoot(s); await pressAt(s, '#accOutHead .od-fold', 400); await toTop(s); await pressAt(s, JS('outgoing'), 0); await settle(s)
  await go(s, 'viewsched'); await sleep(500); await users(s)
  out.afterLeave = { out: await fold('accOutHead'), other: await fold('accOtherHead') }
  await pick(s, 149); await sleep(500); await pick(s, 142); await sleep(400); if (await P.evaluate(() => window.CURPAGE) !== 'admin') await users(s); else { await adminCat(s, 'Users') }
  out.afterPick = { out: await fold('accOutHead'), other: await fold('accOtherHead'), page: await P.evaluate(() => window.CURPAGE) }
  await shot(s, 'J11-5-after-pick')
  // the heading itself pressed near the foot: what moves
  await toFoot(s); const y0 = await Y(); const h0 = await boxOf(s, '#accOutHead .od-fold')
  await pressAt(s, '#accOutHead .od-fold', 0); await frames(s, 2); const h1 = await boxOf(s, '#accOutHead .od-fold'); await settle(s)
  out.headPress = { y0, y1: await Y(), headY: [h0?.y, h1?.y].map(Math.round), now: await fold('accOutHead') }
  await pressAt(s, '#accOutHead .od-fold', 400)
  const moved = [...out.pressed.boxes, ...out.others.boxes].map(b => J(b))
  const ok = /▸/.test(out.folded.head.words) && /Outgoing 1/.test(out.folded.jumps) && out.pressed.head.open === 'true' && out.again.head.open === 'true' && out.others.head.open === 'true' && /false/.test(out.others.view || '') && out.cincJump.head.open === 'true' && new Set(out.pressed.boxes.map(J)).size === 1 && new Set(out.others.boxes.map(J)).size === 1
  row('J11', ok ? 'PASS' : 'FAIL', out, ['J11-1-outgoing-folded.png', 'J11-2-outgoing-opened-by-jump.png', 'J11-3-others-opened-by-jump.png', 'J11-4-cinc-jumped.png'])
  row('J11 SHOW HIM / RECORD', 'SHOW HIM', { cincCleared: out.cincCleared, afterLeave: out.afterLeave, afterPick: out.afterPick, headPressNearFoot: out.headPress }, ['J11-4-cleared.png', 'J11-5-after-pick.png'])
}

if (ONLY.includes('J12')) {
  await toTop(s)
  const undo0 = await P.evaluate(() => { const b = document.getElementById('undoBtn'); return { dis: b.disabled, title: b.title } })
  await toY(s, 1500)
  const sel = await rowSel(s, 'Outlaw'); await bringAndPress(s, sel, 600)
  // type into the sign-in box at the caret, then pick View on 149
  const inp = await P.evaluate(() => { const i = [...document.querySelectorAll('#page-admin .acc-edit input')].find(i => i.getBoundingClientRect().width > 1); if (!i) return null; i.setAttribute('data-dw', 'si'); return i.value })
  await bringAndPress(s, '[data-dw="si"]', 200); await P.keyboard.press('End'); await P.keyboard.type('zz'); await P.keyboard.press('ArrowLeft')
  await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="view"]', 300)
  const before = await openRowInfo(s); const caret0 = await P.evaluate(() => { const i = document.querySelector('[data-dw="si"]'); return i ? [i.value, i.selectionStart, i.selectionEnd] : null })
  await shot(s, 'J12-1-row-changed')
  const per = []
  for (const k of ['people', 'outgoing', 'incoming', 'others']) {
    await pressAt(s, JS(k), 0); await settle(s); await sleep(1700)
    await wheel(s, -300); await settle(s)
    const o = await openRowInfo(s)
    per.push({ k, open: o?.name, vals: o?.vals, pressed: o?.pressed, note: await noteNow(s) })
  }
  await shot(s, 'J12-2-after-jumps')
  // back to the row
  await bringAndPress(s, '[data-dw="si"]', 0).catch(() => null)
  const after = await openRowInfo(s); const caret1 = await P.evaluate(() => { const i = document.querySelector('[data-dw="si"]'); return i ? [i.value, i.selectionStart, i.selectionEnd] : null })
  const undo1 = await P.evaluate(() => { const b = document.getElementById('undoBtn'); return { dis: b.disabled, title: b.title } })
  await shot(s, 'J12-3-row-back')
  // the open row under Outgoing while Outgoing is pressed
  await P.keyboard.press('Escape'); await sleep(300); if (await openRowInfo(s)) { await P.keyboard.press('Escape'); await sleep(300) }
  const still = await openRowInfo(s)
  await toFoot(s); await pressAt(s, await rowSel(s, 'Cinch'), 600); await toTop(s)
  await pressAt(s, JS('outgoing'), 0); await settle(s)
  const L2 = await line(s); const cin = await openRowInfo(s)
  await shot(s, 'J12-4-cinch-open-outgoing')
  const same = J(before?.vals) === J(after?.vals) && J(before?.pressed) === J(after?.pressed) && per.every(x => x.open === 'Outlaw' && J(x.vals) === J(before.vals))
  row('J12', same && J(undo0) === J(undo1) ? 'PASS' : 'FAIL', { before: { vals: before?.vals, pressed: before?.pressed, caret0 }, per, after: { vals: after?.vals, pressed: after?.pressed, caret1 }, undo0, undo1, escapeClosed: !still }, ['J12-1-row-changed.png', 'J12-2-after-jumps.png', 'J12-3-row-back.png'])
  row('J12 Outgoing open row', 'RECORD', { head: L2.heads.outgoing, line: L2.line, y: L2.y, max: L2.max, rowTop: cin?.top, rowBottom: cin?.bottom, vh: L2.vh }, ['J12-4-cinch-open-outgoing.png'])
  row('J12 Undo / Saber short rows', 'NOT WALKED', 'the throwaway Undo branch and Saber\'s 149 short rows - cut for time (P walks J12 on the phone)')
  await P.keyboard.press('Escape'); await sleep(300)
}

if (ONLY.includes('J14')) {
  const out = []
  for (const cat of ['Squadrons', 'Squadron config', 'Data']) {
    await adminCat(s, 'Users'); await toTop(s)
    await adminCat(s, cat); await sleep(400)
    const js0 = jstr(await jumps(s)); await shot(s, `J14-on-${cat.replace(/ /g, '')}`)
    await recStart(s)
    await pressAt(s, JS('incoming'), 0); await sleep(300); await settle(s); await sleep(400)
    const r = recSum(await recStop(s))
    const L1 = await line(s)
    out.push({ cat, js0, page: await P.evaluate(() => window.CURPAGE), users: !!(await boxOf(s, '#accPeopleHead')), lit: await L(), white: r.whiteSeq, head: L1.heads.incoming?.top, y: L1.y, max: L1.max })
    await shot(s, `J14-from-${cat.replace(/ /g, '')}`)
  }
  // a grey jump from another page: cinc typed on Users, then Squadrons, then grey People
  await adminCat(s, 'Users'); await typeFind(s, 'cinc'); await adminCat(s, 'Squadrons'); await sleep(300)
  const g0 = jstr(await jumps(s)); await pressAt(s, JS('people'), 600)
  const grey = { jumps: g0, pageAfter: await P.evaluate(() => (document.querySelector('#page-admin .adm-cat.on, #page-admin .adm-cat[aria-current]')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 20)), users: !!(await boxOf(s, '#accPeopleHead')) }
  await shot(s, 'J14-grey-people-from-squadrons')
  await adminCat(s, 'Users'); await clearFind(s)
  // from Data with Users left at its foot, press People
  await toFoot(s); await adminCat(s, 'Data'); await sleep(300); await pressAt(s, JS('people'), 0); await settle(s)
  const fromData = await line(s); await shot(s, 'J14-people-from-data')
  // (a) a row changed, Squadrons, then Outgoing - beside the same by the Users entry
  const sideBy = []
  for (const how of ['jump', 'entry']) {
    await adminCat(s, 'Users'); await toTop(s); await toY(s, 1500)
    await bringAndPress(s, await rowSel(s, 'Outlaw'), 500)
    await P.evaluate(() => { const i = [...document.querySelectorAll('#page-admin .acc-edit input')].find(i => i.getBoundingClientRect().width > 1); if (i) i.setAttribute('data-dw', 'si') })
    await bringAndPress(s, '[data-dw="si"]', 150); await P.keyboard.press('End'); await P.keyboard.type('qq')
    const b = await openRowInfo(s)
    await adminCat(s, 'Squadrons'); await sleep(300)
    if (how === 'jump') { await pressAt(s, JS('outgoing'), 0); await settle(s) } else { await adminCat(s, 'Users'); await settle(s) }
    const a = await openRowInfo(s)
    sideBy.push({ how, before: b?.vals, after: a ? { name: a.name, vals: a.vals } : null, note: await noteNow(s) })
    await shot(s, `J14-a-${how}`)
    if (a) { await P.keyboard.press('Escape'); await sleep(300) }
  }
  row('J14', out.every(x => x.users && x.lit === 'incoming' && x.white.includes('incoming')) && !grey.users ? 'PASS' : 'FAIL', { out, grey }, ['J14-from-Squadrons.png', 'J14-from-Squadronconfig.png', 'J14-from-Data.png', 'J14-grey-people-from-squadrons.png'])
  row('J14 from Data at the foot', 'RECORD', { head: fromData.heads.people, line: fromData.line, y: fromData.y, lit: await L() }, ['J14-people-from-data.png'])
  row('J14 (a)', J(sideBy[0].after) === J(sideBy[1].after) ? 'PASS' : 'RECORD', sideBy, ['J14-a-jump.png', 'J14-a-entry.png'])
  row('J14 (b)', 'NOT WALKED', 'Saber\'s "+ New squadron" typed then a jump: cut for time')
}

if (ONLY.includes('J16')) {
  const out = {}
  await adminCat(s, 'Users'); await toTop(s)
  // the keys from the search box backwards into the column: the jumps' order and rings
  await P.evaluate(() => document.querySelector('#page-admin .adm-jumps [data-jump="people"]').focus())
  const stops = []
  for (let i = 0; i < 4; i++) { const f = await focusInfo(); stops.push(f); await shot(s, `J16-1-tab-${i}`, { x: 330, y: 200, w: 250, h: 180 }); await P.keyboard.press('Tab'); await sleep(120) }
  out.tabStops = stops
  // fold Outgoing; Enter on its jump
  await toFoot(s); await pressAt(s, '#accOutHead .od-fold', 400); await toTop(s)
  await P.evaluate(() => document.querySelector('#page-admin .adm-jumps [data-jump="outgoing"]').focus({ preventScroll: true }))
  await P.keyboard.press('Enter'); await settle(s); await sleep(300)
  out.enterFolded = { fold: await fold('accOutHead'), focus: await focusInfo(), lit: await L(), y: await Y() }
  await shot(s, 'J16-2-enter-outgoing')
  await P.keyboard.press('Tab'); await sleep(150); out.enterNextTab = await focusInfo()
  // Space on Incoming (folded first)
  await pressAt(s, '#accInHead .od-fold', 400); await toTop(s)
  await P.evaluate(() => document.querySelector('#page-admin .adm-jumps [data-jump="incoming"]').focus({ preventScroll: true }))
  await P.keyboard.press('Space'); await settle(s); await sleep(300)
  out.spaceFolded = { fold: await fold('accInHead'), focus: await focusInfo(), lit: await L() }
  await shot(s, 'J16-3-space-incoming')
  // People by Space
  await P.evaluate(() => document.querySelector('#page-admin .adm-jumps [data-jump="people"]').focus({ preventScroll: true }))
  await P.keyboard.press('Space'); await settle(s); await sleep(200)
  out.spacePeople = await focusInfo()
  await shot(s, 'J16-4-space-people', { x: 600, y: 60, w: 900, h: 140 })
  // the mouse on Incoming, then Space, Space
  await toTop(s); await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1600)
  const m0 = { y: await Y(), focus: await focusInfo(), folds: [await fold('accOutHead'), await fold('accInHead'), await fold('accOtherHead')].map(f => f?.open) }
  await P.keyboard.press('Space'); await settle(s); const m1 = { y: await Y(), focus: await focusInfo(), folds: [await fold('accOutHead'), await fold('accInHead'), await fold('accOtherHead')].map(f => f?.open), lit: await L() }
  await P.keyboard.press('Space'); await settle(s); const m2 = { y: await Y(), focus: await focusInfo(), folds: [await fold('accOutHead'), await fold('accInHead'), await fold('accOtherHead')].map(f => f?.open), lit: await L() }
  out.mouseThenSpace = [m0, m1, m2]
  await shot(s, 'J16-5-mouse-then-space')
  // from the middle: the mouse on Incoming, Space twice (the page has room to move only upward at the end - so also from the top on People)
  await toTop(s); await pressAt(s, JS('people'), 0); await settle(s); await sleep(1600)
  const p0 = { y: await Y(), focus: await focusInfo() }; await P.keyboard.press('Space'); await settle(s); const p1 = { y: await Y(), folds: [await fold('accOutHead'), await fold('accInHead'), await fold('accOtherHead')].map(f => f?.open), focus: await focusInfo() }
  await P.keyboard.press('Space'); await settle(s); const p2 = { y: await Y(), focus: await focusInfo() }
  out.mousePeopleThenSpace = [p0, p1, p2]
  // grey jumps with hun typed: still reached by Tab
  await toTop(s); await typeFind(s, 'hun')
  await P.evaluate(() => document.querySelector('#page-admin .adm-jumps [data-jump="people"]').focus({ preventScroll: true }))
  const g = []; for (let i = 0; i < 4; i++) { g.push(await focusInfo()); await P.keyboard.press('Tab'); await sleep(100) }
  out.greyTab = g
  await P.evaluate(() => document.querySelector('#page-admin .adm-jumps [data-jump="incoming"]').focus({ preventScroll: true })); const yb = await Y(); await P.keyboard.press('Enter'); await sleep(500)
  out.greyEnter = { y0: yb, y1: await Y(), lit: await L() }
  await shot(s, 'J16-6-grey-focus', { x: 330, y: 200, w: 250, h: 180 })
  await clearFind(s)
  const foldsAfterSpace = [...m1.folds, ...m2.folds, ...p1.folds]
  const ok = out.enterFolded.fold.open === 'true' && /accOutHead/.test(out.enterFolded.focus.inHead || '') && out.spaceFolded.fold.open === 'true' && !foldsAfterSpace.includes('false') && m1.focus?.inHead == null
  row('J16', ok ? 'PASS' : 'FAIL', out, ['J16-1-tab-0.png', 'J16-2-enter-outgoing.png', 'J16-3-space-incoming.png', 'J16-5-mouse-then-space.png'])
  row('J16 SHOW HIM', 'SHOW HIM', { peopleSpaceFocus: out.spacePeople, greyTab: out.greyTab.map(x => x.txt), greyEnter: out.greyEnter }, ['J16-4-space-people.png', 'J16-6-grey-focus.png'])
  // unfold the two groups the keys left folded, if any
  for (const id of ['accOutHead', 'accInHead']) if ((await fold(id))?.open === 'false') { await toFoot(s); await pressAt(s, `#${id} .od-fold`, 300) }
}

if (ONLY.includes('J17')) {
  const out = {}
  await adminCat(s, 'Users'); await toTop(s)
  await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1500); await toY(s, 1500)
  // after a wheel the hold ended by itself: press Incoming again from mid-list to hold it
  await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1500)
  const h = { y: await Y(), lit: await L() }
  await pressAt(s, '#accAddOpen', 0); await frames(s, 2); await shot(s, 'J17-1-add-press'); await settle(s)
  out.addFromHeld = { held: h, y: await Y(), lit: await L(), formTop: (await boxOf(s, '#accAddBlock'))?.y, topRowB: (await topRow(s)).top?.b }
  await shot(s, 'J17-1-add-open')
  const cx = await P.evaluate(() => { const b = [...document.querySelectorAll('#accAddBlock button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (b) b.setAttribute('data-dw', 'acx'); return !!b })
  await pressAt(s, '[data-dw="acx"]', 400); out.cancel = { y: await Y(), lit: await L() }
  // open, type a Walk man, leave unsaved
  await pressAt(s, '#accAddOpen', 0); await settle(s)
  await P.keyboard.type('Walkjump', { delay: 25 })
  const ids = await P.evaluate(() => [...document.querySelectorAll('#accAddBlock input, #accAddBlock select, #accAddBlock button')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.tagName) + '|' + (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30)))
  out.formParts = ids
  // a sign-in typed and cleared: Role appears and goes
  const si = await P.evaluate(() => { const i = [...document.querySelectorAll('#accAddBlock input')].find(i => /blank if/.test(i.placeholder || '')); if (i) i.setAttribute('data-dw', 'asi'); return !!i })
  const roleShown = () => P.evaluate(() => [...document.querySelectorAll('#accAddBlock select, #accAddBlock label')].filter(e => e.getBoundingClientRect().width > 1).some(e => /Role|Member/.test(e.textContent || '') && !/Pick/.test(e.textContent)))
  const r0 = await roleShown()
  if (si) { await pressAt(s, '[data-dw="asi"]', 150); await P.keyboard.type('wkjump@mail'); await sleep(300) }
  const r1 = await roleShown(); await shot(s, 'J17-2-signin-typed')
  if (si) { await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(300) }
  const r2 = await roleShown()
  out.role = { before: r0, typed: r1, cleared: r2 }
  // Personnel then Pilot: CAT follows
  const kindSel = await P.evaluate(() => { const s = [...document.querySelectorAll('#accAddBlock select')].find(s => [...s.options].some(o => /Personnel/.test(o.text))); if (s) s.setAttribute('data-dw', 'kind'); return !!s })
  const catShown = () => P.evaluate(() => [...document.querySelectorAll('#accAddBlock select')].filter(e => e.getBoundingClientRect().width > 1).map(s => [...s.options].map(o => o.text).slice(0, 3).join('/') + (s.disabled ? '(off)' : '')))
  if (kindSel) { await P.selectOption('[data-dw="kind"]', { label: 'Personnel' }).catch(async () => { const o = await P.evaluate(() => [...document.querySelector('[data-dw="kind"]').options].map(o => o.text)); say('kind options', o) }); await sleep(300) }
  const c1 = await catShown(); await shot(s, 'J17-3-personnel')
  if (kindSel) { const lab = await P.evaluate(() => [...document.querySelector('[data-dw="kind"]').options].map(o => o.text).find(t => /^Pilot/.test(t))); await P.selectOption('[data-dw="kind"]', { label: lab }); await sleep(300) }
  const c2 = await catShown()
  out.cat = { personnel: c1, pilot: c2 }
  // each jump with Add open
  const per = []
  for (const k of ['people', 'outgoing', 'incoming', 'others']) {
    await pressAt(s, JS(k), 0); await frames(s, 1); await shot(s, `J17-4-jump-${k}-first`); await settle(s)
    const tr = await topRow(s)
    per.push({ k, formOpen: !!(await boxOf(s, '#accAddBlock')), lit: await L(), head: (await line(s)).heads[k]?.top, line: (await line(s)).line, top: tr.top, find: tr.find, filter: tr.filter, add: tr.add, people: await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim()) })
    await sleep(1500)
  }
  out.jumps = per
  await toTop(s)
  const cs = await P.evaluate(() => document.getElementById('accAddCs')?.value)
  out.kept = cs
  await shot(s, 'J17-5-back-to-add')
  await pressAt(s, '[data-dw="acx"]', 400).catch(() => null)
  await P.evaluate(() => { const b = [...document.querySelectorAll('#accAddBlock button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (b) b.setAttribute('data-dw', 'acx2') })
  if (await boxOf(s, '[data-dw="acx2"]')) await pressAt(s, '[data-dw="acx2"]', 400)
  out.afterCancel = { top: (await topRow(s)), people: await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim()) }
  await shot(s, 'J17-6-cancelled')
  const ok = out.addFromHeld.y === 0 && out.addFromHeld.lit === 'people' && out.role.typed && !out.role.cleared && per.every(x => x.formOpen && /59/.test(x.people)) && cs === 'Walkjump'
  row('J17', ok ? 'PASS' : 'FAIL', out, ['J17-1-add-press.png', 'J17-1-add-open.png', 'J17-2-signin-typed.png', 'J17-4-jump-incoming-first.png', 'J17-5-back-to-add.png', 'J17-6-cancelled.png'])
}
say('errs', s.errs)
dump('s5.json')
await done(s); await closeAll()
