// [ASKCARD-TAP-OUTSIDE] his D3225 — the scenario designers' MUST cases no earlier walk had driven (chat 260's walker, 4 Dec 26),
// on the frozen build of the branch tip (3d994e76d). Each case its own fresh world (L.session).
//   cd raptor-port && WALK_DIR=D:/wt/u6d-dist-3d994e76d ISR_OUT=docs/img/handpass/2026-12-05-msq-s2-u6d/gaps-cards LOOK_URL=http://localhost:4471/ node scripts/handpass/n260/gaps-cards.mjs [F43 …]
//   WebKit (his iPhone's engine; the parts that need two fingers or a swipe are Chromium-only and say so):
//   ISR_ENGINE=webkit WALK_DIR=… ISR_OUT=docs/img/handpass/2026-12-05-msq-s2-u6d/gaps-cards-webkit LOOK_URL=… node scripts/handpass/n260/gaps-cards.mjs F25 F38
// Cases (ids of docs/superpowers/briefs/2026-12-05-msq-s2-u6d-scen-{fable,astra}.md): F43 · A38 · F42 · A30 (F34) · F38 (A44) ·
// F25 · F36 (A48) · A22 · A24 · A27 · A29 · F37 · F37r1, F37r2 (the two fixes F37's read found, chat 276) · A44b (a second finger).
// Assertions of the RIGHT behaviour — his D3225 and the builder's reading R1 ("a press off the card that lands on another
// control presses nothing else; a quick second press after it is an ordinary press" — since ruled D3286, 4 Dec 26); a PASS
// means it behaves so; re-running it is the re-walk.
import * as L from '../isr-A-lib.mjs'
import { join } from 'node:path'
const { tid, check, note } = L
const ENGINE = process.env.ISR_ENGINE === 'webkit' ? 'webkit' : 'chromium'
L.say(`gaps-cards v2 · engine ${ENGINE} · build ${process.env.WALK_DIR || '(served at ' + L.URL + ')'}`)
const sleep = ms => new Promise(r => setTimeout(r, ms))
const ONLY = process.argv.slice(2)
const want = s => !ONLY.length || ONLY.includes(s)
const pic = (page, id, size, what) => page.screenshot({ path: join(L.OUT, `${id}-${size}-${what}.png`) }).then(() => `${id}-${size}-${what}.png`)
const n = (page, sel) => page.locator(sel).count()
const up = (page, card) => n(page, `[data-testid="${card}"]`)
const setVal = (page, sel, v) => page.evaluate(([sel, v]) => { const r = document.querySelector(sel); const P = r.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement; Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(r, v); r.dispatchEvent(new Event('input', { bubbles: true })) }, [sel, v])
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const WIN = '[data-testid="win-inputedit"]', DAYWIN = '[data-testid="win-inputsday"]'
const SIZES = ['desktop', 'phone']
const CDP = ENGINE === 'chromium'
const peopleOf = (page, iid) => page.evaluate(iid => { const r = window.INPUTS.find(x => String(x.iid) === String(iid)); return r ? (r.people || []).map(e => e.p) : null }, iid)
const nInputs = page => page.evaluate(() => window.INPUTS.length)
const act = page => page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}${a.id ? '#' + a.id : ''}${a.dataset?.testid ? '[' + a.dataset.testid + ']' : ''}` : null })
const winTitle = page => page.evaluate(() => document.querySelector('[data-testid="win-inputedit"] .win-ttl')?.textContent?.replace(/\s+/g, ' ').trim() ?? null)
const rectOf = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top) } }, sel)

/* A POINT ON `sel` THAT NOTHING COVERS: its middle if free, else the free point nearest its middle (a 3px grid over its box)
   — on a phone the card lies over part of a neighbour, and a press must land on the neighbour itself. null = none free. */
const free = (page, sel, scroll = false) => page.evaluate(([s, scroll]) => {
  const e = [...document.querySelectorAll(s)].find(x => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 })
  if (!e) return null
  if (scroll) e.scrollIntoView({ block: 'center', inline: 'nearest' })
  const r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2
  const pts = []
  for (let y = r.top + 2; y < r.bottom - 1; y += 3) for (let x = r.left + 2; x < r.right - 1; x += 3) pts.push([x, y])
  pts.unshift([cx, cy]); pts.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy))
  for (const [x, y] of pts) { if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue; const h = document.elementFromPoint(x, y); if (h && e.contains(h)) return { x: Math.round(x), y: Math.round(y), sel: s, centre: Math.abs(x - cx) < 1 && Math.abs(y - cy) < 1 } }
  return null
}, [sel, scroll])
/* a free place inside `within` on nothing pressable ('empty'), or outside it ('behind') — off-walk.mjs's */
const spot = (page, within, card, kind) => page.evaluate(([within, card, kind]) => {
  const W = document.querySelector(within), C = document.querySelector(`[data-testid="${card}"]`)
  const PRESS = 'button, a, input, select, textarea, label, [role="button"], [tabindex]:not([tabindex="-1"]), .fchip, [data-testid^="cell-"], [data-inpedit], [data-iid]'
  const wr = W ? W.getBoundingClientRect() : null
  for (let j = 1; j < 24; j++) for (let i = 1; i < 24; i++) {
    const x = innerWidth * i / 24, y = innerHeight * j / 24
    const inW = wr && x > wr.left + 2 && x < wr.right - 2 && y > wr.top + 2 && y < wr.bottom - 2
    if (kind === 'empty' ? !inW : inW) continue
    const h = document.elementFromPoint(x, y)
    if (!h || (C && C.contains(h)) || h.closest(PRESS) || h.closest('#topbar, .topbar, header, .floatwin:not(' + within + ')')) continue
    if (kind === 'empty' && !(W && W.contains(h))) continue
    /* (v2: never a window's title bar — it is the window's drag handle, not its blank space) */
    if (kind === 'empty' && h.closest('.win-bar, .bidsheet-hd')) continue
    if (kind === 'behind' && W && W.contains(h)) continue
    return { x: Math.round(x), y: Math.round(y), at: `${h.tagName.toLowerCase()}.${String(h.className || '').split(' ')[0]}` }
  }
  return null
}, [within, card, kind])
/* a press, no wait after (the caller waits on what it needs) */
async function hit(page, tap, p) { if (tap) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y) }
async function pressAt(page, tap, p) { await hit(page, tap, p); await sleep(tap ? 650 : 250) }
async function pressSel(page, tap, sel) { const p = await free(page, sel); if (!p) throw new Error(`nothing free to press: ${sel}`); await pressAt(page, tap, p); return p }
/* a finger through Chrome's own touch input: down, held, moved by (dx, dy), rested, lifted (walk-scripts §4) */
async function finger(page, a, dx, dy, hold = 0) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a.x, y: a.y, id: 9 }] }); await sleep(hold || 40)
  for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: Math.round(a.x + dx * i / 10), y: Math.round(a.y + dy * i / 10), id: 9 }] }); await sleep(25) }
  await sleep(90)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(900)
}
/* one finger held on `a`, a second finger tapped on `b`, released in the order given ('second-first' | 'first-first') */
async function twoTaps(page, a, b, order) {
  const cdp = await page.context().newCDPSession(page)
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts })
  await T('touchStart', [{ x: a.x, y: a.y, id: 1 }]); await sleep(120)
  await T('touchStart', [{ x: a.x, y: a.y, id: 1 }, { x: b.x, y: b.y, id: 2 }]); await sleep(120)
  if (order === 'second-first') { await T('touchEnd', [{ x: b.x, y: b.y, id: 2 }]); await sleep(120); await T('touchEnd', []) }
  else { await T('touchEnd', [{ x: a.x, y: a.y, id: 1 }]); await sleep(120); await T('touchEnd', []) }
  await sleep(900)
}

/* ---- the Leave War's steps (off-walk.mjs / must-walk.mjs) ---- */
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
const lwP = (page, pid) => page.evaluate(pid => {
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (!k || !k.startsWith('raptor:leavewar/') || !k.endsWith(`@profile:${pid}`)) continue
    try { const v = JSON.parse(localStorage.getItem(k)); const p = v && (v.post || v); return { to: p.to ?? null, poOutcome: p.poOutcome ?? null } } catch { }
  }
  return null
}, pid)
const pressed = (page, sel) => page.locator(sel).filter({ visible: true }).first().getAttribute('aria-pressed').catch(() => null)
const SHEET = '.bidsheet[role="dialog"]', PO = '[data-testid="postout-sheet"]'
const CHIP = `${PO} [data-testid="postout-delete"]`, BOX = `${PO} [data-testid="postout-date"]`
const chipOf = o => `${PO} [data-testid="postout-${o}"]`
/* the posting line the sheet shows — what a person reads as saved */
const poLine = page => L.text(page, `${PO} [data-testid="postout-line"]`)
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
/* …and its date moved to 20 Dec (still to come), the sheet reopened from 22 Dec: a Delete chosen there waits for its date */
async function postedLater(page, tap, PID = 'dirty') {
  const { was } = await postedOut(page, tap, PID)
  await lwPress(page, tap, BOX)
  if (!(await n(page, '[data-testid="dcal-day-2026-12-20"]'))) await lwPress(page, tap, '[data-testid="dcal-next"]')
  await lwPress(page, tap, '[data-testid="dcal-day-2026-12-20"]'); await sleep(400)
  const sheet = async () => { if (!(await n(page, PO))) { await lwOpen(page, '2026-12-22'); await tapCell(page, tap, PID, '2026-12-22'); await page.locator(PO).waitFor({ timeout: 5000 }) } }
  await sheet()
  return { was, now: await lwP(page, PID), sheet }
}

/* ---- the Inputs' steps ---- */
const openRow = async (page, tap, iid) => { if (!(await n(page, WIN))) { await L.press(page, tap, `${DAYWIN} [data-testid="idy-row-${iid}"] [data-testid="idy-open"]`); await tid(page, 'win-inputedit').waitFor() } }
const shared3 = async (page, tap, keepDay = true, iso = '2026-07-15') => { const men = await L.freeMen(page, 3, [2]); return { men, iid: await L.fileOn(page, tap, iso, { type: 'Meeting', people: men, from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, keepDay) } }
async function asMember(page) {
  await page.evaluate(() => document.getElementById('logout').click()); await page.waitForSelector('#luser')
  await page.fill('#luser', 'us'); await page.fill('#lpass', 'us'); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(400)
}
/* the opened day brought in front of the input window by a press on its bar's free part (ask-walk.mjs B3) — on a phone,
   where the input window covers it, the input window pulled down by its bar first (Chromium's touch) */
/* desktop: the input window opens over the opened day (both at the right) — dragged left by its title (a mouse drag, before
   any card is up) so the day's lines show beside it; returns whether the window moved */
async function winAside(page) {
  const r0 = await rectOf(page, WIN)
  const g = await free(page, `${WIN} .win-ttl`)
  await page.mouse.move(g.x, g.y); await page.mouse.down(); await page.mouse.move(g.x - 8, g.y); await page.mouse.move(g.x - 760, g.y + 20, { steps: 12 }); await page.mouse.up(); await sleep(400)
  return !same(r0, await rectOf(page, WIN))
}
async function dayForward(page, tap) {
  const hitBar = () => page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); for (const x of [r.left + 70, r.left + 120, r.left + 40]) { const y = r.top + r.height / 2, h = document.elementFromPoint(x, y); if (h && e.contains(h) && !h.closest('.win-x, .win-tools, button')) return { x, y } } return null }, `${DAYWIN} .win-bar`)
  let bar = await hitBar()
  if (!bar && tap && CDP) { const g = await page.evaluate(() => { const r = document.querySelector('[data-testid="win-inputedit"] .win-bar').getBoundingClientRect(); return { x: Math.round(r.left + 60), y: Math.round(r.top + r.height / 2) } }); await finger(page, g, 0, 520); bar = await hitBar() }
  if (!bar && !tap) { const g = await page.evaluate(() => { const r = document.querySelector('[data-testid="win-inputedit"] .win-ttl, [data-testid="win-inputedit"] .win-bar').getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2 } }); await page.mouse.move(g.x, g.y); await page.mouse.down(); await page.mouse.move(g.x - 520, g.y + 40, { steps: 10 }); await page.mouse.up(); await sleep(300); bar = await hitBar() }
  if (bar) await pressAt(page, tap, bar)
  return !!bar
}

/* ============================================================ F43 — after the card is answered by its button, Escape, or Delete, the next press is ordinary */
if (want('F43')) for (const size of SIZES) {
  const id = 'F43', PID = 'dirty', { page, tap } = await L.session(size)
  const { now: p0, sheet } = await postedLater(page, tap)
  check(id, `${size} premise: Relay posted Overseas, last day 19 Dec`, p0?.poOutcome === 'overseas' && p0?.to === '2026-12-19', p0)
  const QUICK = tap ? 200 : 120
  /* (a) Cancel by its button, then at once SANS */
  await lwPress(page, tap, CHIP)
  const ca = await free(page, '[data-testid="postout-delete-cancel"]')
  await hit(page, tap, ca); await sleep(QUICK)
  const sans = await free(page, chipOf('sans'))
  await hit(page, tap, sans); await sleep(900)
  const a = await lwP(page, PID); const fa = await pic(page, id, size, 'a-cancel-then-sans')
  check(id, `${size} (a): Cancel pressed, then SANS ${QUICK} ms later — the card gone, SANS saved first time (line: ${await poLine(page)})`, !(await up(page, 'postout-delete-ask')) && a?.poOutcome === 'sans', { now: a, pic: fa })
  /* (b) Escape, then at once Overseas */
  await sheet(); await lwPress(page, tap, CHIP)
  await page.keyboard.press('Escape'); await sleep(QUICK)
  const os = await free(page, chipOf('overseas'))
  const b0 = { card: await up(page, 'postout-delete-ask'), sheet: await n(page, PO) }
  await hit(page, tap, os); await sleep(900)
  const b = await lwP(page, PID); const fb = await pic(page, id, size, 'b-escape-then-overseas')
  check(id, `${size} (b): Escape (the card goes, the sheet stays), then Overseas at once — saved first time (line: ${await poLine(page)})`, !b0.card && b0.sheet > 0 && b?.poOutcome === 'overseas', { afterEscape: b0, now: b, pic: fb })
  /* (c) the card's own Delete, then at once the next press: SANS if the sheet is still up, else his cell (the sheet opens) */
  await sheet(); await lwPress(page, tap, CHIP)
  const go = await free(page, '[data-testid="postout-delete-go"]')
  await hit(page, tap, go); await sleep(QUICK + 200)
  const c0 = await lwP(page, PID), sheetUp = await n(page, PO)
  check(id, `${size} (c) premise: the card's Delete saved a Delete posting waiting for 20 Dec`, c0?.poOutcome === 'delete' && c0?.to === '2026-12-19', { c0, sheetUp })
  if (sheetUp) {
    const s2 = await free(page, chipOf('sans'))
    if (!s2) L.notWalked(id, `${size} (c): no SANS chip on the sheet after the Delete`)
    else { await hit(page, tap, s2); await sleep(900); const c = await lwP(page, PID); const fc = await pic(page, id, size, 'c-delete-then-sans'); check(id, `${size} (c): after the card's Delete, SANS pressed at once — saved first time (line: ${await poLine(page)})`, c?.poOutcome === 'sans', { now: c, pic: fc }) }
  } else {
    const cell = await free(page, `[data-testid="cell-${PID}-2026-12-22"]`)
    if (!cell) L.notWalked(id, `${size} (c): the sheet closed after Delete and his cell is not uncovered`)
    else { await hit(page, tap, cell); await sleep(900); const fc = await pic(page, id, size, 'c-delete-then-cell'); check(id, `${size} (c): after the card's Delete the sheet closed; the next press, on his cell, opens it first time`, (await n(page, PO)) > 0, { sheet: await n(page, PO), pic: fc }) }
  }
  await page.context().close()
}

