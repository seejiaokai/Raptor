/* [TRAFFIC-FROZEN] walker C, group 3 — navigation and sign-out with a window open (Astra 25, 26; Fable S31).
   Every change of page, week or day is made with the window open, through the app's own controls. */
import { openWorld, go, picDir, readAir, press, pressAt, floaters, newFloaters, snap, signIn, resetLog, log } from './tf-walk-c-lib.mjs'
import { buildFixture } from './tf-walk-c-fix.mjs'
const VER = 'tf-walk-c-g3 v3'
const size = process.argv[2] || 'D'
const dir = picDir('g3-' + size)
const LOG = `${dir}/log.txt`
resetLog(LOG, VER + ' ' + size + ' ' + new Date().toISOString())
const w = await openWorld(size, 'a'); const { page, ctx } = w
await buildFixture(page, size, () => {})
let n = 0
const pic = async (name) => { const f = `${dir}/${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); return f.split('/').pop() }
const qpath = (name) => size === 'P' ? `${dir}/${String(++n).padStart(2, '0')}-${name}-tap.png` : null
const where = () => page.evaluate(() => ({ page: window.CURPAGE, week: (document.querySelector('.wkchip.on, [data-wk].on, .wk.on') || {}).textContent?.trim() || null, board: !!document.querySelector('#schedBoard'), sbday: window.SBDAY, mon: (document.querySelector((window.CURPAGE === 'viewsched' ? '#vWeek' : '#eWeek') + ' section.day .dt') || {}).textContent || null }))
const airLine = (a) => a.open ? `OPEN "${a.title}" [${(a.readLines.length ? a.readLines : a.inputs).join(' | ').slice(0, 100)}] boxes=${a.inputs.length}` : 'closed'

async function navTab(name) {
  const top = page.locator(`#topnav a[data-page="${name}"]`)
  if (await top.count() && await top.isVisible()) { const q = qpath('tab-' + name); await press(page, top, size, { shotAfter: q }); return 'top bar tab' + (q ? ' ' + q.split('/').pop() : '') }
  const q = qpath('burger'); await press(page, page.locator('#burger'), size, { shotAfter: q })
  const a1 = await readAir(page)
  const p = await pic('drawer-open')
  const link = page.locator(`a[data-page="${name}"]:visible, .drawer a:visible`, { hasText: { viewsched: 'View-only', editsched: 'Edit Schedule', inputs: 'Inputs' }[name] }).first()
  await press(page, link, size)
  return `side menu (window after the menu press: ${a1.open ? 'OPEN' : 'closed'}; ${p})`
}

/* A25 / S31 — a page tab */
log(LOG, 'A25/S31 — A PAGE TAB WITH THE WINDOW OPEN')
await go(page, 'viewsched')
await press(page, page.locator('#vWeek [data-air="0|0"]').first(), size)
log(LOG, '  View-only issued, WAVE 1: ' + airLine(await readAir(page)) + ' ' + await pic('VI-open'))
const how = await navTab('inputs')
await page.waitForTimeout(500)
log(LOG, `  pressed Inputs by the ${how} → window ${airLine(await readAir(page))}; at ${JSON.stringify(await where())} ${await pic('after-inputs')}`)
await navTab('viewsched'); await page.waitForTimeout(500)
log(LOG, `  back on View-only → window ${airLine(await readAir(page))} ${await pic('back-on-view')}`)
await press(page, page.locator('#vWeek [data-air="0|1"]').first(), size)
log(LOG, `  WAVE 2's Traffic → ${airLine(await readAir(page))} ${await pic('VI-wave2')}`)
await press(page, page.locator('#airClose'), size)

