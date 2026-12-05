// [ASKCARD-TAP-OUTSIDE] the walk of his D3225 (chat 253, 5 Dec 26), on the frozen build 67db5e7e4.
//   cd raptor-port && WALK_DIR=D:/wt/u6d-dist-67db5e7e4 ISR_OUT=docs/img/handpass/2026-12-05-msq-s2-u6d/off LOOK_URL=http://localhost:4398/ node scripts/handpass/n253/off-walk.mjs [C1 …]
// Every question card hanging from a control, raised as the card build's own walk raised it (scripts/handpass/ask-walk.mjs,
// set-ups copied), then pressed OFF the card three ways, each a fresh raise: (a) on a neighbouring control that would do
// something — it must do nothing; (b) on an empty part of the window or sheet the card stands in — the window stays;
// (c) on the page behind that window — the window stays, the page does nothing. After each: the card gone, its Cancel's
// effect (nothing deleted or saved, the choice that raised it still picked), a picture. Desktop by mouse, phone by finger.
// Assertions of the RIGHT behaviour: a PASS means correct; re-running it is the re-walk.
import * as L from '../isr-A-lib.mjs'
import { join } from 'node:path'
const { tid, note, check } = L
const sleep = ms => new Promise(r => setTimeout(r, ms))
const ONLY = process.argv.slice(2)
const want = s => !ONLY.length || ONLY.includes(s)
async function pic(page, id, size, what) { const f = join(L.OUT, `${id}-${size}-${what}.png`); await page.screenshot({ path: f }); return f }
const setVal = (page, sel, v) => page.evaluate(([sel, v]) => { const r = document.querySelector(sel); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, v); r.dispatchEvent(new Event('input', { bubbles: true })) }, [sel, v])
const WIN = '[data-testid="win-inputedit"]', DAYWIN = '[data-testid="win-inputsday"]'
const peopleOf = (page, iid) => page.evaluate(iid => { const r = window.INPUTS.find(x => String(x.iid) === String(iid)); return r ? (r.people || []).map(e => e.p) : null }, iid)
const up = (page, card) => page.locator(`[data-testid="${card}"]`).count()
const n = (page, sel) => page.locator(sel).count()

/* A PLACE TO PRESS OFF THE CARD: `kind` 'empty' — a point inside `within` on nothing that answers a press (no button, box,
   link, chip); 'behind' — a point outside `within` (the page behind it, or another window), again on nothing pressable,
   never inside the card or the top bar. Returns the point and what lies there, or null. */
const spot = (page, within, card, kind) => page.evaluate(([within, card, kind]) => {
  const W = document.querySelector(within), C = document.querySelector(`[data-testid="${card}"]`)
  const PRESS = 'button, a, input, select, textarea, label, [role="button"], [tabindex]:not([tabindex="-1"]), .fchip, [data-testid^="cell-"]'
  const wr = W ? W.getBoundingClientRect() : null
  const xs = [], ys = []
  for (let i = 1; i < 24; i++) { xs.push(innerWidth * i / 24); ys.push(innerHeight * i / 24) }
  for (const y of ys) for (const x of xs) {
    const inW = wr && x > wr.left + 2 && x < wr.right - 2 && y > wr.top + 2 && y < wr.bottom - 2
    if (kind === 'empty' ? !inW : inW) continue
    const h = document.elementFromPoint(x, y)
    if (!h || (C && C.contains(h)) || h.closest(PRESS) || h.closest('#topbar, .topbar, header')) continue
    if (kind === 'empty' && !(W && W.contains(h))) continue
    if (kind === 'behind' && W && W.contains(h)) continue
    return { x: Math.round(x), y: Math.round(y), at: `${h.tagName.toLowerCase()}${h.id ? '#' + h.id : ''}.${String(h.className || '').split(' ').slice(0, 2).join('.')}` }
  }
  return null
}, [within, card, kind])
async function pressPoint(page, tap, p) { if (tap) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); await sleep(tap ? 650 : 250) }
/* v2 (chat 256): `sel` one selector or a list, the first whose middle is not covered — on a phone the card can lie over the
   neighbour (C2's SANS chip under "Delete Relay?"), and v1's press then landed on the card itself. `onIt` says the press
   really met the neighbour; a press that did not is not this way's test (checked below). */
