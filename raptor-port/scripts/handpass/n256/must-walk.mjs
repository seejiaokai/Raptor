// [ASKCARD-TAP-OUTSIDE] the scenario designers' MUST cases chat 253's walk had not driven (chat 256, 4 Dec 26), on the
// frozen build of the branch tip. Each case its own fresh world (L.session).
//   cd raptor-port && WALK_DIR=D:/wt/u6d-dist-<sha> ISR_OUT=docs/img/handpass/2026-12-05-msq-s2-u6d/must LOOK_URL=http://localhost:4398/ node scripts/handpass/n256/must-walk.mjs [M1 …]
// M1 the date card raised FROM the open calendar (Fable 6) · M2 Escape, and Escape after a press off (Fable 14, Astra 47) ·
// M3 Undo after, and a press on the top bar's Undo with the card up (Fable 18, Astra 50) · M4 double press off the card,
// on the control that raised it, and a press held 3 s (Fable 19, 20, Astra 49) · M5 a drag, a long press, a scroll and a
// sheet or window drag begun off the card (Fable 8–10, Astra 39–41) · M6, M7 the code read's Astra 1 and 2 (chat 260).
// Assertions of the RIGHT behaviour — the build's intent, his D3225 and the builder's reading R1 ("a quick second tap is an
// ordinary tap" — since ruled D3286, 4 Dec 26); a PASS means it behaves so; re-running it is the re-walk.
import * as L from '../isr-A-lib.mjs'
import { join } from 'node:path'
const { tid, check } = L
const sleep = ms => new Promise(r => setTimeout(r, ms))
const ONLY = process.argv.slice(2)
const want = s => !ONLY.length || ONLY.includes(s)
const pic = (page, id, size, what) => page.screenshot({ path: join(L.OUT, `${id}-${size}-${what}.png`) })
const n = (page, sel) => page.locator(sel).count()
const up = (page, card) => n(page, `[data-testid="${card}"]`)
const setVal = (page, sel, v) => page.evaluate(([sel, v]) => { const r = document.querySelector(sel); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, v); r.dispatchEvent(new Event('input', { bubbles: true })) }, [sel, v])
const WIN = '[data-testid="win-inputedit"]'
const SHEET = '.bidsheet[role="dialog"]', SEL = '[data-testid="select-sheet"]', PO = '[data-testid="postout-sheet"]'
const CHIP = `${PO} [data-testid="postout-delete"]`, BOX = `${PO} [data-testid="postout-date"]`
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/* a free place to press: inside `within` on nothing pressable ('empty'), or outside it ('behind') — off-walk.mjs's */
const spot = (page, within, card, kind) => page.evaluate(([within, card, kind]) => {
  const W = document.querySelector(within), C = document.querySelector(`[data-testid="${card}"]`)
  const PRESS = 'button, a, input, select, textarea, label, [role="button"], [tabindex]:not([tabindex="-1"]), .fchip, [data-testid^="cell-"]'
  const wr = W ? W.getBoundingClientRect() : null
  for (let j = 1; j < 24; j++) for (let i = 1; i < 24; i++) {
    const x = innerWidth * i / 24, y = innerHeight * j / 24
    const inW = wr && x > wr.left + 2 && x < wr.right - 2 && y > wr.top + 2 && y < wr.bottom - 2
    if (kind === 'empty' ? !inW : inW) continue
    const h = document.elementFromPoint(x, y)
    if (!h || (C && C.contains(h)) || h.closest(PRESS) || h.closest('#topbar, .topbar, header')) continue
    if (kind === 'empty' && !(W && W.contains(h))) continue
    if (kind === 'behind' && W && W.contains(h)) continue
    return { x: Math.round(x), y: Math.round(y) }
  }
  return null
}, [within, card, kind])
/* the middle of the first of `sels` not covered by anything (the card) */
const mid = (page, sels) => page.evaluate(sels => {
  for (const s of sels) {
    const e = [...document.querySelectorAll(s)].find(x => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 })
    if (!e) continue
    const r = e.getBoundingClientRect(), x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2)
    const h = document.elementFromPoint(x, y)
    if (h && e.contains(h)) return { x, y, sel: s }
  }
  return null
}, [].concat(sels))
async function pressAt(page, tap, p) { if (tap) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); await sleep(tap ? 650 : 250) }
async function pressEmpty(page, tap, within, card) { const p = await spot(page, within, card, 'empty'); if (p) await pressAt(page, tap, p); return p }
/* two presses ~110 ms apart: the mouse's double-click, or two quick finger taps */
async function twice(page, tap, p) {
  if (tap) { await page.touchscreen.tap(p.x, p.y); await sleep(110); await page.touchscreen.tap(p.x, p.y) }
  else await page.mouse.dblclick(p.x, p.y)
  await sleep(900)
}
/* a finger put down, held `hold` ms, moved by (dx, dy) in steps, lifted — Chrome's touch, through the browser's own input */
async function finger(page, a, dx, dy, hold = 0) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a.x, y: a.y, id: 9 }] }); await sleep(hold || 40)
  for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: Math.round(a.x + dx * i / 10), y: Math.round(a.y + dy * i / 10), id: 9 }] }); await sleep(25) }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  /* (chat 272: must-r6's M5s (b') — run while another chat's full check loaded the PC — tapped Post out after the
     sideways scroll and no card came; (c) then dragged a sheet with no card on it. NOT reproduced: the case alone
     passed on that build and the one before it, with this wait, with the old fixed 900 ms and with no wait at all
     (WALK_NO_SETTLE=1), so its cause is not known. This waits on what the next step needs — everything that scrolls
     at rest — never a fixed time (D87), and (b') now records what that tap sent, so a repeat explains itself.) */
  if (process.env.WALK_NO_SETTLE) return
  await sleep(900)
  const at = () => page.evaluate(() => JSON.stringify([scrollX, scrollY, ...[...document.querySelectorAll('.mx-wrap, .bidsheet, .floatwin')].map(e => [e.scrollLeft, e.scrollTop])]))
  for (let i = 0, was = await at(); i < 40; i++) { await sleep(150); const now = await at(); if (now === was) break; was = now }
}
async function mouseDrag(page, a, dx, dy, hold = 0) {
  await page.mouse.move(a.x, a.y); await page.mouse.down(); if (hold) await sleep(hold)
  await page.mouse.move(a.x + 8, a.y); await page.mouse.move(a.x + dx, a.y + dy, { steps: 8 }); await page.mouse.up(); await sleep(900)
}
const rectOf = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top) } }, sel)