/* the week chips and the calendar, with the window open */
log(LOG, 'A25/S31 — THE WEEK WITH THE WINDOW OPEN')
const chip = (t) => page.locator('button:visible, a:visible', { hasText: new RegExp('^' + t + '$') }).first()
await press(page, page.locator('#vWeek [data-air="0|0"]').first(), size)
const a0 = await readAir(page)
const c20 = chip('Jul 20')
if (size === 'P') {
  // the phone has no week chips: the week is changed by the calendar ("Jump to a date")
  const calP = page.locator('#dateVBtn:visible, button[aria-label*="date"]:visible, button[title*="date"]:visible').first()
  const cb = await calP.boundingBox()
  const q = qpath('calendar-with-window')
  await pressAt(page, cb.x + cb.width / 2, cb.y + cb.height / 2, size); if (q) await page.screenshot({ path: q })
  const f0 = await floaters(page)
  log(LOG, `  window open (veil from ${a0.veilTop}); pressed where the calendar button sits (${Math.round(cb.x)},${Math.round(cb.y)}) → window ${airLine(await readAir(page))}; ${await pic('P-after-calendar-press')}`)
  if ((await readAir(page)).open) await press(page, page.locator('#airClose'), size)
  await press(page, calP, size)
  const p1 = await pic('P-calendar-open')
  const d20 = page.locator('button:visible', { hasText: /^20$/ }).first()
  if (await d20.count()) {
    await press(page, d20, size); await page.waitForTimeout(600)
    log(LOG, `  calendar (${p1}) → 20 picked → at ${JSON.stringify(await where())}; window ${airLine(await readAir(page))} ${await pic('P-week-jul20')}`)
    const b20 = page.locator('#vWeek [data-air="0|0"]').first()
    if (await b20.count()) { await press(page, b20, size); log(LOG, `  Jul 20 Monday WAVE 1's Traffic → ${airLine(await readAir(page))}; the button carries a version: ${await b20.getAttribute('data-airver')} ${await pic('P-jul20-traffic')}`); await press(page, page.locator('#airClose'), size) }
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300)
    await press(page, calP, size)
    const d13 = page.locator('button:visible', { hasText: /^13$/ }).first()
    if (await d13.count()) { await press(page, d13, size); await page.waitForTimeout(600) }
    log(LOG, `  calendar → 13 → at ${JSON.stringify(await where())}`)
  } else { log(LOG, `  the calendar shows no "20" button (${p1})`); await page.keyboard.press('Escape') }
} else {
  const box = await c20.boundingBox()
  const onScreen = box && box.y > 0 && box.y < (size === 'P' ? 874 : 864)
  log(LOG, `  window open (veil from ${a0.veilTop}); the "Jul 20" chip is ${onScreen ? 'on screen at y ' + Math.round(box.y) : 'NOT on screen (y ' + (box ? Math.round(box.y) : '?') + ') — the week row scrolled away with the day'}`)
  // the week's own day arrows at the foot (desktop) stay on screen: press where "›" sits with the window open
  const nx = page.locator('#hscroll button:visible, #hscroll .hsbtn:visible').last()
  if (await nx.count()) {
    const b = await nx.boundingBox()
    const q = qpath('week-arrow-with-window')
    await pressAt(page, b.x + b.width / 2, b.y + b.height / 2, size); if (q) await page.screenshot({ path: q })
    log(LOG, `  pressed where the week's "›" sits (${Math.round(b.x)},${Math.round(b.y)}) → window ${airLine(await readAir(page))}; at ${JSON.stringify(await where())} ${await pic('after-week-arrow-press')}`)
  } else log(LOG, '  the week has no foot arrows at this size')
  if ((await readAir(page)).open) { await press(page, page.locator('#airClose'), size); log(LOG, '  closed by ✕ to reach the week row') }
  // a person scrolls back up to the week row (D: the wheel; P: no wheel in mobile WebKit — the page is put at its top, nothing pressed)
  if (size === 'D') { await page.mouse.move(700, 500); await page.mouse.wheel(0, -6000); await page.waitForTimeout(500) } else { await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400) }
  await press(page, c20, size); await page.waitForTimeout(500)
  log(LOG, `  pressed "Jul 20" → at ${JSON.stringify(await where())}; window ${airLine(await readAir(page))} ${await pic('week-jul20')}`)
  const b20 = page.locator('#vWeek [data-air="0|0"]').first()
  if (await b20.count()) { await press(page, b20, size); log(LOG, `  Jul 20 Monday WAVE 1's Traffic → ${airLine(await readAir(page))}; the button carries a version: ${await b20.getAttribute('data-airver')} ${await pic('jul20-traffic')}`); await press(page, page.locator('#airClose'), size) }
  if (size === 'D') { await page.mouse.move(700, 500); await page.mouse.wheel(0, -6000); await page.waitForTimeout(500) } else { await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400) }
  await press(page, chip('Jul 13'), size); await page.waitForTimeout(500)
  log(LOG, `  back to Jul 13 → ${JSON.stringify(await where())}; window ${airLine(await readAir(page))}`)
}
// the calendar (Jump to a date) button, with the window open
await press(page, page.locator('#vWeek [data-air="0|0"]').first(), size)
const cal = page.locator('#dateVBtn:visible, button[aria-label*="date"]:visible, button[title*="date"]:visible').first()
if (await cal.count()) {
  const f0 = await floaters(page)
  const box = await cal.boundingBox()
  await pressAt(page, box.x + box.width / 2, box.y + box.height / 2, size)
  log(LOG, `  pressed where the calendar button sits (${Math.round(box.x)},${Math.round(box.y)}) → window ${airLine(await readAir(page))}; opened ${JSON.stringify(newFloaters(f0, await floaters(page)).map(x => x.key))} ${await pic('after-calendar-press')}`)
  await page.keyboard.press('Escape'); await page.waitForTimeout(300)
} else log(LOG, '  calendar button not found by its label')
if ((await readAir(page)).open) await press(page, page.locator('#airClose'), size)