async function pressSel(page, tap, sel) {
  for (const s of [].concat(sel)) {
    const p = await page.evaluate(s => {
      const e = [...document.querySelectorAll(s)].find(x => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 })
      if (!e) return null
      e.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      const r = e.getBoundingClientRect(), x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2)
      const h = document.elementFromPoint(x, y)
      return { x, y, onIt: !!h && e.contains(h), sel: s }
    }, s)
    if (!p || !p.onIt) continue
    await pressPoint(page, tap, p); return p
  }
  return { onIt: false, tried: [].concat(sel) }
}
/* the three presses off the card, each after `raise()` (which must leave the card up); `stays` the window or sheet that must
   stay; `after` checks the Cancel's effect, returning [ok, what was seen] */
async function offThree(id, size, page, tap, { raise, card, within, neighbour, neighbourDid, after }) {
  for (const way of ['a-neighbour', 'b-empty', 'c-behind']) {
    await raise(); await sleep(300)
    if (!(await up(page, card))) { check(id, `${size} ${way}: premise — the card is up`, false, null); continue }
    let where
    if (way === 'a-neighbour') { where = await pressSel(page, tap, neighbour); if (!where.onIt) { check(id, `${size} ${way}: premise — a neighbour not under the card to press`, false, where); continue } }
    else {
      const p = await spot(page, within, card, way === 'b-empty' ? 'empty' : 'behind')
      if (!p) { L.notWalked(id, `${size} ${way}: no free place to press found`); continue }
      where = p; await pressPoint(page, tap, p)
    }
    await pic(page, id, size, `off-${way}`)
    const gone = !(await up(page, card))
    const stays = (await n(page, within)) >= 1
    const [ok, saw] = await after()
    const did = way === 'a-neighbour' ? await neighbourDid() : false
    check(id, `${size} ${way}: a press off the card at ${JSON.stringify(where)} — the card gone, the window or sheet still up, its Cancel's effect, nothing else pressed`, gone && stays && ok && !did, { gone, stays, saw, neighbourDid: did })
  }
}

/* ============================================================ C5 — "Delete this input for all 3 people?" */
if (want('C5')) for (const size of ['desktop', 'phone']) {
  const id = 'C5', { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 3, [2])
  const iid = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: men, from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, true)
  const open = async () => { if (!(await n(page, WIN))) { await L.press(page, tap, `[data-testid="idy-row-${iid}"] [data-testid="idy-open"]`); await tid(page, 'win-inputedit').waitFor() } }
  await offThree(id, size, page, tap, {
    raise: async () => { await open(); await L.press(page, tap, '#inpEditDel') }, card: 'inped-delall', within: WIN,
    neighbour: '#inpEditCancel', neighbourDid: async () => !(await n(page, WIN)),
    after: async () => { const p = await peopleOf(page, iid); return [p?.length === 3, p] },
  })
  await page.context().close()
}

/* ============================================================ C6 — "Take yourself out of this input?" (Ranger) */
if (want('C6')) for (const size of ['desktop', 'phone']) {
  const id = 'C6', { page, tap } = await L.session(size, 'ad')
  const ranger = await page.evaluate(() => Object.keys(window.PEOPLE).find(id => window.PEOPLE[id].cs === 'Ranger'))
  const other = (await L.freeMen(page, 3, [2])).filter(x => x !== ranger).slice(0, 2)
  const iid = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: [ranger, ...other], from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' })
  await page.evaluate(() => document.getElementById('logout').click()); await page.waitForSelector('#luser')
  await page.fill('#luser', 'us'); await page.fill('#lpass', 'us'); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(400)
  await L.toInputsCal(page, tap); await L.incalMonth(page, tap, 2026, 7); await L.openDay(page, '2026-07-15')
  const open = async () => { if (!(await n(page, WIN))) { await L.press(page, tap, `[data-testid="idy-row-${iid}"] [data-testid="idy-open"]`); await tid(page, 'win-inputedit').waitFor() } }
  await offThree(id, size, page, tap, {
    raise: async () => { await open(); await L.press(page, tap, '[data-testid="inped-takeout"]') }, card: 'inped-takeout-ask', within: WIN,
    neighbour: '#inpEditCancel', neighbourDid: async () => !(await n(page, WIN)),
    after: async () => { const p = await peopleOf(page, iid); return [!!p?.includes(ranger) && p.length === 3, p] },
  })
  await page.context().close()
}