/* ---- the Leave War's steps (off-walk.mjs's) ---- */
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
async function lwOpen(page, iso) {
  await L.go(page, 'leavewar')
  await page.waitForSelector('[data-testid^="row-"]', { timeout: 15000 }); await sleep(500)
  const m = page.locator(`[data-testid="month-${MON[+iso.slice(5, 7) - 1]}"]:visible`).first()
  if (await m.count()) { await m.click(); await sleep(900) }
}
async function tapCell(page, tap, pid, iso) {
  const c = page.locator(`[data-testid="cell-${pid}-${iso}"]`).first()
  await c.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await sleep(300)
  const at = await c.evaluate(e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 } })
  if (tap) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y)
  await sleep(700)
}
async function lwPress(page, tap, sel) { const b = page.locator(sel).filter({ visible: true }).last(); await b.scrollIntoViewIfNeeded().catch(() => {}); if (tap) await b.tap(); else await b.click(); await sleep(tap ? 650 : 250) }
async function dragSel(page, tap, pid, from, to) {
  const c = page.locator(`[data-testid="cell-${pid}-${from}"]`).first()
  await c.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await sleep(350)
  const pt = d => page.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) } }, `[data-testid="cell-${pid}-${d}"]`)
  const a = await pt(from), b = await pt(to)
  if (tap) await finger(page, a, b.x - a.x, b.y - a.y, 450)
  else { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 8, a.y); await page.mouse.move(b.x, b.y, { steps: 6 }); await page.mouse.up(); await sleep(900) }
  await page.locator(SEL).waitFor({ timeout: 5000 })
}
/* his posting AS SAVED — his Leave War profile row (off-walk.mjs v2's reader; `to` his last day, the day before PO from) */
const lwP = (page, pid) => page.evaluate(pid => {
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (!k || !k.startsWith('raptor:leavewar/') || !k.endsWith(`@profile:${pid}`)) continue
    try { const v = JSON.parse(localStorage.getItem(k)); const p = v && (v.post || v); return { to: p.to ?? null, poOutcome: p.poOutcome ?? null } } catch { }
  }
  return null
}, pid)
const pressed = (page, sel) => page.locator(sel).filter({ visible: true }).first().getAttribute('aria-pressed').catch(() => null)
/* Dirty (Relay on screen) posted Overseas from 20 Nov through the one-day sheet; the Posted out sheet left up */
async function postedOut(page, tap, PID = 'dirty', ISO = '2026-11-20') {
  await lwOpen(page, ISO)
  await tapCell(page, tap, PID, ISO); await lwPress(page, tap, `${SHEET} [data-testid="bid-more"]`); await lwPress(page, tap, '[data-testid="bid-postout"]')
  if ((await pressed(page, `${SHEET} [data-testid="po-overseas"]`)) !== 'true') await lwPress(page, tap, `${SHEET} [data-testid="po-overseas"]`)
  await lwPress(page, tap, `${SHEET} [data-testid="po-confirm"]`); await sleep(500)
  const sheet = async () => { if (!(await n(page, PO))) { await tapCell(page, tap, PID, ISO); await page.locator(PO).waitFor({ timeout: 5000 }) } }
  await sheet()
  return { was: await lwP(page, PID), sheet }
}
const NBS = ['postout-sans', 'postout-none', 'postout-undo'].map(t => `${PO} [data-testid="${t}"]`)
const SIZES = ['desktop', 'phone']

