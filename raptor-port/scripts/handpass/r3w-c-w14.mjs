/* Walker C — W14 (F28, F29, A4, A5, A24): the OIL Earn window's hint and the puck / count hovers, on a public holiday.
   Fixtures, all as Saber through the app's own controls: four Duty inputs on Fri 17 Jul (a working day, so no OIL
   question at filing) — X ALL AVAIL 09:00–12:00, Y ALL AVAIL 14:00–15:00, Z ALL AVAIL 16:00–17:00, R Ranger 13:00–16:00
   — then Friday made a public holiday (Inputs gear → Calendar… → Holidays → + Add): all four stand unanswered.
   Then: OIL Earn read unanswered; Saber answers No for X, Z and R on the day's OIL list (opened by a sign-off box), Y
   left; read; X changed to Yes in its own window ("Change…"); read. Then the same world on a phone (storage carried). */
import { open, signIn, go, pic, picBoxes, freshOut, sleep, openDay, press, fileInput, recOf, boardOn, boardOff, oilButton, oilOn, oilPucks, shownToast, hoverPic, check, record, nw, log, summary, PHONE } from './r3w-c-lib.mjs'
import { chromium } from '@playwright/test'
import { serveFrozen } from './isr-serve.mjs'
console.log('r3w-c-w14 v3 (W18 window closings, read by visibility)')
freshOut()
const HINT_UN = w => `The OIL question for this ${w} has not been answered yet, so by default nobody behind it earns. Tap an unlit puck to credit a man; tap a lit one to stop his credit.`
const HINT_NO = w => `The OIL answer for this ${w} is No, so by default nobody behind it earns. Tap an unlit puck to credit a man; tap a lit one to stop his credit.`
const FRI = 4, FRISO = '2026-07-17'

const w = await open()
const { page, errors } = w
log('signed in ' + JSON.stringify(await signIn(page, 'ad')))

/* ---------- fixtures ---------- */
const X = (await fileInput(w, FRISO, { type: 'Duty', people: ['allavail'], from: '09:00', to: '12:00' })).iid
const Y = (await fileInput(w, FRISO, { type: 'Duty', people: ['allavail'], from: '14:00', to: '15:00' })).iid
const Z = (await fileInput(w, FRISO, { type: 'Duty', people: ['allavail'], from: '16:00', to: '17:00' })).iid
const R = (await fileInput(w, FRISO, { type: 'Duty', people: ['bane'], from: '13:00', to: '16:00' })).iid
log(`inputs X ${X} Y ${Y} Z ${Z} R ${R}`)
if (!X || !Y || !Z || !R) throw new Error('a fixture input was not made')

await go(page, 'inputs')
await press(w, '#inGear')
await page.locator('[data-testid="win-inputsset"]').waitFor()
await press(w, '[data-testid="iset-days"]')
await page.locator('[data-testid="win-days"]').waitFor()
if (await page.locator('[data-testid="days-tab-holidays"]:visible').count()) await press(w, '[data-testid="days-tab-holidays"]')
await press(w, '[data-testid="hol-add"]')
await page.locator('[data-testid="win-holiday"]').waitFor()
await press(w, '[data-testid="hol-kind-ph"]')
await page.fill('[data-testid="hol-name"]', 'Walk holiday')
for (let i = 0; i < 24; i++) {
  const m = await page.locator('[data-testid="holcal"]').getAttribute('data-month')
  if (m === '2026-07') break
  await press(w, m < '2026-07' ? '[data-testid="holcal-next"]' : '[data-testid="holcal-prev"]')
}
await press(w, `[data-testid="holcal-day-${FRISO}"]`)
await press(w, `[data-testid="holcal-day-${FRISO}"]`)
await press(w, '[data-testid="hol-save"]')
await sleep(700)
const listUp = await page.locator('[data-testid="win-oilday"]:visible').count()
const listTxt = listUp ? (await page.locator('[data-testid="win-oilday"]').innerText()).replace(/\s+/g, ' ') : ''
log('after the holiday saved, the day\'s OIL list up: ' + !!listUp + ' — ' + listTxt.slice(0, 400))
await pic(page, 'fixture-holiday-saved-oil-list-opens')
/* the list's ✕ signs nothing and answers nothing (D2312) */
if (listUp) { await press(w, '[data-testid="win-oilday"] .win-x'); await sleep(300) }
for (const sel of ['[data-testid="win-holiday"] .win-x', '[data-testid="win-days"] .win-x', '[data-testid="win-inputsset"] .win-x'])
  if (await page.locator(sel).filter({ visible: true }).count()) await press(w, sel)
