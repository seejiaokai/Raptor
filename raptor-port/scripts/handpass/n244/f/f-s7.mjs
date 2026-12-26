// f-s7 v1 - walker F: F-15 (A33), H3 and F90 - a bell line that lands on a man in Users: the landing with a search and a
// Filter tick in the way, what it brings to the screen, that it does not also slide, and that leaving and coming back
// inside the ring's life does not take the landing again. The line made by presses (walker P's U6 recipe, rw-o3.mjs):
// Saber gives Kestrel Plan of 142 from 142's 149 fold; Hunter then signs in. Plus F87's Shift+Tab onto a row under the
// band. `cards`, his PC.
import * as L from './f-lib.mjs'
import { rowBox, bandFoot, cutRow, closeOpen } from './f-slide.mjs'
import { toPage, search } from './f-jump.mjs'
const { say, J } = L
say('f-s7 v1')
const s = await L.open('cards')
const P = s.page
const ringOf = () => P.evaluate(() => { const r = document.querySelector('#page-admin .acc-row.acc-ring'); if (!r) return null; const b = r.getBoundingClientRect(); return { name: r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(b.top), bottom: Math.round(b.bottom), outline: getComputedStyle(r).outlineStyle + ' ' + getComputedStyle(r).outlineColor, shadow: getComputedStyle(r).boxShadow.slice(0, 60) } })
try {
  await L.signIn(s, 'ad'); await L.users(s); await L.assertWhole(s)
  const f = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*149\b/.test(b.textContent.trim())); b?.setAttribute('data-fw', 'f149'); return b?.getAttribute('aria-expanded') })
  if (f !== 'true') await L.bringAndPress(s, '[data-fw="f149"]', 600)
  await L.bringAndPress(s, await L.rowSel(s, 'Kestrel', '[data-testid="acc-folds"]'), 700)
  const pl = await L.boxOf(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="plan"]')
  if (pl) await L.bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="plan"]', 400)
  const sv = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Save$/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-fw', 'save'); return true })
  if (sv) await L.bringAndPress(s, '[data-fw="save"]', 900)
  say('staged: plan button', !!pl, 'saved', sv, 'note', await L.noteNow(s))
  await L.as(s, 'ad2'); await L.users(s)
  // a search and a Filter tick that hide Kestrel
  await L.pressAt(s, '#accFilter', 400)
  await P.evaluate(() => { const l = [...document.querySelectorAll('#accFilterPanel button')].find(l => /^\s*WSOs\s*$/.test(l.textContent)); l?.setAttribute('data-fw', 'wso') })
  const ticked = await L.pressAt(s, '[data-fw="wso"]', 400); await P.keyboard.press('Escape'); await L.sleep(300)
  await L.typeFind(s, 'zzqq')
  const pre = { filter: await P.evaluate(() => document.querySelector('#accFilter')?.textContent.trim()), find: await P.evaluate(() => document.querySelector('#accFind').value), map: L.compact(await L.map(s)) }
  await L.shot(s, 'A33-1-search-and-tick-hide-him')
  await L.pressAt(s, '.bellbtn, #notifyBell', 700)
  const lines = await P.evaluate(() => [...document.querySelectorAll('.bl-line')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 110)))
  await L.shot(s, 'A33-2-bell-open')
  const mk = await P.evaluate(() => { const l = [...document.querySelectorAll('.bl-line')].find(e => e.getBoundingClientRect().height > 1 && /Kestrel/.test(e.textContent)); if (!l) return null; l.setAttribute('data-fw', 'line'); return l.textContent.replace(/\s+/g, ' ').trim().slice(0, 110) })
  say('bell lines', J(lines), 'picked', mk)
  let land = null, again = null, again2 = null, hand = null
  if (mk) {
    await L.recStart(s); await L.frames(s, 2)
    await L.pressAt(s, '[data-fw="line"]', 0)
    await L.settle(s); await L.sleep(700)
    const rec = await L.recStop(s)
    const ys = rec.frames.map(x => x[1]).filter((v, j, a) => j === 0 || v !== a[j - 1])
    const rb = await rowBox(s, 'Kestrel'); const vh = await P.evaluate(() => innerHeight); const foot = await bandFoot(s)
    land = { page: await L.curPage(s), find: await P.evaluate(() => document.querySelector('#accFind')?.value), filter: await P.evaluate(() => document.querySelector('#accFilter')?.textContent.trim()), lit: await L.lit(s), ring: await ringOf(), row: rb && { top: rb.top, bottom: rb.bottom, nameTop: rb.nameTop, open: rb.open, short: rb.short }, mid: rb ? Math.round((rb.top + rb.bottom) / 2 - (foot + vh) / 2) : null, foot, ySeq: ys.length > 8 ? [...ys.slice(0, 4), '…', ...ys.slice(-3)] : ys, y: await P.evaluate(() => scrollY) }
    await L.shot(s, 'A33-3-landed')
    // a check 600 ms later: did anything slide after the landing?
    await L.sleep(600); land.yLater = await P.evaluate(() => scrollY)
    // away to Squadrons, back to Users inside the ring's life
    await toPage(s, 'Squadrons'); await L.sleep(400)
    await L.adminCat(s, 'Users'); await L.settle(s); await L.sleep(300)
    again = { y: await P.evaluate(() => scrollY), ring: await ringOf(), lit: await L.lit(s), row: (await rowBox(s, 'Kestrel'))?.top }
    await L.shot(s, 'A33-4-back-within-ring')
    // after waiting on another page past the ring (8 s), and after a squadron change and back
    await toPage(s, 'Data'); await L.sleep(8000); await L.adminCat(s, 'Users'); await L.settle(s)
    again2 = { y: await P.evaluate(() => scrollY), ring: await ringOf(), lit: await L.lit(s) }
    await L.pick(s, 149); await L.pick(s, 142); await L.settle(s)
    again2.afterPick = { y: await P.evaluate(() => scrollY), ring: await ringOf(), lit: await L.lit(s) }
    // H3's other side: a row pressed open by hand while cut by the band slides
    await closeOpen(s)
    const c = await cutRow(s, 'Outlaw')
    const ob = await rowBox(s, 'Outlaw')
    const y0 = await P.evaluate(() => scrollY)
    await P.mouse.click(ob.tap.x + 100, (Math.max(await bandFoot(s), ob.tap.y) + ob.tap.y + ob.tap.h) / 2); await L.settle(s); await L.sleep(300)
    hand = { cutTop: c?.row?.top, y0, y1: await P.evaluate(() => scrollY), nameTop: (await rowBox(s, 'Outlaw'))?.nameTop, foot: await bandFoot(s) }
    await L.shot(s, 'H3-1-by-hand-slides', { x: 580, y: 0, w: 640, h: 360 })
    await closeOpen(s)
  }
  say('A33/H3/F90', J({ pre, lines, picked: mk, land, again, again2, hand }))
  L.row('A33 + F-15', land && land.find === '' && /Kestrel/.test(land.ring?.name || '') && again && Math.abs(again.y - (land.yLater ?? land.y)) < 2 || (again && !again.ring) ? 'RECORD' : 'FAIL', { pre, picked: mk, land, again, again2 }, ['A33-1-search-and-tick-hide-him.png', 'A33-2-bell-open.png', 'A33-3-landed.png', 'A33-4-back-within-ring.png'])
  L.row('H3 + F90', land && land.yLater === land.y && land.row?.nameTop >= land.foot - 1 && hand && hand.y1 !== hand.y0 && hand.nameTop >= hand.foot - 1 ? 'PASS' : 'FAIL', { land: land && { mid: land.mid, ySeq: land.ySeq, y: land.y, yLater: land.yLater, nameTop: land.row?.nameTop, foot: land.foot }, hand }, ['A33-3-landed.png', 'H3-1-by-hand-slides.png'])
  // F87: Shift+Tab onto a row that stands under the band
  await closeOpen(s); await L.toTop(s); await L.toY(s, 1600)
  const cut = await cutRow(s, 'Outlaw')
  const next = await P.evaluate(() => { const rows = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1); const i = rows.findIndex(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() === 'Outlaw'); return rows[i + 1]?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() })
  // the keys put on the next row by Tab from the row two below it is not reachable without a press; press the next row
  // open and shut (its own button keeps the keys), then Shift+Tab
  const nb = await rowBox(s, next)
  await P.mouse.click(nb.tap.x + 100, nb.tap.y + nb.tap.h / 2); await L.settle(s); await L.sleep(300)
  const nb2 = await rowBox(s, next)
  await P.mouse.click(nb2.tap.x + 100, nb2.tap.y + nb2.tap.h / 2); await L.settle(s); await L.sleep(300)
  const pre87 = { active: await P.evaluate(() => document.activeElement?.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || document.activeElement?.tagName), outlawTop: (await rowBox(s, 'Outlaw'))?.top, y: await P.evaluate(() => scrollY) }
  await P.keyboard.press('Shift+Tab'); await L.sleep(400)
  const st = await P.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); return { name: a.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || null, el: (a.className || a.id || a.tagName).toString().slice(0, 30), top: Math.round(r.top), bottom: Math.round(r.bottom), y: Math.round(scrollY) } })
  await L.shot(s, 'F87-3-shift-tab-onto-cut-row', { x: 580, y: 0, w: 640, h: 360 })
  await P.keyboard.press('Enter'); await L.settle(s); await L.sleep(400)
  const ob2 = await rowBox(s, st.name || 'Outlaw')
  await P.keyboard.press('Tab'); await L.sleep(300)
  const bx = await P.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); return { el: (a.id || a.tagName), top: Math.round(r.top) } })
  await L.shot(s, 'F87-4-enter-tab', { x: 580, y: 0, w: 640, h: 360 })
  const foot = await bandFoot(s)
  say('F87b', J({ cut: cut?.row?.top, next, pre87, shiftTab: st, opened: ob2 && { open: ob2.open, nameTop: ob2.nameTop }, firstBox: bx, foot }))
  L.row('F87 (Shift+Tab onto a row under the band)', st.top >= foot - 1 && ob2?.open && ob2.nameTop >= foot - 1 && bx.top >= foot - 1 ? 'PASS' : 'FAIL', { cutTop: cut?.row?.top, next, pre87, shiftTab: st, opened: ob2 && { open: ob2.open, nameTop: ob2.nameTop }, firstBox: bx, foot }, ['F87-3-shift-tab-onto-cut-row.png', 'F87-4-enter-tab.png'])
  say('ERRS', J(s.errs))
} finally { await L.done(s); await L.closeAll() }
L.dump('f-s7-rows.json')
