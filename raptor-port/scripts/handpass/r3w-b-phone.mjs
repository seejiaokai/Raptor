/* Round 3's sentences — walker B, phone (390×844, touch): W10 (every opener, every reader, switch off and on), W13's
   window, W18's input part on a phone. Each tap pictured within ~100ms of the lift and settled (D1281). */
import { open, signIn, as, pic, tapPics, freshOut, closeAll, check, record, nw, summary, PHONE, sleep } from './r3w-b-lib.mjs'
import * as F from './r3w-b-fix.mjs'
console.log('r3w-b-phone v1')
freshOut()
const { browser, page, errors } = await open({ vp: PHONE, phone: true })
const WIN = () => page.locator('[data-testid="win-inputedit"]')
const ONE = who => who ? `Only Hex, ${who} (who filed it) or an admin can change this.` : 'Only Hex or an admin can change this.'
const SH = 'Only Ranger — who filed it — or an admin can change this for everyone.'
const step = async (id, fn) => { try { await fn() } catch (e) { const p = await pic(page, id + '-broke').catch(() => ''); nw(id, 'script could not act: ' + String(e.message || e).slice(0, 240), [p]); await closeAll(page).catch(() => {}) } }
const recOf = iid => page.evaluate(i => { const r = (window.INPUTS || []).find(x => String(x.iid) === i); return r ? JSON.parse(JSON.stringify(r)) : null }, iid)
const winRead = async () => { await WIN().waitFor({ state: 'visible', timeout: 4000 }); await sleep(250); return F.readWin(page) }
const calView = async () => { await F.toInputsCal(page); if (!(await page.locator('#inpCal').isVisible().catch(() => false))) { await page.locator('#inCalBtn').click(); await sleep(400) } await F.toMonth(page, F.DAY) }

/* the three openers, each by a TAP */
async function tapBar(tag, iid) {
  await closeAll(page); await calView()
  const t = await tapPics(page, F.bar(page, iid), tag + '-bar')
  /* on a phone a tap on the month's bar may open the day first — then the line is tapped */
  if (!(await WIN().isVisible().catch(() => false)) && await page.locator('[data-testid="win-inputsday"]').isVisible().catch(() => false)) {
    const t2 = await tapPics(page, page.locator(`[data-testid="win-inputsday"] [data-popiid="${iid}"] [data-testid="idy-open"]`).first(), tag + '-bar-line')
    return { via: 'bar → its day → the line', pics: [t.quick, t.settled, t2.quick, t2.settled], ms: [t.ms, t2.ms] }
  }
  return { via: 'bar', pics: [t.quick, t.settled], ms: [t.ms] }
}
async function tapDay(tag, iid) {
  await closeAll(page); await calView()
  const c = page.locator(`#inpCal [data-icday="${F.DAY}"]`)
  await c.scrollIntoViewIfNeeded(); const b = await c.boundingBox()
  await page.touchscreen.tap(b.x + 10, b.y + 10); await sleep(600)
  const t = await tapPics(page, page.locator(`[data-testid="win-inputsday"] [data-popiid="${iid}"] [data-testid="idy-open"]`).first(), tag + '-day')
  return { via: 'day → line', pics: [t.quick, t.settled], ms: [t.ms] }
}
async function tapList(tag, iid) {
  await F.toList(page)
  const card = page.locator(`[data-iid="${iid}"]:visible`).first()
  const tgt = (await card.locator('.icard-open').count()) ? card.locator('.icard-open').first() : card
  const t = await tapPics(page, tgt, tag + '-list')
  return { via: 'List card', pics: [t.quick, t.settled], ms: [t.ms] }
}
async function opener(tag, how, iid, want) {
  const o = await { bar: tapBar, day: tapDay, list: tapList }[how](tag, iid)
  const w = await winRead()
  const p = await pic(page, `${tag}-${how}-win`, WIN(), 10)
  const ok = w.foot === want.foot && w.save === want.save && w.del === want.del
  check(`${tag} ${how} (phone)`, ok, `opened by ${o.via} (first picture ${o.ms.join('/')}ms after the lift); foot "${w.foot}" (want "${want.foot}"), Save ${w.save ? 'shown' : 'none'}, Delete ${w.del ? 'shown' : 'none'}`, [...o.pics, p])
  /* the foot's words wholly inside the screen and the window */
  const fit = await page.evaluate(() => { const e = document.querySelector('[data-testid="inped-ro"]'); if (!e || !e.offsetWidth) return 'no foot'; const r = e.getBoundingClientRect(); return `${Math.round(r.left)}..${Math.round(r.right)} of ${innerWidth}, ${Math.round(r.top)}..${Math.round(r.bottom)} of ${innerHeight}` })
  if (want.foot) record(`${tag} ${how}: the foot's box on the phone`, fit)
  await closeAll(page)
}

