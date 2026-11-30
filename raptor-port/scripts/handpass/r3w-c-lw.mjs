// v2: the July chip by its real key (od-month-2026-07); Saturday's second credit 18:00–21:00; the member's closed-day award line RECORDed (the brief)
/* Walker C — W15 (F25, A1, A25), W16 (F26, F27, A26, A27) and W18's Leave War part: the OIL card's "Where it came from"
   for each source, as Saber and as Ranger (person bane), July closed and then open for bidding; a day of two credits
   and a hand award added; a credit Saber gave by tapping an unlit puck in OIL Earn; the card closed every way; every
   place an award or credit shows. Desktop, then the same world on a phone (storage carried, signed in again).
   Fixtures, all through the app's controls, as Saber:
     (a) Sat 18 Jul — Ranger put on the SDO desk (fill zone + crew palette); Saturday signed and published.
     (b) Sun 19 Jul — a Duty for Ranger 09:00–12:00, OIL answered Yes when filed; Sunday signed and published.
     (c) Tue 21 Jul — an award by hand on the grid (Grant OIL, FO, a reason, no giver).
     (d) the OIL tracker — Ranger's name → credit 1 day, a reason, its date as the box offers or 22 Jul.
     (e) Fri 17 Jul — a Duty for Ranger 13:00–16:00 (a working day, nothing asked), Friday made a public holiday, the
         day's OIL list answering No for it; then OIL Earn: Saber taps Ranger's unlit puck to credit him; Friday published.
   W16 after the W15 reads: a Duty for Ranger on Sat 18 13:00–16:00, Yes; Saturday's amendment published (two credits:
   schedule + input); then a hand award on Sat 18 too. */
import { open, signIn, signOut, go, pic, freshOut, sleep, press, fileInput, openDay, boardOn, boardOff, oilButton, oilOn,
  lwOpen, lwCell, lwSheet, shownToast, hoverPic, check, record, nw, log, summary, PHONE } from './r3w-c-lib.mjs'
import { chromium } from '@playwright/test'
import { serveFrozen } from './isr-serve.mjs'
console.log('r3w-c-lw v3 (chat 219: D2948)')
freshOut()
const SCHED = 'Worked out by the app from the published schedule.'
const INPUT = 'Worked out by the app from an accepted duty input.'
const HAND = 'Awarded by hand by an admin.'
const ME = 'bane'

const w = await open()
const { page, errors } = w
log('signed in ' + JSON.stringify(await signIn(page, 'ad')))