const ans0 = await page.evaluate(ids => ids.map(i => { const r = window.INPUTS.find(x => x.iid === i); return i + ':' + JSON.stringify(r && r.oil) }), [X, Y, Z, R])
log('answers after the holiday: ' + ans0.join(' '))
check('W14-fix', ans0.every(s => /:undefined$|:\{\}$|:null$/.test(s)), 'all four stand unanswered on a public holiday: ' + ans0.join(' '))

/* ---------- reading OIL Earn ---------- */
async function readWin(tag, iid, kind, expected) {
  const chip = page.locator(`#schedBoard [data-oilsent="i:${iid}"]`).filter({ visible: true }).first()
  if (!(await chip.count())) {
    const all = await page.evaluate(() => [...document.querySelectorAll('#schedBoard [data-oilsent]')].filter(e => e.offsetParent).map(e => e.dataset.oilsent + '=' + e.textContent))
    nw(tag, `no count chip for ${iid} on the board (chips: ${JSON.stringify(all)})`); await pic(page, tag + '-no-chip'); return null
  }
  const chipH = await hoverPic(page, chip, tag + '-count-hover')
  record(tag + '-count', `the count chip "${(await chip.innerText()).trim()}" — its hover: "${chipH.title}" · ${chipH.file}`)
  /* the row's own name cell in OIL Earn (the "item" beside the count) */
  const item = page.locator(`#schedBoard .oilitem`).filter({ visible: true }).filter({ has: page.locator('xpath=.') })
  await press(w, chip)
  await page.locator('.availwin').waitFor({ timeout: 5000 }).catch(() => {})
  await sleep(400)
  const win = await page.evaluate(() => {
    const a = document.querySelector('.availwin'); if (!a) return null
    const t = e => (e ? (e.innerText || '').replace(/\s+/g, ' ').trim() : '')
    return { ttl: t(a.querySelector('.win-ttl')), tabs: [...a.querySelectorAll('.win-tab')].map(e => (e.classList.contains('on') ? '*' : '') + t(e)), hint: t(a.querySelector('.win-foot .hint')), from: t(a.querySelector('.win-from')),
      pucks: [...a.querySelectorAll('[data-awp]')].length, unlit: [...a.querySelectorAll('[data-awp] .seat.oilpk.off')].length, lit: [...a.querySelectorAll('[data-awp] .seat.oilpk.on')].length }
  })
  const f = await pic(page, tag + '-window', '.availwin', 12)
  if (!win) { nw(tag, 'the window did not open'); return null }
  if (expected === null) check(tag + '-hint', !/answered|answer for this|has not been answered/.test(win.hint), `answered Yes — no OIL-answer hint; the hint reads "${win.hint}" · window "${win.ttl}" ${JSON.stringify(win.tabs)} · ${f}`)
  else check(tag + '-hint', win.hint === expected, `hint "${win.hint}" (expected "${expected}") · window "${win.ttl}" ${JSON.stringify(win.tabs)} from "${win.from}" · ${f}`)
  log(`window pucks ${win.pucks}, unlit ${win.unlit}, lit ${win.lit}`)
  const unlit = page.locator('.availwin [data-awp] .seat.oilpk.off').first()
  if (await unlit.count()) {
    const h = await hoverPic(page, unlit, tag + '-unlit-puck-hover')
    record(tag + '-puck', `an unlit puck's hover in the window: "${h.title}" · ${h.file}`)
  } else {
    const any = page.locator('.availwin [data-awp] .seat.oilpk').first()
    if (await any.count()) { const h = await hoverPic(page, any, tag + '-puck-hover'); record(tag + '-puck', `no unlit puck; a puck's hover: "${h.title}" · ${h.file}`) }
  }
  /* the window closes by its ✕ */
  await press(w, '.availwin .win-x')
  return win
}
async function readItemCell(tag, iid) {
  const cell = page.locator(`#schedBoard .oilitem`).filter({ visible: true })
  const n = await cell.count()
  for (let i = 0; i < n; i++) {
    const c = cell.nth(i)
    const near = await c.evaluate((e, k) => { const row = e.closest('.sb-line, .sb-arow, .gp-row, .gr-row, tr, .sbi-row, li, div'); return !!(row && row.querySelector(`[data-oilsent="i:${k}"]`)) }, iid)
    if (near) { const h = await hoverPic(page, c, tag + '-rowname-hover'); record(tag + '-rowname', `the row's name in OIL Earn ("${(await c.innerText()).trim()}"), its hover: "${h.title}" · ${h.file}`); return }
  }
  log(`no row name cell found beside the count of ${iid}`)
}
async function readMan(tag, who, iid) {
  const p = page.locator(`#schedBoard .seat.oilpk[data-oilp="${who}"][data-oilitem="i:${iid}"]`).filter({ visible: true }).first()
  if (!(await p.count())) {
    const all = (await oilPucks(page)).filter(x => x.who === who || (x.item || '').includes(iid))
    nw(tag, `no OIL Earn puck for ${who} on i:${iid} (seen: ${JSON.stringify(all).slice(0, 400)})`); return
  }
  const h = await hoverPic(page, p, tag + '-man-puck-hover')
  record(tag, `Ranger's own puck on his one-man Duty (${(await p.getAttribute('class'))}) — its hover: "${h.title}" · ${h.file}`)
}
async function oilEarn(tag) {
  await boardOn(w, FRI)
  if (!(await oilOn(page))) log('OIL Earn: ' + await oilButton(w))
  check(tag + '-mode', await oilOn(page), 'OIL Earn is on for Friday')
  await pic(page, tag + '-board-oil-earn')
}