/* ============================================================ A38 — a press off onto the PO date box, and onto a typed box */
if (want('A38')) for (const size of SIZES) {
  const id = 'A38', PID = 'dirty', { page, tap } = await L.session(size)
  const { was } = await postedOut(page, tap)
  await lwPress(page, tap, CHIP)
  const bx = await free(page, BOX)
  if (!bx) L.notWalked(id, `${size} (a): the date box lies wholly under the card`)
  else {
    await hit(page, tap, bx); await sleep(900)
    const calDays = await page.locator('[data-testid^="dcal-day-"]').filter({ visible: true }).count()
    const f1 = await pic(page, id, size, 'a-date-box-off')
    check(id, `${size} (a): card up → a press on the PO date box (${bx.centre ? 'its middle' : 'its uncovered part'}) — the card gone, NO calendar opened, nothing saved`, !(await up(page, 'postout-delete-ask')) && calDays === 0 && same(await lwP(page, PID), was), { calDays, at: bx, pic: f1 })
    await hit(page, tap, await free(page, BOX)); await sleep(900)
    const cal2 = await page.locator('[data-testid^="dcal-day-"]').filter({ visible: true }).count()
    const f2 = await pic(page, id, size, 'a-date-box-again')
    check(id, `${size} (a'): the next press on the date box opens its calendar first time`, cal2 > 0, { calDays: cal2, pic: f2 })
  }
  await page.context().close()
}
if (want('A38')) for (const size of SIZES) {
  const id = 'A38i', { page, tap } = await L.session(size)
  const { iid } = await shared3(page, tap)
  await openRow(page, tap, iid)
  await page.locator('#inpEditPop #inpEditRmk').evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(300)
  await L.press(page, tap, '#inpEditDel')
  const box = await free(page, '#inpEditPop #inpEditRmk')
  if (!(await up(page, 'inped-delall')) || !box) { L.notWalked(id, `${size}: ${box ? 'the Delete card did not rise' : 'the Remarks box lies under the card or off the screen'}`); await page.context().close(); continue }
  const a0 = await act(page)
  await hit(page, tap, box); await sleep(700)
  const a1 = await act(page), v1 = await page.inputValue('#inpEditPop #inpEditRmk')
  const f1 = await pic(page, id, size, 'remarks-off')
  check(id, `${size}: Delete card up → a press on the Remarks box — the card gone, the box NOT focused (no caret / no keys), nothing typed or deleted`, !(await up(page, 'inped-delall')) && !String(a1).endsWith('#inpEditRmk') && v1 === 'as filed' && (await peopleOf(page, iid))?.length === 3, { focusBefore: a0, focusAfter: a1, value: v1, pic: f1 })
  await hit(page, tap, await free(page, '#inpEditPop #inpEditRmk')); await sleep(700)
  const a2 = await act(page)
  await page.keyboard.type(' x'); await sleep(200)
  const v2 = await page.inputValue('#inpEditPop #inpEditRmk')
  const f2 = await pic(page, id, size, 'remarks-again')
  check(id, `${size}: the next press on the Remarks box focuses it first time and typing lands`, String(a2).endsWith('#inpEditRmk') && v2 === 'as filed x', { focus: a2, value: v2, pic: f2 })
  await page.context().close()
}