/* ---------- helpers ---------- */
async function publishDay(x, di) {
  const pg = x.page
  await boardOn(x, di)
  const sels = pg.locator(`#schedBoard select[data-sign][data-signday="${di}"]`).filter({ visible: true })
  const nS = await sels.count()
  for (let i = 0; i < nS; i++) {
    const s = sels.nth(i)
    if (await s.isDisabled()) continue
    const v = await s.inputValue()
    if (v && v !== '—') continue
    const opts = await s.locator('option').evaluateAll(os => os.map(o => o.value).filter(v => v && v !== '—'))
    await s.selectOption(opts[Math.min(i, opts.length - 1)]); await sleep(450)
    if (await pg.locator('[data-testid="win-oilday"]:visible').count()) { log(`day ${di}: the OIL list came up at sign box ${i} — Later`); await press(x, '[data-testid="odl-later"]'); await sleep(300) }
  }
  let b = pg.locator(`#schedBoard [data-beak="${di}"]`).filter({ visible: true }).first()
  if (!(await b.count())) b = pg.locator(`#schedBoard [data-alpub="${di}"]`).filter({ visible: true }).first()
  if (!(await b.count())) { log(`day ${di}: no publish button`); return null }
  const label = (await b.innerText()).trim(), dis = await b.isDisabled()
  if (dis) { log(`day ${di}: ${label} is off — ${await b.getAttribute('title')}`); return null }
  await press(x, b); await sleep(900)
  const conf = pg.getByRole('button', { name: /^(Publish|Yes|Confirm)/ }).filter({ visible: true }).first()
  if (await conf.count()) { await press(x, conf); await sleep(800) }
  const chip = await pg.evaluate(() => (document.querySelector('#schedBoard .verchip') || {}).innerText || '')
  log(`day ${di}: pressed "${label}", the day now ${chip}`)
  return chip
}
const MONK = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
async function ensureCell(x, iso) {
  if ((await x.page.evaluate(() => window.CURPAGE)) !== 'leavewar' || !(await x.page.locator(`[data-testid="cell-${ME}-${iso}"]`).count())) await lwOpen(x, iso)
  const c = x.page.locator(`[data-testid="cell-${ME}-${iso}"]`).first()
  await c.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }))
  await sleep(250)
  return c
}
/* tap a cell, read what opens, picture it; close it by `how` ('x' | 'esc' | 'outside') and prove it closed */
async function readCard(x, tag, iso, expected, how = 'x', who = 'Saber') {
  const pg = x.page
  const c = await ensureCell(x, iso)
  const box = await lwCell(pg, ME, iso)
  if (x.phone) { await c.tap(); await pic(pg, tag + '-at-tap'); await sleep(600) } else { await c.click(); await sleep(500) }
  const s = await lwSheet(pg)
  const f = s.which !== 'nothing' ? await pic(pg, tag + '-card', `[data-testid="${s.which}"]`, 8) : await pic(pg, tag + '-nothing')
  const said = `${who}, ${iso} (cell "${box.box}") opened ${s.which}: "${s.head}" · rows ${JSON.stringify(s.rows)} · list ${JSON.stringify(s.list)} · ${f}`
  if (expected === 'RECORD') record(tag, said)
  else if (expected == null) record(tag, said)
  else check(tag, s.source === expected, `Where it came from "${s.source}" (expected "${expected}") — ` + said)
  if (s.which !== 'nothing') await closeSheet(x, tag, s.which, how)
  return s
}
async function closeSheet(x, tag, which, how) {
  const pg = x.page
  const sheet = pg.locator(`[data-testid="${which}"]`)
  if (how === 'x') {
    const xb = sheet.locator('[data-testid="bid-cancel"], [data-testid="award-close"], [data-testid="daylist-close"], button.x').first()
    await press(x, xb)
  } else if (how === 'esc') {
    await pg.keyboard.press('Escape')
  } else {
    const pb = await sheet.boundingBox(), vp = pg.viewportSize()
    /* a point on the grid outside the card: the left edge of the screen, two thirds down, else above the card */
    let pt = { x: 30, y: Math.round(vp.height * 0.66) }
    if (pb && pt.x >= pb.x && pt.x <= pb.x + pb.width && pt.y >= pb.y && pt.y <= pb.y + pb.height) pt = { x: Math.round(vp.width / 2), y: Math.max(140, Math.round(pb.y - 40)) }
    if (x.phone) await pg.touchscreen.tap(pt.x, pt.y); else await pg.mouse.click(pt.x, pt.y)
  }
  await sleep(500)
  const after = await lwSheet(pg)
  check(tag + '-close-' + how, after.which === 'nothing', `the ${which} closed by ${how === 'x' ? 'its ✕' : how === 'esc' ? 'Escape' : 'a tap outside it'} — now open: ${after.which}`)
  if (after.which !== 'nothing') { await pg.keyboard.press('Escape'); await sleep(300) }
}
async function trackerRow(x, tag) {
  const pg = x.page
  if ((await pg.evaluate(() => window.CURPAGE)) !== 'leavewar') await go(pg, 'leavewar')
  await press(x, '[data-testid="oil-tracker"]'); await sleep(1100)
  const r = await pg.evaluate(p => {
    const row = document.querySelector(`[data-testid="oil-row-${p}"]`)
    if (!row) return { found: false }
    row.scrollIntoView({ block: 'center' })
    return { found: true, bal: (document.querySelector(`[data-testid="oil-bal-${p}"]`) || {}).textContent, text: (row.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 900) }
  }, ME)
  await sleep(300)
  const f = await pic(pg, tag + '-oil-tracker')
  record(tag, `the OIL tracker, Ranger's row: ${JSON.stringify(r)} · ${f}`)
  const xb = pg.locator('[data-testid="oil-close"]').filter({ visible: true }).first()
  if (await xb.count()) await press(x, xb)
  return r
}
async function bell(x, tag) {
  const pg = x.page
  const b = pg.locator('#notifyBell').filter({ visible: true }).first()
  if (!(await b.count())) { nw(tag, 'no bell drawn'); return }
  await press(x, b); await sleep(500)
  const lines = await pg.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line, [data-testid="bell-empty"]')].map(e => (e.innerText || '').replace(/\s+/g, ' ').trim()).slice(0, 12))
  const f = await pic(pg, tag + '-bell', '[data-testid="bell-list"]', 8)
  record(tag, `the bell's list: ${JSON.stringify(lines)} · ${f}`)
  await pg.keyboard.press('Escape'); await sleep(300)
  if (await pg.locator('[data-testid="bell-list"]:visible').count()) await press(x, b)
}