/* 1 — unanswered */
await oilEarn('W14-un')
await readWin('W14-un-X', X, 'Duty', HINT_UN('Duty'))
await readItemCell('W14-un-X', X)
await readMan('W14-un-R', 'bane', R)

/* 2 — Saber answers No on the day's OIL list, opened by a sign-off box */
const sel = page.locator(`#schedBoard select[data-sign][data-signday="${FRI}"]`).filter({ visible: true }).first()
const opts = await sel.locator('option').evaluateAll(os => os.map(o => o.value).filter(v => v && v !== '—'))
log('sign-off box options ' + opts.slice(0, 4).join(','))
await sel.selectOption(opts[0])
await sleep(700)
const odl = page.locator('[data-testid="win-oilday"]').filter({ visible: true })
check('W14-list', await odl.count(), 'a sign-off box on Friday opened the day\'s OIL list')
await pic(page, 'W14-day-oil-list', '[data-testid="win-oilday"]', 10)
for (const i of [X, Z, R]) await press(w, `[data-testid="odl-no-${i}"]`)
await pic(page, 'W14-day-oil-list-no-picked', '[data-testid="win-oilday"]', 10)
await press(w, '[data-testid="odl-save"]')
await sleep(600)
if (await odl.count()) { log('the list stayed up after Save: ' + (await odl.innerText()).replace(/\s+/g, ' ').slice(0, 200)); await press(w, '[data-testid="win-oilday"] .win-x') }
const ans1 = await page.evaluate(ids => ids.map(i => { const r = window.INPUTS.find(x => x.iid === i); return i + ':' + JSON.stringify(r && r.oil) }), [X, Y, Z, R])
log('answers after the list: ' + ans1.join(' '))
check('W14-no-fix', /:\{"2026-07-17":0\}/.test(ans1[0]) && /:\{"2026-07-17":0\}/.test(ans1[3]) && !/2026/.test(ans1[1]), 'X, Z, R answered No (0), Y left: ' + ans1.join(' '))
await oilEarn('W14-no')
await readWin('W14-no-X', X, 'Duty', HINT_NO('Duty'))
await readItemCell('W14-no-X', X)
await readWin('W14-no-Yun', Y, 'Duty', HINT_UN('Duty'))
await readMan('W14-no-R', 'bane', R)
await boardOff(w)

