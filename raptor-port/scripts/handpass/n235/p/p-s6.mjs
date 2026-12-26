// p-s6 v1 - walker P (his iPhone): J54 (a cleared search brings the open row into view; Hunter jump142, Saber cards 149),
// J57 (a) (a Save refused, his own Undo standing in for another admin; Saber, world 142), J44 (the keys' lift under the
// pinned rows, the stand-in keyboard 336 high - window.visualViewport replaced, as Pass C2's K walk; Saber, cards 142).
import { open, signIn, go, users, pick, jumps, jstr, lit, line, band, map, compact, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, bringAndTap, scrollBy, scrollToY, toTop, toFoot, frames, rowSel, openRowInfo, mark, boxOf, row, dump, at, typeFind, clearFind, noteNow } from './p-lib.mjs'
say('p-s6 v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
let s, P, Y
async function fresh(world, who) { s = await open(world); P = s.page; Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10); await signIn(s, who); await go(s, 'admin'); await users(s) }
const cancelRow = async () => { if (await openRowInfo(s)) { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) } }
const foldSel = async num => P.evaluate(num => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + num + '\\b').test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-pwf', num); return { sel: `[data-pwf="${num}"]`, open: b.getAttribute('aria-expanded') === 'true' } }, String(num))
async function openFold(num) { const f = await foldSel(num); if (f && !f.open) await bringAndTap(s, f.sel, null, 600); return f }
const lineBtn = (num, v) => `#page-admin .acc-edit [aria-label="Access to ${num}"] button[data-line="${v}"]`
const inView = async () => { const o = await openRowInfo(s); if (!o) return null; const foot = (await band(s)).top?.b; return { name: o.name, top: o.top, bottom: o.bottom, bandFoot: foot, topClear: o.top >= foot, inScreen: o.top < 874 && o.bottom > foot, wholeFits: o.top >= foot && o.bottom <= 874, pressed: o.pressed } }
if (want('j54')) {
  await fresh('jump142', 'ad2'); await assertWhole(s)
  const out = []
  for (const how of ['backspace', 'delete', 'x', 'space']) {
    await openFold(149)
    const ks = await rowSel(s, 'Kestrel', '[data-testid="acc-folds"]'); await bringAndTap(s, ks, null, 700)
    const vb = await boxOf(s, lineBtn(142, 'view')); if (vb) await bringAndTap(s, lineBtn(142, 'view'), null, 400)
    const p0 = (await openRowInfo(s))?.pressed
    await toTop(s); await typeFind(s, 'kes'); const w = await inView(); const mk = compact(await map(s))
    const y0 = await Y()
    if (how === 'backspace') { for (let i = 0; i < 3; i++) await P.keyboard.press('Backspace') }
    if (how === 'delete') { await P.keyboard.press('Meta+A'); await P.keyboard.press('Delete'); if (await P.evaluate(() => document.querySelector('#accFind').value)) { await P.keyboard.press('Control+A'); await P.keyboard.press('Delete') } }
    if (how === 'x') { const xb = await P.evaluate(() => { const b = [...document.querySelectorAll('.od-find button, .searchbox button, #accFindClear')].find(b => b.getBoundingClientRect().width > 1); if (!b) return null; b.setAttribute('data-pw', 'fx'); return b.getAttribute('aria-label') || b.textContent.trim() }); if (xb) await tapAt(s, '[data-pw="fx"]', null, 0); else { const fb = await boxOf(s, '#accFind'); await P.touchscreen.tap(fb.x + fb.w - 8, fb.y + fb.h / 2) } }
    if (how === 'space') { await P.keyboard.press('Meta+A'); await P.keyboard.type(' ') }
    await frames(s, 2); const yA = await Y(); await settle(s); await sleep(300)
    const v = await inView(); await shot(s, `J54-1-${how}`, null, 'css')
    out.push({ how, pickBefore: p0, whileSearching: w, searchMap: mk.slice(0, 160), find: await P.evaluate(() => JSON.stringify(document.querySelector('#accFind').value)), y0, yTwoFrames: yA, yRest: await Y(), after: v })
    await P.evaluate(() => document.activeElement?.blur()); await cancelRow(); if (await P.evaluate(() => document.querySelector('#accFind').value)) await clearFind(s); await P.evaluate(() => document.activeElement?.blur())
  }
  // (e) Escape with the keys in the box
  await openFold(149); await bringAndTap(s, await rowSel(s, 'Kestrel', '[data-testid="acc-folds"]'), null, 700); await bringAndTap(s, lineBtn(142, 'view'), null, 400)
  await toTop(s); await typeFind(s, 'kes'); await P.keyboard.press('Escape'); await sleep(500); await settle(s)
  const e = { find: await P.evaluate(() => document.querySelector('#accFind').value), row: await inView() }; await shot(s, 'J54-1-escape', null, 'css')
  await P.evaluate(() => document.activeElement?.blur()); await cancelRow(); if (e.find) await clearFind(s)
  // controls: no row open -> clear moves nothing; a search shortened, not cleared -> nothing moves
  await scrollToY(s, 1200); await typeFind(s, 'outl'); const c0 = await Y(); await P.keyboard.press('Backspace'); await sleep(400); const c1 = await Y(); await clearFind(s); const c2 = await Y()
  const ctl = { typedAt: c0, shortened: c1, cleared: c2 }
  say('J54', J({ out, e, ctl }))
  const ok = out.every(x => x.after && x.after.inScreen && x.after.topClear && J(x.after.pressed) === J(x.pickBefore))
  row('J54 P (1)', ok ? 'PASS' : 'FAIL', out.map(x => ({ how: x.how, find: x.find, pickBefore: x.pickBefore, searching: x.whileSearching && { top: x.whileSearching.top }, y0: x.y0, y2f: x.yTwoFrames, yRest: x.yRest, after: x.after })), out.map(x => `J54-1-${x.how}.png`))
  row('J54 P (1e) Escape', 'RECORD', e, ['J54-1-escape.png'])
  row('J54 P (2) controls', 'RECORD', ctl)
  say('errs', J(s.errs)); await done(s)
  // step 4: Saber on cards 149, Hunter under "▸ 142", View, hun, clear
  await fresh('cards', 'ad'); await pick(s, 149); await go(s, 'admin'); await users(s)
  const hd = await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim())
  await openFold(142); await bringAndTap(s, await rowSel(s, 'Hunter', '[data-testid="acc-folds"]'), null, 700)
  const opts = (await openRowInfo(s))
  const vb = await boxOf(s, lineBtn(149, 'view')); if (vb) await bringAndTap(s, lineBtn(149, 'view'), null, 400)
  const p0 = (await openRowInfo(s))?.pressed
  await toTop(s); await typeFind(s, 'hun'); const wh = await inView(); const mh = compact(await map(s)); await shot(s, 'J54-4-hun', null, 'css')
  await clearFind(s); await settle(s); const v4 = await inView(); await shot(s, 'J54-4-cleared', null, 'css')
  const where = await P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); return ed ? (ed.closest('[data-unit]')?.dataset.unit || (ed.closest('#accOtherList') ? 'block' : 'people')) : null })
  row('J54 P (4) Saber 149', v4 && v4.inScreen && v4.topClear && J(v4.pressed) === J(p0) ? 'PASS' : 'FAIL', { head: hd, pickBefore: p0, searching: wh, searchMap: mh.slice(0, 200), after: v4, fold: where }, ['J54-4-hun.png', 'J54-4-cleared.png'])
  say('errs', J(s.errs)); await done(s)
}
if (want('j57')) {
  await fresh('world', 'ad'); const hd = await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim())
  await openFold(149); await bringAndTap(s, await rowSel(s, 'Osprey', '[data-testid="acc-folds"]'), null, 700)
  const lines0 = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit [aria-label^="Access to"] button[data-line]')].map(b => b.closest('[aria-label]').getAttribute('aria-label') + ':' + b.dataset.line + (b.disabled ? '(off)' : '') + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')))
  await bringAndTap(s, lineBtn(142, 'view'), null, 400)
  const sv = await mark(s, '#page-admin .acc-edit button', '^Save$', 'sv'); await bringAndTap(s, sv, null, 800); const n1 = await noteNow(s)
  // (a) reopen, pick another line, Undo in the top bar
  await openFold(149); await bringAndTap(s, await rowSel(s, 'Osprey', '[data-testid="acc-folds"]'), null, 700)
  const planOff = await P.evaluate(sel => document.querySelector(sel)?.disabled ?? null, lineBtn(142, 'plan'))
  const pickV = planOff ? 'none' : 'plan'
  await bringAndTap(s, lineBtn(142, pickV), null, 400); const pA = (await openRowInfo(s))?.pressed
  const ub = await boxOf(s, '#undoBtn'); const tu = await tapAt(s, '#undoBtn', 'J57-a-undo', 700)
  const afterUndo = { open: (await openRowInfo(s))?.name, pressed: (await openRowInfo(s))?.pressed, note: await noteNow(s) }
  // before Save: open another fold, type and clear `osprey`
  await openFold(150)
  await toTop(s); await typeFind(s, 'osprey'); const ws = await openRowInfo(s); await clearFind(s); await P.evaluate(() => document.activeElement?.blur()); await settle(s)
  const afterSearch = await openRowInfo(s)
  const sv2 = await mark(s, '#page-admin .acc-edit button', '^Save$', 'sv'); await bringAndTap(s, sv2, null, 0); await sleep(150)
  const note = await noteNow(s); await shot(s, 'J57-a-refused', null, 'css'); await sleep(600)
  const closed = !(await openRowInfo(s))
  // re-read Osprey's holding of 142 (the block / his row)
  await openFold(149); await bringAndTap(s, await rowSel(s, 'Osprey', '[data-testid="acc-folds"]'), null, 700); const holds = (await openRowInfo(s))?.pressed; await shot(s, 'J57-a-reread', null, 'css'); await cancelRow()
  // (e) after the refusal: open afresh, pick, Save -> saves, no note
  await bringAndTap(s, await rowSel(s, 'Osprey', '[data-testid="acc-folds"]'), null, 700); await bringAndTap(s, lineBtn(142, 'view'), null, 400)
  const sv3 = await mark(s, '#page-admin .acc-edit button', '^Save$', 'sv'); await bringAndTap(s, sv3, null, 0); await sleep(150); const n3 = await noteNow(s); await sleep(600)
  await bringAndTap(s, await rowSel(s, 'Osprey', '[data-testid="acc-folds"]'), null, 700); const holds3 = (await openRowInfo(s))?.pressed; await cancelRow()
  say('J57', J({ hd, lines0, n1, planOff, pickV, pA, afterUndo, ws: ws?.name, afterSearch: afterSearch && { name: afterSearch.name, pressed: afterSearch.pressed, top: afterSearch.top }, note, closed, holds, n3, holds3 }))
  row('J57 P (a)', /changed while it was open/.test(note) && closed && J(afterUndo.pressed) === J(pA) && !afterUndo.note ? 'SHOW HIM' : 'FAIL', { head: hd, firstSaveNote: n1, planDisabledForMember: planOff, pickedAfterReopen: pickV, pickBeforeUndo: pA, afterUndo, rowDuringSearch: ws?.name, rowAfterSearchCleared: afterSearch && { name: afterSearch.name, pressed: afterSearch.pressed, top: afterSearch.top }, saveNote: note, rowClosed: closed, ospreyHoldsAfter: holds }, [...tu.pics, 'J57-a-refused.png', 'J57-a-reread.png'])
  row('J57 P (e) fresh Save after the refusal', n3 && /changed/.test(n3) ? 'FAIL' : 'PASS', { note: n3, holds: holds3 })
  say('errs', J(s.errs)); await done(s)
}
if (want('j44')) {
  await fresh('cards', 'ad'); await assertWhole(s, { people: 'People · 59', n: 4 }).catch(e => say('  (whole?)', String(e).slice(0, 120)))
  await P.evaluate(() => { class FakeVV extends EventTarget { constructor() { super(); this.width = innerWidth; this.height = innerHeight; this.offsetTop = 0; this.offsetLeft = 0; this.pageTop = 0; this.pageLeft = 0; this.scale = 1 } } const f = new FakeVV(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => f }); window.__vv = f })
  const KB = 336, KT = 874 - KB
  const keys = async up => { await P.evaluate(([h, up]) => { const v = window.__vv; v.height = up ? innerHeight - h : innerHeight; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }, [KB, up]); await frames(s, 12); await settle(s) }
  const out = []
  // a box put low (the browser's own scroll, a hand's stand-in) or left where it is (in sight near the band), tapped, keys up
  async function lift(tag, sel, place) {
    const b = await boxOf(s, sel); if (!b) { out.push({ tag, none: true }); return }
    const foot = (await band(s)).top?.b ?? 131
    if (place === 'low') await scrollBy(s, b.y - 760)
    else if (place === 'near') await scrollBy(s, b.y - (foot + 30))
    const b0 = await boxOf(s, sel); const y0 = await Y()
    await tapAt(s, sel, null, 200); await keys(true)
    const b1 = await boxOf(s, sel); const y1 = await Y(); const f1 = (await band(s)).top?.b
    await shot(s, `J44-${tag}`, null, 'css')
    out.push({ tag, place, before: Math.round(b0.y), after: Math.round(b1.y), bottom: Math.round(b1.y + b1.h), pinnedFoot: f1, keysTop: KT, belowPinned: b1.y >= f1, aboveKeys: b1.y + b1.h <= KT, moved: Math.round((y1 - y0) * 10) / 10 })
    await P.evaluate(() => document.activeElement?.blur()); await keys(false)
  }
  await toTop(s); await tapAt(s, '#accAddOpen', null, 600)
  for (const [t, sel] of [['add-callsign', '#accAddCs'], ['add-initials', '#accAddIni, #accAddInitials, #accAddBlock input[maxlength]'], ['add-signin', '#accAddName'], ['add-seat', '#accAddSeat'], ['add-cat', '#accAddCat']]) await lift(t + '-low', sel, 'low')
  await lift('add-callsign-near', '#accAddCs', 'near')
  // Role appears once a sign-in is typed
  await tapAt(s, '#accAddName', null, 200); await P.keyboard.type('wkx@mail'); await P.evaluate(() => document.activeElement?.blur())
  await lift('add-role-low', '#accAddRole', 'low')
  { await toTop(s); const c = await mark(s, '#accAddBlock button', '^Cancel$', 'acx'); if (c) await tapAt(s, c, null, 500) }
  // a whole row's sign-in box
  await scrollToY(s, 1200); await bringAndTap(s, await rowSel(s, 'Outlaw'), null, 700)
  await P.evaluate(() => { const i = [...document.querySelectorAll('#page-admin .acc-edit input')].find(i => i.getBoundingClientRect().width > 1); i?.setAttribute('data-pw', 'si') })
  await lift('row-signin-low', '[data-pw="si"]', 'low'); await lift('row-signin-near', '[data-pw="si"]', 'near')
  await cancelRow()
  // the search box itself (pinned) - the extra check X1 again in this world
  await scrollToY(s, 1500); await lift('search-pinned', '#accFind', 'stay')
  // move between boxes with the keys up, close and reopen the keys
  await toTop(s); await tapAt(s, '#accAddOpen', null, 600); await tapAt(s, '#accAddCs', null, 200); await keys(true); const m0 = await Y()
  await tapAt(s, '#accAddName', null, 200); await frames(s, 12); await settle(s); const m1 = await Y(); await P.evaluate(() => document.activeElement?.blur()); await keys(false); const m2 = await Y(); await tapAt(s, '#accAddCs', null, 200); await keys(true); const m3 = await Y()
  const spacer = await P.evaluate(() => document.scrollingElement.scrollHeight)
  out.push({ tag: 'move-between', callsign: m0, signIn: m1, keysDown: m2, reopened: m3, pageHeight: spacer })
  await P.evaluate(() => document.activeElement?.blur()); await keys(false)
  say('J44', J(out))
  const lows = out.filter(x => x.place === 'low' && !x.none), nears = out.filter(x => x.place === 'near')
  row('J44 P', lows.every(x => x.belowPinned && x.aboveKeys) && nears.every(x => Math.abs(x.moved) <= 1) ? 'PASS' : 'FAIL', out, out.filter(x => !x.none && x.tag !== 'move-between').map(x => `J44-${x.tag}.png`))
  say('errs', J(s.errs)); await done(s)
}
dump('s6' + (ONLY ? '-' + ONLY.replace(/,/g, '_') : '') + '.json')
await closeAll()
