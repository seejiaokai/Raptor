// e-u47 - U47 (every box, calendar, picker and way out), desktop, walker E of U5: on 149 by Kestrel - the Add form, an
// opened row on People, an archived row, Give access; each box focused; the Post in calendar with its month and year
// lists (the inner closed before the form); "What each role allows" and the person picker; Cancel, Escape and a press
// outside each alone; a warning at a box. On 142 and 150 the Add form's boxes by their admins. World: world.
// node scripts/handpass/n232/e/e-u47.mjs
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, row, dump, close, closeAll, openRow, noteNow, ORIGIN } from './e-lib.mjs'
import { st, layout, layoutText, groups, rowIn, pidByName, crop, panelPic, vis, addPerson, archive } from './e-more.mjs'
say('e-u47 v1')
const IMG = 'docs/img/handpass/2026-12-02-msq-s2-u5/e/'
const res = []
const st0 = async w => w.page.evaluate(() => ({ add: !!document.querySelector('#accAddBlock'), open: document.querySelector('#page-admin .acc-edit')?.closest('.acc-row')?.dataset.person ?? null, cal: !!document.querySelector('[data-testid="dcal-card"]'), lists: !![...document.querySelectorAll('[data-testid$="-lists"]')].find(e => e.getBoundingClientRect().width > 1), roles: [...document.querySelectorAll('[data-testid="acc-roles"]')].some(d => d.open), focus: document.activeElement?.id || document.activeElement?.tagName }))
const focusAll = async (w, ids) => { const out = []; for (const id of ids) { const l = w.page.locator('#' + id).first(); if (!(await l.count())) { out.push(id + ':absent'); continue } const y0 = await w.page.evaluate(() => scrollY); await l.click().catch(() => {}); await sleep(150); if (await w.page.locator('[data-testid="dcal-card"]').count()) { await w.page.keyboard.press('Escape'); await sleep(250) } const f = await w.page.evaluate(() => document.activeElement?.id); out.push(`${id}:${f === id ? 'focus' : 'focus on ' + f}${Math.abs((await w.page.evaluate(() => scrollY)) - y0) > 4 ? ' (page moved)' : ''}`) } return out }
async function calendar(w, box, tag) {
  const p = w.page, out = {}
  await tap(w, '#' + box, 600); out.opened = await st0(w)
  const tid = await p.evaluate(() => document.querySelector('[data-testid="dcal-card"] .dcal')?.dataset.testid)
  await p.screenshot({ path: IMG + `U47-${tag}-cal.png` })
  await tap(w, `[data-testid="${tid}-title"]`, 500); out.listsOpen = await st0(w)
  await p.screenshot({ path: IMG + `U47-${tag}-cal-lists.png` })
  await p.keyboard.press('Escape'); await sleep(400); out.afterEsc1 = await st0(w)
  await p.keyboard.press('Escape'); await sleep(400); out.afterEsc2 = await st0(w)
  await tap(w, '#' + box, 600); await p.locator('[data-testid="dcal-scrim"]').click({ position: { x: 20, y: 20 } }).catch(() => {}); await sleep(400); out.afterOutside = await st0(w)
  return out
}
const w = await world({ phone: false, state: st('world') })
const p = w.page
try {
  await signIn(w, 'ad9'); await users(w)
  // the Add form
  await tap(w, '#accAddOpen', 600); await p.fill('#accAddCs', 'Walktyped'); await p.fill('#accAddName', 'wkt@mail')
  const addFocus = await focusAll(w, ['accFind', 'accAddCs', 'accAddIni', 'accAddSeat', 'accAddCat', 'accAddName', 'accAddRole', 'accAddPostIn'])
  const addCal = await calendar(w, 'accAddPostIn', 'add')
  const kept = await p.inputValue('#accAddCs').catch(() => null)
  await p.mouse.click(1400, 800); await sleep(400); const afterOutsideForm = await st0(w)
  await p.locator('#accAddCs').click(); await p.keyboard.press('Escape'); await sleep(400); const afterEscForm = await st0(w)
  res.push({ where: 'Add form', focus: addFocus, calendar: addCal, typingKeptAfterCalendar: kept, pressOutsideForm: afterOutsideForm, escapeInForm: afterEscForm })
  await p.screenshot({ path: IMG + 'U47-add-after-ways-out.png' })
  if (await vis(w, '#accAddCancel').count()) await tap(w, '#accAddCancel', 400)
  // a warning at a box: a taken callsign
  await tap(w, '#accAddOpen', 600); await p.fill('#accAddCs', 'Raven'); await p.fill('#accAddIni', 'RV')
  await tap(w, '#accAdd', 700); const warn1 = await p.evaluate(() => [...document.querySelectorAll('#accAddBlock .od-err, #accAddBlock .err, #accAddBlock .cs-long, #accAddBlock [role="alert"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim())); const toast1 = await noteNow(w)
  await crop(w, 'U47-warn-taken', ['#accAddBlock'])
  await p.mouse.click(1400, 800); await sleep(300); await p.locator('#accAddCs').click(); await p.fill('#accAddCs', 'Raven'); await sleep(300)
  const warn2 = await p.evaluate(() => [...document.querySelectorAll('#accAddBlock .od-err, #accAddBlock .err, #accAddBlock .cs-long, #accAddBlock [role="alert"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()))
  await p.fill('#accAddCs', 'Walkfix'); await sleep(300)
  const warn3 = await p.evaluate(() => [...document.querySelectorAll('#accAddBlock .od-err, #accAddBlock .err, #accAddBlock .cs-long, #accAddBlock [role="alert"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()))
  res.push({ where: 'Add form warning (callsign Raven, taken)', atPress: { box: warn1, note: toast1 }, retypedSame: warn2, afterValid: warn3 })
  await tap(w, '#accAddCancel', 400)
  // an opened row on People: boxes, roles fold, ways out
  await tap(w, rowIn('osp9', 'people'), 700); await p.fill('#accEdName', 'us9x')
  const rowFocus = await focusAll(w, ['accEdName', 'accEdRole'])
  await tap(w, '#page-admin .acc-edit [data-testid="acc-roles"] summary', 400); const rolesOpen = await st0(w)
  await p.keyboard.press('Escape'); await sleep(300); const escWithRoles = await st0(w)
  const typedAfterEsc = await p.inputValue('#accEdName').catch(() => null)
  await p.mouse.click(1400, 820); await sleep(400); const outsideRow = await st0(w); const typedAfterOutside = await p.inputValue('#accEdName').catch(() => null)
  await crop(w, 'U47-row-osprey-after-ways-out', ['#page-admin .acc-row[data-person="osp9"]'])
  if (await vis(w, '#accEdCancel').count()) await tap(w, '#accEdCancel', 400)
  await tap(w, rowIn('osp9', 'people'), 700); const savedName = await p.inputValue('#accEdName'); await tap(w, '#accEdCancel', 400)
  res.push({ where: 'Osprey opened on People', focus: rowFocus, rolesFoldOpen: rolesOpen.roles, escapeWithRolesOpen: { ...escWithRoles, typed: typedAfterEsc }, pressOutside: { ...outsideRow, typed: typedAfterOutside }, afterCancelReopen: savedName })
  // an archived row: callsign box, Post in calendar
  await archive(w, 'Merlin')
  if ((await p.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 600)
  await tap(w, rowIn('mer9', 'arch'), 700); await p.fill('#accArCs', 'Walkmerlin')
  const arFocus = await focusAll(w, ['accArCs', 'accArPostIn'])
  const arCal = await calendar(w, 'accArPostIn', 'archived')
  const arTyped = await p.inputValue('#accArCs').catch(() => null)
  res.push({ where: 'Merlin archived row', focus: arFocus, calendar: arCal, typingKept: arTyped })
  await tap(w, '#accArCancel', 400)
  // Give access: the person picker and its Post in
  await signOut(w)
  await p.fill('#luser', 'nova@mail'); await p.fill('#lpass', 'x'); await p.click('#loginForm button[type=submit]'); await sleep(1800)
  if (await p.locator('#accSqn').count()) await p.selectOption('#accSqn', { label: '149' }); await p.fill('#accCs', 'Nova'); await p.fill('#accIni', 'NV'); await p.selectOption('#accSeat', await p.evaluate(() => [...document.querySelector('#accSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)); await p.selectOption('#accCat', await p.evaluate(() => [...document.querySelector('#accCat').options].map(o => o.value).filter(Boolean)[0]))
  await p.click('#accSend'); await sleep(1200); await p.locator('#accOut:visible').first().click().catch(() => {}); await sleep(1000)
  await signIn(w, 'ad9'); await users(w)
  await tap(w, '#page-admin [data-approve]', 700)
  await tap(w, '#apvModeRoster', 400); await p.locator('#apvPid').focus(); const pick1 = await p.evaluate(() => [...document.querySelector('#apvPid').options].length)
  await tap(w, '#apvModeNew', 400)
  const gaFocus = await focusAll(w, ['apvPostIn', 'apvRole'])
  const gaCal = await calendar(w, 'apvPostIn', 'giveaccess')
  await p.screenshot({ path: IMG + 'U47-giveaccess-after.png' })
  res.push({ where: 'Give access (Nova)', pickerOptions: pick1, focus: gaFocus, calendar: gaCal, formStillOpen: !!(await p.locator('#apvGo').count()) })
  await tap(w, '#apvCancel', 400)
  // 142 and 150: the Add form's boxes
  for (const [u, n] of [['ad2', 142], ['mako', null]]) {
    await signOut(w); await signIn(w, u); if (n) await pick(w, n); await users(w)
    await tap(w, '#accAddOpen', 600); await p.fill('#accAddName', 'x@mail')
    res.push({ where: `Add form, ${u}`, focus: await focusAll(w, ['accAddCs', 'accAddIni', 'accAddSeat', 'accAddCat', 'accAddName', 'accAddRole', 'accAddPostIn']), calendar: await calendar(w, 'accAddPostIn', 'add-' + u) })
    await tap(w, '#accAddCancel', 400)
  }
  FACT('u47', res)
  const calOk = c => c && c.opened.cal && c.listsOpen.lists && !c.afterEsc1.lists && c.afterEsc1.cal && !c.afterEsc2.cal && !c.afterOutside.cal
  const formOk = res[0].calendar && calOk(res[0].calendar) && res[0].calendar.afterEsc2.add && res[0].typingKeptAfterCalendar === 'Walktyped'
  const verdict = formOk && calOk(res[3]?.calendar) && res[3]?.typingKept === 'Walkmerlin' && calOk(res[4]?.calendar) && res[4]?.formStillOpen ? 'PASS' : 'FAIL'
  row('U47', verdict, res, ['U47-add-cal.png', 'U47-add-cal-lists.png', 'U47-add-after-ways-out.png', 'U47-warn-taken.png', 'U47-row-osprey-after-ways-out.png', 'U47-archived-cal.png', 'U47-archived-cal-lists.png', 'U47-giveaccess-cal.png', 'U47-giveaccess-after.png'])
  row('U47-errs', w.errs.length ? 'FAIL' : 'PASS', w.errs)
} catch (e) { row('U47', 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 400)); await p.screenshot({ path: IMG + 'U47-stopped.png' }).catch(() => {}) } finally { dump('res-u47.json'); await close(w); await closeAll() }