/* 3 — X answered Yes in its own window: Inputs calendar → Friday → X → Change… → Yes → Save */
await openDay(w, FRISO)
const card = page.locator(`[data-testid="win-inputsday"] [data-iid="${X}"], [data-testid="win-inputsday"] [data-popiid="${X}"]`).first()
await press(w, card)
await page.locator('[data-testid="win-inputedit"]').waitFor({ timeout: 5000 })
await sleep(300)
await pic(page, 'W14-X-window-before-change', '[data-testid="win-inputedit"]', 8)
await press(w, '[data-testid="oil-revise"]')
await page.locator('[data-testid="oilconf"]').waitFor({ timeout: 4000 })
await press(w, '[data-testid="oil-yes"]')
await press(w, '[data-testid="oilconf-save"]')
await sleep(600)
log('after Yes: note ' + JSON.stringify(await shownToast(page)))
if (await page.locator('[data-testid="win-inputedit"]:visible').count()) { await press(w, '#inpEditSave'); await sleep(500) }
if (await page.locator('[data-testid="win-inputsday-x"]:visible').count()) await press(w, '[data-testid="win-inputsday-x"]')
const ans2 = await page.evaluate(i => JSON.stringify((window.INPUTS.find(x => x.iid === i) || {}).oil), X)
check('W14-yes-fix', /0\.5|1/.test(ans2), 'X answered Yes: ' + ans2)
await oilEarn('W14-yes')
await readWin('W14-yes-X', X, 'Duty', null)
await readWin('W14-yes-Zno', Z, 'Duty', HINT_NO('Duty'))
/* W18 — the OIL Earn window closed each way: ✕ (above, every readWin), Escape, a click outside it on the board */
for (const how of ['esc', 'outside']) {
  const chip = page.locator(`#schedBoard [data-oilsent="i:${Y}"]`).filter({ visible: true }).first()
  await press(w, chip)
  await page.locator('.availwin').filter({ visible: true }).waitFor({ timeout: 4000 }).catch(() => {})
  const up = await page.locator('.availwin').filter({ visible: true }).count()
  await pic(page, 'W18-oilwin-before-' + how)
  if (how === 'esc') await page.keyboard.press('Escape')
  else {
    /* a harmless place on the board: the OIL Earn panel's own note line */
    const nb = await page.locator('#schedBoard .daybar-note').filter({ visible: true }).first().boundingBox()
    const pt = nb ? { x: Math.round(nb.x + 40), y: Math.round(nb.y + nb.height / 2) } : { x: 200, y: 250 }
    const under = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.className || e.tagName) + '' : 'nothing' }, [pt.x, pt.y])
    log(`clicking outside the window at ${pt.x},${pt.y} on: ${under}`)
    await page.mouse.click(pt.x, pt.y)
  }
  await sleep(500)
  const still = await page.locator('.availwin').filter({ visible: true }).count()
  const f = await pic(page, 'W18-oilwin-after-' + how)
  if (how === 'esc') check('W18-oilwin-esc', up && !still, `the OIL Earn window open (${up}), Escape — still open: ${still} · ${f}`)
  else record('W18-oilwin-outside', `the OIL Earn window open (${up}), a click on the board outside it — still open: ${still} (it floats over the board without blocking it, D38/D41) · ${f}`)
  if (still) await press(w, '.availwin .win-x')
}
/* the mode itself closes by its "✓ OIL done" */
const doneBtn = page.locator('#schedBoard [data-oilmode="4"], #sbOil').filter({ visible: true }).first()
const doneTxt = (await doneBtn.innerText()).trim()
await press(w, doneBtn); await sleep(400)
check('W18-oil-done', !(await oilOn(page)), `"${doneTxt}" pressed — OIL Earn off`)
await boardOff(w)