/* ============================================================ F42 — a top-bar tab and the squadron picker pressed with a card up */
async function f42(id, size, page, tap, cardId, stays, close) {
  const pg0 = await page.evaluate(() => window.CURPAGE)
  const sq0 = await L.text(page, '#sqnMenuBtn')
  const targets = tap ? [['the ☰ menu', '#burger', async () => page.evaluate(() => { return !!document.querySelector('#drawer.open') })], ['the squadron picker', '#sqnMenuBtn', async () => (await n(page, '#sqnMenu')) > 0]]
    : [['the View-only Sched tab', '#topnav a[data-page="viewsched"]', async () => (await page.evaluate(() => window.CURPAGE)) !== pg0], ['the squadron picker', '#sqnMenuBtn', async () => (await n(page, '#sqnMenu')) > 0]]
  for (const [name, sel, did] of targets) {
    if (!(await up(page, cardId))) await raiseF42[cardId](page, tap)
    if (!(await up(page, cardId))) { check(id, `${size} premise: the card is up before ${name}`, false, null); continue }
    const p = await free(page, sel)
    if (!p) { const over = await page.evaluate(s => { const e = document.querySelector(s); if (!e) return 'not drawn'; const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h ? `${h.tagName.toLowerCase()}.${String(h.className || '').split(' ')[0]}` : 'nothing' }, sel); const f = await pic(page, id, size, `${cardId}-covered-${sel.replace(/[^a-z]+/gi, '-')}`); L.notWalked(id, `${size} ${cardId}: ${name} is covered — what lies over its middle: ${over} (${f}); a press there is a press on the page behind, walked by off-walk's c-behind`); continue }
    await pressAt(page, tap, p)
    const f = await pic(page, id, size, `${cardId}-${sel.replace(/[^a-z]+/gi, '-')}`)
    const out = { card: await up(page, cardId), did: await did(), page: await page.evaluate(() => window.CURPAGE), sqn: await L.text(page, '#sqnMenuBtn'), stays: await stays(), pic: f }
    check(id, `${size} ${cardId}: card up → a press on ${name} — the card gone, ${name} did nothing (page ${pg0}, squadron ${sq0} kept), the sheet or window still up`, !out.card && !out.did && out.page === pg0 && out.sqn === sq0 && out.stays, out)
  }
  /* then the squadron changed properly — the sheet or window closed by its own control first (the app refuses a squadron change with a window open) — and a tab pressed once: no stale card, no dead first press */
  await close()
  const sb = await free(page, '#sqnMenuBtn')
  if (!sb) { L.notWalked(id, `${size} ${cardId}: the squadron picker covered — the proper change not walked`); return }
  await pressAt(page, tap, sb)
  const row = await free(page, '#sqnMenu .sqm-row[aria-checked="false"]')
  if (!row) { const f = await pic(page, id, size, `${cardId}-squadron-list`); L.notWalked(id, `${size} ${cardId}: the squadron list did not open, or has no other squadron free to press (menu drawn: ${await n(page, '#sqnMenu')}, rows: ${JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#sqnMenu .sqm-row')].map(r => r.getAttribute('aria-checked') + ':' + r.textContent.trim())))}) (${f})`); return }
  await pressAt(page, tap, row); await sleep(800)
  const sq1 = await L.text(page, '#sqnMenuBtn')
  const pg1 = await page.evaluate(() => window.CURPAGE)
  const anyCard = await n(page, '.askcard, .inped-xask')
  const tab = tap ? null : await free(page, `#topnav a[data-page="${pg1 === 'viewsched' ? 'inputs' : 'viewsched'}"]`)
  let pg2 = null
  if (tab) { await pressAt(page, tap, tab); pg2 = await page.evaluate(() => window.CURPAGE) }
  else if (tap) { const bg = await free(page, '#burger'); if (bg) { await pressAt(page, tap, bg); pg2 = (await page.evaluate(() => { return !!document.querySelector('#drawer.open') })) ? 'drawer open' : 'drawer NOT open' } }
  const f = await pic(page, id, size, `${cardId}-after-squadron-change`)
  check(id, `${size} ${cardId}: the squadron changed by the picker (${sq0} → ${sq1}), no stale card on the new page, and the next press (${tap ? 'the ☰ menu' : 'a page tab'}) works first time`, sq1 !== sq0 && !anyCard && (tap ? pg2 === 'drawer open' : (pg2 && pg2 !== pg1)), { sq0, sq1, pageAfterPick: pg1, staleCards: anyCard, next: pg2, pic: f })
}
const raiseF42 = {
  'postout-delete-ask': async (page, tap) => { await lwPress(page, tap, CHIP) },
  'inped-delall': async (page, tap) => { await L.press(page, tap, '#inpEditDel') },
}
if (want('F42')) for (const size of SIZES) {
  const id = 'F42', { page, tap } = await L.session(size)
  const { was } = await postedOut(page, tap)
  await f42(id, size, page, tap, 'postout-delete-ask', async () => (await n(page, PO)) > 0, async () => { if (await up(page, 'postout-delete-ask')) await page.keyboard.press('Escape'); await sleep(200); if (await n(page, PO)) await page.keyboard.press('Escape'); await sleep(400) })
  note(id, `${size} posting as saved after all: ${JSON.stringify(await lwP(page, 'dirty'))} (was ${JSON.stringify(was)})`)
  await page.context().close()
}
if (want('F42')) for (const size of SIZES) {
  const id = 'F42i', { page, tap } = await L.session(size)
  const { iid } = await shared3(page, tap)
  await openRow(page, tap, iid)
  await f42(id, size, page, tap, 'inped-delall', async () => (await n(page, WIN)) > 0, async () => { if (await up(page, 'inped-delall')) await L.press(page, tap, '[data-testid="inped-delall-no"]'); await L.press(page, tap, '#inpEditCancel'); if (await n(page, DAYWIN)) await L.press(page, tap, '[data-testid="win-inputsday-x"]'); await sleep(300) })
  await page.context().close()
}

/* ============================================================ A30 / F34 — "+ Input" over unsaved work → "Open a new input…" → a press off */
if (want('A30')) for (const size of SIZES) for (const door of ['list', 'day']) {
  const id = `A30-${door}`, { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 2, [2])
  const a = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: [men[0]], from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, door === 'day')
  let ADD
  if (door === 'list') {
    await L.go(page, 'inputs')
    if (await page.locator('#inListBtn[aria-pressed="false"]').count()) await L.press(page, tap, '#inListBtn')
    await sleep(400)
    const ra = page.locator(`#page-inputs [data-iid="${a}"]:not(#inpCal *)`).filter({ visible: true }).first()
    if (!(await ra.count())) { L.notWalked(id, `${size}: the input's row not found in the list`); await page.context().close(); continue }
    await ra.scrollIntoViewIfNeeded(); await L.press(page, tap, ra); await tid(page, 'win-inputedit').waitFor()
    ADD = '#inNew'
  } else { await openRow(page, tap, a); ADD = `${DAYWIN} #icPopAdd` }
  await setVal(page, '#inpEditPop #inpEditRmk', 'typed, not saved')
  const t0 = await winTitle(page), c0 = await nInputs(page)
  let addP = await free(page, ADD)
  if (!addP && door === 'day') { const fw = await dayForward(page, tap); note(id, `${size}: the day brought forward by its bar: ${fw}`); addP = await free(page, ADD) }
  if (!addP && tap && CDP && door === 'list') { const g = await page.evaluate(() => { const r = document.querySelector('[data-testid="win-inputedit"] .win-bar').getBoundingClientRect(); return { x: Math.round(r.left + 60), y: Math.round(r.top + r.height / 2) } }); await finger(page, g, 0, 520); addP = await free(page, ADD) }
  if (!addP) { L.notWalked(id, `${size}: "+ Input" (${ADD}) lies under the input window and could not be uncovered`); await page.context().close(); continue }
  await pressAt(page, tap, addP)
  const q = await L.text(page, '[data-testid="inped-swap"]')
  check(id, `${size} premise: "+ Input" over unsaved work raises "…Open a new input and lose them?"`, /Open a new input and lose them\?/.test(q || ''), q)
  if (!(await up(page, 'inped-swap'))) { await page.context().close(); continue }
  /* the press off: on the page behind both windows, else an empty part of the input window */
  let off = await spot(page, WIN, 'inped-swap', 'behind'), where = 'the page behind'
  if (!off) { off = await spot(page, WIN, 'inped-swap', 'empty'); where = 'an empty part of the input window' }
  if (!off) { L.notWalked(id, `${size}: no free place to press off the card`); await page.context().close(); continue }
  await pressAt(page, tap, off)
  const f = await pic(page, id, size, 'off')
  const out = { card: await up(page, 'inped-swap'), title: await winTitle(page), newWin: await n(page, `${WIN} #inpEditDel`) === 0, typed: await page.inputValue('#inpEditPop #inpEditRmk').catch(() => null), inputs: await nInputs(page), at: off, where, pic: f }
  check(id, `${size}: card up → a press off on ${where} — the card gone, NO new input opened or created (window still "${t0}"), the unsaved words kept`, !out.card && out.title === t0 && !out.newWin && out.typed === 'typed, not saved' && out.inputs === c0, out)
  /* and the next press of + Input asks again (an ordinary press) */
  const ap = await free(page, ADD)
  if (ap) { await pressAt(page, tap, ap); check(id, `${size}: the next press of "+ Input" asks again first time`, (await up(page, 'inped-swap')) > 0, null) }
  else L.notWalked(id, `${size}: "+ Input" covered after the press off — the next press not walked`)
  await page.context().close()
}

/* ============================================================ F38 / A44 — phone: the input window's cards, a press outside it and its handle swiped;
   two fingers, one held ON a card */