/* ============================================================ M1 — the date card raised FROM the open calendar (Fable 6) */
if (want('M1')) for (const size of SIZES) {
  const id = 'M1', PID = 'dirty', { page, tap } = await L.session(size)
  const { sheet } = await postedOut(page, tap)
  const LATER = '2026-12-20', LAST = '2026-12-19'
  await lwPress(page, tap, BOX)
  if (!(await n(page, `[data-testid="dcal-day-${LATER}"]`))) await lwPress(page, tap, '[data-testid="dcal-next"]')
  await lwPress(page, tap, `[data-testid="dcal-day-${LATER}"]`); await sleep(400)
  await sheet(); await lwPress(page, tap, CHIP); await lwPress(page, tap, '[data-testid="postout-delete-go"]'); await sleep(400)
  const del = await lwP(page, PID)
  check(id, `${size} premise: a Delete posting from ${LATER}, still to come`, del?.to === LAST && del?.poOutcome === 'delete', del)
  const NOW = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })
  await lwPress(page, tap, BOX)
  const day = await mid(page, [`[data-testid="dcal-day-${NOW}"]`])
  if (!day) { L.notWalked(id, `${size}: today's day not on the open calendar`); await page.context().close(); continue }
  await pressAt(page, tap, day); await sleep(900)
  const cardUp = await up(page, 'postout-delete-ask'), cal = await page.locator('[data-testid^="dcal-day-"]').filter({ visible: true }).count()
  await pic(page, id, size, 'card-from-calendar')
  check(id, `${size}: the press that picks today on the calendar raises "Delete <him> now?" and it stays up (not closed by the very press that raised it); the calendar closed`, cardUp > 0 && cal === 0, { cardUp, calendarDays: cal, box: await L.text(page, BOX) })
  await pressEmpty(page, tap, PO, 'postout-delete-ask')
  const after = await lwP(page, PID)
  check(id, `${size}: then a press off it — the card gone, the date back to 20 Dec, still a Delete waiting`, !(await up(page, 'postout-delete-ask')) && same(after, del) && /20 Dec/.test((await L.text(page, BOX)) || ''), { after, box: await L.text(page, BOX) })
  await page.context().close()
}

/* ============================================================ M2 — Escape, and Escape after a press off (Fable 14, Astra 47) */
if (want('M2')) for (const size of SIZES) {
  const id = 'M2', PID = 'dirty', { page, tap } = await L.session(size)
  const { was, sheet } = await postedOut(page, tap)
  /* (a) card up → Escape: the card goes as Cancel, the sheet stays; Escape again closes the sheet */
  await lwPress(page, tap, CHIP); await page.keyboard.press('Escape'); await sleep(400)
  const a1 = { card: await up(page, 'postout-delete-ask'), sheet: await n(page, PO) }
  await page.keyboard.press('Escape'); await sleep(400)
  const a2 = await n(page, PO)
  check(id, `${size} (a): Escape takes the card only, the sheet stays; a second Escape closes the sheet`, !a1.card && a1.sheet > 0 && a2 === 0 && same(await lwP(page, PID), was), { a1, sheetAfterSecond: a2 })
  /* (b) card up → press off → Escape: ONE Escape closes the sheet (the card is not still "there" to it) */
  await sheet(); await lwPress(page, tap, CHIP); await pressEmpty(page, tap, PO, 'postout-delete-ask')
  const b0 = { card: await up(page, 'postout-delete-ask'), sheet: await n(page, PO) }
  await page.keyboard.press('Escape'); await sleep(400)
  check(id, `${size} (b): after a press off, one Escape closes the sheet`, !b0.card && b0.sheet > 0 && (await n(page, PO)) === 0 && same(await lwP(page, PID), was), { b0, sheetAfter: await n(page, PO) })
  /* (c) card up → press off → the Delete chip again: the card asks again, normally */
  await sheet(); await lwPress(page, tap, CHIP); await pressEmpty(page, tap, PO, 'postout-delete-ask'); await lwPress(page, tap, CHIP)
  await pic(page, id, size, 'asks-again')
  check(id, `${size} (c): after a press off, the Delete chip asks again at once`, (await up(page, 'postout-delete-ask')) > 0 && same(await lwP(page, PID), was), await lwP(page, PID))
  await lwPress(page, tap, '[data-testid="postout-delete-cancel"]')
  await page.context().close()
}
/* …and on the input window: the ✕ card, a press off it, then Escape — Escape is the window's ✕, so it asks again (the
   typing kept); a second Escape answers that card as its Cancel, the window and the typing still there (one layer each) */