/* ============================================================ C8 — the ✕'s "Close it and lose them?" */
if (want('C8')) for (const size of ['desktop', 'phone']) {
  const id = 'C8', { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 1, [2])
  const iid = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: men, from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, true)
  const open = async () => {
    if (!(await n(page, WIN))) { await L.press(page, tap, `[data-testid="idy-row-${iid}"] [data-testid="idy-open"]`); await tid(page, 'win-inputedit').waitFor() }
    if ((await page.inputValue('#inpEditPop #inpEditRmk')) !== 'typed, not saved') await setVal(page, '#inpEditPop #inpEditRmk', 'typed, not saved')
  }
  await offThree(id, size, page, tap, {
    raise: async () => { await open(); await L.press(page, tap, '[data-testid="win-inputedit-x"]') }, card: 'inped-escask', within: WIN,
    /* Save: pressed through the card's question it would save the typing */
    neighbour: '#inpEditSave', neighbourDid: async () => (await L.rec(page, iid))?.remarks !== 'as filed' || !(await n(page, WIN)),
    after: async () => { const v = await page.inputValue('#inpEditPop #inpEditRmk').catch(() => null); return [v === 'typed, not saved' && (await L.rec(page, iid))?.remarks === 'as filed', v] },
  })
  await page.context().close()
}

/* ============================================================ C4 — the Delete key's card on the opened day */
if (want('C4')) for (const size of ['desktop', 'phone']) {
  const id = 'C4', { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 2, [2])
  const iid = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: men, from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, true)
  const CARD = `${DAYWIN} [data-testid="idy-row-${iid}"]`
  await offThree(id, size, page, tap, {
    raise: async () => { if (await n(page, WIN)) await page.locator('#inpEditCancel').evaluate(b => b.click()); await page.locator(`${CARD} [data-testid="idy-open"]`).focus(); await page.keyboard.press('Delete') },
    card: 'idy-ask', within: DAYWIN,
    /* the card's own open button: pressed through the question it would open the input's window */
    neighbour: `${CARD} [data-testid="idy-open"]`, neighbourDid: async () => (await n(page, WIN)) > 0,
    after: async () => { const p = await peopleOf(page, iid); return [p?.length === 2, p] },
  })
  await page.context().close()
}

/* ============================================================ C7 — "Open the other input and lose them?" (desktop: the month's bar) */
if (want('C7')) for (const size of ['desktop']) {
  const id = 'C7', { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 2, [2])
  const a = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: [men[0]], from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, true)
  await L.press(page, tap, '[data-testid="win-inputsday-x"]').catch(() => {})
  const b = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: [men[1]], from: '11:00', to: '12:00', title: 'Sim brief', remarks: 'second card' }, true)
  const raise = async () => {
    if (!(await n(page, WIN))) { await page.locator(`[data-testid="idy-row-${a}"] [data-testid="idy-open"]`).first().evaluate(b => b.click()); await tid(page, 'win-inputedit').waitFor() }
    if ((await page.inputValue('#inpEditPop #inpEditRmk')) !== 'typed, not saved') await setVal(page, '#inpEditPop #inpEditRmk', 'typed, not saved')
    await page.locator(`#inpCal [data-iid="${b}"]`).first().click()
  }
  await offThree(id, size, page, tap, {
    raise, card: 'inped-swap', within: WIN,
    neighbour: '#inpEditCancel', neighbourDid: async () => !(await n(page, WIN)),
    after: async () => { const v = await page.inputValue('#inpEditPop #inpEditRmk').catch(() => null); return [v === 'typed, not saved' && (await L.rec(page, a))?.remarks === 'as filed', v] },
  })
  await page.context().close()
}

/* ---- the Leave War's own steps (ask-walk.mjs's, as they stand) ---- */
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
  if (tap) {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a.x, y: a.y, id: 7 }] }); await sleep(450)
    for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: Math.round(a.x + (b.x - a.x) * i / 8), y: Math.round(a.y + (b.y - a.y) * i / 8), id: 7 }] }); await sleep(30) }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } else { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 8, a.y); await page.mouse.move(b.x, b.y, { steps: 6 }); await page.mouse.up() }
  await sleep(900); await page.locator('[data-testid="select-sheet"]').waitFor({ timeout: 5000 })
}
const SHEET = '.bidsheet[role="dialog"]', SEL = '[data-testid="select-sheet"]', PO = '[data-testid="postout-sheet"]'
/* the man's posting AS SAVED (chat 256): his Leave War profile row, `raptor:leavewar/<squadron>@profile:<pid>` — `post.to`
   the post-out date, `post.poOutcome` which posting. v1 read `window.__lw`, which the built app does not expose, so every
   read came back null and C1–C3's "nothing saved" passed hollow (chat 253's block, Open 1). null = no profile row found —
   never taken as "nothing saved": each `after` below needs the row first. */