if (want('F38')) for (const size of ['phone']) for (const cardId of ['inped-delall', 'inped-escask']) {
  const id = `F38-${cardId}`, { page, tap } = await L.session(size)
  const { iid } = await shared3(page, tap)
  await openRow(page, tap, iid)
  const raise = async () => { if (cardId === 'inped-delall') await L.press(page, tap, '#inpEditDel'); else { if ((await page.inputValue('#inpEditPop #inpEditRmk')) !== 'typed, not saved') await setVal(page, '#inpEditPop #inpEditRmk', 'typed, not saved'); await L.press(page, tap, '[data-testid="win-inputedit-x"]') } }
  const kept = async () => cardId === 'inped-delall' ? (await peopleOf(page, iid))?.length === 3 : (await page.inputValue('#inpEditPop #inpEditRmk').catch(() => null)) === 'typed, not saved' && (await L.rec(page, iid))?.remarks === 'as filed'
  /* (a) a tap outside the window: the strip of page the phone's window leaves at its edge */
  await raise()
  const out = await page.evaluate(() => { const w = document.querySelector('[data-testid="win-inputedit"]').getBoundingClientRect(); const cands = [[Math.round(w.left / 2), Math.round(w.top + w.height / 2)], [Math.round((w.right + innerWidth) / 2), Math.round(w.top + w.height / 2)], [Math.round(innerWidth / 2), Math.round((w.bottom + innerHeight) / 2)]]; for (const [x, y] of cands) { if (x < 1 || y < 1 || x >= innerWidth || y >= innerHeight) continue; const h = document.elementFromPoint(x, y); if (h && !h.closest('[data-testid="win-inputedit"]')) return { x, y, at: `${h.tagName.toLowerCase()}.${String(h.className || '').split(' ')[0]}`, win: [w.left, w.top, w.right, w.bottom].map(Math.round) } } return { none: true, win: [w.left, w.top, w.right, w.bottom].map(Math.round) } })
  if (out.none || !(await up(page, cardId))) L.notWalked(id, `${size} (a): ${out.none ? `no screen outside the window (window ${JSON.stringify(out.win)})` : 'the card did not rise'}`)
  else {
    const r0 = await rectOf(page, WIN)
    await pressAt(page, tap, out)
    const f = await pic(page, id, size, 'a-outside')
    const o = { card: await up(page, cardId), win: await n(page, WIN), moved: !same(await rectOf(page, WIN), r0), kept: await kept(), at: out, pic: f }
    check(id, `${size} (a): card up → a tap on the page outside the window — the card gone, the window still up and unmoved, its Cancel's effect`, !o.card && o.win > 0 && !o.moved && o.kept, o)
  }
  /* (b) the window's handle (its bar's grip) swiped down with the card up — Chromium's touch only */
  if (!CDP) { L.notWalked(id, `${size} (b): a swipe needs Chromium's touch input (WebKit's touches made in the page drive no drag — walk-scripts §4)`); await page.context().close(); continue }
  await raise()
  const g = await free(page, `${WIN} .win-grip`) || await free(page, `${WIN} .win-ttl`)
  if (!g || !(await up(page, cardId))) { L.notWalked(id, `${size} (b): ${g ? 'the card did not rise' : 'the handle is covered'}`); await page.context().close(); continue }
  const r0 = await rectOf(page, WIN)
  await finger(page, g, 0, 160)
  const r1 = await rectOf(page, WIN)
  const f2 = await pic(page, id, size, 'b-handle-swipe')
  const card1 = await up(page, cardId), kept1 = await kept()
  await finger(page, (await free(page, `${WIN} .win-grip`)) || g, 0, 160)
  const r2 = await rectOf(page, WIN)
  check(id, `${size} (b): card up → the window's handle swiped down 160 px — the card gone, the window not moved by that swipe, its Cancel's effect; a fresh swipe moves it`, !card1 && same(r0, r1) && kept1 && !same(r1, r2), { r0, r1, r2, card: card1, kept: kept1, pic: f2 })
  await page.context().close()
}
if (want('F38')) for (const size of ['phone']) {
  const id = 'A44', PID = 'dirty', { page, tap } = await L.session(size)
  if (!CDP) { L.notWalked(id, `${size}: two fingers need Chromium's touch input (WebKit's touches made in the page are not the browser's own)`); await page.context().close(); continue }
  const { was, sheet } = await postedOut(page, tap)
  for (const order of ['second-first', 'first-first']) {
    await sheet(); if (!(await up(page, 'postout-delete-ask'))) await lwPress(page, tap, CHIP)
    const words = await free(page, '[data-testid="postout-delete-ask"] .askcard-q')
    const sans = await free(page, chipOf('sans'))
    if (!words || !sans) { L.notWalked(id, `${size} ${order}: ${!words ? "the card's words" : 'SANS'} not uncovered`); continue }
    await twoTaps(page, words, sans, order)
    const f = await pic(page, id, size, `two-fingers-${order}`)
    const now = await lwP(page, PID)
    check(id, `${size}: card up → one finger held on the card's words, a second tapped on SANS, lifted ${order === 'second-first' ? 'second finger first' : 'first finger first'} — SANS not saved, nothing deleted (card ${(await up(page, 'postout-delete-ask')) ? 'still up' : 'gone'})`, same(now, was), { now, was, card: await up(page, 'postout-delete-ask'), words, sans, pic: f })
  }
  /* then a clean outside tap cancels it normally */
  await sheet(); if (!(await up(page, 'postout-delete-ask'))) await lwPress(page, tap, CHIP)
  const e = await spot(page, PO, 'postout-delete-ask', 'empty')
  if (e) { await pressAt(page, tap, e); check(id, `${size}: then a clean tap off the card cancels it — the card gone, nothing saved`, !(await up(page, 'postout-delete-ask')) && same(await lwP(page, PID), was), await lwP(page, PID)) }
  /* the input window's ✕ card: a finger on its words, a second on Save (a fresh world: the posting sheet's world above
     refuses to leave the Leave War with its sheet up) */
  await page.context().close()
  const { page: p2 } = await L.session(size)
  await a44x(id, size, p2, tap)
  await p2.context().close()
}
async function a44x(id, size, page, tap) {
  const { iid } = await shared3(page, tap)
  await openRow(page, tap, iid)
  await setVal(page, '#inpEditPop #inpEditRmk', 'typed, not saved')
  await L.press(page, tap, '[data-testid="win-inputedit-x"]')
  const w2 = await free(page, '[data-testid="inped-escask"] .inped-xask-q'), sv = await free(page, '#inpEditSave')
  if (!w2 || !sv) L.notWalked(id, `${size} ✕ card: ${!w2 ? "the card's words" : 'Save'} not uncovered`)
  else {
    await twoTaps(page, w2, sv, 'second-first')
    const f = await pic(page, id, size, 'xcard-two-fingers')
    check(id, `${size}: ✕ card up → a finger held on its words, a second tapped on Save — nothing saved, the window not closed`, (await L.rec(page, iid))?.remarks === 'as filed' && (await n(page, WIN)) > 0, { saved: (await L.rec(page, iid))?.remarks, win: await n(page, WIN), card: await up(page, 'inped-escask'), pic: f })
  }
}

/* ============================================================ F25 — phone: the sliver of SANS beside "Delete Relay?", and the card's words over SANS */
if (want('F25')) for (const size of ['phone']) {
  const id = 'F25', PID = 'dirty', { page, tap } = await L.session(size)
  const { was, sheet } = await postedOut(page, tap)
  await lwPress(page, tap, CHIP)
  const geo = await page.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round) }; return { sans: r('[data-testid="postout-sheet"] [data-testid="postout-sans"]'), card: r('[data-testid="postout-delete-ask"]'), q: r('[data-testid="postout-delete-ask"] .askcard-q') } })
  const q = await L.text(page, '[data-testid="postout-delete-ask"] .askcard-q')
  note(id, `${size} the card "${q}" at ${JSON.stringify(geo.card)}; SANS at ${JSON.stringify(geo.sans)}`)
  /* v2: the sliver is the part of SANS beside the card — the free point of SANS farthest from the card's box (v1 took the
     free point nearest SANS's middle, a 2 px strip 1 px above the card's top edge: an edge tap, kept below as a note) */
  const sl = await page.evaluate(() => {
    const e = document.querySelector('[data-testid="postout-sheet"] [data-testid="postout-sans"]'), c = document.querySelector('[data-testid="postout-delete-ask"]')
    const r = e.getBoundingClientRect(), k = c.getBoundingClientRect()
    /* v3: the middle of the strip of SANS left of the card (v2's "farthest point" took a corner 3 px inside the chip) */
    const sx = (r.left + Math.min(r.right, k.left)) / 2, sy = r.top + r.height / 2
    const h = document.elementFromPoint(sx, sy)
    if (!(k.left > r.left + 10) || !h || !e.contains(h)) return null
    return { x: Math.round(sx), y: Math.round(sy), d: Math.round(k.left - sx), strip: [Math.round(r.left), Math.round(Math.min(r.right, k.left))], centre: false }
  })
  if (!sl || sl.d < 0) L.notWalked(id, `${size} (a): ${!sl ? 'no part of SANS is uncovered' : 'the card does not cover SANS at this size — no sliver case'}`)
  else {
    await hit(page, tap, sl); await sleep(80); await pic(page, id, size, 'a-sliver-just-tapped'); await sleep(600)
    const f = await pic(page, id, size, 'a-sliver')
    const now = await lwP(page, PID)
    check(id, `${size} (a): a tap on the uncovered sliver of SANS at ${JSON.stringify(sl)} — the card gone, SANS not saved (line: ${await poLine(page)})`, !(await up(page, 'postout-delete-ask')) && same(now, was) && (await pressed(page, chipOf('sans'))) !== 'true', { now, sansLit: await pressed(page, chipOf('sans')), pic: f })
  }
  /* (b) the card's own words, where SANS lies beneath */
  await sheet(); if (!(await up(page, 'postout-delete-ask'))) await lwPress(page, tap, CHIP)
  const over = await page.evaluate(() => {
    const s = document.querySelector('[data-testid="postout-sheet"] [data-testid="postout-sans"]').getBoundingClientRect()
    const q = document.querySelector('[data-testid="postout-delete-ask"] .askcard-q, [data-testid="postout-delete-ask"] .askcard-sub')
    const c = q.getBoundingClientRect()
    const l = Math.max(s.left, c.left) + 3, r = Math.min(s.right, c.right) - 3, t = Math.max(s.top, c.top) + 2, b = Math.min(s.bottom, c.bottom) - 2
    if (l >= r || t >= b) return null
    for (let y = t; y <= b; y += 2) for (let x = l; x <= r; x += 3) { const h = document.elementFromPoint(x, y); if (h && h.closest('[data-testid="postout-delete-ask"]') && !h.closest('button')) return { x: Math.round(x), y: Math.round(y), on: h.className } }
    return null
  })
  if (!over) L.notWalked(id, `${size} (b): the card's words do not lie over SANS at this size`)
  else {
    await hit(page, tap, over); await sleep(80); await pic(page, id, size, 'b-words-just-tapped'); await sleep(600)
    const f = await pic(page, id, size, 'b-words-over-sans')
    const now = await lwP(page, PID)
    check(id, `${size} (b): a tap on the card's own words where SANS lies beneath (${JSON.stringify(over)}) — nothing at all: the card stays, SANS not saved, nothing deleted`, (await up(page, 'postout-delete-ask')) > 0 && same(now, was) && (await pressed(page, chipOf('sans'))) !== 'true', { now, card: await up(page, 'postout-delete-ask'), pic: f })
  }
  /* (c) an edge tap: SANS's free point nearest its middle — a strip just above the card's top edge (Fable 24's near miss):
     the card may stay or go, but SANS is never pressed */
  await sheet(); if (!(await up(page, 'postout-delete-ask'))) await lwPress(page, tap, CHIP)
  const edge = await free(page, chipOf('sans'))
  if (edge && !edge.centre) {
    const top = await page.evaluate(() => Math.round(document.querySelector('[data-testid="postout-delete-ask"]').getBoundingClientRect().top))
    await hit(page, tap, edge); await sleep(700)
    const f = await pic(page, id, size, 'c-edge-tap')
    const now = await lwP(page, PID)
    check(id, `${size} (c): a tap on SANS ${top - edge.y} px above the card's top edge at ${JSON.stringify(edge)} — SANS not pressed or saved (the card ${(await up(page, 'postout-delete-ask')) ? 'stayed up' : 'went'})`, same(now, was) && (await pressed(page, chipOf('sans'))) !== 'true', { now, card: await up(page, 'postout-delete-ask'), pic: f })
  }
  await page.context().close()
}