let I1, I2, I3
await signIn(page, 'us')
await F.toInputsCal(page); await F.allPeople(page)
I1 = await F.file(page, { type: 'Meeting', who: F.MAN, start: '09:00', end: '12:00' })
I2 = await F.file(page, { type: 'Duty', who: 'allavail', start: '13:00', end: '14:00' })
I3 = await F.file(page, { type: 'Meeting', who: [F.MAN, F.ACE], start: '15:00', end: '16:00' })
check('fixture (phone)', !!(await recOf(I1)) && !!(await recOf(I2)) && !!(await recOf(I3)), 'Ranger filed, on the phone: Meeting for Hex 09–12, Duty for ALL AVAIL 13–14, Meeting for Hex + Ace 15–16', [await pic(page, 'fixture-filed')])

await step('W10-outlaw', async () => {
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  for (const how of ['bar', 'day', 'list']) await opener('W10-outlaw-on', how, I1, { foot: ONE('Ranger'), save: false, del: false })
  for (const how of ['day', 'list']) { await opener('W13-allavail', how, I2, { foot: SH, save: false, del: false }); await opener('W13-several', how, I3, { foot: SH, save: false, del: false }) }
})
for (const [u, p, nm] of [['hex', 'x', 'hex'], ['us', 'us', 'ranger'], ['ad', 'a', 'saber']]) {
  await step('W10-' + nm, async () => {
    await as(page, u, p); await F.toInputsCal(page); await F.allPeople(page)
    for (const how of ['bar', 'list']) await opener(`W10-${nm}-on`, how, I1, { foot: '', save: true, del: true })
  })
}
await step('W10-off', async () => {
  await as(page, 'ad'); const st = await F.setSwitch(page, false)
  check('switch off (phone, by Saber\'s gear)', st === false, `reopened: ${st ? 'ticked' : 'unticked'}`, [await pic(page, 'switch-off')])
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  for (const how of ['day', 'list']) await opener('W10-outlaw-off', how, I1, { foot: ONE(null), save: false, del: false })
  await as(page, 'us'); await F.toInputsCal(page); await F.allPeople(page)
  const o = await tapList('W10-ranger-off', I1); const w = await winRead()
  record('W10 Ranger\'s own view of Hex\'s input, switch off (phone)', `foot "${w.foot}", Save ${w.save ? 'shown' : 'none'}, Delete ${w.del ? 'shown' : 'none'}`, [...o.pics, await pic(page, 'W10-ranger-off-win', WIN(), 10)])
  await closeAll(page)
  await as(page, 'ad'); const st2 = await F.setSwitch(page, true)
  check('switch on again (phone)', st2 === true, `reopened: ${st2 ? 'ticked' : 'unticked'}`)
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  await opener('W10-outlaw-on2', 'list', I1, { foot: ONE('Ranger'), save: false, del: false })
})

