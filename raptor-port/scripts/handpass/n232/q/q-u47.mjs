// q-u47 - U47 on the phone: every box, calendar, picker and way out of Admin -> Users' forms (the Add form, an opened
// row, an archived row), on 149 by Kestrel; the Add form's boxes and calendar also on 142 (Hunter) and 150 (Mako).
// Set-up: the base world. node scripts/handpass/n232/q/q-u47.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, pick, tap, sleep, say, FACT, lay, layShort, openRow, close, closeAll, TMP, shot, folder, row, dump, press, pressXY, rowIn, noteNow, vis, boxOf } from './q-lib.mjs'
say('q-u47 v1')
folder('U47')
const st = JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8'))
const pairs = w => w.page.evaluate(() => [...document.querySelectorAll('#page-admin .adm-2col')].filter(e => e.getBoundingClientRect().height > 1).map(c => {
  const f = [...c.children].map(x => { const box = x.querySelector('input, select, button'); const r = box?.getBoundingClientRect(); const l = x.querySelector('label, .mfield-lbl')?.getBoundingClientRect(); return { lbl: (x.querySelector('label, .mfield-lbl')?.textContent || '').trim(), top: r && Math.round(r.top), h: r && Math.round(r.height), lblTop: l && Math.round(l.top), lblH: l && Math.round(l.height), left: r && Math.round(r.left), right: r && Math.round(r.right) } })
  return { f, sameTop: f.length === 2 ? f[0].top === f[1].top : null, sameH: f.length === 2 ? f[0].h === f[1].h : null }
}))
const focusNow = w => w.page.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.tagName) : null })
async function boxes(w, tag) {
  const p = w.page
  await tap(w, '#accAddOpen', 700)
  const out = {}; const pics = []
  for (const [k, sel] of [['search', '#accFind'], ['callsign', '#accAddCs'], ['initials', '#accAddIni'], ['seat', '#accAddSeat'], ['cat', '#accAddCat'], ['signin', '#accAddName']]) {
    const l = p.locator(sel).first(); if (!(await l.count())) { out[k] = 'absent'; continue }
    await l.scrollIntoViewIfNeeded(); await l.tap(); await sleep(250)
    out[k] = await focusNow(w)
    pics.push(await shot(w, `U47-${tag}-tap-${k}`))
    out[k + 'FormStill'] = await p.locator('#accAddBlock').count()
  }
  // the role box shows once a sign-in is typed
  await p.fill('#accAddName', 'wkbox@mail'); await sleep(300)
  out.role = (await p.locator('#accAddRole').count()) ? (await p.locator('#accAddRole').tap(), await sleep(200), await focusNow(w)) : 'absent'
  out.roleFormStill = await p.locator('#accAddBlock').count()
  // the longest seat label: Personnel
  const pv = await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Personnel/i.test(o.textContent))?.value)
  await p.selectOption('#accAddSeat', pv); await sleep(300)
  const pr1 = await pairs(w)
  pics.push(await shot(w, `U47-${tag}-pairs-personnel`, await boxOf(w, '#accAddBlock')))
  const pv2 = await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
  await p.selectOption('#accAddSeat', pv2); await sleep(300)
  const pr2 = await pairs(w)
  pics.push(await shot(w, `U47-${tag}-pairs-pilot`, await boxOf(w, '#accAddBlock')))
  row(`U47 ${tag} Add form: each box takes the finger; side-by-side boxes`, (pr1.every(x => x.sameTop !== false && x.sameH !== false) && pr2.every(x => x.sameTop !== false && x.sameH !== false)) ? 'PASS' : 'CHECK', { focus: out, personnel: pr1, pilot: pr2 }, pics)
  // the calendar: open, its month/year lists, inner closes first, then the calendar, the form kept
  await p.fill('#accAddCs', 'Walkcal'); await sleep(200)
  const c1 = await press(w, '#accAddPostIn', `U47-${tag}-cal-open`, 700)
  const card = await vis(w, '[data-testid="dcal-card"]').count()
  const ttl = vis(w, '.dcal-card .dcal-title').first()
  const c2 = await press(w, ttl, `U47-${tag}-cal-lists-open`, 600)
  const lists = await vis(w, '.dcal-card .dcal-lists').count()
  await p.keyboard.press('Escape'); await sleep(500)
  const afterEsc1 = { lists: await vis(w, '.dcal-card .dcal-lists').count(), card: await vis(w, '[data-testid="dcal-card"]').count(), form: await p.locator('#accAddBlock').count() }
  const c3 = await shot(w, `U47-${tag}-cal-esc1`)
  await p.keyboard.press('Escape'); await sleep(500)
  const afterEsc2 = { card: await vis(w, '[data-testid="dcal-card"]').count(), form: await p.locator('#accAddBlock').count(), cs: await p.inputValue('#accAddCs').catch(() => null) }
  const c4 = await shot(w, `U47-${tag}-cal-esc2`)
  // by the title press and by the scrim
  if (await vis(w, '[data-testid="dcal-card"]').count()) { await p.keyboard.press('Escape'); await sleep(400) }
  if (!(await p.locator('#accAddBlock').count())) { await tap(w, '#accAddOpen', 600); await p.fill('#accAddCs', 'Walkcal') }
  await tap(w, '#accAddPostIn', 700); await tap(w, vis(w, '.dcal-card .dcal-title').first(), 500); await tap(w, vis(w, '.dcal-card .dcal-title').first(), 500)
  const titleBack = { lists: await vis(w, '.dcal-card .dcal-lists').count(), card: await vis(w, '[data-testid="dcal-card"]').count() }
  const sc = await boxOf(w, '[data-testid="dcal-scrim"]'); const cb = await boxOf(w, '[data-testid="dcal-card"]')
  const sy = cb && cb.y > 60 ? Math.round(cb.y / 2) : 860
  const c5 = await pressXY(w, 200, sy, `U47-${tag}-cal-scrim`, 500)
  const afterScrim = { card: await vis(w, '[data-testid="dcal-card"]').count(), form: await p.locator('#accAddBlock').count(), cs: await p.inputValue('#accAddCs').catch(() => null) }
  row(`U47 ${tag} the Post in calendar: lists, Escape, title, scrim`, (card && lists && afterEsc1.card && !afterEsc1.lists && afterEsc1.form && !afterEsc2.card && afterEsc2.form && afterEsc2.cs === 'Walkcal' && afterScrim.form && !afterScrim.card) ? 'PASS' : 'CHECK', { card, lists, afterEsc1, afterEsc2, titleBack, scrimAt: sy, scrimBox: sc, afterScrim }, [c1[0], c1[1], c2[1], c3, c4, c5[1]])
  // ways out of the form alone: Escape (focus in the callsign), a press outside, Cancel
  await p.locator('#accAddCs').tap(); await sleep(200); await p.keyboard.press('Escape'); await sleep(500)
  const escForm = { form: await p.locator('#accAddBlock').count(), cs: await p.inputValue('#accAddCs').catch(() => null) }
  const e1 = await shot(w, `U47-${tag}-form-escape`)
  if (!(await p.locator('#accAddBlock').count())) { await tap(w, '#accAddOpen', 600); await p.fill('#accAddCs', 'Walkcal') }
  const e2 = await pressXY(w, 390, 860, `U47-${tag}-form-press-outside`, 500)
  const outForm = { form: await p.locator('#accAddBlock').count(), cs: await p.inputValue('#accAddCs').catch(() => null) }
  if (!(await p.locator('#accAddBlock').count())) { await tap(w, '#accAddOpen', 600) }
  await tap(w, '#accAddCancel', 500)
  const cancel = { form: await p.locator('#accAddBlock').count(), opener: await p.locator('#accAddOpen').isVisible() }
  row(`U47 ${tag} ways out of the Add form`, 'RECORD', { escape: escForm, pressOutside: outForm, cancel }, [e1, e2[1]])
}
for (const [u, n] of [['ad9', 149], ['ad2', 142], ['mako', 150]]) {
  const w = await world({ phone: true, state: st })
  try {
    await signIn(w, u); if (u === 'ad2') await pick(w, n); await users(w)
    await boxes(w, String(n))
    if (n !== 149) { say('ERRS', n, JSON.stringify(w.errs)); continue }
    const p = w.page
    // an opened row: Osprey on People - each box, the access lines, "What each role allows", the ways out
    await tap(w, rowIn('osp9', 'PEO'), 800)
    const f = {}
    for (const [k, sel] of [['signin', '#accEdName'], ['role', '#accEdRole']]) { await p.locator(sel).tap(); await sleep(200); f[k] = await focusNow(w); await p.keyboard.press('Escape').catch(() => {}); await sleep(300); f[k + 'RowOpenAfterEscape'] = !!(await openRow(w)); if (!(await openRow(w))) await tap(w, rowIn('osp9', 'PEO'), 800) }
    const lines = (await openRow(w))?.lines
    await p.fill('#accEdName', 'us9x'); await sleep(200)
    const sm = vis(w, '#page-admin .acc-edit summary').first()
    const r1 = await press(w, sm, 'U47-149-row-roles-open', 500)
    await p.keyboard.press('Escape'); await sleep(400)
    const afterEsc = { detailsOpen: await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit details')].some(d => d.open)), row: !!(await openRow(w)), typed: await p.inputValue('#accEdName').catch(() => null) }
    const r2 = await shot(w, 'U47-149-row-roles-escape')
    const r3 = await pressXY(w, 200, 140, 'U47-149-row-press-outside', 500)
    const afterOut = { row: !!(await openRow(w)), typed: await p.inputValue('#accEdName').catch(() => null) }
    if (await openRow(w)) await tap(w, '#accEdCancel', 500)
    await tap(w, rowIn('osp9', 'PEO'), 800)
    const reopened = await p.inputValue('#accEdName').catch(() => null)
    await tap(w, '#accEdCancel', 500)
    row('U47 149 an opened row: boxes, "What each role allows", Escape, a press outside', 'RECORD', { focus: f, lines, afterEscInRoles: afterEsc, afterPressOutside: afterOut, reopenedName: reopened }, [r1[0], r1[1], r2, r3[1]])
    // "What each role allows" from every place: Add form (with a sign-in), opened row, Give sign-in row
    const places = {}
    await tap(w, '#accAddOpen', 600); await p.fill('#accAddName', 'wkx@mail'); await sleep(300)
    places.addForm = await vis(w, '#accAddBlock summary').count()
    await tap(w, '#accAddCancel', 500)
    await tap(w, rowIn('osp9', 'PEO'), 700); places.openedRow = await vis(w, '#page-admin .acc-edit summary').count(); await tap(w, '#accEdCancel', 400)
    const gan = (await lay(w)).items.find(i => i.name === 'Gannet').pid
    await tap(w, rowIn(gan, 'PEO'), 700); places.giveSignIn = await vis(w, '#page-admin .acc-edit summary').count(); await tap(w, '#accEdCancel', 400)
    row('U47 149 "What each role allows" from every place', 'RECORD', places, [])
    // a warning at a box: the Add form's callsign, too long; tap away, tap afresh, type the value it shows, then a valid one
    await tap(w, '#accAddOpen', 600)
    await p.locator('#accAddCs').tap(); await p.keyboard.type('Walkverylongcallsign', { delay: 20 }); await sleep(300)
    const warn1 = await p.evaluate(() => [...document.querySelectorAll('#accAddBlock .cs-long, #accAddBlock .od-err, #accAddBlock [class*="err"], #accAddBlock [class*="long"]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.trim()))
    const w1 = await shot(w, 'U47-149-warn-long', await boxOf(w, '#accAddBlock'))
    await pressXY(w, 200, 120, 'U47-149-warn-tap-away', 300)
    const warn2 = await p.evaluate(() => [...document.querySelectorAll('#accAddBlock .cs-long, #accAddBlock .od-err, #accAddBlock [class*="err"], #accAddBlock [class*="long"]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.trim()))
    await p.locator('#accAddCs').tap(); await sleep(200)
    const val = await p.inputValue('#accAddCs')
    await p.fill('#accAddCs', val); await sleep(200)
    const warn3 = await p.evaluate(() => [...document.querySelectorAll('#accAddBlock .cs-long, #accAddBlock .od-err, #accAddBlock [class*="err"], #accAddBlock [class*="long"]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.trim()))
    await p.fill('#accAddCs', 'Walkshort'); await sleep(300)
    const warn4 = await p.evaluate(() => [...document.querySelectorAll('#accAddBlock .cs-long, #accAddBlock .od-err, #accAddBlock [class*="err"], #accAddBlock [class*="long"]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.trim()))
    const w2 = await shot(w, 'U47-149-warn-cleared', await boxOf(w, '#accAddBlock'))
    // a taken callsign pressed through Add person
    await p.fill('#accAddCs', 'Osprey'); await p.fill('#accAddIni', 'OS'); await p.fill('#accAddName', '')
    const sv = await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value); await p.selectOption('#accAddSeat', sv); await p.selectOption('#accAddCat', 'C').catch(() => {})
    await tap(w, '#accAdd', 800)
    const taken = { note: await noteNow(w), errs: await p.evaluate(() => [...document.querySelectorAll('#accAddBlock .od-err, #accAddBlock [class*="err"], #accAddBlock .acc-note')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.trim())), form: await p.locator('#accAddBlock').count() }
    const w3 = await shot(w, 'U47-149-warn-taken')
    await p.fill('#accAddCs', 'Walkfine'); await sleep(300)
    const takenAfter = await p.evaluate(() => [...document.querySelectorAll('#accAddBlock .od-err')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.trim()))
    await tap(w, '#accAddCancel', 500)
    row('U47 149 a warning at a box: words and whether it clears', 'RECORD', { long: { typed: warn1, tapAway: warn2, sameValue: warn3, valid: warn4 }, taken, takenAfterValid: takenAfter }, [w1, w2, w3])
    say('ERRS', n, JSON.stringify(w.errs))
  } catch (e) { say('RUN FAILED', n, String(e).slice(0, 300)); await shot(w, `U47-${n}-FAILED`) } finally { await close(w) }
}
dump('q-u47.json')
await closeAll()