if (want('M2')) for (const size of SIZES) {
  const id = 'M2i', { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 1, [2])
  const iid = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: men, from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, true)
  await L.press(page, tap, `[data-testid="idy-row-${iid}"] [data-testid="idy-open"]`); await tid(page, 'win-inputedit').waitFor()
  await setVal(page, '#inpEditPop #inpEditRmk', 'typed, not saved')
  await L.press(page, tap, '[data-testid="win-inputedit-x"]')
  const raised = await up(page, 'inped-escask')
  await pressEmpty(page, tap, WIN, 'inped-escask')
  const off = { card: await up(page, 'inped-escask'), win: await n(page, WIN) }
  await page.keyboard.press('Escape'); await sleep(400)
  const e1 = { card: await up(page, 'inped-escask'), win: await n(page, WIN) }
  await pic(page, id, size, 'escape-asks-again')
  await page.keyboard.press('Escape'); await sleep(400)
  const e2 = { card: await up(page, 'inped-escask'), win: await n(page, WIN), typed: await page.inputValue('#inpEditPop #inpEditRmk').catch(() => null) }
  check(id, `${size}: ✕ card → press off (card gone, window up) → Escape asks again → Escape answers it as Cancel, window and typing kept, nothing saved`,
    raised > 0 && !off.card && off.win > 0 && e1.card > 0 && e1.win > 0 && !e2.card && e2.win > 0 && e2.typed === 'typed, not saved' && (await L.rec(page, iid))?.remarks === 'as filed', { raised, off, e1, e2 })
  await page.context().close()
}

/* ============================================================ M3 — Undo after (Fable 18, Astra 50) */
if (want('M3')) for (const size of SIZES) {
  const id = 'M3', PID = 'dirty', { page, tap } = await L.session(size)
  const { was, sheet } = await postedOut(page, tap)
  const u0 = await L.undoState(page)
  /* (a) card up → press off: Undo exactly as before (no new step), nothing saved */
  await lwPress(page, tap, CHIP); await pressEmpty(page, tap, PO, 'postout-delete-ask')
  check(id, `${size} (a): after a press off, the top bar's Undo is as it was — no new step`, same(await L.undoState(page), u0) && same(await lwP(page, PID), was), { u0, now: await L.undoState(page) })
  /* (b) card up → a press where the top bar's Undo stands: the card only, nothing undone */
  await lwPress(page, tap, CHIP)
  const ub = await page.evaluate(() => { const b = document.getElementById('undoBtn'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } })
  if (ub) {
    await pressAt(page, tap, ub)
    check(id, `${size} (b): a press on the top bar's Undo with the card up takes the card only — the posting not undone, the sheet up`, !(await up(page, 'postout-delete-ask')) && (await n(page, PO)) > 0 && same(await lwP(page, PID), was), { now: await lwP(page, PID) })
  } else L.notWalked(id, `${size} (b): no Undo button found`)
  /* (c) after several presses off, the card's own Delete still saves the Delete posting — the press ON the card is never
     eaten. Undo does not take a posting back in this build (his D350: the greyed button says why) — v1 of this script
     expected it to, wrongly; the button's state is recorded */
  await sheet(); await lwPress(page, tap, CHIP); await pressEmpty(page, tap, PO, 'postout-delete-ask')
  await lwPress(page, tap, CHIP); await lwPress(page, tap, '[data-testid="postout-delete-go"]'); await sleep(600)
  const gone = await lwP(page, PID)
  await page.keyboard.press('Escape'); await sleep(300)
  await pic(page, id, size, 'after-delete')
  check(id, `${size} (c): after a press off, the card's own Delete still saves the Delete posting first time (Undo greyed for a posting, D350)`, gone?.poOutcome === 'delete', { gone, undo: await L.undoState(page) })
  await page.context().close()
}
/* …and on the Inputs: a saved edit, then the Delete card dismissed by a press off — Undo takes back THAT edit, Redo puts it back;
   a real Delete from the card, then Undo brings the input back with all three people */
if (want('M3')) for (const size of SIZES) {
  const id = 'M3i', { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 3, [2])
  const iid = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: men, from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, true)
  const open = async () => { if (!(await n(page, WIN))) { await L.press(page, tap, `[data-testid="idy-row-${iid}"] [data-testid="idy-open"]`); await tid(page, 'win-inputedit').waitFor() } }
  await open(); await setVal(page, '#inpEditPop #inpEditRmk', 'edited once'); await L.press(page, tap, '#inpEditSave'); await sleep(400)
  const saved = (await L.rec(page, iid))?.remarks
  await open(); await L.press(page, tap, '#inpEditDel')
  await pressEmpty(page, tap, WIN, 'inped-delall')
  const dismissed = !(await up(page, 'inped-delall'))
  await L.press(page, tap, '#inpEditCancel'); await sleep(300)
  await page.evaluate(() => document.getElementById('undoBtn')?.click()); await sleep(500)
  const undone = await L.rec(page, iid)
  await page.evaluate(() => document.getElementById('redoBtn')?.click()); await sleep(500)
  const redone = await L.rec(page, iid)
  check(id, `${size}: after a dismissed Delete card, Undo takes back the saved edit (not a phantom delete), Redo restores it`,
    saved === 'edited once' && dismissed && undone?.remarks === 'as filed' && undone?.people?.length === 3 && redone?.remarks === 'edited once', { saved, dismissed, undone: undone && [undone.remarks, undone.people], redone: redone && redone.remarks })
  await open(); await L.press(page, tap, '#inpEditDel'); await L.press(page, tap, '[data-testid="inped-delall-yes"]'); await sleep(500)
  const del = await L.rec(page, iid)
  await page.evaluate(() => document.getElementById('undoBtn')?.click()); await sleep(600)
  const back = await L.rec(page, iid)
  check(id, `${size}: a real Delete from the card deletes; Undo brings the input back with all 3 people`, !del && back?.people?.length === 3, { del, back: back && back.people })
  await page.context().close()
}