/* hidden and shown again */
log(LOG, 'A25 — HIDDEN AND SHOWN AGAIN')
await press(page, page.locator('#vWeek [data-air="0|0"]').first(), size)
const other = await ctx.newPage(); await other.goto('about:blank'); await other.bringToFront()
await page.waitForTimeout(400)
const vis1 = await page.evaluate(() => document.visibilityState)
await page.waitForTimeout(6000)
await page.bringToFront(); await page.waitForTimeout(600)
log(LOG, `  another tab in front (this tab: ${vis1}), 6 s, back → window ${airLine(await readAir(page))} ${await pic('after-hidden')} (the app's idle time is longer than this walk can wait — recorded only)`)
await other.close()
if ((await readAir(page)).open) await press(page, page.locator('#airClose'), size)

/* the board's day chips and day arrows */
log(LOG, 'A25 — THE BOARD\'S DAY CONTROLS')
await go(page, 'editsched')
await press(page, page.locator('#eWeek [data-sbday="0"]:visible').first(), size)
await page.waitForSelector('#schedBoard'); await page.waitForTimeout(600)
await press(page, page.locator('#schedBoard [data-air="0|0"]:visible').first(), size)
log(LOG, '  board Monday WAVE 1: ' + airLine(await readAir(page)) + ' ' + await pic('board-open'))
const dayChip = page.locator('#schedBoard [data-sbtab]:visible').nth(1)
if (await dayChip.count() && await dayChip.isVisible()) {
  const q = qpath('board-daychip')
  await press(page, dayChip, size, { shotAfter: q })
  log(LOG, `  pressed the board's day chip "${(await dayChip.innerText().catch(() => '?')).replace(/\s+/g, ' ')}" → window ${airLine(await readAir(page))}; board ${JSON.stringify(await where())} ${await pic('board-after-daychip')}`)
} else {
  const q = qpath('board-nextday')
  await press(page, page.locator('#sbNextDay'), size, { shotAfter: q })
  log(LOG, `  pressed the board's next-day arrow → window ${airLine(await readAir(page))}; board ${JSON.stringify(await where())} ${await pic('board-after-nextday')}`)
}
if ((await readAir(page)).open) await press(page, page.locator('#airClose'), size)
const tb = page.locator(`#schedBoard [data-air]:visible`).first()
if (await tb.count()) { await press(page, tb, size); log(LOG, `  the same-place wave on the new day (${await tb.getAttribute('data-air')}) → ${airLine(await readAir(page))} ${await pic('board-newday-traffic')}`); await press(page, page.locator('#airClose'), size) }
await press(page, page.locator('#sbDone'), size)