/* ============================================================ F36 / A48 — two cards up by the keyboard (desktop) */
if (want('F36')) for (const answer of ['delete', 'keep']) {
  const id = `F36-${answer}`, size = 'desktop', { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 4, [2])
  const a = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: men.slice(0, 3), from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, true)
  const b = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: [men[3]], from: '11:00', to: '12:00', title: 'Sim brief', remarks: 'second' }, true)
  await openRow(page, tap, a)
  /* v2: the day lay under the input window (v1's picture) — the window moved aside first, so both cards can be seen */
  const aside = await winAside(page)
  const lineFree = !!(await free(page, `${DAYWIN} [data-testid="idy-row-${b}"] [data-testid="idy-open"]`))
  check(id, `${size} premise: the input window dragged aside, the day's line for the second input uncovered`, aside && lineFree, { aside, lineFree })
  await L.press(page, tap, '#inpEditDel')
  const c1 = await up(page, 'inped-delall')
  /* the keyboard moved to b's line in the opened day (focus, as Tab would), and Delete pressed */
  await page.locator(`${DAYWIN} [data-testid="idy-row-${b}"] [data-testid="idy-open"]`).focus()
  await page.keyboard.press('Delete'); await sleep(400)
  const both = { winCard: await up(page, 'inped-delall'), dayCard: await up(page, 'idy-ask'), dayQ: await L.text(page, '[data-testid="idy-ask"]') }
  const f0 = await pic(page, id, size, 'two-cards-up')
  check(id, `${size} premise: the window's "Delete this input for all 3 people?" up, then the day's Delete key raises its own card too`, c1 > 0 && both.dayCard > 0, { ...both, pic: f0 })
  if (!both.dayCard) { await page.context().close(); continue }
  const btn = await free(page, `[data-testid="idy-del-${answer === 'delete' ? 'yes' : 'no'}"]`)
  if (!btn) { L.notWalked(id, `${size}: the day card's ${answer} button is covered`); await page.context().close(); continue }
  await pressAt(page, tap, btn); await sleep(300)
  const f1 = await pic(page, id, size, `day-card-${answer}-clicked`)
  const out = { dayCard: await up(page, 'idy-ask'), winCard: await up(page, 'inped-delall'), b: await peopleOf(page, b), a: await peopleOf(page, a), bLine: await n(page, `${DAYWIN} [data-testid="idy-row-${b}"]`), pic: f1 }
  if (answer === 'delete') check(id, `${size}: one click on the day card's Delete — it acts first time: the second input deleted (gone from the day), the day card gone; the window's input untouched (window card ${out.winCard ? 'still up' : 'gone'})`, !out.dayCard && out.b === null && out.bLine === 0 && out.a?.length === 3, out)
  else check(id, `${size}: one click on the day card's Keep — it answers first time: the day card gone, the second input kept; the window's input untouched (window card ${out.winCard ? 'still up' : 'gone'})`, !out.dayCard && out.b?.length === 1 && out.a?.length === 3, out)
  await page.context().close()
}
/* A48: the other order — the day's Delete-key card first (by the keyboard), then the window's Delete card by the keyboard; the
   window card's Keep clicked */
if (want('F36')) {
  const id = 'A48', size = 'desktop', { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 4, [2])
  const a = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: men.slice(0, 3), from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, true)
  const b = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: [men[3]], from: '11:00', to: '12:00', title: 'Sim brief', remarks: 'second' }, true)
  await openRow(page, tap, a)
  const aside = await winAside(page)
  check(id, `${size} premise: the input window dragged aside of the opened day`, aside, aside)
  await page.locator(`${DAYWIN} [data-testid="idy-row-${b}"] [data-testid="idy-open"]`).focus(); await page.keyboard.press('Delete'); await sleep(400)
  const d1 = await up(page, 'idy-ask')
  await page.locator('#inpEditDel').focus(); await page.keyboard.press('Enter'); await sleep(400)
  const both = { dayCard: await up(page, 'idy-ask'), winCard: await up(page, 'inped-delall') }
  const f0 = await pic(page, id, size, 'two-cards-up')
  note(id, `${size}: day card by Delete key: ${d1}; then the window's Delete by Enter: ${JSON.stringify(both)}`)
  if (!both.winCard) { L.notWalked(id, `${size}: the window's Delete card did not rise by the keyboard with the day card up (${JSON.stringify(both)}) — the two cards not both up this way`); await page.context().close() }
  else {
    const btn = await free(page, '[data-testid="inped-delall-yes"]')
    await pressAt(page, tap, btn); await sleep(300)
    const f1 = await pic(page, id, size, 'win-card-delete-clicked')
    const out = { winCard: await up(page, 'inped-delall'), dayCard: await up(page, 'idy-ask'), a: await peopleOf(page, a), b: await peopleOf(page, b), pic: f1 }
    check(id, `${size}: both up (the day's first) → one click on the window card's Delete acts first time — the shared input deleted; the other input untouched`, out.a === null && out.b?.length === 1, { ...out, before: both, f0 })
    await page.context().close()
  }
}