/* ============================================================ M4 — double press, and a press held (Fable 19, 20, Astra 49) */
if (want('M4')) for (const size of SIZES) {
  const id = 'M4', PID = 'dirty', { page, tap } = await L.session(size)
  const { was, sheet } = await postedOut(page, tap)
  /* (a) card up → a double press on a neighbour: the first press only closes the card; the second is an ordinary press and
     acts ONCE (the builder's reading R1) */
  await lwPress(page, tap, CHIP)
  const nb = await mid(page, NBS)
  await twice(page, tap, nb)
  const a = await lwP(page, PID)
  await pic(page, id, size, 'double-off')
  const acted = nb.sel.includes('sans') ? a?.poOutcome === 'sans' : nb.sel.includes('none') ? a?.poOutcome === 'none' : !a?.to
  check(id, `${size} (a): a double press on ${nb.sel.match(/postout-\w+/)[0]} with the card up — the card gone by the first, the second an ordinary press that acted once (R1, to put to him)`, !(await up(page, 'postout-delete-ask')) && acted, { pressed: nb.sel, now: a })
  await page.context().close()
}
if (want('M4')) for (const size of SIZES) {
  const id = 'M4b', PID = 'dirty', { page, tap } = await L.session(size)
  const { was } = await postedOut(page, tap)
  /* (b) a double press ON the Delete chip, no card up: the first raises the card; the second half of the same double press is
     not a press off it (the code read's fresh Opus F1, fixed chat 256) — the card ENDS UP, never a delete. v1 of this
     script passed "gone or up", and so passed the fault it had pictured (skill note 1180); tightened chat 260 */
  const c = await mid(page, [CHIP])
  await twice(page, tap, c)
  await pic(page, id, size, 'double-on-chip')
  check(id, `${size} (b): a double press on the Delete chip raises the card and it STAYS UP — never a delete, the posting as it was`, (await up(page, 'postout-delete-ask')) > 0 && same(await lwP(page, PID), was), { card: await up(page, 'postout-delete-ask'), now: await lwP(page, PID) })
  if (await up(page, 'postout-delete-ask')) await lwPress(page, tap, '[data-testid="postout-delete-cancel"]')
  /* (c) desktop: a press off the card held 3 s, then let go: nothing pressed on the let-go; the next press works once */
  if (!tap) {
    await lwPress(page, tap, CHIP)
    const nb = await mid(page, NBS)
    await page.mouse.move(nb.x, nb.y); await page.mouse.down(); await sleep(3000); await page.mouse.up(); await sleep(700)
    const held = await lwP(page, PID)
    await page.mouse.click(nb.x, nb.y); await sleep(700)
    const fresh = await lwP(page, PID)
    check(id, `${size} (c): a press off the card held 3 s then let go presses nothing; the next press on the same spot works first time`, !(await up(page, 'postout-delete-ask')) && same(held, was) && !same(fresh, was), { held, fresh, at: nb.sel })
  }
  await page.context().close()
}
/* (d) the input window's Delete card: a double press on its Cancel button closes the card, then closes the window — the input
   untouched */
if (want('M4')) for (const size of SIZES) {
  const id = 'M4i', { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 3, [2])
  const iid = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: men, from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, true)
  await L.press(page, tap, `[data-testid="idy-row-${iid}"] [data-testid="idy-open"]`); await tid(page, 'win-inputedit').waitFor()
  await L.press(page, tap, '#inpEditDel')
  const p = await mid(page, ['#inpEditCancel'])
  if (!p) { L.notWalked(id, `${size}: the window's Cancel lies under the card`); await page.context().close(); continue }
  await twice(page, tap, p)
  await pic(page, id, size, 'double-cancel')
  check(id, `${size}: a double press on the window's Cancel with the Delete card up — the card gone, then the window closed by the second press, the input untouched`, !(await up(page, 'inped-delall')) && (await n(page, WIN)) === 0 && (await L.rec(page, iid))?.people?.length === 3, { win: await n(page, WIN), rec: (await L.rec(page, iid))?.people })
  await page.context().close()
}