/* A26 — the member view and sign-out with an editing window open */
log(LOG, 'A26 — MEMBER VIEW AND SIGN-OUT')
await go(page, 'editsched')
await press(page, page.locator('#eWeek [data-air="0|0"]').first(), size)
log(LOG, '  Edit Schedule live: ' + airLine(await readAir(page)))
const badge = page.locator('#roleBadge')
if (await badge.isVisible()) {
  const q = qpath('badge')
  await press(page, badge, size, { shotAfter: q })
  await page.waitForTimeout(500)
  log(LOG, `  pressed the name badge → window ${airLine(await readAir(page))}; at ${JSON.stringify(await where())}; badge now "${(await badge.innerText()).replace(/\s+/g, ' ')}" ${await pic('after-badge')}`)
  if ((await readAir(page)).open) await press(page, page.locator('#airClose'), size)
  await go(page, 'viewsched').catch(async () => { await navTab('viewsched') })
  await press(page, page.locator('#vWeek [data-air="0|0"]').first(), size)
  log(LOG, `  member view, View-only issued WAVE 1 → ${airLine(await readAir(page))} ${await pic('member-view-traffic')}`)
  await press(page, page.locator('#airClose'), size)
  await press(page, badge, size); await page.waitForTimeout(500)
  log(LOG, `  badge again → "${(await badge.innerText()).replace(/\s+/g, ' ')}"`)
} else log(LOG, '  the name badge is not shown at this size')
await go(page, 'editsched')
await press(page, page.locator('#eWeek [data-air="0|0"]').first(), size)
log(LOG, '  admin again, Edit Schedule live → ' + airLine(await readAir(page)))
// sign out with the editing window open
let lo = page.locator('#logout')
let howOut = 'top bar Logout'
if (!(await lo.isVisible())) { await press(page, page.locator('#burger'), size); howOut = 'side menu Logout'; lo = page.locator('button:visible, a:visible', { hasText: /^(Logout|Sign out)$/ }).first() }
const ql = qpath('logout')
await press(page, lo, size, { shotAfter: ql })
await page.waitForTimeout(600)
log(LOG, `  ${howOut} pressed with the editing window open → sign-in shown: ${await page.locator('#luser').isVisible().catch(() => false)}; window ${airLine(await readAir(page))} ${await pic('after-logout')}`)
await signIn(page, 'm')
log(LOG, `  signed in as Ranger → at ${JSON.stringify(await where())}; window ${airLine(await readAir(page))} ${await pic('ranger-in')}`)
if ((await where()).page !== 'viewsched') await navTab('viewsched')
await press(page, page.locator('#vWeek [data-air="0|0"]').first(), size)
log(LOG, `  Ranger, View-only issued WAVE 1 → ${airLine(await readAir(page))} ${await pic('ranger-traffic')}`)
await press(page, page.locator('#airClose'), size)
await page.locator('#vWeek select[data-vwork="0"]').selectOption({ index: 1 }); await page.waitForTimeout(400)
await press(page, page.locator('#vWeek [data-air="0|0"]').first(), size)
log(LOG, `  Ranger, working draft WAVE 1 → ${airLine(await readAir(page))} ${await pic('ranger-working')}`)
await press(page, page.locator('#airClose'), size)
log(LOG, `  Ranger: Edit Schedule tab shown: ${await page.locator('#topnav a[data-page="editsched"]').isVisible().catch(() => false)}`)
lo = page.locator('#logout'); if (!(await lo.isVisible())) { await press(page, page.locator('#burger'), size); lo = page.locator('button:visible, a:visible', { hasText: /^(Logout|Sign out)$/ }).first() }
await press(page, lo, size)
await signIn(page, 'a')
await go(page, 'editsched')
await press(page, page.locator('#eWeek [data-air="0|0"]').first(), size)
log(LOG, `  admin signed in again, Edit Schedule live → ${airLine(await readAir(page))} ${await pic('admin-again')}`)
log(LOG, 'errors: ' + JSON.stringify(w.errors))
await w.browser.close()
