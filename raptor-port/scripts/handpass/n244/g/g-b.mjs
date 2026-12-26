// g-b v1 - walker G on the old store (oldnone2.json) laid into the NEW build, Saber, a fresh browser context per part:
// G3 (F19, A8 old part: Widget's ground-crew stored none), G4 (F20: Delete on a stored none - Outlaw ahead, Comet passed),
// G5 (F21: Undo post out on a stored none), G6 (F22: the one-day sheet and the drag window on a man with a stored none
// ahead), G8 (F24: top-bar Undo/Redo around a stored none). ONLY=g3|g4|g5|g6|g8 runs one part.
import * as G from './g-lib.mjs'
const { say, sleep, TT, J } = G
say("g-b v2 (G8 places an LL leave)")
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const fresh = async () => { const s = await G.open('oldnone2'); await G.signIn(s, 'ad'); return s }
const usersTag = async (s, pid, pick = null) => { if (pick) await G.pick(s, pick); await G.users(s); return { tag: await G.tagOf(s, pid), map: G.compact(await G.map(s)).slice(0, 420) } }

if (want('g3')) {
  const s = await fresh(); const o = {}
  await G.dayOf(s, 'Widget', '2027-01-22')
  o.open = { kind: await G.sheetOpen(s), ...(await G.sheet(s, 'exist')) }; await G.shot(s, 'G3-1-widget-sheet-none', await G.sheetBox(s))
  await G.pickDate(s, TT('postout-date'), '2027-01-29')
  o.moved = await G.sheet(s, 'exist'); await G.shot(s, 'G3-2-widget-date-refused', await G.sheetBox(s))
  await G.pressAt(s, TT('postout-overseas'), 900); o.overseas = await G.sheet(s, 'exist'); await G.shot(s, 'G3-3-widget-overseas', await G.sheetBox(s))
  for (let i = 0; i < 3; i++) await G.pressAt(s, TT('postout-overseas'), 250)
  await sleep(500); o.overseasX3 = await G.sheet(s, 'exist')
  await G.pickDate(s, TT('postout-date'), '2027-01-29'); o.retried = await G.sheet(s, 'exist'); await G.shot(s, 'G3-4-widget-date-retried', await G.sheetBox(s))
  await G.pressAt(s, TT('postout-delete'), 900); o.delArmed = await G.sheet(s, 'exist'); o.delAsk = await G.textOf(s, 'postout-delete-ask'); await G.shot(s, 'G3-5-widget-delete-armed', { x: 0, y: 0, w: 1536, h: 730 })
  await G.pressAt(s, TT('postout-delete-cancel'), 700); o.delCancelled = await G.sheet(s, 'exist')
  await G.pressAt(s, TT('postout-cancel'), 600)
  o.users = await usersTag(s, 'gizmo')
  G.row('G3 / F19 A8(old) Widget ground crew stored none', 'CHECK', { ...o, errs: s.errs }, ['G3-1-widget-sheet-none.png', 'G3-2-widget-date-refused.png', 'G3-3-widget-overseas.png', 'G3-4-widget-date-retried.png', 'G3-5-widget-delete-armed.png'])
  await G.done(s)
}
if (want('g4')) {
  const s = await fresh(); const o = {}
  await G.dayOf(s, 'Outlaw', '2027-01-20')
  await G.pressAt(s, TT('postout-delete'), 900); o.armed = await G.sheet(s, 'exist'); o.ask = await G.textOf(s, 'postout-delete-ask'); await G.shot(s, 'G4-1-outlaw-delete-card', { x: 0, y: 0, w: 1536, h: 730 })
  await G.pressAt(s, TT('postout-delete-cancel'), 800); o.cancelled = await G.sheet(s, 'exist'); await G.shot(s, 'G4-2-outlaw-cancelled', await G.sheetBox(s))
  await G.pressAt(s, TT('postout-cancel'), 600)
  o.afterCancel = await usersTag(s, 'casper')
  await G.dayOf(s, 'Outlaw', '2027-01-20')
  await G.pressAt(s, TT('postout-delete'), 900); await G.pressAt(s, TT('postout-delete-go'), 1000)
  o.saved = await G.sheet(s, 'exist'); o.savedKind = await G.sheetOpen(s); await G.shot(s, 'G4-3-outlaw-delete-saved', await G.sheetBox(s))
  if (await G.boxOf(s, TT('postout-cancel'))) await G.pressAt(s, TT('postout-cancel'), 600)
  o.afterDelete = await usersTag(s, 'casper')
  // Comet: the date passed (1 Dec 26)
  await G.dayOf(s, 'Comet', '2026-12-01')
  o.comet = { kind: await G.sheetOpen(s), ...(await G.sheet(s, 'exist')) }; await G.shot(s, 'G4-4-comet-sheet-past', await G.sheetBox(s))
  await G.pressAt(s, TT('postout-delete'), 900); o.cometAsk = await G.textOf(s, 'postout-delete-ask'); o.cometArmed = await G.sheet(s, 'exist'); await G.shot(s, 'G4-5-comet-delete-card', { x: 0, y: 0, w: 1536, h: 730 })
  await G.pressAt(s, TT('postout-delete-go'), 1200); o.cometAfter = { kind: await G.sheetOpen(s), note: await G.noteNow(s) }; await G.shot(s, 'G4-6-comet-after-delete')
  await s.page.keyboard.press('Escape'); await sleep(400)
  o.cometUsers = await usersTag(s, 'beams')
  o.cometOnLw = await (async () => { await G.lw(s); return s.page.evaluate(() => !!document.querySelector('[data-testid="person-beams"]')) })()
  G.row('G4 / F20 Delete on a stored none', 'CHECK', { ...o, errs: s.errs }, ['G4-1-outlaw-delete-card.png', 'G4-2-outlaw-cancelled.png', 'G4-3-outlaw-delete-saved.png', 'G4-4-comet-sheet-past.png', 'G4-5-comet-delete-card.png', 'G4-6-comet-after-delete.png'])
  await G.done(s)
}
if (want('g5')) {
  const s = await fresh(); const o = {}
  await G.dayOf(s, 'Outlaw', '2027-01-20')
  o.before = await G.sheet(s, 'exist')
  await G.pressAt(s, TT('postout-undo'), 1000); o.after = { kind: await G.sheetOpen(s), note: await G.noteNow(s) }; await G.shot(s, 'G5-1-after-undo-post-out')
  o.users = await usersTag(s, 'casper')
  const d = await G.oneDay(s, 'Outlaw', '2026-12-10')
  o.oneDay = d?.menu ? { menu: d.menu } : await G.sheet(s, 'one'); await G.shot(s, 'G5-2-post-out-again-opens', await G.sheetBox(s))
  await s.page.keyboard.press('Escape'); await sleep(400)
  G.row('G5 / F21 Undo post out on a stored none', 'CHECK', { ...o, errs: s.errs }, ['G5-1-after-undo-post-out.png', 'G5-2-post-out-again-opens.png'])
  await G.done(s)
}
if (want('g6')) {
  const s = await fresh(); const o = {}
  // the one-day door on a day before his date
  const d = await G.oneDay(s, 'Outlaw', '2026-12-10')
  o.oneDay = d?.menu ? { menu: d.menu } : await G.sheet(s, 'one'); await G.shot(s, 'G6-1-outlaw-oneday-opens', await G.sheetBox(s))
  if (!d?.menu) {
    await G.pickDate(s, TT('po-date'), '2027-01-15'); o.oneDayDated = await G.sheet(s, 'one')
    await G.pressAt(s, TT('po-confirm'), 1200); o.oneDayPosted = { kind: await G.sheetOpen(s), note: await G.noteNow(s), warns: await G.sheet(s, 'one') }
    await G.shot(s, 'G6-2-outlaw-oneday-after-post')
    if (await G.sheetOpen(s)) { await s.page.keyboard.press('Escape'); await sleep(400) }
  }
  o.outlawUsers = await usersTag(s, 'casper')
  // the drag window on Widget (stored none ahead): his days 10-12 Dec dragged
  await G.lw(s)
  const pid = 'gizmo'
  const c1 = await G.toCell(s, pid, '2026-12-10'), c3 = await G.toCell(s, pid, '2026-12-12')
  await s.page.locator(c1).scrollIntoViewIfNeeded(); await sleep(300)
  const b1 = await G.boxOf(s, c1), b3 = await G.boxOf(s, c3)
  await s.page.mouse.move(b1.x + b1.w / 2, b1.y + b1.h / 2); await s.page.mouse.down(); await sleep(120)
  for (let i = 1; i <= 8; i++) { await s.page.mouse.move(b1.x + b1.w / 2 + (b3.x - b1.x) * i / 8, b1.y + b1.h / 2); await sleep(40) }
  await sleep(100); await s.page.mouse.up(); await sleep(900)
  o.dragIds = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="sel-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid + '"' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 25) + '"'))
  await G.shot(s, 'G6-3-widget-drag-window')
  // its More, then Post out (the menu read from the screen)
  const more = await s.page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="sel-actions"] button, button[aria-label*="More"], button')].find(e => e.getBoundingClientRect().width > 1 && e.closest('[data-testid$="-sheet"], .sheet, [role="dialog"]') && /⋯|More/.test(e.textContent + (e.getAttribute('aria-label') || ''))); if (!b) return null; b.setAttribute('data-gmore', '1'); return b.textContent.trim() + '|' + (b.dataset.testid || '') })
  o.more = more
  if (more) await G.pressAt(s, '[data-gmore="1"]', 600)
  if (await G.boxOf(s, TT('sel-postout'))) {
    await G.pressAt(s, TT('sel-postout'), 800)
    o.drag = await G.sheet(s, 'drag'); await G.shot(s, 'G6-4-widget-drag-postout-opens', await G.sheetBox(s))
    await G.pickDate(s, TT('sel-po-date'), '2027-01-10'); o.dragDated = await G.sheet(s, 'drag')
    await G.pressAt(s, TT('sel-po-confirm'), 1200); o.dragPosted = { kind: await G.sheetOpen(s), note: await G.noteNow(s) }
    await G.shot(s, 'G6-5-widget-drag-after-post')
    if (await G.sheetOpen(s)) { await s.page.keyboard.press('Escape'); await sleep(400) }
  } else o.drag = 'no sel-postout drawn'
  o.widgetUsers = await usersTag(s, 'gizmo')
  G.row('G6 / F22 one-day + drag on a stored none ahead', 'CHECK', { ...o, errs: s.errs }, ['G6-1-outlaw-oneday-opens.png', 'G6-2-outlaw-oneday-after-post.png', 'G6-3-widget-drag-window.png', 'G6-4-widget-drag-postout-opens.png', 'G6-5-widget-drag-after-post.png'])
  await G.done(s)
}
if (want('g8')) {
  const s = await fresh(); const o = {}
  // an ordinary undoable change: a leave placed on Ridge's 15 Dec through his day's window
  await G.dayOf(s, 'Ridge', '2026-12-15')
  o.bidButtons = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bid-leave-grid"] button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()))
  const lve = await s.page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="bid-leave-grid"] button')].find(e => e.getBoundingClientRect().width > 1 && /^LL/.test(e.textContent.trim())); if (!b) return false; b.setAttribute('data-glve', '1'); return true })
  if (lve) await G.pressAt(s, '[data-glve="1"]', 900)
  o.leaveCell = await G.textOf(s, 'cell-razer-2026-12-15'); o.leaveNote = await G.noteNow(s)
  if (await G.sheetOpen(s)) { await s.page.keyboard.press('Escape'); await sleep(500) }
  o.leaveCell2 = await G.textOf(s, 'cell-razer-2026-12-15')
  // the none fixed to Overseas
  await G.dayOf(s, 'Outlaw', '2027-01-20'); await G.pressAt(s, TT('postout-overseas'), 900); o.fixed = await G.sheet(s, 'exist')
  await G.pressAt(s, TT('postout-cancel'), 600)
  const read = async k => { await G.users(s); o[k] = { tag: await G.tagOf(s, 'casper') }; await G.lw(s); await G.toCell(s, 'razer', '2026-12-15'); o[k].leave = await G.textOf(s, 'cell-razer-2026-12-15'); o[k].undoTitle = await s.page.evaluate(() => [document.getElementById('undoBtn')?.title || document.getElementById('undoBtn')?.getAttribute('aria-label'), document.getElementById('undoBtn')?.disabled, document.getElementById('redoBtn')?.disabled]) }
  await read('afterFix')
  await G.pressAt(s, '#undoBtn', 900); o.undo1Note = await G.noteNow(s); await read('afterUndo1')
  await G.pressAt(s, '#undoBtn', 900); o.undo2Note = await G.noteNow(s); await read('afterUndo2'); await G.shot(s, 'G8-1-after-two-undos', { x: 0, y: 0, w: 1536, h: 300 })
  await G.pressAt(s, '#redoBtn', 900); o.redoNote = await G.noteNow(s); await read('afterRedo')
  await G.dayOf(s, 'Outlaw', '2027-01-20'); o.sheetAtEnd = await G.sheet(s, 'exist'); await G.shot(s, 'G8-2-outlaw-sheet-at-end', await G.sheetBox(s))
  G.row('G8 / F24 top-bar Undo/Redo around a stored none', 'CHECK', { ...o, errs: s.errs }, ['G8-1-after-two-undos.png', 'G8-2-outlaw-sheet-at-end.png'])
  await G.done(s)
}
G.dump('g-b' + (ONLY ? '-' + ONLY.replace(/,/g, '') : '') + '.json')
await G.closeAll()