/* ---------- fixtures ---------- */
/* (a) Saturday: Ranger on the SDO desk, published */
await boardOn(w, 5)
await press(w, page.locator('#schedBoard [data-fill="d:5.0.0.+"]'))
await press(w, page.locator('#sbRoster .rpuck[data-person="bane"]'))
await sleep(300)
const onDesk = await page.evaluate(() => !!document.querySelector('#schedBoard [data-fill="d:5.0.0.+"] [data-person="bane"], #schedBoard .ppl [data-person="bane"]'))
check('fix-a', onDesk, 'Ranger stands on Saturday\'s SDO desk')
await publishDay(w, 5)
/* (b) Sunday: Duty for Ranger, Yes at filing, published */
const B = (await fileInput(w, '2026-07-19', { type: 'Duty', people: [ME], from: '09:00', to: '12:00', oil: 'yes' })).iid
log('Sunday input ' + B + ' ' + JSON.stringify(await page.evaluate(i => { const r = window.INPUTS.find(x => x.iid === i); return r && { oil: r.oil, acc: r.acc } }, B)))
await publishDay(w, 6)
await boardOff(w)
/* (e) Friday: Duty for Ranger, PH, No on the list, a tap in OIL Earn, published */
const E = (await fileInput(w, '2026-07-17', { type: 'Duty', people: [ME], from: '13:00', to: '16:00' })).iid
await go(page, 'inputs')
await press(w, '#inGear'); await page.locator('[data-testid="win-inputsset"]').waitFor()
await press(w, '[data-testid="iset-days"]'); await page.locator('[data-testid="win-days"]').waitFor()
if (await page.locator('[data-testid="days-tab-holidays"]:visible').count()) await press(w, '[data-testid="days-tab-holidays"]')
await press(w, '[data-testid="hol-add"]'); await page.locator('[data-testid="win-holiday"]').waitFor()
await press(w, '[data-testid="hol-kind-ph"]')
await page.fill('[data-testid="hol-name"]', 'Walk holiday')
for (let i = 0; i < 24; i++) { const m = await page.locator('[data-testid="holcal"]').getAttribute('data-month'); if (m === '2026-07') break; await press(w, m < '2026-07' ? '[data-testid="holcal-next"]' : '[data-testid="holcal-prev"]') }
await press(w, '[data-testid="holcal-day-2026-07-17"]'); await press(w, '[data-testid="holcal-day-2026-07-17"]')
await press(w, '[data-testid="hol-save"]'); await sleep(700)
if (await page.locator('[data-testid="win-oilday"]:visible').count()) {
  await press(w, `[data-testid="odl-no-${E}"]`)
  await press(w, '[data-testid="odl-save"]'); await sleep(500)
  if (await page.locator('[data-testid="win-oilday"]:visible').count()) await press(w, '[data-testid="win-oilday"] .win-x')
} else log('the day\'s OIL list did not come up after the holiday')
for (const sel of ['[data-testid="win-holiday"] .win-x', '[data-testid="win-days"] .win-x', '[data-testid="win-inputsset"] .win-x'])
  if (await page.locator(sel).filter({ visible: true }).count()) await press(w, sel)