/* ============================================================ M5 — gestures begun off the card (Fable 8–10, Astra 39–41) */
/* the drag sheet up on Stuff 18–20 Nov, Post out → Delete chosen → its card; another man's cell exposed beside the sheet */
async function selCard(page, tap) {
  const PID = 'stuff', A = '2026-11-18', B = '2026-11-20'
  await lwOpen(page, A); await dragSel(page, tap, PID, A, B)
  await lwPress(page, tap, `${SEL} [data-testid="sel-more"]`); await lwPress(page, tap, '[data-testid="sel-postout"]')
  if ((await pressed(page, `${SEL} [data-testid="sel-po-delete"]`)) !== 'true') await lwPress(page, tap, `${SEL} [data-testid="sel-po-delete"]`)
  await lwPress(page, tap, `${SEL} [data-testid="sel-po-confirm"]`)
  return { PID, A, B }
}
const selText = page => page.evaluate(s => { const q = t => document.querySelector(`${s} [data-testid="${t}"]`)?.textContent?.replace(/\s+/g, ' ').trim() ?? null; return { who: q('sel-who'), span: q('sel-span') } }, SEL)
/* an exposed cell of another man, and one two days on in his row, both under nothing */
const exposedPair = (page, not) => page.evaluate(not => {
  for (const c of document.querySelectorAll('[data-testid^="cell-"]')) {
    const m = c.dataset.testid.match(/^cell-(.+)-(\d{4}-\d{2}-\d{2})$/); if (!m || m[1] === not) continue
    const d = new Date(m[2] + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 2)
    const o = document.querySelector(`[data-testid="cell-${m[1]}-${d.toISOString().slice(0, 10)}"]`); if (!o) continue
    const ok = e => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.top < 120) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && e.contains(h) ? { x: Math.round(x), y: Math.round(y) } : null }
    const a = ok(c), b = ok(o)
    if (a && b) return { pid: m[1], a, b }
  }
  return null
}, not)
if (want('M5')) for (const size of SIZES) {
  const id = 'M5', { page, tap } = await L.session(size)
  const { PID } = await selCard(page, tap)
  const s0 = await selText(page), sheets0 = await n(page, '.bidsheet')
  const pr = await exposedPair(page, PID)
  if (!pr) { L.notWalked(id, `${size} (a): no other man's cells exposed beside the drag sheet`); await page.context().close(); continue }
  /* (a) a drag (desktop) / a long press and drag (phone) begun on another man's cell: the card goes, no new selection */
  if (tap) await finger(page, pr.a, pr.b.x - pr.a.x, pr.b.y - pr.a.y, 550); else await mouseDrag(page, pr.a, pr.b.x - pr.a.x, pr.b.y - pr.a.y)
  await pic(page, id, size, 'drag-off')
  const s1 = await selText(page)
  check(id, `${size} (a): a ${tap ? 'long press and drag' : 'drag'} begun on ${pr.pid}'s cells with the card up — the card gone, the selection still ${s0.who} ${s0.span}, no new sheet`, !(await up(page, 'sel-po-delete-ask')) && same(s1, s0) && (await n(page, '.bidsheet')) === sheets0, { s0, s1, sheets: [sheets0, await n(page, '.bidsheet')] })
  /* …then a fresh one selects normally */
  if (tap) await finger(page, pr.a, pr.b.x - pr.a.x, pr.b.y - pr.a.y, 550); else await mouseDrag(page, pr.a, pr.b.x - pr.a.x, pr.b.y - pr.a.y)
  const s2 = await selText(page)
  await pic(page, id, size, 'drag-fresh')
  check(id, `${size} (a'): a fresh ${tap ? 'long press and drag' : 'drag'} there selects ${pr.pid}'s days at once`, !!s2.who && !same(s2, s0), { s2 })
  await page.context().close()
}
if (want('M5')) for (const size of ['phone']) {
  const id = 'M5s', { page, tap } = await L.session(size)
  const { PID } = await selCard(page, tap)
  const s0 = await selText(page)
  /* (b) a finger scroll begun off the card on the grid, up and then sideways: the card goes, the grid scrolls, nothing
     pressed; the next tap works */
  const scroll = () => page.evaluate(() => { const w = document.querySelector('.mx-wrap'); return { top: Math.round(w?.scrollTop ?? -1), left: Math.round(w?.scrollLeft ?? -1), win: Math.round(scrollY) } })
  for (const [way, dx, dy] of [['up', 0, -220], ['sideways', -200, 0]]) {
    if (!(await up(page, 'sel-po-delete-ask'))) await lwPress(page, tap, `${SEL} [data-testid="sel-po-confirm"]`)
    const pr = await exposedPair(page, PID)
    if (!pr) { L.notWalked(id, `${size} (b) ${way}: no exposed cell to start on`); continue }
    const before = await scroll()
    await finger(page, pr.a, dx, dy)
    const after = await scroll()
    await pic(page, id, size, `scroll-${way}`)
    check(id, `${size} (b) a finger scroll ${way} begun off the card — the card gone, the page or grid moved with the finger, the selection kept`, !(await up(page, 'sel-po-delete-ask')) && !same(before, after) && same(await selText(page), s0), { before, after, sel: await selText(page) })
  }
  /* (what the tap sends is heard on the window, after the app's own listeners there: `eaten` says the app stopped it.
     The card is waited for, up to 3 s, and how long it took is recorded — "first time" is one tap, not 650 ms) */
  await page.evaluate(() => {
    const log = window.__tapLog = []
    for (const t of ['pointerdown', 'pointerup', 'pointercancel', 'touchstart', 'touchend', 'click']) {
      /* (and once more as it leaves the page: whether anything deeper refused its default, which would cost the click) */
      window.addEventListener(t, e => { if (e.defaultPrevented) log.push(`${t} left the page with its default refused`) })
      window.addEventListener(t, e => log.push(`${Math.round(e.timeStamp)} ${t}${e.defaultPrevented ? ' (default refused)' : ''}${e.isPrimary === false ? ' (not primary)' : ''}${e.cancelBubble ? ' eaten' : ''} on ${e.target?.dataset?.testid || e.target?.className || e.target?.tagName}`), true)
    }
  })
  const t0 = Date.now()
  await lwPress(page, tap, `${SEL} [data-testid="sel-po-confirm"]`)
  const came = await tid(page, 'sel-po-delete-ask').first().waitFor({ timeout: 3000 }).then(() => true, () => false)
  const sent = await page.evaluate(() => window.__tapLog)
  /* (THE TEST BROWSER'S OWN LOST CLICK, measured by chat 272 with six of these running at once: on a busy PC Chromium
     sometimes makes no click of this tap — its down and up reach the button, nothing in the page stops them or refuses
     their default, and no click follows; the build before the fix does the same, 4 runs in 6. That is not the app's
     answer to the tap, so it is NOT WALKED, with what was sent, and the tap is made again so (c) has its card.) */
  const lost = !came && !sent.some(l => / click /.test(l)) && !sent.some(l => /eaten|refused/.test(l))
  if (lost) {
    L.notWalked(id, `${size} (b'): the test browser made no click of the tap (nothing in the page stopped or refused it) — sent ${JSON.stringify(sent)}; run it again on a quiet PC`)
    await lwPress(page, tap, `${SEL} [data-testid="sel-po-confirm"]`); await tid(page, 'sel-po-delete-ask').first().waitFor({ timeout: 3000 }).catch(() => {})
  } else check(id, `${size} (b'): the next ordinary tap (Post out again) works first time — the card asks again`, came, { ms: Date.now() - t0, sent })
  /* (c) the sheet's handle dragged down with the card up: the card goes, the sheet does not move on that drag; a fresh drag
     moves it */
  const hd = await mid(page, [`${SEL} .bidsheet-hd .who`, `${SEL} .bidsheet-hd`])
  const r0 = await rectOf(page, SEL)
  if (hd) {
    await finger(page, hd, 0, 150)
    const r1 = await rectOf(page, SEL)
    await pic(page, id, size, 'handle-off')
    await finger(page, hd, 0, 150)
    const r2 = await rectOf(page, SEL)
    check(id, `${size} (c): the sheet's handle dragged with the card up — the card gone, the sheet not moved; a fresh drag moves it`, !(await up(page, 'sel-po-delete-ask')) && same(r0, r1) && !same(r1, r2), { r0, r1, r2 })
  } else L.notWalked(id, `${size} (c): the sheet's handle not found uncovered`)
  await page.context().close()
}
/* (d) desktop: the input window's bar dragged with the ✕ card up — the card goes, the window does not move; a fresh drag moves
   it (Astra 39) */
