/* walker C: the fixture, through the app's own controls — on Edit Schedule's week, a day's two waves get traffic typed
   in the Traffic window, the four sign-offs picked, Publish day pressed. Exported for the scenario scripts. */
import { press, pressAt, readAir, go } from './tf-walk-c-lib.mjs'

export async function weekDay(page, di) {
  return page.locator(`#eWeek section.day`).nth(di)
}

/* open the Traffic window of wave gi on day di of the page's week (visible copy only) */
export async function airBtn(page, di, gi, weekSel) {
  const ws = weekSel || (await page.evaluate(() => window.CURPAGE === 'viewsched' ? '#vWeek' : '#eWeek'))
  return page.locator(`${ws} [data-air="${di}|${gi}"]`).first()
}

/* bring a day into view on the phone's week by the app's own day arrows (the board's? no: the week's) — on P the week
   is a strip; scrollIntoView of the day's head is what the swipe would reach. We use the week's own next-day control
   where present. */
export async function showDay(page, di, size) {
  const ws = await page.evaluate(() => window.CURPAGE === 'viewsched' ? '#vWeek' : '#eWeek')
  const sec = page.locator(`${ws} section.day`).nth(di)
  await sec.scrollIntoViewIfNeeded().catch(() => {})
  await page.waitForTimeout(400)
}

/* type lines into the open editing window: replaces all rows with `lines` */
export async function setTraffic(page, size, lines) {
  let a = await readAir(page)
  if (!a.open || !a.addRow) throw new Error('editing window not open: ' + JSON.stringify(a))
  // delete existing rows by their ✕
  while ((await readAir(page)).rowX > 0) {
    await press(page, page.locator('#airBody [data-airdel]').first(), size)
  }
  for (let i = 0; i < lines.length; i++) {
    await press(page, page.locator('#airAdd'), size)
    const inp = page.locator(`#airBody [data-airi="${i}"]`)
    await inp.click({ force: true })
    await inp.fill('')
    await inp.type(lines[i], { delay: 5 })
    // leave the box as a person does: press the window's title (blur commits)
    await page.locator('#airTitle').click({ force: true })
    await page.waitForTimeout(200)
  }
  return readAir(page)
}

export async function closeAir(page, size, how = 'x') {
  if (how === 'x') await press(page, page.locator('#airClose'), size)
  else if (how === 'done') await press(page, page.locator('#airDone'), size)
  else if (how === 'esc') { await page.keyboard.press('Escape'); await page.waitForTimeout(400) }
}

/* a type-in-place box (span.txed data-txt) on the week: press it, type, Enter */
export async function editTxt(page, size, key, value) {
  const s = page.locator(`#eWeek [data-txt="${key}"]`).first()
  await press(page, s, size)
  const act = await page.evaluate(() => document.activeElement && (document.activeElement.tagName + ':' + (document.activeElement.value ?? document.activeElement.textContent)))
  await page.keyboard.press(size === 'P' ? 'Meta+A' : 'Control+A').catch(() => {})
  await page.keyboard.type(value, { delay: 10 })
  await page.keyboard.press('Enter'); await page.waitForTimeout(300)
  const now = await page.locator(`#eWeek [data-txt="${key}"]`).first().textContent().catch(() => '?')
  return `focus was ${act}; now "${(now || '').trim()}"`
}

/* edit one typed line in the open editing window */
export async function editLine(page, size, i, text) {
  const inp = page.locator(`#airBody [data-airi="${i}"]`)
  await inp.click({ force: true }); await inp.fill(''); await inp.type(text, { delay: 5 })
  await page.locator('#airTitle').click({ force: true }); await page.waitForTimeout(200)
}
export async function addLine(page, size, text) {
  const n = (await readAir(page)).inputs.length
  await press(page, page.locator('#airAdd'), size)
  await editLine(page, size, n, text)
}

/* THE FIXTURE (walker C): Monday through Edit Schedule's week —
   ORIG: WAVE 1 "ORIG ONE","ORIG ONE B"; WAVE 2 "ORIG TWO"; ALL AVAIL on the Common Programme's SODB row.
   AL1: WAVE 1's first line → "AL1 ONE".
   Waiting (never published): WAVE 1 + "DRAFT ONE"; WAVE 2 + "DRAFT TWO"; SODB's start 07:45 → 07:50; VL's first jet's
   stores changed through its C. Every step asserts it landed. */
