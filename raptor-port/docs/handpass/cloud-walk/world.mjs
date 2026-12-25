// The walk's Wednesday, made by the app's own controls on the Scheduler Board, then kept as a saved browser store
// (one per build, since a store belongs to its port). v2. Run: node world.mjs new|main
import { browser, open, signIn, go, board, pic, say, sleep, flush, WORLD } from './lib.mjs'
const build = process.argv[2]
const b = await browser()
const page = await open(b, build, { w: 1536, h: 864 }); page.setDefaultTimeout(4000)
await signIn(page); await go(page, 'editsched'); await board(page, 2)
const B = '#schedBoard '
let fails = 0
const step = async (name, f) => {
  try { await f(); await sleep(180); say('made', name) } catch (e) { fails++; say('COULD NOT', name, e.message.split('\n')[0]); await pic(page, `world-${build}-fail${fails}`); }
}
const text = async (sel, words) => {
  const el = page.locator(B + sel).first(); await el.scrollIntoViewIfNeeded(); await el.click()
  await sleep(120); await page.keyboard.press('Control+A'); await page.keyboard.type(words); await page.keyboard.press('Tab')
}
const press = async sel => { const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await el.click() }
/* his puck carried from the crew list to the seat, by the mouse */
const crew = async (name, seat) => {
  const s = page.locator(B + `[data-slot="${seat}"]`).first(); await s.scrollIntoViewIfNeeded()
  const mid = async l => { const r = await l.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] }
  const [ax, ay] = await mid(page.locator('#sbRoster [data-person]', { hasText: name }).first()), [bx, by] = await mid(s)
  await page.mouse.move(ax, ay); await page.mouse.down(); await page.mouse.move(ax - 12, ay + 4, { steps: 3 })
  await page.mouse.move(bx, by, { steps: 12 }); await sleep(120); await page.mouse.up(); await sleep(250)
  const now = await page.locator(B + `[data-slot="${seat}"]`).first().innerText()
  if (!now.includes(name)) throw new Error('seat reads ' + now.replace(/\s+/g, ' '))
}