const lwP = (page, pid) => page.evaluate(pid => {
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (!k || !k.startsWith('raptor:leavewar/') || !k.endsWith(`@profile:${pid}`)) continue
    try { const v = JSON.parse(localStorage.getItem(k)); const p = v && (v.post || v); return { to: p.to ?? null, poOutcome: p.poOutcome ?? null } } catch { }
  }
  return null
}, pid)
const pressed = (page, sel) => page.locator(sel).filter({ visible: true }).first().getAttribute('aria-pressed').catch(() => null)

/* ============================================================ C1 — the one-day sheet's Post out, Delete chosen: "Delete <name>?" */
if (want('C1')) for (const size of ['desktop', 'phone']) {
  const id = 'C1', PID = 'wolf', ISO = '2026-11-20', { page, tap } = await L.session(size)
  await lwOpen(page, ISO)
  /* v2: what is saved of him before anything is pressed (no profile row yet, or one with no post-out date) — "nothing saved"
     is that, unchanged; the reader itself is proved on C2, where a saved posting shows up in it */
  const before = await lwP(page, PID)
  check(id, `${size} premise: no posting saved for him before`, !before?.to, before)
  const raise = async () => {
    if (!(await n(page, `${SHEET} [data-testid="po-confirm"]`))) { await tapCell(page, tap, PID, ISO); await lwPress(page, tap, `${SHEET} [data-testid="bid-more"]`); await lwPress(page, tap, '[data-testid="bid-postout"]') }
    if ((await pressed(page, `${SHEET} [data-testid="po-delete"]`)) !== 'true') await lwPress(page, tap, `${SHEET} [data-testid="po-delete"]`)
    await lwPress(page, tap, `${SHEET} [data-testid="po-confirm"]`)
  }
  const NBS = ['po-sans', 'po-overseas', 'po-none'].map(t => `${SHEET} [data-testid="${t}"]`)
  await offThree(id, size, page, tap, {
    raise, card: 'po-delete-ask', within: SHEET,
    neighbour: NBS, neighbourDid: async () => { for (const s of NBS) if ((await pressed(page, s)) === 'true') return true; return false },
    after: async () => { const p = await lwP(page, PID); const d = await pressed(page, `${SHEET} [data-testid="po-delete"]`); return [JSON.stringify(p) === JSON.stringify(before) && d === 'true', { p, deleteStillPicked: d }] },
  })
  await page.context().close()
}

/* ============================================================ C3 — the drag sheet's Post out, Delete chosen */
if (want('C3')) for (const size of ['desktop', 'phone']) {
  const id = 'C3', PID = 'stuff', A = '2026-11-18', B = '2026-11-20', { page, tap } = await L.session(size)
  await lwOpen(page, A)
  const before = await lwP(page, PID)
  check(id, `${size} premise: no posting saved for him before`, !before?.to, before)
  const raise = async () => {
    if (!(await n(page, `${SEL} [data-testid="sel-po-confirm"]`))) { if (!(await n(page, SEL))) await dragSel(page, tap, PID, A, B); await lwPress(page, tap, `${SEL} [data-testid="sel-more"]`); await lwPress(page, tap, '[data-testid="sel-postout"]') }
    if ((await pressed(page, `${SEL} [data-testid="sel-po-delete"]`)) !== 'true') await lwPress(page, tap, `${SEL} [data-testid="sel-po-delete"]`)
    await lwPress(page, tap, `${SEL} [data-testid="sel-po-confirm"]`)
  }
  const NBS = ['sel-po-sans', 'sel-po-overseas', 'sel-po-none'].map(t => `${SEL} [data-testid="${t}"]`)
  await offThree(id, size, page, tap, {
    raise, card: 'sel-po-delete-ask', within: SEL,
    neighbour: NBS, neighbourDid: async () => { for (const s of NBS) if ((await pressed(page, s)) === 'true') return true; return false },
    after: async () => { const p = await lwP(page, PID); const d = await pressed(page, `${SEL} [data-testid="sel-po-delete"]`); return [JSON.stringify(p) === JSON.stringify(before) && d === 'true', { p, deleteStillPicked: d }] },
  })
  await page.context().close()
}