log('Friday input ' + E + ' oil ' + await page.evaluate(i => JSON.stringify((window.INPUTS.find(x => x.iid === i) || {}).oil), E))
await boardOn(w, 4)
if (!(await oilOn(page))) log('OIL Earn: ' + await oilButton(w))
const puck = page.locator(`#schedBoard .seat.oilpk[data-oilp="${ME}"][data-oilitem="i:${E}"]`).filter({ visible: true }).first()
if (await puck.count()) {
  const h0 = await hoverPic(page, puck, 'fix-e-puck-before-tap')
  await press(w, puck); await sleep(400)
  const h1 = await hoverPic(page, puck, 'fix-e-puck-after-tap')
  check('fix-e', /\bon\b/.test(await puck.getAttribute('class')), `Saber tapped Ranger's unlit puck on his No Duty in OIL Earn: before "${h0.title}" · after "${h1.title}" (${h0.file}, ${h1.file})`)
} else nw('fix-e', 'Ranger\'s puck on his Friday Duty was not drawn in OIL Earn')
const done = page.locator('#schedBoard [data-oilmode="4"]').filter({ visible: true }).first()
if (await done.count()) await press(w, done)
else log('OIL Earn off: ' + await oilButton(w))
await publishDay(w, 4)
await boardOff(w)
/* (c) the grid: Grant OIL on Tue 21 Jul */
await lwOpen(w, '2026-07-21')
let c = await ensureCell(w, '2026-07-21')
await press(w, c)
await press(w, '[data-testid="bid-oil"]')
await page.fill('[data-testid="oil-why"]', 'Walk award on the grid')
await press(w, '[data-testid="oil-pick-fo"]')
const giveLbl = await page.locator('[data-testid="oil-give"]').innerText()
await press(w, '[data-testid="oil-give"]'); await sleep(500)
if ((await lwSheet(page)).which !== 'nothing') await page.keyboard.press('Escape')
log(`grid award "${giveLbl}": Jul 21 cell now ${JSON.stringify(await lwCell(page, ME, '2026-07-21'))}`)
/* (d) the OIL tracker: Ranger's name → credit */
await press(w, '[data-testid="oil-tracker"]'); await sleep(1100)
await press(w, `[data-testid="oil-name-${ME}"]`)
await page.locator('[data-testid="oil-credit-panel"]').waitFor({ timeout: 5000 }).catch(() => {})
const dateBox = page.locator('[data-testid="oil-date"]')
const dateShown = (await dateBox.count()) ? ((await dateBox.innerText().catch(() => '')) || (await dateBox.inputValue().catch(() => ''))) : 'no date box'
log('tracker credit panel date box shows: ' + JSON.stringify(dateShown))
await page.fill('[data-testid="oil-amt"]', '1')
if (await page.locator('[data-testid="oil-reason"]').count()) await page.fill('[data-testid="oil-reason"]', 'Walk award from the tracker')
await pic(page, 'fix-d-tracker-panel', '[data-testid="oil-credit-panel"]', 10)
await press(w, '[data-testid="oil-credit-save"]'); await sleep(600)
log('tracker save: err ' + JSON.stringify(await page.locator('[data-testid="oil-credit-err"]').innerText().catch(() => '')))
const trackerHits = await page.evaluate(() => [...document.querySelectorAll('[data-testid^="oil-entry-"]')].filter(e => /Walk award from the tracker/.test(e.textContent || '')).map(e => (e.textContent || '').replace(/\s+/g, ' ').trim()))
log('tracker entries naming the walk\'s reason: ' + JSON.stringify(trackerHits))
await pic(page, 'fix-d-tracker-after')
await press(w, '[data-testid="oil-close"]')
/* find the tracker award on the grid: Ranger's FO cells this year with no star, outside 21 Jul */
const findAward = async () => page.evaluate(p => [...document.querySelectorAll(`[data-testid^="cell-${p}-2026-"]`)].filter(e => /FO|HO|OIL/.test(e.textContent || '')).map(e => e.dataset.testid.slice(-10) + '=' + (e.textContent || '').trim()), ME)
log('Ranger\'s OIL cells drawn now: ' + JSON.stringify(await findAward()))

