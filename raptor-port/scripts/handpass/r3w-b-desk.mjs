/* Round 3's sentences — walker B, desktop (1440×900): W10 (F2, F3, A18, A19), W11 (F1, A2), W13 (F10, A3, A21),
   W18's input part, W12 (F5, F7, F8, A20, A23). Every fixture made through the app's own controls; every check prints
   the words it read. People: man = Hex, filer = Ranger, outsider = Outlaw, admin = Saber, second man = Ace. */
import { open, signIn, as, pic, freshOut, closeAll, check, record, nw, summary, waitToast, clearToast, toast, sleep, go } from './r3w-b-lib.mjs'
import * as F from './r3w-b-fix.mjs'
console.log('r3w-b-desk v2 (chat 219: his D2947 - a filer or man who can no longer sign in is left out)')
freshOut()
const { browser, page, errors } = await open()
const WIN = () => page.locator('[data-testid="win-inputedit"]')
const ONE = (who = 'Ranger') => who ? `Only Hex, ${who} (who filed it) or an admin can change this.` : 'Only Hex or an admin can change this.'
const ONE_DEL = (who = 'Ranger') => who ? `Only Hex, ${who} (who filed it) or an admin can delete this input.` : 'Only Hex or an admin can delete this input.'
const SH = 'Only Ranger — who filed it — or an admin can change this for everyone.'
const SH_DEL = 'Only Ranger — who filed it — or an admin can delete this for everyone'
/* his D2947 (29 Nov 26): a filer or a man who can no longer sign in (suspended, archived) is left out */
const SH_ADMIN = 'Only an admin can change this for everyone.'
const NOMAN = 'Only Ranger (who filed it) or an admin can change this.'
const NOMAN_DEL = 'Only Ranger (who filed it) or an admin can delete this input.'
const ADMIN_ONLY = 'Only an admin can change this.'
const ADMIN_ONLY_DEL = 'Only an admin can delete this input.'
const step = async (id, fn) => { try { await fn() } catch (e) { const p = await pic(page, id + '-broke').catch(() => ''); nw(id, 'script could not act: ' + String(e.message || e).slice(0, 240), [p]); await closeAll(page).catch(() => {}) } }
const exists = iid => page.evaluate(i => (window.INPUTS || []).some(r => String(r.iid) === i), iid)
const recOf = iid => page.evaluate(i => { const r = (window.INPUTS || []).find(x => String(x.iid) === i); return r ? JSON.parse(JSON.stringify(r)) : null }, iid)

/* ---------- fixtures: Ranger files five inputs on Mon 30 Nov ---------- */
let I1, I2, I3, I4, I5
await signIn(page, 'us')
await F.toInputsCal(page); await F.allPeople(page)
I1 = await F.file(page, { type: 'Meeting', who: F.MAN, start: '09:00', end: '12:00' })
I2 = await F.file(page, { type: 'Duty', who: 'allavail', start: '13:00', end: '14:00' })
I3 = await F.file(page, { type: 'Meeting', who: [F.MAN, F.ACE], start: '15:00', end: '16:00' })
I4 = await F.file(page, { type: 'Meeting', who: F.MAN, start: '07:00', end: '08:00' })
I5 = await F.file(page, { type: 'Meeting', who: F.MAN, start: '17:00', end: '18:00' })
{ const rs = await Promise.all([I1, I2, I3, I4, I5].map(recOf))
  check('fixture', rs.every(r => r && r.by === 'bane'), 'five inputs filed by Ranger: ' + rs.map(r => r && `${r.type}/${r.people.map(p => p.p).join('+')}/${r.s / 60}-${r.e / 60}/by ${r.by}`).join('; ')) }
await F.openDay(page); await pic(page, 'fixture-ranger-day', page.locator('[data-testid="win-inputsday"]'))

/* read one opener for one reader; judge foot and buttons */
async function opener(id, how, iid, want) {
  const fn = { bar: F.openFromBar, day: F.openFromDay, list: F.openFromList }[how]
  const w = await fn(page, iid)
  const p = await pic(page, `${id}-${how}`, WIN(), 30)
  const ok = want.foot === w.foot && w.save === want.save && w.del === want.del
  check(`${id} ${how}`, ok, `foot "${w.foot}" (want "${want.foot}"), Save ${w.save ? 'shown' : 'none'}, Delete ${w.del ? 'shown' : 'none'}, close button "${w.close}"`, [p])
  await closeAll(page)
  return w
}
const READS = { foot: '', save: true, del: true }