/* ============================================================ A22 — the shared input's Delete card in the input window over Edit Schedule */
if (want('A22')) for (const size of SIZES) {
  const id = 'A22', { page, tap } = await L.session(size)
  const { iid } = await shared3(page, tap, false)
  await L.go(page, 'editsched'); await sleep(600)
  /* v2: the input is drawn on the Scheduler Board's Personal Inputs line (ask-walk.mjs S9), not on the week — the board
     opened by pressing Wednesday's day head (`.sb-open`); on a phone, where no day head was found to press, by the app's
     own opener as S9 does (set-up, not a press under test); its Personal Inputs fold opened if shut */
  const head = await free(page, '.sb-open[data-sbday="2"]', true)
  let how = 'its day head pressed'
  if (head) await pressAt(page, tap, head)
  await sleep(600)
  const boardUp = () => page.evaluate(() => { const b = document.querySelector('#schedBoard'); if (!b) return false; const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden' })
  if (!(await boardUp())) { await page.evaluate(di => window.openScheduler(di), 2); await sleep(700); how = 'the app\'s opener (no day head to press at this size)' }
  const fold = page.locator('#schedBoard [data-pitog="2"]').first()
  if (await fold.count() && /⌄/.test(await fold.innerText())) { const fp = await free(page, '#schedBoard [data-pitog="2"]', true); if (fp) await pressAt(page, tap, fp); await sleep(300) }
  const sel = `#schedBoard [data-inpedit="${iid}"]`
  const lab = await free(page, sel, true)
  note(id, `${size}: the board opened by ${how}: ${await boardUp()}; the input's labels on it: ${await n(page, sel)}`)
  if (!lab) { const f = await pic(page, id, size, 'no-label'); L.notWalked(id, `${size}: no label of the input on the Scheduler Board to press (${await n(page, sel)} drawn; any input labels on the page: ${await n(page, '[data-inpedit]')}) (${f})`); await page.context().close(); continue }
  await pressAt(page, tap, lab)
  await page.locator('#inpEditDel').waitFor({ timeout: 5000 }).catch(() => {})
  /* the window the board's label opens — named by what holds the input's Delete */
  const FR = await page.evaluate(() => { const d = document.querySelector('#inpEditDel'); if (!d) return null; let w = d.parentElement, panel = null; while (w && w !== document.body) { const r = w.getBoundingClientRect(); if (r.width >= innerWidth - 2 && r.height >= innerHeight - 2) break; if (r.height > 300) panel = w; w = w.parentElement } if (!panel) return null; panel.setAttribute('data-gc-frame', '1'); return '[data-gc-frame="1"]' })
  if (!FR) { const f = await pic(page, id, size, 'no-window'); L.notWalked(id, `${size}: the label pressed opened no input window (${f})`); await page.context().close(); continue }
  note(id, `${size}: the input opened in ${FR}`)
  await L.press(page, tap, '#inpEditDel')
  const q = await L.text(page, '[data-testid="inped-delall"]')
  check(id, `${size} premise: the window over Edit Schedule asks "Delete this input for all 3 people?"`, /Delete this input for all 3 people\?/.test(q || ''), q)
  let off = await spot(page, FR, 'inped-delall', 'behind'), where = 'the schedule behind the window'
  if (!off && tap) { off = await page.evaluate(FR => { const w = document.querySelector(FR).getBoundingClientRect(); for (const [x, y] of [[Math.round(w.left / 2), Math.round(w.top + w.height / 2)], [Math.round((w.right + innerWidth) / 2), Math.round(w.top + w.height / 2)]]) { if (x < 1 || x >= innerWidth) continue; const h = document.elementFromPoint(x, y); if (h && !h.closest(FR) && !h.closest('button, a, input, textarea, select, [data-inpedit]')) return { x, y } } return null }, FR); where = 'the strip of schedule beside the phone window' }
  if (!off) { const f = await pic(page, id, size, 'no-place-outside'); L.notWalked(id, `${size}: no free place outside the window (${f}; frame ${JSON.stringify(await rectOf(page, FR))})`); await page.context().close(); continue }
  const r0 = await rectOf(page, FR), pg0 = await page.evaluate(() => window.CURPAGE)
  await pressAt(page, tap, off)
  const f = await pic(page, id, size, 'off-behind')
  const out = { card: await up(page, 'inped-delall'), win: await n(page, FR), moved: !same(await rectOf(page, FR), r0), people: await peopleOf(page, iid), page: await page.evaluate(() => window.CURPAGE), board: await n(page, '#schedBoard'), at: off, pic: f }
  check(id, `${size}: card up → a press on ${where} — the card gone, the input window still up and unmoved, all 3 people kept, still on Edit Schedule with the board up`, !out.card && out.win > 0 && !out.moved && out.people?.length === 3 && out.page === pg0 && out.board > 0, out)
  await page.context().close()
}

/* ============================================================ A24 — the member's "Take yourself out" through View-only Sched */
if (want('A24')) for (const size of SIZES) {
  const id = 'A24', { page, tap } = await L.session(size)
  const ranger = await page.evaluate(() => Object.keys(window.PEOPLE).find(id => window.PEOPLE[id].cs === 'Ranger'))
  const other = (await L.freeMen(page, 3, [2])).filter(x => x !== ranger).slice(0, 2)
  const iid = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: [ranger, ...other], from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' })
  await asMember(page)
  await L.go(page, 'viewsched'); await sleep(600)
  const btns = await n(page, `[data-inpedit="${iid}"]`)
  const lab = await free(page, `[data-inpedit="${iid}"]`, true)
  if (lab) { await pressAt(page, tap, lab) }
  const f = await pic(page, id, size, 'member-viewsched')
  const w = await n(page, WIN)
  if (!w) L.notWalked(id, `${size}: View-only Sched gives the member no door to his input's window (${btns} pressable labels of it; ${lab ? `pressed one: no window, note "${(await L.notes(page)).slice(-1)[0] || ''}"` : 'none drawn'}) — picture ${f}`)
  else note(id, `${size}: a window opened from View-only Sched — this case needs scripting further`)
  await page.context().close()
}

/* ============================================================ A27 — the member's Delete key on the opened day: "Take yourself out of this input?" */
if (want('A27')) for (const size of SIZES) {
  const id = 'A27', { page, tap } = await L.session(size)
  const ranger = await page.evaluate(() => Object.keys(window.PEOPLE).find(id => window.PEOPLE[id].cs === 'Ranger'))
  const other = (await L.freeMen(page, 3, [2])).filter(x => x !== ranger).slice(0, 2)
  const iid = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: [ranger, ...other], from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' })
  await asMember(page)
  await L.toInputsCal(page, tap); await L.incalMonth(page, tap, 2026, 7); await L.openDay(page, '2026-07-15')
  await page.locator(`${DAYWIN} [data-testid="idy-row-${iid}"] [data-testid="idy-open"]`).focus(); await page.keyboard.press('Delete'); await sleep(400)
  const q = await L.text(page, '[data-testid="idy-ask"]'), yes = await L.text(page, '[data-testid="idy-del-yes"]')
  check(id, `${size} premise: the member's Delete key asks to take himself out ("${q}", its button "${yes}")`, /Take yourself out/.test(q || '') && yes === 'Take me out', { q, yes })
  if (!(await up(page, 'idy-ask'))) { await page.context().close(); continue }
  const e = await spot(page, DAYWIN, 'idy-ask', 'empty')
  if (!e) { L.notWalked(id, `${size}: no empty place in the opened day`); await page.context().close(); continue }
  await pressAt(page, tap, e)
  const f = await pic(page, id, size, 'off-empty')
  const out = { card: await up(page, 'idy-ask'), day: await n(page, DAYWIN), people: await peopleOf(page, iid), line: await n(page, `${DAYWIN} [data-testid="idy-row-${iid}"]`), win: await n(page, WIN), at: e, pic: f }
  check(id, `${size}: card up → a press on the opened day's empty space — the card gone as "Stay in": the day still open, he and the other two still in it, no window opened`, !out.card && out.day > 0 && out.people?.length === 3 && out.people.includes(ranger) && out.line > 0 && !out.win, out)
  /* and the Delete key asks again; its Take me out still works */
  await page.locator(`${DAYWIN} [data-testid="idy-row-${iid}"] [data-testid="idy-open"]`).focus(); await page.keyboard.press('Delete'); await sleep(400)
  const yb = await free(page, '[data-testid="idy-del-yes"]')
  if (yb) { await pressAt(page, tap, yb); await sleep(300); const p = await peopleOf(page, iid); check(id, `${size}: asked again, its "Take me out" takes him out first press — the other two stay`, !!p && p.length === 2 && !p.includes(ranger), p) }
  await page.context().close()
}

/* ============================================================ A29 — "Open the other input…" raised from the opened day in front; tap elsewhere in the day, or on the editor */
if (want('A29')) for (const size of SIZES) for (const where of ['day', 'editor']) {
  const id = `A29-${where}`, { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 2, [2])
  const a = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: [men[0]], from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' }, true)
  const b = await L.fileOn(page, tap, '2026-07-15', { type: 'Meeting', people: [men[1]], from: '11:00', to: '12:00', title: 'Sim brief', remarks: 'second card' }, true)
  await openRow(page, tap, a)
  await setVal(page, '#inpEditPop #inpEditRmk', 'typed, not saved')
  const t0 = await winTitle(page)
  const OTHER = `${DAYWIN} [data-testid="idy-row-${b}"] [data-testid="idy-open"]`
  let op = await free(page, OTHER)
  if (!op) { const fw = await dayForward(page, tap); note(id, `${size}: the day brought forward by its bar: ${fw}`); op = await free(page, OTHER) }
  if (!op) { L.notWalked(id, `${size}: the other input's line in the opened day could not be uncovered`); await page.context().close(); continue }
  await pressAt(page, tap, op)
  const q = await L.text(page, '[data-testid="inped-swap"]')
  const inDay = await page.evaluate(() => !!document.querySelector('[data-testid="win-inputsday"] [data-testid="inped-swap"]'))
  check(id, `${size} premise: pressing the other input in the opened day raises "…Open <his> input and lose them?" at its line`, /Open .+ input and lose them\?/.test(q || ''), { q, drawnInsideTheDay: inDay })
  if (!(await up(page, 'inped-swap'))) { await page.context().close(); continue }
  const off = where === 'day' ? await spot(page, DAYWIN, 'inped-swap', 'empty') : await spot(page, WIN, 'inped-swap', 'empty')
  if (!off) { L.notWalked(id, `${size}: no free place in the ${where === 'day' ? 'opened day' : 'input window'} to press (it may be covered by the other window)`); await page.context().close(); continue }
  await pressAt(page, tap, off)
  const f = await pic(page, id, size, `off-${where}`)
  const out = { card: await up(page, 'inped-swap'), day: await n(page, DAYWIN), title: await winTitle(page), typed: await page.inputValue('#inpEditPop #inpEditRmk').catch(() => null), at: off, pic: f }
  check(id, `${size}: card up → a press on ${where === 'day' ? 'elsewhere in the opened day' : 'the original editor'} — the card gone as "Keep editing": the day still open, the first input still in the window ("${t0}") with its unsaved words, the other not opened`, !out.card && out.day > 0 && out.title === t0 && out.typed === 'typed, not saved', out)
  await page.context().close()
}

/* ============================================================ F37 — a card up (the ✕ card), then one of the window's other questions (the OIL question) by the keyboard */
if (want('F37')) for (const size of SIZES) {
  const id = 'F37', { page, tap } = await L.session(size)
  const SAT = '2026-07-18'
  const man = (await L.freeMen(page, 1, [2]))[0]
  await L.toInputsCal(page, tap); await L.incalMonth(page, tap, 2026, 7); await L.openDay(page, SAT)
  await L.press(page, tap, '#icPopAdd'); await page.locator('#inpEditPop #inpEditType').waitFor()
  await page.selectOption('#inpEditPop #inpEditType', 'Meeting')
  if (await page.locator('#inpEditPop #inpEditPerson').count()) await page.selectOption('#inpEditPop #inpEditPerson', man)
  const ad = page.locator('#inpEditPop #inpEditAllday'); if (await ad.count() && await ad.isChecked()) await ad.click()
  await page.fill('#inpEditPop #inpEditStart', '09:00'); await page.fill('#inpEditPop #inpEditEnd', '10:00')
  if (await page.locator('#inpEditPop #inpEditOwnTitle').count()) await page.fill('#inpEditPop #inpEditOwnTitle', 'Weekend brief')
  const c0 = await nInputs(page)
  await L.press(page, tap, '[data-testid="win-inputedit-x"]')
  const x = await up(page, 'inped-escask')
  /* the keyboard to Save (focus, as Tab would) and Enter */
  await page.locator('#inpEditSave').focus(); await page.keyboard.press('Enter'); await sleep(500)
  const oil = await n(page, '[data-testid="oilconf"]')
  const f0 = await pic(page, id, size, 'card-and-oil')
  check(id, `${size} premise: the ✕ card up, then Enter on Save raises the OIL question (a non-working day)`, x > 0 && oil > 0, { xCard: x, xCardNow: await up(page, 'inped-escask'), oil, pic: f0 })
  /* since his D3287 (4 Dec 26, chat 275): pressing Add closes "Close it and lose them?" at once — the note that saw the
     card still up is now a CHECK that it is gone */
  check(id, `${size}: Enter on Add → "Close it and lose them?" is gone at once, the OIL question alone in front (D3287)`, oil > 0 && !(await up(page, 'inped-escask')), { oil, xCardNow: await up(page, 'inped-escask'), pic: f0 })
  if (!oil) { await page.context().close(); continue }
  const yes = await free(page, '[data-testid="oilconf"] [data-testid="oil-yes"]') || await free(page, '[data-testid="oilconf"] .upconf-seg')
  if (!yes) { L.notWalked(id, `${size}: the OIL question's Yes is covered`); await page.context().close(); continue }
  await pressAt(page, tap, yes)
  const lit = await page.evaluate(() => [...document.querySelectorAll('[data-testid="oilconf"] .upconf-seg')].map(b => (b.className.match(/\bon(-pick)?\b/) ? '*' : '') + (b.textContent || '').trim()))
  const sv = await free(page, '[data-testid="oilconf-save"]')
  const saveOn = await page.locator('[data-testid="oilconf-save"]').isEnabled().catch(() => false)
  const f1 = await pic(page, id, size, 'oil-yes-pressed')
  check(id, `${size}: ✕ card and OIL question both up → one press on the OIL question's Yes answers it first time (its Add lit)`, saveOn, { answers: lit, saveOn, xCard: await up(page, 'inped-escask'), pic: f1 })
  /* the read calibrated: a second press on the same Yes, the ✕ card now gone */
  let saveOn2 = saveOn
  if (!saveOn) {
    const y2 = await free(page, '[data-testid="oilconf"] [data-testid="oil-yes"]') || await free(page, '[data-testid="oilconf"] .upconf-seg')
    await pressAt(page, tap, y2)
    saveOn2 = await page.locator('[data-testid="oilconf-save"]').isEnabled().catch(() => false)
    const f1b = await pic(page, id, size, 'oil-yes-pressed-again')
    note(id, `${size}: the same Yes pressed a second time (the ✕ card gone): Add lit ${saveOn2} (${f1b})`)
  }
  if (sv && saveOn2) {
    await pressAt(page, tap, sv); await sleep(400)
    if (await tid(page, 'docconf-nodoc').count()) await L.press(page, tap, '[data-testid="docconf-nodoc"]')
    const f2 = await pic(page, id, size, 'oil-save-pressed')
    check(id, `${size}: one press on its Save saves first time — the new input filed, the OIL question gone`, (await nInputs(page)) === c0 + 1 && !(await n(page, '[data-testid="oilconf"]')), { inputs: [c0, await nInputs(page)], oil: await n(page, '[data-testid="oilconf"]'), xCard: await up(page, 'inped-escask'), win: await n(page, WIN), pic: f2 })
  }
  await page.context().close()
}

/* ============================================================ F37r1 — the narrow read's first finding (GPT-6 Astra F1 / fresh Opus F1, chat 275; fixed
   `212d2c777`, walked by chat 276): a card of ANOTHER window — the opened day's "Delete this input?", raised by the Delete key
   on a line of the day — is up; the keys move to the input window's Add and Enter; the OIL question opens in front. ONE
   press on its Yes picks Yes (the day's card goes as its Cancel — nothing deleted). Before the fix that first press was
   only the day card's Cancel. A phone has no Delete key and its input window covers the day: not walkable there. */
if (want('F37r1')) for (const size of SIZES) {
  const id = 'F37r1', { page, tap } = await L.session(size)
  const SAT = '2026-07-18'
  const men = await L.freeMen(page, 2, [2])
  /* a line in the opened Saturday to press Delete on (its own OIL question answered Yes by fileOn) */
  const first = await L.fileOn(page, tap, SAT, { type: 'Meeting', people: [men[0]], from: '13:00', to: '14:00', title: 'Range brief', remarks: 'the line in the day' }, true)
  await L.press(page, tap, '#icPopAdd'); await page.locator('#inpEditPop #inpEditType').waitFor()
  await page.selectOption('#inpEditPop #inpEditType', 'Meeting')
  if (await page.locator('#inpEditPop #inpEditPerson').count()) await page.selectOption('#inpEditPop #inpEditPerson', men[1])
  const ad = page.locator('#inpEditPop #inpEditAllday'); if (await ad.count() && await ad.isChecked()) await ad.click()
  await page.fill('#inpEditPop #inpEditStart', '09:00'); await page.fill('#inpEditPop #inpEditEnd', '10:00')
  if (await page.locator('#inpEditPop #inpEditOwnTitle').count()) await page.fill('#inpEditPop #inpEditOwnTitle', 'Weekend brief')
  const LINE = `${DAYWIN} [data-testid="idy-row-${first}"] [data-testid="idy-open"]`
  if (tap) {
    const covered = !(await free(page, LINE))
    const f = await pic(page, id, size, 'window-over-day')
    L.notWalked(id, `${size}: a phone has no Delete key, and the input window covers the opened day (its line pressable: ${!covered}) — picture ${f}; carried by inpwin-f37read-astra.test.tsx F1 and inpwin-f37read-opus-1.test.tsx`)
    await page.context().close(); continue
  }
  const aside = await winAside(page)
  const c0 = await nInputs(page)
  /* the keys to the day's line (focus, as Tab would) and Delete */
  await page.locator(LINE).focus(); await page.keyboard.press('Delete'); await sleep(400)
  const q = await L.text(page, '[data-testid="idy-ask"]')
  const fa = await pic(page, id, size, 'day-card-up')
  check(id, `${size} premise: with the input window open beside it (moved aside: ${aside}), the Delete key on the day's line raises its card ("${q}")`, (await up(page, 'idy-ask')) > 0 && (await n(page, WIN)) > 0, { card: await up(page, 'idy-ask'), q, win: await n(page, WIN), pic: fa })
  if (!(await up(page, 'idy-ask'))) { await page.context().close(); continue }
  /* the keys to the input window's Add and Enter */
  await page.locator('#inpEditSave').focus(); await page.keyboard.press('Enter'); await sleep(500)
  const oil = await n(page, '[data-testid="oilconf"]')
  const f0 = await pic(page, id, size, 'card-and-oil')
  check(id, `${size} premise: Enter on Add raises the OIL question (a non-working day) — nothing filed or deleted yet`, oil > 0 && (await nInputs(page)) === c0, { oil, dayCardStillUp: await up(page, 'idy-ask'), inputs: [c0, await nInputs(page)], pic: f0 })
  if (!oil) { await page.context().close(); continue }
  const yes = await free(page, '[data-testid="oilconf"] [data-testid="oil-yes"]') || await free(page, '[data-testid="oilconf"] .upconf-seg')
  if (!yes) { L.notWalked(id, `${size}: the OIL question's Yes is covered`); await page.context().close(); continue }
  await pressAt(page, tap, yes)
  const lit = await page.evaluate(() => [...document.querySelectorAll('[data-testid="oilconf"] .upconf-seg')].map(b => (b.className.match(/\bon(-pick)?\b/) ? '*' : '') + (b.textContent || '').trim()))
  const saveOn = await page.locator('[data-testid="oilconf-save"]').isEnabled().catch(() => false)
  const f1 = await pic(page, id, size, 'oil-yes-pressed')
  check(id, `${size}: the day's Delete card and the OIL question both up → ONE press on the OIL question's Yes picks it (its Add lit)`, saveOn, { answers: lit, saveOn, pic: f1 })
  check(id, `${size}: …and that press set the day's card down as its Cancel — the card gone, the day's line still there, nothing deleted`, !(await up(page, 'idy-ask')) && (await n(page, `${DAYWIN} [data-testid="idy-row-${first}"]`)) > 0 && (await nInputs(page)) === c0 && !!(await peopleOf(page, first)), { dayCard: await up(page, 'idy-ask'), line: await n(page, `${DAYWIN} [data-testid="idy-row-${first}"]`), inputs: [c0, await nInputs(page)] })
  const sv = await free(page, '[data-testid="oilconf-save"]')
  if (sv && saveOn) {
    await pressAt(page, tap, sv); await sleep(400)
    if (await tid(page, 'docconf-nodoc').count()) await L.press(page, tap, '[data-testid="docconf-nodoc"]')
    const f2 = await pic(page, id, size, 'oil-save-pressed')
    check(id, `${size}: one press on its Add files the new input — one more input, the first still there, the OIL question gone`, (await nInputs(page)) === c0 + 1 && !!(await peopleOf(page, first)) && !(await n(page, '[data-testid="oilconf"]')), { inputs: [c0, await nInputs(page)], first: await peopleOf(page, first), oil: await n(page, '[data-testid="oilconf"]'), pic: f2 })
  }
  /* the next press is ordinary: the Delete key on the day's line asks again */
  if (await n(page, LINE)) { await page.locator(LINE).focus(); await page.keyboard.press('Delete'); await sleep(400); check(id, `${size}: afterwards the Delete key on the day's line asks again (the card is not left half-answered)`, (await up(page, 'idy-ask')) > 0, { card: await up(page, 'idy-ask') }) }
  await page.context().close()
}

/* ============================================================ F37r2 — the narrow read's second finding (GPT-6 Astra F2 / fresh Opus F2, chat 275; fixed
   `212d2c777`, walked by chat 276): "Close it and lose them?" up, then Save by the keyboard REFUSED because a field was
   changed behind the window ("Choose which to keep first") — the ✕ card is closed all the same (he chose to save, D3287),
   the window, his unsaved words and the both-ways panel stay, nothing saved. The field is changed behind the window the
   app's own way: its bar dragged a week on along the month behind (ask-at-inputs-a.mjs find 6) — a desktop's; a phone's
   input window covers the month, so it is not walkable there. Both keyboard routes: Enter on Save, Enter in Remarks. */
if (want('F37r2')) for (const size of SIZES) {
  const id = 'F37r2', { page, tap } = await L.session(size)
  const men = await L.freeMen(page, 1, [2])
  const iid = await L.fileOn(page, tap, '2026-07-21', { type: 'Meeting', people: men, from: '09:00', to: '10:00', title: 'Ops brief', remarks: 'as filed' })
  if (tap) {
    await page.locator(`#inpCal [data-iid="${iid}"]`).first().tap(); await sleep(700)
    const w = await n(page, WIN), bar = w ? await free(page, `#inpCal [data-iid="${iid}"]`) : null
    const f = await pic(page, id, size, 'window-over-month')
    L.notWalked(id, `${size}: the field is changed behind the window by dragging its bar on the month, which a phone's input window covers (window up: ${w}, the bar pressable behind it: ${!!bar}) — picture ${f}; carried by inpwin-f37read-astra.test.tsx F2 (both routes), inpwin-f37read-opus-2.test.tsx and inpwin-add-closes-xcard.test.tsx`)
    await page.context().close(); continue
  }
  await page.locator(`#inpCal [data-iid="${iid}"]`).first().click(); await tid(page, 'win-inputedit').waitFor()
  await setVal(page, '#inpEditPop #inpEditRmk', 'my unsaved words')
  await page.locator('#inpEdCal [data-iso="2026-07-22"]').click().catch(() => {}); await sleep(200)
  const a = await page.evaluate(iid => { const e = document.querySelector(`#inpCal [data-iid="${iid}"]`); const r = e.getBoundingClientRect(); return { x: r.left + 12, y: r.top + r.height / 2 } }, iid)
  const at = s => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, s)
  const from = await at('#inpCal [data-icday="2026-07-21"]'), to = await at('#inpCal [data-icday="2026-07-28"]')
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 6, a.y + 3, { steps: 3 }); await page.mouse.move(a.x + (to.x - from.x), a.y + (to.y - from.y), { steps: 12 }); await page.mouse.up(); await sleep(500)
  const saved0 = await L.rec(page, iid)
  const clash = await n(page, '[data-testid="inped-clash"]')
  check(id, `${size} premise: the input's bar dragged a week on behind its open window — the window's both-ways panel is up`, clash === 1, { clash, saved: saved0 })
  if (!clash) { await page.context().close(); continue }
  for (const route of ['Enter on Save', 'Enter in Remarks']) {
    const slug = route === 'Enter on Save' ? 'save' : 'remarks'
    await L.press(page, tap, '[data-testid="win-inputedit-x"]')
    const x = await up(page, 'inped-escask')
    const fa = await pic(page, id, size, `${slug}-xcard-up`)
    check(id, `${size} premise (${route}): ✕ pressed with unsaved words — "Close it and lose them?" is up`, x > 0, { xCard: x, pic: fa })
    if (!x) continue
    /* the note recorder skips a sentence equal to its last one, and the second route's refusal says the first's words
       again: a marker goes in first, so the same sentence said again is recorded again */
    const n0 = await page.evaluate(() => window.__notes.push('(marker)'))
    await page.locator(route === 'Enter on Save' ? '#inpEditSave' : '#inpEditPop #inpEditRmk').focus(); await page.keyboard.press('Enter'); await sleep(500)
    const said = (await L.notes(page)).slice(n0)
    const fb = await pic(page, id, size, `${slug}-refused`)
    const out = { xCard: await up(page, 'inped-escask'), said, win: await n(page, WIN), clash: await n(page, '[data-testid="inped-clash"]'), typed: await page.inputValue('#inpEditPop #inpEditRmk').catch(() => null), saved: await L.rec(page, iid), pic: fb }
    check(id, `${size} (${route}): Save refused ("Choose which to keep first") — "Close it and lose them?" is closed all the same; the window, his unsaved words and the both-ways panel stay, nothing saved`, !out.xCard && said.some(s => /Choose which to keep first/.test(s)) && out.win > 0 && out.clash === 1 && out.typed === 'my unsaved words' && same(out.saved, saved0), out)
  }
  /* the next press is ordinary: ✕ asks again, and its "Keep editing" answers first press */
  await L.press(page, tap, '[data-testid="win-inputedit-x"]')
  const again = await up(page, 'inped-escask')
  const keep = await free(page, '[data-testid="inped-escask"] button')
  check(id, `${size}: afterwards ✕ asks again`, again > 0, { xCard: again, firstButton: keep ? await L.text(page, '[data-testid="inped-escask"] button') : null })
  await page.context().close()
}