/* ============================================================ C2 — the Posted out sheet's Delete chip, and a date moved to today */
if (want('C2')) for (const size of ['desktop', 'phone']) {
  const id = 'C2', PID = 'dirty', ISO = '2026-11-20', { page, tap } = await L.session(size)
  await lwOpen(page, ISO)
  await tapCell(page, tap, PID, ISO); await lwPress(page, tap, `${SHEET} [data-testid="bid-more"]`); await lwPress(page, tap, '[data-testid="bid-postout"]')
  if ((await pressed(page, `${SHEET} [data-testid="po-overseas"]`)) !== 'true') await lwPress(page, tap, `${SHEET} [data-testid="po-overseas"]`)
  await lwPress(page, tap, `${SHEET} [data-testid="po-confirm"]`); await sleep(500)
  const was = await lwP(page, PID)
  check(id, `${size} premise: the Overseas posting saved (the reader is not hollow)`, !!was?.to && was?.poOutcome === 'overseas', was)
  const sheet = async () => { if (!(await n(page, PO))) { await tapCell(page, tap, PID, ISO); await page.locator(PO).waitFor({ timeout: 5000 }) } }
  const CHIP = `${PO} [data-testid="postout-delete"]`
  /* the neighbours: a chip that would save another posting, or Undo post out — the first not under the card; any of them
     pressed through would change what is saved */
  const NBS = ['postout-sans', 'postout-none', 'postout-undo'].map(t => `${PO} [data-testid="${t}"]`)
  const changedFrom = async ref => JSON.stringify(await lwP(page, PID)) !== JSON.stringify(ref)
  await offThree(id, size, page, tap, {
    raise: async () => { await sheet(); await lwPress(page, tap, CHIP) }, card: 'postout-delete-ask', within: PO,
    neighbour: NBS, neighbourDid: () => changedFrom(was),
    after: async () => { const p = await lwP(page, PID); return [!!p && p.poOutcome === was?.poOutcome && p.to === was?.to, p] },
  })
  /* the date moved to today: its card hangs from the date box; a press off it puts the date back, as Cancel does */
  const NOW = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })
  /* v1 made the Delete on 20 Nov — already past, so it ran at once and deleted him, and the sheet could not reopen (chat
     253's block, Open 1). v2 (chat 256): the Overseas posting's date moved to 20 Dec first (still to come), THEN made a
     Delete — it waits for its date, and its date moved to today asks "Delete <him> now?" */
  /* saved, `to` is his LAST day — the day before the PO from date the box shows (v2's first run: PO from 20 Dec saved 19 Dec) */
  const LATER = '2026-12-20', LAST = '2026-12-19', BOX = `${PO} [data-testid="postout-date"]`
  /* the sheet for part two: his time ends 20 Dec, so a day after it (22 Dec) opens the Posted out sheet */
  const sheet2 = async () => { if (!(await n(page, PO))) { await lwOpen(page, '2026-12-22'); await tapCell(page, tap, PID, '2026-12-22'); await page.locator(PO).waitFor({ timeout: 5000 }) } }
  await sheet(); await lwPress(page, tap, BOX)
  if (!(await n(page, `[data-testid="dcal-day-${LATER}"]`))) await lwPress(page, tap, '[data-testid="dcal-next"]')
  await lwPress(page, tap, `[data-testid="dcal-day-${LATER}"]`); await sleep(400)
  const moved = await lwP(page, PID)
  check(id, `${size} premise: the posting's date moved to ${LATER}, still Overseas`, moved?.to === LAST && moved?.poOutcome === 'overseas', moved)
  await sheet2(); await lwPress(page, tap, CHIP); await lwPress(page, tap, '[data-testid="postout-delete-go"]'); await sleep(400)
  const del = await lwP(page, PID)
  check(id, `${size} premise: now a Delete posting dated ${LATER}, waiting for its date (he is still there)`, del?.to === LAST && del?.poOutcome === 'delete', del)
  await offThree(`${id}d`, size, page, tap, {
    raise: async () => { await sheet2(); await lwPress(page, tap, BOX); await lwPress(page, tap, `[data-testid="dcal-day-${NOW}"]`) }, card: 'postout-delete-ask', within: PO,
    neighbour: NBS, neighbourDid: () => changedFrom(del),
    after: async () => { const p = await lwP(page, PID); const box = await L.text(page, BOX); return [!!p && p.to === LAST && p.poOutcome === 'delete' && /20 Dec/.test(box || ''), { p, box }] },
  })
  await page.context().close()
}

await L.finish('off-walk')