/* ---------- W15 reads: Saber ---------- */
const DAYS = { sched: '2026-07-18', input: '2026-07-19', grid: '2026-07-21', tapped: '2026-07-17' }
await lwOpen(w, '2026-07-18')
const tdate = (await findAward()).map(s => s.slice(0, 10)).find(d => !Object.values(DAYS).includes(d)) || null
log('the tracker award\'s day, as the grid shows it: ' + tdate)
await readCard(w, 'W15-saber-sched', DAYS.sched, SCHED, 'x')
await readCard(w, 'W15-saber-input', DAYS.input, INPUT, 'esc')
await readCard(w, 'W15-saber-grid', DAYS.grid, HAND, 'outside')
if (tdate) await readCard(w, 'W15-saber-tracker', tdate, HAND, 'x'); else nw('W15-saber-tracker', 'the tracker award was not found on the grid')
await readCard(w, 'W16-saber-tapped', DAYS.tapped, 'RECORD', 'esc')
await trackerRow(w, 'W18-saber-tracker')

/* ---------- W15 reads: Ranger, July closed (bidding open 1 Jan – 31 Mar) ---------- */
await signOut(page)
log('signed in ' + JSON.stringify(await signIn(page, 'us')))
await lwOpen(w, '2026-07-18')
log('open chip (Ranger): ' + await page.locator('[data-testid="open-chip"]').innerText().catch(() => '?'))
await readCard(w, 'W15-ranger-closed-sched', DAYS.sched, SCHED, 'x', 'Ranger')
await readCard(w, 'W15-ranger-closed-input', DAYS.input, INPUT, 'esc', 'Ranger')
const g = await readCard(w, 'W15-ranger-closed-grid', DAYS.grid, HAND, 'outside', 'Ranger') // his D2948: the member's card now says the admin's line
record('W15-ranger-closed-award-line', `the member's closed-day award card, its own line: "${g.source}" (sheet ${g.which}) — the sibling for the owner`)
if (tdate) await readCard(w, 'W15-ranger-closed-tracker', tdate, HAND, 'x', 'Ranger') // D2948, the tracker's award too
await readCard(w, 'W16-ranger-closed-tapped', DAYS.tapped, 'RECORD', 'esc', 'Ranger')
await trackerRow(w, 'W18-ranger-tracker')
await bell(w, 'W18-ranger-bell')