/* ============================================================ A44b — the plan-readers' ask (the reshape plan's §5.4 and §9, chat 270):
   a finger held ON the card, a second finger pressed on a chip, on a cell of the grid behind the sheet, and on a sheet's /
   window's handle (dragged 160 px), either finger lifted first, the first held 600 ms (past 400) after the second came down.
   The card's code lets a second finger pass while the first is on the card (the plan's boundary 4) — a PASS here means
   nothing was pressed, saved or moved; a FAIL is a finding for him with R1, not a fault to fix unasked.
   Measured first (chat 270's probe, Chromium): CDP 'touchEnd' with points releases THOSE points; a two-finger touch sends
   pointerdown / pointerup (the second non-primary) and NO click — so only a control that acts on the finger going down can be hit. */
async function twoFingers(page, a, b, { order, hold = 600, dy = 0 }) {
  const cdp = await page.context().newCDPSession(page)
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts })
  const A = { x: a.x, y: a.y, id: 1 }; let B = { x: b.x, y: b.y, id: 2 }
  await T('touchStart', [A]); await sleep(120)
  await T('touchStart', [A, B]); await sleep(60)
  if (dy) for (let i = 1; i <= 10; i++) { B = { x: b.x, y: Math.round(b.y + dy * i / 10), id: 2 }; await T('touchMove', [A, B]); await sleep(25) }
  await sleep(hold)
  if (order === 'second-first') { await T('touchEnd', [B]); await sleep(150); await T('touchEnd', [A]) }
  else { await T('touchEnd', [A]); await sleep(150); await T('touchEnd', [B]) }
  await sleep(900)
}
/* a free point on a grid cell (a "seat" of the Leave War) that nothing covers, outside `within` */
const freeCell = (page, within) => page.evaluate(within => {
  const W = document.querySelector(within), wr = W ? W.getBoundingClientRect() : null
  for (const e of document.querySelectorAll('[data-testid^="cell-"]')) {
    const r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6) continue
    const x = r.left + r.width / 2, y = r.top + r.height / 2
    if (x < 1 || y < 1 || x >= innerWidth || y >= innerHeight) continue
    if (wr && x > wr.left && x < wr.right && y > wr.top && y < wr.bottom) continue
    const h = document.elementFromPoint(x, y); if (h && e.contains(h)) return { x: Math.round(x), y: Math.round(y), cell: e.dataset.testid }
  }
  return null
}, within)
const lwState = async (page, PID) => ({ saved: await lwP(page, PID), po: await n(page, PO), sheets: await n(page, SHEET), rect: await rectOf(page, PO), card: await up(page, 'postout-delete-ask') })
if (want('A44b')) for (const size of ['phone']) {
  const id = 'A44b', PID = 'dirty'
  if (!CDP) { L.notWalked(id, `${size}: two fingers need Chromium's touch input`); continue }
  for (const target of ['sans', 'cell', 'handle']) for (const order of ['second-first', 'first-first']) {
    const { page } = await L.session(size), tap = true
    const { was, sheet } = await postedOut(page, tap)
    await sheet(); if (!(await up(page, 'postout-delete-ask'))) await lwPress(page, tap, CHIP)
    const words = await free(page, '[data-testid="postout-delete-ask"] .askcard-q')
    const b = target === 'sans' ? await free(page, chipOf('sans')) : target === 'cell' ? await freeCell(page, PO) : (await free(page, `${PO} .bidsheet-hd`) || await free(page, '.bidsheet-hd'))
    if (!words || !b) { L.notWalked(id, `${size} ${target} ${order}: ${!words ? "the card's words" : target} not uncovered`); await page.context().close(); continue }
    const s0 = await lwState(page, PID)
    await twoFingers(page, words, b, { order, dy: target === 'handle' ? 160 : 0 })
    const f = await pic(page, id, size, `${target}-${order}`)
    const s1 = await lwState(page, PID)
    check(id, `${size}: posting sheet's Delete card up → finger 1 held on the card's words, finger 2 on ${target === 'cell' ? `a grid cell behind the sheet (${b.cell})` : target === 'handle' ? "the sheet's handle, dragged down 160 px" : 'SANS'}, held 600 ms, ${order === 'second-first' ? 'finger 2' : 'finger 1'} lifted first — nothing saved, the sheet still up and unmoved, no other sheet opened (card ${s1.card ? 'still up' : 'gone'})`,
      same(s1.saved, was) && s1.po === s0.po && s1.sheets === s0.sheets && same(s1.rect, s0.rect), { before: s0, after: s1, words, b, pic: f })
    await page.context().close()
  }
  /* the input window's ✕ card: Save, the window's handle dragged, the page behind the window */
  for (const target of ['save', 'handle', 'behind']) for (const order of ['second-first', 'first-first']) {
    const { page } = await L.session(size), tap = true
    const { iid } = await shared3(page, tap)
    await openRow(page, tap, iid)
    await setVal(page, '#inpEditPop #inpEditRmk', 'typed, not saved')
    await L.press(page, tap, '[data-testid="win-inputedit-x"]')
    const words = await free(page, '[data-testid="inped-escask"] .inped-xask-q')
    const b = target === 'save' ? await free(page, '#inpEditSave') : target === 'handle' ? (await free(page, `${WIN} .win-grip`) || await free(page, `${WIN} .win-ttl`)) : await spot(page, WIN, 'inped-escask', 'behind')
    if (!words || !b) { L.notWalked(id, `${size} ✕ card ${target} ${order}: ${!words ? "the card's words" : target} not uncovered${target === 'behind' ? ' (the input window fills the phone)' : ''}`); await page.context().close(); continue }
    const st = async () => ({ saved: (await L.rec(page, iid))?.remarks ?? null, typed: await page.inputValue('#inpEditPop #inpEditRmk').catch(() => null), win: await n(page, WIN), rect: await rectOf(page, WIN), card: await up(page, 'inped-escask'), inputs: await nInputs(page) })
    const s0 = await st()
    await twoFingers(page, words, b, { order, dy: target === 'handle' ? 160 : 0 })
    const f = await pic(page, id, size, `xcard-${target}-${order}`)
    const s1 = await st()
    check(id, `${size}: input window's ✕ card up → finger 1 held on its words, finger 2 on ${target === 'save' ? 'Save' : target === 'handle' ? "the window's handle, dragged down 160 px" : `the page behind the window (${b.at})`}, held 600 ms, ${order === 'second-first' ? 'finger 2' : 'finger 1'} lifted first — nothing saved, the typed words kept, the window up and unmoved (card ${s1.card ? 'still up' : 'gone'})`,
      s1.saved === 'as filed' && s1.typed === 'typed, not saved' && s1.win > 0 && same(s1.rect, s0.rect) && s1.inputs === s0.inputs, { before: s0, after: s1, words, b, pic: f })
    await page.context().close()
  }
}