await step('overall note, the very top', () => text('[data-bfld="dn:2.0"]', 'ORDERS: FLYING ORDERS SECTION 9'))
await step('programme start time', () => text('[data-bfld="ap:2.0.str"]', '0750'))
await step('programme remark', () => text('[data-bfld="ap:2.0.rmks"]', 'HALL A'))
await step('In-time, WAVE 1, line 1', () => text('[data-itline="2|0|0"]', '07:20H: FIRST WAVE VL IN TIME + WX/NOTAMS'))
await step('In-time, WAVE 2, line 1', () => text('[data-itline="2|1|0"]', '09:55H: SECOND WAVE VL IN TIME + WX/NOTAMS'))
await step('take-off', () => text('[data-bfld="ff:2.0.1.to"]', '1040'))
await step('mission', () => text('[data-bfld="ff:2.1.1.msn"]', 'BFM 9'))
await step('remark, wave 1 jet 2', () => text('[data-bfld="fr:2.0.0.1"]', '2A: ACM ADD NEW'))
await step('remark, wave 2 jet 1', () => text('[data-bfld="fr:2.1.0.0"]', '1B: BFM-4 // LATE TURN'))
await step('front seat, wave 1 RU', () => crew('Blade', '2.0.1.0.p'))
await step('back seat, wave 2 RU', () => crew('Echo', '2.1.1.1.w'))
await step('area', () => text('[data-area="2.0.0"]', 'NORTH'))
await step('area time', () => text('[data-atime="2.1.0"]', '1310-1430'))
await step('stores: TPOD off', () => press(B + '[data-store="2.0.0.0.tpod"]'))
await step('duty time', () => text('[data-bfld="dr:2.0.0.end"]', '1430'))
await step('duty remark', () => text('[data-bfld="dr:2.0.1.rmks"]', 'PHONE 2'))
await step('sim remark', () => text('[data-bfld="sr:2.oft.0.rmks"]', 'BAY 2'))
await step('sim time', () => text('[data-bfld="sr:2.oft.1.end"]', '1645'))
await step('ground remark, the last row', () => text('[data-bfld="gr:2.1.rmks"]', 'ROOM 5'))
await step('ground row added', async () => { await press(B + '[data-gradd="2"]'); await sleep(250); await text('[data-bfld="gr:2.2.prog"]', 'KIT CHECK') })
await step('jet cancelled, CX DUE WX', async () => {
  await press(B + '[data-lcx="2.1.0.1"]'); await page.getByRole('button', { name: 'WX', exact: true }).click(); await page.getByRole('button', { name: 'Cancel line' }).click(); await sleep(300)
})
await step('a third, night wave with an In-time', async () => {
  await press(B + '[data-wvadd="2"]'); await sleep(300); await pic(page, `world-${build}-wavemenu`)
  say('wave menu:', await page.evaluate(() => (document.querySelector('.wavemenu')?.innerText || 'none').replace(/\s+/g, ' ')))
  const night = page.locator('.wavemenu .wm-row button', { hasText: /night/i }); await (await night.count() ? night : page.locator('.wavemenu .wm-row button')).first().click(); await sleep(400)
})
await step('night wave: callsign, take-off, landing', async () => {
  await text('[data-bfld="ff:2.2.0.cs"]', 'VL'); await text('[data-bfld="ff:2.2.0.to"]', '1930'); await text('[data-bfld="ff:2.2.0.ld"]', '2100')
})
await step('night wave: In-time', async () => {
  await press(B + '[data-itadd="2|2"]'); await sleep(250); await text('[data-itline="2|2|0"]', '16:30H: NIGHT WAVE VL IN TIME')
})
await step('night wave: front seat', () => crew('Piston', '2.2.0.0.p'))
await step('traffic, wave 1', async () => {
  await press(B + '[data-air="2|0"]'); await sleep(250)
  if (!await page.locator('#airBody [data-airi]').count()) { await page.click('#airAdd'); await sleep(200) }
  await page.locator('#airBody [data-airi]').first().fill('2 X F-15 / NORTH / 1000-1130 / FL200'); await page.keyboard.press('Tab'); await sleep(150); await page.click('#airDone'); await sleep(200)
})
/* the other days, each on its own board */
const tab = async d => { await press(`#schedBoard [data-sbtab="${d}"]`); await sleep(350) }
await tab(0)
await step('Monday: In-time', () => text('[data-itline="0|0|0"]', '07:05H: FIRST WAVE VL IN TIME'))
await step('Monday: remark', () => text('[data-bfld="fr:0.0.0.0"]', '1A: MONDAY NEW'))
await tab(1)
await step('Tuesday: remark', () => text('[data-bfld="fr:1.0.0.0"]', '1A: TUESDAY NEW'))
await step('Tuesday: front seat', () => crew('Blade', '1.0.0.0.p'))
await tab(4)
await step('Friday: signed and published', async () => {
  for (const s of ['cur', 'sked', 'plan', 'appr']) {
    const sel = page.locator(`#schedBoard [data-sign="${s}"]`), v = await sel.evaluate(e => [...e.options].filter(o => o.value && !o.disabled)[1]?.value)
    await sel.selectOption(v); await sleep(250)
  }
  await press('#schedBoard [data-beak="4"]'); await sleep(500)
  say('Friday chip:', await page.locator('#schedBoard .verchip').first().innerText())
})
await step('Friday: a programme time and a ground remark, waiting', async () => {
  await text('[data-bfld^="ap:4."][data-bfld$=".str"]', '0610'); await text('[data-bfld^="ap:4."][data-bfld$=".rmks"]', 'FRIDAY RMK')
})
await tab(6)
await step('Sunday: a note', async () => { await press(B + '[data-nadd="6"]'); await sleep(250); await text('[data-bfld^="dn:6."]', 'SUNDAY NOTE') })
await tab(2)
await step('an input for Wednesday, from the Inputs page', async () => {
  await page.click('#sbDone'); await sleep(300); await go(page, 'inputs')
  if (await page.locator('#inListBtn').isVisible()) await page.click('#inListBtn'); await page.click('#inNew')
  const v = await page.locator('#inpEditPerson').evaluate(e => [...e.options].find(o => /Ranger/.test(o.text))?.value); await page.selectOption('#inpEditPerson', v)
  await page.selectOption('#inpEditType', await page.locator('#inpEditType').evaluate(e => [...e.options].find(o => /CSE/.test(o.text))?.value))
  await page.click('[data-testid="inpEdCal-day-2026-07-15"]'); await page.click('[data-testid="inpEdCal-day-2026-07-15"]'); await page.click('#inpEditSave'); await sleep(500)
  await pic(page, `world-${build}-input`); await go(page, 'editsched'); await board(page, 2)
})
await pic(page, `world-${build}-wave3`)
say('wave 3 has:', await page.evaluate(() => [...document.querySelectorAll('#schedBoard [data-itline^="2|2|"], #schedBoard [data-bfld^="ff:2.2."], #schedBoard [data-itadd="2|2"], #schedBoard [data-wsel="2.2"]')].map(e => JSON.stringify({ ...e.dataset }) + (e.value ?? e.textContent)).join(' ')))
await page.click('#sbHist'); await sleep(400)
await page.locator('.chgwin .win-tab', { hasText: 'All changes' }).click(); await sleep(300); await pic(page, `world-${build}-all`)
say(await page.evaluate(() => [...document.querySelectorAll('.chgwin .cw-l')].map((e, i) => i + ' ' + (e.dataset.cwkey || '-') + ' ' + e.tagName + ' | ' + e.innerText.replace(/\s+/g, ' ')).join('\n')))
await page.context().storageState({ path: WORLD(build), indexedDB: true })
say('page errors', page.errs)
flush('world ' + build); await b.close()