/* ---------- W10, switch on ---------- */
await step('W10-outlaw', async () => {
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  for (const how of ['bar', 'day', 'list']) await opener('W10-outlaw-on', how, I1, { foot: ONE(), save: false, del: false })
})
await step('W10-guest', async () => {
  await F.toInputsCal(page)
  await closeAll(page)
  const { signOut } = await import('./r3w-b-lib.mjs'); await signOut(page)
  await page.fill('#luser', 'stranger.walkb'); await page.fill('#lpass', 'x'); await page.click('#loginForm button[type=submit]'); await page.waitForTimeout(900)
  const p = await pic(page, 'W10-guest-waiting')
  const txt = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 200))
  const doors = await page.evaluate(() => typeof window.go === 'function' && !!document.querySelector('#inpCal'))
  record('W10 guest', `no guest view (D2239): a stranger's sign-in shows "${txt}"; Inputs calendar reachable: ${doors}`, [p])
  const out = page.locator('#accOut'); if (await out.isVisible().catch(() => false)) { await out.click(); await page.waitForTimeout(500) }
  await page.waitForSelector('#luser')
})
for (const [who, pass, name] of [['hex', 'x', 'hex'], ['us', 'us', 'ranger'], ['ad', 'a', 'saber']]) {
  await step('W10-' + name, async () => {
    if (await page.locator('#luser').isVisible().catch(() => false)) await signIn(page, who, pass); else await as(page, who, pass)
    await F.toInputsCal(page); await F.allPeople(page)
    for (const how of ['bar', 'day', 'list']) await opener(`W10-${name}-on`, how, I1, READS)
  })
}

/* ---------- W11, switch on: the calendar's Delete / Backspace as Outlaw ---------- */
await step('W11-on', async () => {
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  await F.openDay(page)
  for (const key of ['Delete', 'Backspace']) {
    const r = await F.dayKey(page, I1, key)
    const p = await pic(page, `W11-on-${key}`)
    check(`W11 ${key} (switch on)`, r.said === ONE_DEL() && !r.ask && await exists(I1), `toast "${r.said}" (want "${ONE_DEL()}"); delete question shown: ${r.ask}; input still there: ${await exists(I1)}`, [p])
  }
  /* lesson 16: tap away, then the line afresh — clicking the day's own heading, then the line's open target refocused */
  await page.locator('[data-testid="win-inputsday"]').click({ position: { x: 60, y: 14 } }); await page.waitForTimeout(300)
  const act = await page.evaluate(() => document.activeElement && (document.activeElement.dataset.testid || document.activeElement.tagName))
  const r = await F.dayKey(page, I1, 'Delete')
  const p = await pic(page, 'W11-on-afresh')
  check('W11 Delete again after tapping away', r.said === ONE_DEL() && !r.ask, `focus after tapping away: ${act}; toast "${r.said}"`, [p])
  /* W13 on the same day: the shared inputs' Delete key */
  const a = await F.dayKey(page, I2, 'Delete'); const pa = await pic(page, 'W13-key-allavail')
  check('W13 Delete key, ALL AVAIL', a.said.startsWith('Only Ranger — who filed it — or an admin can delete this for everyone'), `toast "${a.said}" (want "${SH_DEL}")`, [pa])
  const s = await F.dayKey(page, I3, 'Delete'); const ps = await pic(page, 'W13-key-several')
  check('W13 Delete key, Hex + Ace', s.said.startsWith(SH_DEL), `toast "${s.said}" (want "${SH_DEL}")`, [ps])
  check('W13 nothing deleted', await exists(I2) && await exists(I3) && !a.ask && !s.ask, `ALL AVAIL there: ${await exists(I2)}; Hex+Ace there: ${await exists(I3)}`)
})

