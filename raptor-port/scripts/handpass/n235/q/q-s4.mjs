// q-s4 v1 - walker Q: J44 (the keys' lift under the pinned rows, a STAND-IN keyboard: window.visualViewport replaced, the
// keys' height scaled by the zoom - 336/z on his iPhone, 260/z on the 375 phone; it proves the app's handling, never his
// keys) at SE, iP150, SE200; Saber, cards (142). Boxes: Add's callsign, initials, sign-in, Seat, CAT, Role; a whole row's
// sign-in; the pinned search box (F-P1, already found - noted only if it shows differently); moving between boxes.
// (The request's boxes and the archived man's name: not set up here - named in the report.)
import { open, signIn, go, users, jumps, jstr, line, band, shot, say, J, closeAll, done, settle, sleep, tapAt, bringAndTap, scrollBy, scrollToY, toTop, frames, row, dump, mark, boxOf, rowSel, openRowInfo } from './q-lib.mjs'
say('q-s4 v1')
const PROFILES = (process.env.PROFILES || 'SE,iP150,SE200').split(',')
for (const PR of PROFILES) {
  const s = await open('cards', { P: PR }); const P = s.page
  try {
    await signIn(s, 'ad'); await go(s, 'admin'); await users(s)
    const z = (+(PR.match(/\d+$/)?.[0] || 100)) / 100
    const vh = await P.evaluate(() => innerHeight)
    const KB = Math.round((PR.startsWith('iP') ? 336 : 260) / z), KT = vh - KB
    await P.evaluate(() => { class FakeVV extends EventTarget { constructor() { super(); this.width = innerWidth; this.height = innerHeight; this.offsetTop = 0; this.offsetLeft = 0; this.pageTop = 0; this.pageLeft = 0; this.scale = 1 } } const f = new FakeVV(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => f }); window.__vv = f })
    const Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10)
    const keys = async up => { await P.evaluate(([h, up]) => { const v = window.__vv; v.height = up ? innerHeight - h : innerHeight; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }, [KB, up]); await frames(s, 12); await settle(s) }
    const out = []
    async function lift(tag, sel, place) {
      const b = await boxOf(s, sel); if (!b) { out.push({ tag, none: true }); return }
      const foot = (await band(s)).top?.b ?? 131
      if (place === 'low') await scrollBy(s, b.y - (vh - b.h - 20))
      else if (place === 'near') await scrollBy(s, b.y - (foot + 12))
      const b0 = await boxOf(s, sel); const y0 = await Y()
      await tapAt(s, sel, null, 200); await keys(true)
      const b1 = await boxOf(s, sel); const y1 = await Y(); const f1 = (await band(s)).top?.b
      await shot(s, `J44-${PR}-${tag}`, null, 'css')
      out.push({ tag, place, before: Math.round(b0.y), after: Math.round(b1.y), bottom: Math.round(b1.y + b1.h), h: Math.round(b1.h), pinnedFoot: f1, keysTop: KT, room: KT - f1, belowPinned: b1.y >= f1 - 0.5, aboveKeys: b1.y + b1.h <= KT + 0.5, moved: Math.round((y1 - y0) * 10) / 10 })
      await P.evaluate(() => document.activeElement?.blur()); await keys(false)
    }
    await toTop(s); await tapAt(s, '#accAddOpen', null, 600)
    for (const [t, sel] of [['add-callsign', '#accAddCs'], ['add-initials', '#accAddIni, #accAddInitials, #accAddBlock input[maxlength]'], ['add-signin', '#accAddName'], ['add-seat', '#accAddSeat'], ['add-cat', '#accAddCat']]) await lift(t + '-low', sel, 'low')
    await lift('add-callsign-near', '#accAddCs', 'near')
    await tapAt(s, '#accAddName', null, 200); await P.keyboard.type('wkx@mail'); await P.evaluate(() => document.activeElement?.blur())
    await lift('add-role-low', '#accAddRole', 'low')
    // move between boxes with the keys up, close and reopen the keys
    await toTop(s); await tapAt(s, '#accAddCs', null, 200); await keys(true); const m0 = await Y()
    await tapAt(s, '#accAddName', null, 200); await frames(s, 12); await settle(s); const m1 = await Y(); await P.evaluate(() => document.activeElement?.blur()); await keys(false); const m2 = await Y(); await tapAt(s, '#accAddCs', null, 200); await keys(true); const m3 = await Y()
    const ph = await P.evaluate(() => document.scrollingElement.scrollHeight)
    await P.evaluate(() => document.activeElement?.blur()); await keys(false)
    out.push({ tag: 'move-between', callsign: m0, signIn: m1, keysDown: m2, reopened: m3, pageHeight: ph, pageHeightAfter: await P.evaluate(() => document.scrollingElement.scrollHeight) })
    { await toTop(s); const c = await mark(s, '#accAddBlock button', '^Cancel$', 'acx'); if (c) await tapAt(s, c, null, 500) }
    // a whole row's sign-in box (Outlaw, 142 People)
    await scrollToY(s, 1200); const rs = await rowSel(s, 'Outlaw'); if (rs) await bringAndTap(s, rs, null, 700)
    await P.evaluate(() => { const i = [...document.querySelectorAll('#page-admin .acc-edit input')].find(i => i.getBoundingClientRect().width > 1); i?.setAttribute('data-pw', 'si') })
    await lift('row-signin-low', '[data-pw="si"]', 'low'); await lift('row-signin-near', '[data-pw="si"]', 'near')
    const ed = await openRowInfo(s); out.push({ tag: 'row-editor', editorH: ed ? ed.bottom - ed.edTop : null, room: KT - ((await band(s)).top?.b ?? 0) })
    { const c = await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'); if (c) await bringAndTap(s, c, null, 500) }
    // the pinned search box itself (F-P1 - already found): does it show the same here?
    await scrollToY(s, 1500); await lift('search-pinned', '#accFind', 'stay')
    say('J44', PR, J(out))
    const lows = out.filter(x => x.place === 'low' && !x.none), nears = out.filter(x => x.place === 'near' && !x.none)
    const fits = lows.filter(x => x.h <= x.room)
    row(`J44 ${PR}`, fits.every(x => x.belowPinned && x.aboveKeys) && nears.every(x => Math.abs(x.moved) <= 1) ? 'PASS' : 'FAIL', { KB, KT, out, errs: s.errs }, out.filter(x => !x.none && x.tag !== 'move-between' && x.tag !== 'row-editor').map(x => `J44-${PR}-${x.tag}.png`))
  } catch (e) { say('ERROR J44', PR, String(e).slice(0, 300)) }
  await done(s)
}
dump('q-s4.json'); await closeAll()