/* ---------- Saber opens July for bidding ---------- */
await signOut(page)
await signIn(page, 'ad')
await lwOpen(w, '2026-07-18')
await press(w, '[data-testid="open-chip"]'); await sleep(500)
const jul = page.locator('[data-testid="od-month-2026-07"]').filter({ visible: true }).first()
if (await jul.count()) await press(w, jul)
else log('no od-month-2026-07; months: ' + JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[data-testid^="od-month-"]')].map(e => e.dataset.testid))))
await pic(page, 'open-july-sheet', '[data-testid="open-dates"]', 8)
await press(w, '[data-testid="open-dates-close"]'); await sleep(400)
log('open chip after: ' + await page.locator('[data-testid="open-chip"]').innerText().catch(() => '?'))

/* ---------- W15 reads: Ranger, July open ---------- */
await signOut(page)
await signIn(page, 'us')
await lwOpen(w, '2026-07-18')
log('open chip (Ranger): ' + await page.locator('[data-testid="open-chip"]').innerText().catch(() => '?'))
await readCard(w, 'W15-ranger-open-sched', DAYS.sched, SCHED, 'esc', 'Ranger')
await readCard(w, 'W15-ranger-open-input', DAYS.input, INPUT, 'outside', 'Ranger')
await readCard(w, 'W15-ranger-open-grid', DAYS.grid, HAND, 'x', 'Ranger')
if (tdate) await readCard(w, 'W15-ranger-open-tracker', tdate, HAND, 'esc', 'Ranger')
await readCard(w, 'W16-ranger-open-tapped', DAYS.tapped, 'RECORD', 'x', 'Ranger')

/* ---------- W16: Saturday gets a Duty input too (two credits), then a hand award ---------- */
await signOut(page)
await signIn(page, 'ad')
const S2 = (await fileInput(w, '2026-07-18', { type: 'Duty', people: [ME], from: '18:00', to: '21:00', oil: 'yes' })).iid
log('Saturday input ' + S2 + ' ' + JSON.stringify(await page.evaluate(i => { const r = window.INPUTS.find(x => x.iid === i); return r && { oil: r.oil, acc: r.acc } }, S2)))
await publishDay(w, 5)
await boardOff(w)
await lwOpen(w, '2026-07-18')
await readCard(w, 'W16-saber-two-credits', DAYS.sched, 'RECORD', 'x')
c = await ensureCell(w, DAYS.sched)
await press(w, c)
const grant = page.locator('[data-testid="bid-oil"]').filter({ visible: true }).first()
if (await grant.count()) {
  await press(w, grant)
  await page.fill('[data-testid="oil-why"]', 'Walk award on a worked day')
  await press(w, '[data-testid="oil-pick-fo"]')
  await press(w, '[data-testid="oil-give"]'); await sleep(500)
  if ((await lwSheet(page)).which !== 'nothing') await page.keyboard.press('Escape')
  log('Sat 18 after the award: ' + JSON.stringify(await lwCell(page, ME, DAYS.sched)))
} else { nw('W16-award', 'no Grant OIL on Saturday\'s card: ' + JSON.stringify(await lwSheet(page))); await page.keyboard.press('Escape') }
await readCard(w, 'W16-saber-two-credits-and-award', DAYS.sched, 'RECORD', 'esc')
await trackerRow(w, 'W16-saber-tracker')
await signOut(page)
await signIn(page, 'us')
await lwOpen(w, '2026-07-18')
await readCard(w, 'W16-ranger-open-two-credits-and-award', DAYS.sched, 'RECORD', 'outside', 'Ranger')
await bell(w, 'W18-ranger-bell-2')

/* ---------- the phone: the same world (storage carried) ---------- */
await sleep(1200)
const state = await w.ctx.storageState({ indexedDB: true })
const pb = await chromium.launch({ headless: true })
const pctx = await pb.newContext({ viewport: PHONE, deviceScaleFactor: 1, hasTouch: true, isMobile: true, storageState: state })
await serveFrozen(pctx, 'http://localhost:4419')
const pp = await pctx.newPage()
pp.on('console', m => { if (m.type() === 'error') errors.push('phone: ' + m.text()) })
pp.on('pageerror', e => errors.push('phone PAGEERROR ' + e.message))
await pp.goto('http://localhost:4419/')
await pp.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
const p = { page: pp, ctx: pctx, browser: pb, phone: true }
log('phone: signed in ' + JSON.stringify(await signIn(pp, 'us')))
await lwOpen(p, '2026-07-18')
log('phone open chip (Ranger): ' + await pp.locator('[data-testid="open-chip"]').innerText().catch(() => '?'))
await readCard(p, 'W15-phone-ranger-open-sched', DAYS.input === DAYS.sched ? DAYS.sched : '2026-07-18', null, 'x', 'Ranger')
await readCard(p, 'W15-phone-ranger-open-input', DAYS.input, INPUT, 'outside', 'Ranger')
await readCard(p, 'W15-phone-ranger-open-grid', DAYS.grid, HAND, 'x', 'Ranger')
if (tdate) await readCard(p, 'W15-phone-ranger-open-tracker', tdate, HAND, 'x', 'Ranger')
await readCard(p, 'W16-phone-ranger-open-tapped', DAYS.tapped, 'RECORD', 'x', 'Ranger')
await signOut(pp)
log('phone: signed in ' + JSON.stringify(await signIn(pp, 'ad')))
await lwOpen(p, '2026-07-18')
await readCard(p, 'W16-phone-saber-two-credits-and-award', DAYS.sched, 'RECORD', 'x')
await readCard(p, 'W15-phone-saber-input', DAYS.input, INPUT, 'outside')
await readCard(p, 'W15-phone-saber-grid', DAYS.grid, HAND, 'x')
if (tdate) await readCard(p, 'W15-phone-saber-tracker', tdate, HAND, 'x')
await readCard(p, 'W16-phone-saber-tapped', DAYS.tapped, 'RECORD', 'x')
/* close July again, so the member reads his days closed on the phone */
await press(p, '[data-testid="open-chip"]'); await sleep(600)
const chipBefore = await pp.locator('[data-testid="open-chip"]').innerText().catch(() => '?')
const julChip = pp.locator('[data-testid="od-month-2026-07"]').filter({ visible: true }).first()
if (await julChip.count()) { await press(p, julChip); await sleep(400) }
const odTxt = (await pp.locator('[data-testid="od-lines"]').innerText().catch(() => '')).replace(/\s+/g, ' ')
let closedOk = !/Jul/.test(odTxt)
log('phone: the open-dates lines after the July chip pressed again: ' + JSON.stringify(odTxt.slice(0, 200)) + ' (chip before: ' + chipBefore.replace(/\s+/g, ' ') + ')')
const line = pp.locator('[data-testid^="od-line-2026-07"]').first()
if (!closedOk && await line.count()) {
  const cal = pp.locator('[data-testid^="od-cal-2026-07"]').first()
  if (await cal.count()) { await press(p, cal); await sleep(400); const cl = pp.locator('[data-testid="od-close-stretch"]').filter({ visible: true }).first(); if (await cl.count()) { await press(p, cl); closedOk = true } }
}
await pic(pp, 'phone-close-july', '[data-testid="open-dates"]', 4)
if (await pp.locator('[data-testid="open-dates-close"]').filter({ visible: true }).count()) await press(p, '[data-testid="open-dates-close"]')
log('phone: July closed again: ' + closedOk + ' — chip ' + await pp.locator('[data-testid="open-chip"]').innerText().catch(() => '?'))
await signOut(pp)
await signIn(pp, 'us')
await lwOpen(p, '2026-07-18')
log('phone open chip (Ranger): ' + await pp.locator('[data-testid="open-chip"]').innerText().catch(() => '?'))
await readCard(p, 'W15-phone-ranger-closed-input', DAYS.input, INPUT, 'outside', 'Ranger')
const pg2 = await readCard(p, 'W15-phone-ranger-closed-grid', DAYS.grid, 'RECORD', 'x', 'Ranger')
record('W15-phone-ranger-closed-award-line', `phone: the member's closed-day award card, its own line: "${pg2.source}" (sheet ${pg2.which})`)
if (tdate) await readCard(p, 'W15-phone-ranger-closed-tracker', tdate, 'RECORD', 'x', 'Ranger')
await readCard(p, 'W16-phone-ranger-closed-two', DAYS.sched, 'RECORD', 'x', 'Ranger')
await pb.close()
summary(errors)
await w.browser.close()