if (want('M5')) for (const size of ['desktop']) {
  const id = 'M5w', { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 1, [2])
  const iid = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: men, from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, true)
  await L.press(page, tap, `[data-testid="idy-row-${iid}"] [data-testid="idy-open"]`); await tid(page, 'win-inputedit').waitFor()
  await setVal(page, '#inpEditPop #inpEditRmk', 'typed, not saved')
  await L.press(page, tap, '[data-testid="win-inputedit-x"]')
  const bar = await mid(page, [`${WIN} .win-bar .win-ttl`])
  const r0 = await rectOf(page, WIN)
  await mouseDrag(page, bar, 120, 60)
  const r1 = await rectOf(page, WIN)
  await pic(page, id, size, 'bar-off')
  const gone = !(await up(page, 'inped-escask'))
  await mouseDrag(page, bar, 120, 60)
  const r2 = await rectOf(page, WIN)
  check(id, `${size}: the window's bar dragged with the ✕ card up — the card gone, the window not moved, the typing kept; a fresh drag moves it`, gone && same(r0, r1) && !same(r1, r2) && (await page.inputValue('#inpEditPop #inpEditRmk')) === 'typed, not saved', { r0, r1, r2 })
  await page.context().close()
}

/* ============================================================ M6, M7 — the code read's two faults in a real browser (chat 260) */
/* M6 (Astra 1): desktop: the card up, a press held on a neighbour, a key (Shift, then a letter) pressed while it is held, the
   press let go on the neighbour — the card gone and NOTHING pressed (before the fix the key ended the swallow and the press's
   own click pressed what lay under it); the earlier case kept (Astra 6): after a press off is let go, the next key works at
   once — Escape closes the sheet; then a fresh click on the neighbour acts first time. */