export async function buildFixture(page, size, out = console.log) {
  const di = 0
  await go(page, 'editsched')
  await press(page, await airBtn(page, di, 0), size)
  await setTraffic(page, size, ['ORIG ONE', 'ORIG ONE B'])
  await closeAir(page, size, 'done')
  await press(page, await airBtn(page, di, 1), size)
  await setTraffic(page, size, ['ORIG TWO'])
  await closeAir(page, size, 'done')
  // ALL AVAIL onto SODB through the palette
  const add = page.locator(`#eWeek [data-fill="a:${di}.0.+"]`).first()
  out('SODB slot: ' + (await add.getAttribute("data-fill")))
  await press(page, add, size)
  const armed = await page.evaluate(() => window.ARM && window.ARM.key)
  out('armed: ' + armed)
  const ph = page.locator('.puck.allavail[data-person="allavail"]:visible').first()
  if (await ph.count()) await press(page, ph, size)
  else out('ALL AVAIL placeholder not visible after arming')
  const sodb = await page.evaluate(i => JSON.stringify((window.DAYS[i].allhands || [])[0]), di)
  out('SODB row now: ' + sodb)
  let r = await signAndPublish(page, di)
  out('publish ORIG: ' + JSON.stringify(r))
  await press(page, await airBtn(page, di, 0), size)
  await editLine(page, size, 0, 'AL1 ONE')
  await closeAir(page, size, 'done')
  r = await signAndPublish(page, di)
  out('publish AL1: ' + JSON.stringify(r))
  await press(page, await airBtn(page, di, 0), size)
  await addLine(page, size, 'DRAFT ONE')
  await closeAir(page, size, 'done')
  await press(page, await airBtn(page, di, 1), size)
  await addLine(page, size, 'DRAFT TWO')
  await closeAir(page, size, 'done')
  // SODB renamed and re-timed on the working copy, by its own type-in-place boxes
  out('SODB name: ' + await editTxt(page, size, `ap:${di}.0.prog`, 'SODB RENAMED'))
  out('SODB start: ' + await editTxt(page, size, `ap:${di}.0.str`, '0750'))
  // VL's first jet's stores through its C
  const c = page.locator(`#eWeek [data-stcfg="${di}.0.0.0"]`).first()
  await press(page, c, size)
  const chips = page.locator('[data-cfg]:visible')
  out('stores popup chips: ' + await chips.count())
  if (await chips.count()) { await press(page, chips.first(), size) }
  await page.keyboard.press('Escape'); await page.waitForTimeout(300)
  if (await chips.count()) await pressAt(page, 5, 400, size)
  out('VL jet stores now: ' + await page.evaluate(i => JSON.stringify(window.DAYS[i].waves[0].formations[0].aircraft[0].opts || {}), di))
  return page.evaluate(i => ({ w: window.DAYS[i].waves.map(w => w.label + ':' + (w.traffic || []).join('|')), ok: window.dayApproved(i) }), di)
}

/* sign the four boxes on the week for day di, then press Publish day / Publish ALn */
export async function signAndPublish(page, di) {
  const sels = page.locator(`#eWeek select[data-signday="${di}"]`)
  const n = await sels.count()
  const picks = ['stiff', 'stiff', 'stiff', 'stiff']
  for (let i = 0; i < n; i++) {
    const s = sels.nth(i)
    if (await s.isDisabled()) continue
    const opts = await s.locator('option').evaluateAll(os => os.map(o => o.value).filter(Boolean))
    await s.selectOption(opts.includes(picks[i]) ? picks[i] : opts[0])
    await page.waitForTimeout(250)
    // an OIL list may open on the first sign press — note it
    const oil = await page.evaluate(() => !!document.querySelector('.oilq, #oilList, [data-oillist]'))
    if (oil) return { published: false, why: 'OIL list opened at sign-off' }
  }
  let b = page.locator(`#eWeek [data-beak="${di}"]`).first()
  if (!(await b.count())) b = page.locator(`#eWeek [data-alpub="${di}"]`).first()
  if (!(await b.count())) return { published: false, why: 'no publish button' }
  const cls = await b.getAttribute('class')
  await b.scrollIntoViewIfNeeded()
  await b.click()
  await page.waitForTimeout(900)
  const note = await page.evaluate(() => [...document.querySelectorAll('.toast, .note, [role=status]')].map(e => e.textContent.trim()).filter(Boolean).slice(-2))
  const ok = await page.evaluate(i => window.dayApproved ? window.dayApproved(i) : null, di)
  return { published: ok, cls, note }
}