/* ---------- W13: the window's foot and a refused drag ---------- */
await step('W13-window', async () => {
  for (const how of ['bar', 'day', 'list']) {
    await opener('W13-allavail', how, I2, { foot: SH, save: false, del: false })
    await opener('W13-several', how, I3, { foot: SH, save: false, del: false })
  }
})
async function drag(iid, slow, tag) {
  await closeAll(page); await F.toInputsCal(page); await F.toMonth(page, F.DAY)
  const b = F.bar(page, iid); await b.scrollIntoViewIfNeeded()
  const bb = await b.boundingBox(); const tgt = await page.locator('#inpCal [data-icday="2026-11-26"]').boundingBox()
  const x0 = bb.x + Math.min(30, bb.width / 2), y0 = bb.y + bb.height / 2, x1 = tgt.x + tgt.width / 2, y1 = tgt.y + tgt.height / 2
  await clearToast(page)
  /* positive proof the gesture reached the chip: a capture listener counts the press on it and the moves after */
  await page.evaluate(i => { window.__b = { down: '', moves: 0 }; window.__bd = e => { const c = e.target.closest && e.target.closest('[data-iid]'); window.__b.down = c ? c.dataset.iid : 'elsewhere' }; window.__bm = () => { window.__b.moves++ }; addEventListener('pointerdown', window.__bd, true); addEventListener('pointermove', window.__bm, true) }, iid)
  await page.mouse.move(x0, y0); await page.mouse.down()
  const steps = slow ? 40 : 6
  for (let i = 1; i <= steps; i++) { await page.mouse.move(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps); if (slow) await sleep(40) }
  const ghost = await page.evaluate(() => { const g = [...document.querySelectorAll('.ic-ghost')].filter(e => e.offsetWidth > 0).length; return g ? `${g} ghost(s), body ic-dragging ${document.body.classList.contains('ic-dragging')}, day lit ${!!document.querySelector('.ic-over')}` : '' })
  const mid = await pic(page, `${tag}-mid`)
  await page.mouse.up(); await page.waitForTimeout(500)
  const got = await page.evaluate(() => { removeEventListener('pointerdown', window.__bd, true); removeEventListener('pointermove', window.__bm, true); return window.__b })
  const said = await waitToast(page, 1200)
  const win = await WIN().isVisible().catch(() => false)
  let foot = ''
  if (win) foot = (await F.readWin(page)).foot
  const after = await pic(page, `${tag}-after`)
  const r = await recOf(iid)
  await closeAll(page)
  return { ghost, said, win, foot, date: r && r.date, pics: [mid, after], got }
}
/* the read calibrated (walk-scripts §4): an admin's drag of the same chip DOES lift it — carried, then let go back on
   its own day, so nothing moves */
async function calib(iid) {
  await closeAll(page); await F.toInputsCal(page); await F.toMonth(page, F.DAY)
  const b = F.bar(page, iid); await b.scrollIntoViewIfNeeded()
  const bb = await b.boundingBox(); const tgt = await page.locator('#inpCal [data-icday="2026-11-26"]').boundingBox()
  const x0 = bb.x + Math.min(30, bb.width / 2), y0 = bb.y + bb.height / 2
  await page.mouse.move(x0, y0); await page.mouse.down()
  for (let i = 1; i <= 12; i++) await page.mouse.move(x0 + (tgt.x + tgt.width / 2 - x0) * i / 12, y0 + (tgt.y + tgt.height / 2 - y0) * i / 12)
  const ghost = await page.evaluate(() => [...document.querySelectorAll('.ic-ghost')].filter(e => e.offsetWidth > 0).length)
  const p = await pic(page, 'W13-calib-admin-carried')
  for (let i = 1; i <= 12; i++) await page.mouse.move(tgt.x + tgt.width / 2 + (x0 - tgt.x - tgt.width / 2) * i / 12, tgt.y + tgt.height / 2 + (y0 - tgt.y - tgt.height / 2) * i / 12)
  await page.mouse.up(); await page.waitForTimeout(600)
  const r = await recOf(iid)
  check('W13 calibration: Saber\'s drag of the same chip lifts it', ghost > 0 && r.date === 'Nov 30', `ghosts while carried: ${ghost}; let go on its own day, date after: ${r.date}; toast "${await toast(page)}"`, [p])
  await closeAll(page)
}
await step('W13-drag', async () => {
  for (const [iid, nm] of [[I2, 'allavail'], [I3, 'several'], [I1, 'oneman']]) {
    for (const slow of [true, false]) {
      const r = await drag(iid, slow, `W13-drag-${nm}-${slow ? 'slow' : 'quick'}`)
      const okWords = !r.said || (nm === 'oneman' ? r.said === ONE() : r.said.startsWith('Only Ranger — who filed it — or an admin can move this for everyone'))
      const okFoot = !r.win || r.foot === (nm === 'oneman' ? ONE() : SH)
      check(`W13 drag ${nm} ${slow ? 'slowly' : 'at ordinary speed'}`, r.date === 'Nov 30' && okWords && okFoot && r.got.down === iid && r.got.moves > 3,
        `pressed on chip ${r.got.down === iid ? 'yes' : r.got.down}, ${r.got.moves} moves; chip lifted (a ghost drawn): ${r.ghost ? r.ghost : 'no'}; toast "${r.said}"; a window opened: ${r.win}${r.win ? ` with foot "${r.foot}"` : ''}; the input's date after: ${r.date}`, r.pics)
    }
  }
})