/* W18 on a phone: open, edit, close — Cancel, ✕, a tap outside (a phone has no Escape) — as Ranger and as Saber */
const lossAsk = () => page.evaluate(() => { const w = document.querySelector('[data-testid="win-inputedit"]'); if (!w) return ''; const e = [...w.querySelectorAll('*')].find(x => x.children.length === 0 && /unsaved changes/i.test(x.textContent || '') && x.offsetWidth > 0); return e ? e.textContent.replace(/\s+/g, ' ').trim() : '' })
async function phoneClose(tag, iid) {
  for (const typed of [false, true]) for (const way of ['Cancel', '✕', 'outside']) {
    await tapList(`W18-${tag}-${typed ? 't' : 'p'}-${way === '✕' ? 'x' : way}-open`, iid)
    await WIN().waitFor({ state: 'visible' }); await sleep(250)
    const r0 = await recOf(iid)
    if (typed) await page.fill('#inpEditRmk', 'typed on the phone')
    let t
    if (way === 'Cancel') t = await tapPics(page, page.locator('#inpEditCancel'), `W18-${tag}-${typed ? 't' : 'p'}-cancel`)
    else if (way === '✕') t = await tapPics(page, page.locator('[data-testid="win-inputedit-x"]'), `W18-${tag}-${typed ? 't' : 'p'}-x`)
    else { await page.touchscreen.tap(195, 12); await sleep(150); const q = await pic(page, `W18-${tag}-${typed ? 't' : 'p'}-outside-tap`); await sleep(500); t = { quick: q, settled: await pic(page, `W18-${tag}-${typed ? 't' : 'p'}-outside-settled`), ms: 150 } }
    const ask = await lossAsk(); let open = await WIN().isVisible().catch(() => false), then = ''
    if (open && ask) { await page.locator('[data-testid="win-inputedit"] button', { hasText: /^Discard and close$/ }).click(); await sleep(500); open = await WIN().isVisible().catch(() => false); then = ` → Discard and close: window open ${open}` }
    const r = await recOf(iid)
    record(`W18 phone ${tag}: ${typed ? 'a remark typed, then' : 'untouched,'} closed by ${way}`, `question "${ask}"; window still open: ${open}${then}; remark unchanged: ${r.remarks === r0.remarks}; page now ${await page.evaluate(() => window.CURPAGE)}, List still showing: ${await page.locator('#inpCal').isVisible().catch(() => false) ? 'no (calendar)' : 'yes'}`, [t.quick, t.settled])
    if (open) { await page.locator('#inpEditCancel').click().catch(() => {}); await sleep(300); const q = page.locator('[data-testid="win-inputedit"] button', { hasText: /^Discard and close$/ }); if (await q.count()) await q.first().click().catch(() => {}) }
    await closeAll(page)
  }
}
await step('W18-phone-ranger', async () => {
  await as(page, 'us'); await F.toInputsCal(page); await F.allPeople(page)
  await tapList('W18-ranger-edit-open', I1); await WIN().waitFor({ state: 'visible' })
  await page.fill('#inpEditRmk', 'phone edit by Ranger')
  const t = await tapPics(page, page.locator('#inpEditSave'), 'W18-ranger-save')
  const r = await recOf(I1)
  check('W18 phone: Ranger edits the remark and saves', r.remarks === 'phone edit by Ranger' && !(await WIN().isVisible().catch(() => false)), `remark "${r.remarks}"`, [t.quick, t.settled])
  await phoneClose('ranger', I1)
})
await step('W18-phone-saber', async () => {
  await as(page, 'ad'); await F.toInputsCal(page); await F.allPeople(page)
  const I6 = await F.file(page, { type: 'Duty', who: F.ACE, start: '10:00', end: '11:00' })
  await tapList('W18-saber-edit-open', I6); await WIN().waitFor({ state: 'visible' })
  await page.fill('#inpEditEnd', '11:30')
  const t = await tapPics(page, page.locator('#inpEditSave'), 'W18-saber-save')
  const oil = page.locator('[data-testid="oilconf"]'); if (await oil.isVisible().catch(() => false)) { await page.locator('[data-testid="oil-no"]').click(); await page.locator('[data-testid="oilconf-save"]').click(); await sleep(400) }
  const r = await recOf(I6)
  check('W18 phone: Saber files a Duty for Ace, changes its end, saves', r && r.e === 690, `end ${r && r.e / 60}h`, [t.quick, t.settled])
  await phoneClose('saber', I6)
  await calView(); record('W18 phone: the month shows the day\'s inputs', await page.evaluate(() => [...document.querySelectorAll('#inpCal [data-iid]')].filter(e => e.offsetWidth > 0).map(e => (e.innerText || '').replace(/\s+/g, ' ').trim()).join(' | ')), [await pic(page, 'W18-phone-month')])
  await F.toList(page); record('W18 phone: the List shows them', await page.evaluate(() => [...document.querySelectorAll('[data-iid]')].filter(e => e.offsetWidth > 0).slice(0, 6).map(e => (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80)).join(' | ')), [await pic(page, 'W18-phone-list')])
})

await closeAll(page).catch(() => {})
summary(errors)
await browser.close()