/* ---------- the phone: the same world, carried over (storage), Saber signs in again ---------- */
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
log('phone signed in ' + JSON.stringify(await signIn(pp, 'ad')))
const still = await pp.evaluate(ids => ids.map(i => !!window.INPUTS.find(x => x.iid === i)), [X, Y, Z, R])
check('W14-phone-world', still.every(Boolean), 'the four inputs are in the carried world: ' + still.join(','))
await boardOn(p, FRI)
log('phone OIL Earn: ' + await oilButton(p))
check('W14-phone-mode', await oilOn(pp), 'OIL Earn on, on the phone')
await pic(pp, 'W14-phone-board-oil-earn')
for (const [tag, iid, exp] of [['W14-phone-Yun', Y, HINT_UN('Duty')], ['W14-phone-Zno', Z, HINT_NO('Duty')], ['W14-phone-Xyes', X, null]]) {
  const chip = pp.locator(`#schedBoard [data-oilsent="i:${iid}"]`).filter({ visible: true }).first()
  if (!(await chip.count())) { nw(tag, 'no count chip on the phone board'); await pic(pp, tag + '-no-chip'); continue }
  await chip.scrollIntoViewIfNeeded()
  await chip.tap(); await pic(pp, tag + '-at-tap'); await sleep(700)
  const win = await pp.evaluate(() => { const a = document.querySelector('.availwin'); if (!a) return null; const t = e => (e ? (e.innerText || '').replace(/\s+/g, ' ').trim() : ''); return { ttl: t(a.querySelector('.win-ttl')), hint: t(a.querySelector('.win-foot .hint')) } })
  const f = await pic(pp, tag + '-window')
  if (!win) { nw(tag, 'the window did not open on the phone'); continue }
  if (exp === null) check(tag, !/answered|answer for this/.test(win.hint), `phone, answered Yes — hint "${win.hint}" · ${f}`)
  else check(tag, win.hint === exp, `phone hint "${win.hint}" · window "${win.ttl}" · ${f}`)
  await pp.locator('.availwin .win-x').tap(); await sleep(500)
  check(tag + '-close-x', !(await pp.locator('.availwin').filter({ visible: true }).count()), 'phone: the window closed by its ✕')
}
/* W18 phone: a tap outside the window */
{
  const chip = pp.locator(`#schedBoard [data-oilsent="i:${Y}"]`).filter({ visible: true }).first()
  await chip.scrollIntoViewIfNeeded(); await chip.tap(); await sleep(700)
  const up = await pp.locator('.availwin').filter({ visible: true }).count()
  const b = await pp.locator('.availwin').boundingBox()
  const pt = { x: 195, y: b && b.y > 200 ? 120 : 800 }
  await pp.touchscreen.tap(pt.x, pt.y); await pic(pp, 'W18-phone-oilwin-tap-outside-at-tap'); await sleep(600)
  const still = await pp.locator('.availwin').filter({ visible: true }).count()
  const f = await pic(pp, 'W18-phone-oilwin-after-tap-outside')
  record('W18-phone-oilwin-outside', `phone: window open (${up}), a tap outside at ${pt.x},${pt.y} — still open: ${still} · ${f}`)
  if (still) { await pp.locator('.availwin .win-x').tap(); await sleep(400) }
}
await pb.close()
summary(errors)
await w.browser.close()