/* ---------- the switch off ---------- */
await step('W13-calib', async () => { await as(page, 'ad'); await F.toInputsCal(page); await F.allPeople(page); await calib(I2) })
await step('W10-off', async () => {
  await as(page, 'ad'); const st = await F.setSwitch(page, false)
  check('switch off', st === false, `Saber's gear → "Members may file duties for others" unticked, Save; reopened it reads ${st ? 'ticked' : 'unticked'}`, [await pic(page, 'switch-off')])
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  for (const how of ['bar', 'day', 'list']) await opener('W10-outlaw-off', how, I1, { foot: ONE(null), save: false, del: false })
  await F.openDay(page)
  const r = await F.dayKey(page, I1, 'Delete'); const p = await pic(page, 'W11-off-Delete')
  check('W11 Delete (switch off)', r.said === ONE_DEL(null) && !r.ask, `toast "${r.said}" (want "${ONE_DEL(null)}")`, [p])
  const s2 = await F.dayKey(page, I2, 'Delete'); record('W13 Delete key ALL AVAIL, switch off, as Outlaw', `toast "${s2.said}"`, [await pic(page, 'W13-off-key-allavail')])
  await as(page, 'us'); await F.toInputsCal(page); await F.allPeople(page)
  for (const how of ['bar', 'day', 'list']) { const w = await F[{ bar: 'openFromBar', day: 'openFromDay', list: 'openFromList' }[how]](page, I1); record(`W10 Ranger's own view of Hex's input, switch off (${how})`, `foot "${w.foot}", Save ${w.save ? 'shown' : 'none'}, Delete ${w.del ? 'shown' : 'none'}, button "${w.close}"`, [await pic(page, `W10-ranger-off-${how}`, WIN(), 30)]); await closeAll(page) }
  { const w = await F.openFromDay(page, I2); record('W13 Ranger opens his ALL AVAIL input, switch off', `foot "${w.foot}", Save ${w.save ? 'shown' : 'none'}`, [await pic(page, 'W13-ranger-off-allavail', WIN(), 30)]); await closeAll(page) }
  { const w = await F.openFromDay(page, I3); record('W13 Ranger opens his Hex+Ace input, switch off', `foot "${w.foot}", Save ${w.save ? 'shown' : 'none'}`, [await pic(page, 'W13-ranger-off-several', WIN(), 30)]); await closeAll(page) }
  await F.openDay(page); const k = await F.dayKey(page, I1, 'Delete'); record('W11 Ranger presses Delete on Hex\'s input, switch off', `toast "${k.said}"`, [await pic(page, 'W11-ranger-off-key')])
  await as(page, 'hex', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  await opener('W10-hex-off', 'day', I1, READS)
})
await step('W10-on-again', async () => {
  await as(page, 'ad'); const st = await F.setSwitch(page, true)
  check('switch on again', st === true, `reopened it reads ${st ? 'ticked' : 'unticked'}`)
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  await opener('W10-outlaw-on2', 'day', I1, { foot: ONE(), save: false, del: false })
  await as(page, 'us'); await F.toInputsCal(page); await F.allPeople(page)
  await opener('W10-ranger-on2', 'day', I1, READS)
})

/* ---------- W18, desktop: file, open, edit, close as a member and as Saber; every way the window closes ---------- */
async function pageState() { return page.evaluate(() => ({ month: (document.querySelector('#inpCal')?.closest('section')?.querySelector('[class*="mon"]')?.textContent || '').trim(), day: !!document.querySelector('[data-testid="win-inputsday"]') && document.querySelector('[data-testid="win-inputsday"]').offsetWidth > 0, list: !!document.querySelector('#inpCal') ? 'calendar' : 'list', page: window.CURPAGE, sy: Math.round(scrollY) })) }
/* the unsaved-changes question the window asks (read off its own words, never a container's text) */
const lossAsk = () => page.evaluate(() => { const w = document.querySelector('[data-testid="win-inputedit"]'); if (!w) return ''; const e = [...w.querySelectorAll('*')].find(x => x.children.length === 0 && /unsaved changes/i.test(x.textContent || '') && x.offsetWidth > 0); return e ? e.textContent.replace(/\s+/g, ' ').trim() : '' })
async function closeWays(tag, iid) {
  for (const typed of [false, true]) for (const way of ['Cancel', '✕', 'Escape', 'outside']) {
    await F.openDay(page)
    const before = await pageState()
    const r0 = await recOf(iid)
    await page.locator(`[data-testid="win-inputsday"] [data-popiid="${iid}"] [data-testid="idy-open"]`).first().click()
    await WIN().waitFor({ state: 'visible' }); await page.waitForTimeout(200)
    if (typed) await page.fill('#inpEditRmk', 'typed then closed ' + way)
    if (way === 'Cancel') await page.locator('#inpEditCancel').click()
    else if (way === '✕') await page.locator('[data-testid="win-inputedit-x"]').click()
    else if (way === 'Escape') await page.keyboard.press('Escape')
    else await page.mouse.click(700, 160)   // the calendar's heading row, clear of every day and button
    await page.waitForTimeout(500)
    const ask = await lossAsk()
    const nm = `W18-${tag}-${typed ? 'typed' : 'plain'}-${way === '✕' ? 'x' : way}`
    const p = await pic(page, nm)
    let open = await WIN().isVisible().catch(() => false), then = ''
    if (open && ask) {
      await page.locator('[data-testid="win-inputedit"] button', { hasText: /^Discard and close$/ }).click(); await page.waitForTimeout(500)
      open = await WIN().isVisible().catch(() => false); then = ` → "Discard and close" pressed: window open ${open}`
    }
    const after = await pageState()
    const r = await recOf(iid)
    const same = JSON.stringify(before) === JSON.stringify(after)
    const kept = r && r.remarks === r0.remarks
    record(`W18 ${tag}: ${typed ? 'a remark typed, then' : 'untouched,'} closed by ${way}`, `the unsaved-changes question: "${ask}"; window still open: ${open}${then}; remark unchanged: ${kept} ("${r && r.remarks}"); page behind unchanged: ${same}${same ? '' : ` before ${JSON.stringify(before)} after ${JSON.stringify(after)}`}`, [p])
    if (open) { await page.locator('#inpEditCancel').click().catch(() => {}); await page.waitForTimeout(300); const q = page.locator('[data-testid="win-inputedit"] button', { hasText: /^Discard and close$/ }); if (await q.count()) await q.first().click().catch(() => {}) }
    await closeAll(page)
  }
}
await step('W18-member', async () => {
  /* Ranger edits the input he filed for Hex: the remark, Save */
  await F.openDay(page)
  const w = await F.openFromDay(page, I1)
  await page.fill('#inpEditRmk', 'walk B edit by Ranger'); const p1 = await pic(page, 'W18-ranger-edit', WIN(), 30)
  await page.locator('#inpEditSave').click(); await page.waitForTimeout(600)
  const said = await waitToast(page, 800); const r = await recOf(I1)
  check('W18 Ranger edits the remark and saves', r && r.remarks === 'walk B edit by Ranger' && !(await WIN().isVisible().catch(() => false)), `toast "${said}"; remark now "${r && r.remarks}"`, [p1, await pic(page, 'W18-ranger-saved')])
  await closeAll(page)
  await closeWays('ranger', I1)
})
let I6
await step('W18-saber', async () => {
  await as(page, 'ad'); await F.toInputsCal(page); await F.allPeople(page)
  I6 = await F.file(page, { type: 'Duty', who: F.ACE, start: '10:00', end: '11:00' })
  const r0 = await recOf(I6); check('W18 Saber files a Duty for Ace', !!r0, `filed: ${r0 && r0.type} ${r0 && r0.s / 60}-${r0 && r0.e / 60} by ${r0 && r0.by}`, [await pic(page, 'W18-saber-filed')])
  await F.openFromDay(page, I6); await page.fill('#inpEditEnd', '11:30'); const p = await pic(page, 'W18-saber-edit', WIN(), 30)
  await page.locator('#inpEditSave').click(); await page.waitForTimeout(600)
  const oil = page.locator('[data-testid="oilconf"]'); if (await oil.isVisible().catch(() => false)) { await page.locator('[data-testid="oil-no"]').click(); await page.locator('[data-testid="oilconf-save"]').click(); await page.waitForTimeout(400) }
  const r = await recOf(I6)
  check('W18 Saber changes its end time and saves', r && r.e === 690, `end now ${r && r.e / 60}h; toast "${await toast(page)}"`, [p, await pic(page, 'W18-saber-saved')])
  await closeAll(page)
  await closeWays('saber', I6)
  /* every place that shows the input: the calendar's bar, the List row */
  await F.toMonth(page, F.DAY)
  record('W18 the Inputs calendar shows the inputs on 30 Nov', 'bars: ' + await page.evaluate(ids => ids.map(i => { const e = [...document.querySelectorAll(`#inpCal [data-iid="${i}"]`)].find(x => x.offsetWidth > 0); return e ? (e.innerText || '').replace(/\s+/g, ' ').trim() : `${i}: not drawn` }).join(' | '), [I1, I6]), [await pic(page, 'W18-calendar')])
  await F.toList(page)
  record('W18 the Inputs List shows them', await page.evaluate(ids => ids.map(i => { const e = [...document.querySelectorAll(`[data-iid="${i}"]`)].find(x => x.offsetWidth > 0); return e ? (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 100) : `${i}: not drawn` }).join(' | '), [I1, I6]), [await pic(page, 'W18-list')])
  await closeAll(page); await page.locator('#inCalBtn').click().catch(() => {})
})
/* the bell: the man an input was filed for, and the admin */
async function bell(tag) {
  await closeAll(page)
  await page.locator('#notifyBell').click(); await page.waitForTimeout(600)
  const lines = await page.evaluate(() => { const box = [...document.querySelectorAll('[role="dialog"], .bellpop, [class*="bell"]')].filter(e => e.offsetWidth > 200 && e.offsetHeight > 60).sort((a, b) => b.offsetHeight - a.offsetHeight)[0]; return box ? (box.innerText || '').replace(/\s+/g, ' ').slice(0, 700) : '(no bell panel found)' })
  const p = await pic(page, `W18-bell-${tag}`)
  record(`W18 the bell as ${tag}`, lines, [p])
  await page.keyboard.press('Escape'); await page.waitForTimeout(300)
  if (await page.locator('#notifyBell').isVisible()) { const open = await page.evaluate(() => document.querySelector('#notifyBell')?.getAttribute('aria-expanded')); if (open === 'true') await page.locator('#notifyBell').click().catch(() => {}) }
}
await step('W18-bell', async () => {
  await as(page, 'hex', 'x'); await bell('Hex')
  await as(page, 'ad'); await bell('Saber')
})

/* ---------- W12: the filer who has left; the kind retyped; an admin's own change ---------- */
async function account(id, btn) {
  await closeAll(page); await go(page, 'admin')
  if (!await page.locator('#admUsers').isVisible().catch(() => false)) { await page.locator('.adm-cat', { hasText: 'Users' }).first().click(); await page.waitForTimeout(400) }
  await page.locator(`[data-acct="${id}"] .acc-tap`).click(); await page.waitForTimeout(300)
  const p0 = await pic(page, `W12-acct-${btn.replace('#', '')}-before`, page.locator(`[data-acct="${id}"]`), 40)
  await page.locator(btn).click(); await page.waitForTimeout(600)
  const said = await waitToast(page, 1000)
  return { said, p0, row: await page.evaluate(i => (document.querySelector(`[data-acct="${i}"]`)?.innerText || '').replace(/\s+/g, ' ').slice(0, 100), id) }
}
await step('W12-suspend', async () => {
  await as(page, 'ad')
  const s = await account('acus', '#accEdOnOff')
  check('W12 Saber suspends Ranger', /suspend/i.test(s.said), `toast "${s.said}"; Ranger's row "${s.row}"`, [s.p0, await pic(page, 'W12-suspended')])
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  await opener('W12-suspended-outlaw', 'day', I1, { foot: ONE(null), save: false, del: false })
  await opener('W12-suspended-outlaw-allavail', 'day', I2, { foot: SH_ADMIN, save: false, del: false })
  await as(page, 'ad')
  const e = await account('acus', '#accEdOnOff')
  check('W12 Saber enables Ranger again', /sign in again/i.test(e.said), `toast "${e.said}"`)
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  await opener('W12-enabled-outlaw', 'day', I1, { foot: ONE(), save: false, del: false })
  await opener('W12-enabled-outlaw-allavail', 'day', I2, { foot: SH, save: false, del: false })
})
/* D2947, the man's half: Hex suspended, Ranger able - Ranger alone is named; Hex enabled again, both named */
await step('W12-man-suspended', async () => {
  await as(page, 'ad')
  const s = await account('achex', '#accEdOnOff')
  check('W12 Saber suspends Hex (the man)', /suspend/i.test(s.said), `toast "${s.said}"; Hex's row "${s.row}"`, [s.p0, await pic(page, 'W12-man-suspended')])
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  for (const how of ['bar', 'day', 'list']) await opener('W12-man-suspended-outlaw', how, I1, { foot: NOMAN, save: false, del: false })
  await F.openDay(page); const k = await F.dayKey(page, I1, 'Delete')
  check('W12 man suspended: the Delete key', k.said === NOMAN_DEL, `toast "${k.said}" (want "${NOMAN_DEL}")`, [await pic(page, 'W12-man-suspended-key')])
  await closeAll(page)
  await as(page, 'ad')
  const e = await account('achex', '#accEdOnOff')
  check('W12 Saber enables Hex again', /sign in again/i.test(e.said), `toast "${e.said}"`)
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  await opener('W12-man-enabled-outlaw', 'day', I1, { foot: ONE(), save: false, del: false })
})
await step('W12-retype', async () => {
  await as(page, 'ad'); await F.toInputsCal(page); await F.allPeople(page)
  await F.openFromDay(page, I4)
  await page.selectOption('#inpEditType', 'OL'); await page.waitForTimeout(300)
  const p = await pic(page, 'W12-retype-OL', WIN(), 30)
  await page.locator('#inpEditSave').click(); await page.waitForTimeout(700)
  /* a leave asks for its approval document: "No document" files it without one */
  const nod = page.locator('button', { hasText: /^No document$/ }); let docAsk = ''
  if (await nod.first().isVisible().catch(() => false)) { docAsk = await pic(page, 'W12-retype-docask'); await nod.first().click(); await page.waitForTimeout(600) }
  const oil = page.locator('[data-testid="oilconf"]'); if (await oil.isVisible().catch(() => false)) { await page.locator('[data-testid="oil-no"]').click(); await page.locator('[data-testid="oilconf-save"]').click(); await page.waitForTimeout(400) }
  const r = await recOf(I4); const still = await WIN().isVisible().catch(() => false)
  if (docAsk) record('W12 the leave\'s document question on the retype', 'answered "No document"', [docAsk])
  check('W12 Saber retypes Hex\'s Meeting to OL', r && r.type === 'OL', `type now ${r && r.type}; by ${r && r.by}; window still open: ${still}; toast "${await toast(page)}"`, [p, await pic(page, 'W12-retyped')])
  await closeAll(page)
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  await opener('W12-retyped-outlaw', 'day', I4, { foot: ONE(null), save: false, del: false })
  await as(page, 'us'); await F.toInputsCal(page); await F.allPeople(page)
  { const w = await F.openFromDay(page, I4); record('W12 Ranger opens the input he filed, now OL', `foot "${w.foot}", Save ${w.save ? 'shown' : 'none'}, Delete ${w.del ? 'shown' : 'none'}`, [await pic(page, 'W12-retyped-ranger', WIN(), 30)]); check('W12 retyped: Ranger is refused with the same line', w.foot === ONE(null) && !w.save, `foot "${w.foot}"`); await closeAll(page) }
  /* F7's last step: retyped back to Meeting, Ranger named and able again */
  await as(page, 'ad'); await F.toInputsCal(page); await F.allPeople(page)
  await F.openFromDay(page, I4); await page.selectOption('#inpEditType', 'Meeting'); await page.waitForTimeout(300)
  if (!(await page.locator('#inpEditStart').isVisible().catch(() => false))) { const c = page.locator('[data-testid="win-inputedit"] button', { hasText: /^Custom$/ }); if (await c.count()) await c.click() }
  if (await page.locator('#inpEditStart').isVisible().catch(() => false)) { await page.fill('#inpEditStart', '07:00'); await page.fill('#inpEditEnd', '08:00') }
  await page.locator('#inpEditSave').click(); await page.waitForTimeout(700)
  const oil2 = page.locator('[data-testid="oilconf"]'); if (await oil2.isVisible().catch(() => false)) { await page.locator('[data-testid="oil-no"]').click(); await page.locator('[data-testid="oilconf-save"]').click(); await page.waitForTimeout(400) }
  const rb = await recOf(I4); check('W12 Saber retypes it back to Meeting', rb && rb.type === 'Meeting', `type ${rb && rb.type}; window open ${await WIN().isVisible().catch(() => false)}`, [await pic(page, 'W12-retyped-back')])
  await closeAll(page)
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  await opener('W12-retyped-back-outlaw', 'day', I4, { foot: ONE(), save: false, del: false })
})
await step('W12-admin-change', async () => {
  await as(page, 'ad'); await F.toInputsCal(page); await F.allPeople(page)
  await F.openFromDay(page, I5); await page.fill('#inpEditEnd', '18:30')
  await page.locator('#inpEditSave').click(); await page.waitForTimeout(700)
  const r = await recOf(I5)
  check('W12 Saber changes the end of Hex\'s 17:00 Meeting', r && r.e === 1110, `end ${r && r.e / 60}h; by ${r && r.by}; modBy ${r && r.modBy}`, [await pic(page, 'W12-admin-changed')])
  await closeAll(page)
  await as(page, 'us'); await F.toInputsCal(page); await F.allPeople(page)
  const wr = await F.openFromDay(page, I5); const pr = await pic(page, 'W12-adminchange-ranger', WIN(), 30); await closeAll(page)
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  const wo = await F.openFromDay(page, I5); const po = await pic(page, 'W12-adminchange-outlaw', WIN(), 30); await closeAll(page)
  record('W12 after an admin\'s own change: who is named', `Outlaw's foot "${wo.foot}"; Ranger's own view: foot "${wr.foot}", Save ${wr.save ? 'shown' : 'none'}`, [po, pr])
  check('W12 the foot agrees with who may (Ranger named exactly when his Save works)', (wr.save && wo.foot === ONE()) || (!wr.save && wo.foot === ONE(null)), `Ranger Save ${wr.save}; Outlaw foot "${wo.foot}"`)
})
await step('W12-archive', async () => {
  await as(page, 'ad')
  const s = await account('acus', '#accEdArchive')
  check('W12 Saber archives Ranger (posted out)', s.said.length > 0, `toast "${s.said}"`, [s.p0, await pic(page, 'W12-archived')])
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  await opener('W12-archived-outlaw', 'day', I1, { foot: ONE(null), save: false, del: false })
  await F.openDay(page); const k = await F.dayKey(page, I1, 'Delete')
  check('W12 archived: the Delete key', k.said === ONE_DEL(null), `toast "${k.said}"`, [await pic(page, 'W12-archived-key')])
  await closeAll(page)
  await opener('W12-archived-outlaw-allavail', 'day', I2, { foot: SH_ADMIN, save: false, del: false })
})
/* D2947, both gone: Ranger archived and Hex suspended - nobody but an admin is named; then Hex archived too */
await step('W12-both-gone', async () => {
  await as(page, 'ad')
  const s = await account('achex', '#accEdOnOff')
  check('W12 Saber suspends Hex, Ranger archived', /suspend/i.test(s.said), `toast "${s.said}"`, [s.p0])
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  for (const how of ['bar', 'day', 'list']) await opener('W12-both-gone-outlaw', how, I1, { foot: ADMIN_ONLY, save: false, del: false })
  await F.openDay(page); const k = await F.dayKey(page, I1, 'Delete')
  check('W12 both gone: the Delete key', k.said === ADMIN_ONLY_DEL, `toast "${k.said}" (want "${ADMIN_ONLY_DEL}")`, [await pic(page, 'W12-both-gone-key')])
  await closeAll(page)
  await as(page, 'ad')
  const a = await account('achex', '#accEdArchive')
  check('W12 Saber archives Hex too', a.said.length > 0, `toast "${a.said}"`, [a.p0])
  await as(page, 'outlaw', 'x'); await F.toInputsCal(page); await F.allPeople(page)
  if (await exists(I1)) {
    const w = await F.openFromDay(page, I1).catch(() => null)
    record('W12 Hex archived: Outlaw opens his input', w ? `foot "${w.foot}", Save ${w.save ? 'shown' : 'none'}` : 'not on the day', [await pic(page, 'W12-man-archived', w ? WIN() : null, 30)])
    if (w) check('W12 Hex archived: only an admin named', w.foot === ADMIN_ONLY && !w.save, `foot "${w.foot}"`)
    await closeAll(page)
  } else record('W12 Hex archived', 'his input is no longer in the store', [await pic(page, 'W12-man-archived')])
})

await closeAll(page).catch(() => {})
summary(errors)
await browser.close()