/* ============================================================ QPICS — the pictures for his questions R1 and A44 (chat 270): cropped
   to the posting sheet, the place pressed ringed in red (a drawn ring, taken off before the next press). Not a check. */
const ring = (page, pts) => page.evaluate(pts => { for (const p of pts) { const d = document.createElement('div'); d.className = 'qring'; Object.assign(d.style, { position: 'fixed', left: (p.x - p.r) + 'px', top: (p.y - p.r) + 'px', width: 2 * p.r + 'px', height: 2 * p.r + 'px', border: '3px solid #ff3b30', borderRadius: '50%', zIndex: 99999, pointerEvents: 'none', boxSizing: 'border-box' }); document.body.appendChild(d) } }, pts)
const unring = page => page.evaluate(() => document.querySelectorAll('.qring').forEach(e => e.remove()))
const sheetClip = async page => { const r = await page.evaluate(() => { const b = document.querySelector('[data-testid="postout-sheet"]').getBoundingClientRect(); return { x: 0, y: Math.max(0, b.top - 150), width: innerWidth, height: Math.min(innerHeight, b.bottom) - Math.max(0, b.top - 150) } }); return r }
if (want('QPICS')) for (const size of ['phone']) {
  const id = 'Q', { page, tap } = await L.session(size)
  const { was, sheet } = await postedOut(page, tap)
  await sheet(); await lwPress(page, tap, CHIP)
  const clip = await sheetClip(page)
  /* SANS's strip LEFT of the card (F25 (a)'s point) — a tap a pixel above the card's top edge is taken by the card
     (Chrome's touch adjustment; F25 (c)) */
  const sans = await page.evaluate(() => { const s = document.querySelector('[data-testid="postout-sheet"] [data-testid="postout-sans"]').getBoundingClientRect(), c = document.querySelector('[data-testid="postout-delete-ask"]').getBoundingClientRect(); return { x: Math.round((s.left + Math.min(s.right, c.left)) / 2), y: Math.round(s.top + s.height / 2) } })
  await ring(page, [{ ...sans, r: 22 }])
  await page.screenshot({ path: join(L.OUT, 'Q-R1-1-card-up-tap-sans.png'), clip }); await unring(page)
  await pressAt(page, tap, sans)
  await page.screenshot({ path: join(L.OUT, 'Q-R1-A-after-one-tap.png'), clip })
  note(id, `R1 A: after one tap on SANS — card ${await up(page, 'postout-delete-ask') ? 'up' : 'gone'}, saved ${JSON.stringify(await lwP(page, 'dirty'))} (was ${JSON.stringify(was)})`)
  await pressAt(page, tap, await free(page, chipOf('sans')))
  if (await up(page, 'postout-delete-ask')) await pressAt(page, tap, await free(page, chipOf('sans')))
  await page.screenshot({ path: join(L.OUT, 'Q-R1-B-sans-picked.png'), clip })
  note(id, `R1 B (the second tap, what B's one tap would give): saved ${JSON.stringify(await lwP(page, 'dirty'))}`)
  await page.context().close()
  /* A44: a finger resting on the card, a second dragging the sheet's handle */
  const s2 = await L.session(size), p2 = s2.page
  const o2 = await postedOut(p2, true); await o2.sheet(); await lwPress(p2, true, CHIP)
  const words = await free(p2, '[data-testid="postout-delete-ask"] .askcard-q'), hd = await free(p2, `${PO} .bidsheet-hd`)
  const full = { x: 0, y: 0, width: await p2.evaluate(() => innerWidth), height: await p2.evaluate(() => innerHeight) }
  const low = { x: 0, y: Math.round(full.height * 0.45), width: full.width, height: Math.round(full.height * 0.55) }
  await ring(p2, [{ ...words, r: 26 }, { ...hd, r: 26 }])
  await p2.screenshot({ path: join(L.OUT, 'Q-A44-1-two-fingers.png'), clip: low }); await unring(p2)
  await twoFingers(p2, words, hd, { order: 'second-first', dy: 160 })
  await p2.screenshot({ path: join(L.OUT, 'Q-A44-2-sheet-moved.png'), clip: low })
  note(id, `A44: sheet top ${JSON.stringify(await rectOf(p2, PO))}, card ${await up(p2, 'postout-delete-ask')}, saved ${JSON.stringify(await lwP(p2, 'dirty'))}`)
  await p2.context().close()
}

await L.finish(`gaps-cards-${ENGINE}`)