if (want('M6')) for (const size of ['desktop']) {
  const id = 'M6', PID = 'dirty', { page, tap } = await L.session(size)
  const { was, sheet } = await postedOut(page, tap)
  for (const key of ['Shift', 'a']) {
    await sheet(); await lwPress(page, tap, CHIP)
    const nb = await mid(page, NBS)
    if (!nb) { L.notWalked(id, `${size} ${key}: no neighbour uncovered`); continue }
    await page.mouse.move(nb.x, nb.y); await page.mouse.down(); await sleep(150)
    await page.keyboard.press(key); await sleep(150)
    await page.mouse.up(); await sleep(700)
    const held = await lwP(page, PID)
    await pic(page, id, size, `key-${key}-held`)
    check(id, `${size}: card up → a press held on ${nb.sel.match(/postout-\w+/)[0]}, the key ${key} pressed while held, let go there — the card gone, nothing pressed`, !(await up(page, 'postout-delete-ask')) && same(held, was), { held, at: nb.sel })
  }
  /* (each step below measured against the posting as it stands just before it — on a build with the fault the steps above
     have already changed it) */
  await sheet(); await lwPress(page, tap, CHIP)
  const w2 = await lwP(page, PID)
  const e = await spot(page, PO, 'postout-delete-ask', 'empty')
  if (e) {
    await page.mouse.move(e.x, e.y); await page.mouse.down(); await sleep(120); await page.mouse.up(); await sleep(500)
    const cardGone = !(await up(page, 'postout-delete-ask'))
    await page.keyboard.press('Escape'); await sleep(400)
    check(id, `${size}: after a press off let go, the next key (Escape) works at once — the sheet closed`, cardGone && (await n(page, PO)) === 0 && same(await lwP(page, PID), w2), { cardGone, sheet: await n(page, PO) })
  } else L.notWalked(id, `${size}: no empty spot in the sheet`)
  await sheet()
  const w3 = await lwP(page, PID)
  const nb = await mid(page, NBS.filter(s => !(w3?.poOutcome === 'sans' && s.includes('sans'))))
  await page.mouse.click(nb.x, nb.y); await sleep(700)
  check(id, `${size}: a fresh click on ${nb.sel.match(/postout-\w+/)[0]} with no card up acts first time`, !same(await lwP(page, PID), w3), { before: w3, now: await lwP(page, PID) })
  await page.context().close()
}
/* M7 (Astra 2): phone: the drag sheet's Delete card up; one finger down on another man's cell (off the card), a SECOND finger
   put down on the sheet's handle and dragged 150 px while the first is held, both lifted — the card gone, the sheet NOT
   moved, the selection kept, no new sheet; then a fresh one-finger drag of the handle moves the sheet. Two touch points
   through the browser's own input (CDP). */
async function twoFingers(page, a, b, dx, dy) {
  const cdp = await page.context().newCDPSession(page)
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts })
  await T('touchStart', [{ x: a.x, y: a.y, id: 1 }]); await sleep(60)
  await T('touchStart', [{ x: a.x, y: a.y, id: 1 }, { x: b.x, y: b.y, id: 2 }]); await sleep(60)
  for (let i = 1; i <= 10; i++) { await T('touchMove', [{ x: a.x, y: a.y, id: 1 }, { x: Math.round(b.x + dx * i / 10), y: Math.round(b.y + dy * i / 10), id: 2 }]); await sleep(25) }
  await T('touchEnd', [{ x: a.x, y: a.y, id: 1 }]); await sleep(60)
  await T('touchEnd', []); await sleep(900)
}
if (want('M7')) for (const size of ['phone']) {
  const id = 'M7', { page, tap } = await L.session(size)
  const { PID } = await selCard(page, tap)
  const s0 = await selText(page), sheets0 = await n(page, '.bidsheet')
  const pr = await exposedPair(page, PID)
  const hd = await mid(page, [`${SEL} .bidsheet-hd .who`, `${SEL} .bidsheet-hd`])
  if (!pr || !hd) { L.notWalked(id, `${size}: ${!pr ? 'no exposed cell' : 'the handle not uncovered'}`); await page.context().close(); continue }
  const r0 = await rectOf(page, SEL)
  await twoFingers(page, pr.a, hd, 0, 150)
  const r1 = await rectOf(page, SEL), s1 = await selText(page)
  await pic(page, id, size, 'two-fingers')
  check(id, `${size}: card up → a finger held on ${pr.pid}'s cell, a second finger drags the sheet's handle 150 px — the card gone, the sheet not moved, the selection still ${s0.who} ${s0.span}, no new sheet`, !(await up(page, 'sel-po-delete-ask')) && same(r0, r1) && same(s1, s0) && (await n(page, '.bidsheet')) === sheets0, { r0, r1, s0, s1 })
  await finger(page, hd, 0, 150)
  const r2 = await rectOf(page, SEL)
  check(id, `${size}: then a fresh one-finger drag of the handle moves the sheet`, !same(r1, r2), { r1, r2 })
  await page.context().close()
}

await L.finish('must-walk')
