// d-s2 v1 - walker D, PU-D steps 9-12 (Saber, world, his PC): adding people on 149 (no sign-in; then a sign-in and a
// Post in a day ahead), a row with a sign-in on 142 (Role words, Cancel, Save, Suspend / Enable, Give sign-in), archive and
// restore a Walk man, Delete's two-press guard. Every set-up a press; presses inside the list at the part's own place.
import { open, signIn, signOut, users, adminCat, go, pick, jumps, jstr, lit, line, topRow, shot, say, J, closeAll, done, toFoot, toTop, toY, settle, sleep, pressAt, rowSel, openRowInfo, clearFind, typeFind, row, dump, boxOf, bringAndPress, noteNow, map, compact, vis } from './d-lib.mjs'
say('d-s2 v1')
const s = await open('world'); const P = s.page
const noteOf = async () => { for (let i = 0; i < 8; i++) { const n = await noteNow(s); if (n) return n; await sleep(120) } return '' }
const btnByText = async (scope, re) => P.evaluate(({ scope, re }) => { const b = [...document.querySelectorAll(scope + ' button')].find(b => b.getBoundingClientRect().width > 1 && new RegExp(re).test(b.textContent.trim())); if (!b) return null; document.querySelectorAll('[data-dwb]').forEach(e => e.removeAttribute('data-dwb')); b.setAttribute('data-dwb', '1'); return b.textContent.trim() }, { scope, re })
const pressText = async (scope, re, ms = 500) => { const t = await btnByText(scope, re); if (!t) { say('  no button', re); return null } await bringAndPress(s, '[data-dwb="1"]', ms); return t }
const heads = () => P.evaluate(() => [...document.querySelectorAll('#page-admin #admUsers h4.adm-sub, #page-admin h4.od-ghead, #page-admin [data-fold], #accArchToggle')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
const sqList = () => P.evaluate(() => (document.querySelector('#sqList')?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 200))
const out = {}
await signIn(s, 'ad'); await users(s); await pick(s, 149); await adminCat(s, 'Users'); await settle(s)
out.start149 = { heads: await heads(), jumps: jstr(await jumps(s)) }
// 9. + Add a person -> Walkone, no sign-in
await pressAt(s, '#accAddOpen', 600)
out.addOpen = { opener: !!(await boxOf(s, '#accAddOpen')), keys: await P.evaluate(() => document.activeElement?.id) }
await shot(s, 'PU-D-9-add-open')
await P.keyboard.type('Walkone'); await P.fill('#accAddIni', 'WO')
await P.selectOption('#accAddSeat', { label: 'Pilot' }); await sleep(300)
const cat = await P.evaluate(() => [...document.getElementById('accAddCat').options].map(o => o.text).find(t => /^[A-D]$/.test(t)))
await P.selectOption('#accAddCat', { label: cat })
const roleBefore = await P.evaluate(() => !!document.querySelector('#accAddBlock select#accAddRole, #accAddBlock [id*="Role"]'))
await bringAndPress(s, '#accAdd', 900)
out.add1 = { note: await noteOf(), heads: await heads(), jumps: jstr(await jumps(s)), form: await P.evaluate(() => ({ open: !!document.getElementById('accAddBlock'), cs: document.getElementById('accAddCs')?.value })), roleBefore }
await shot(s, 'PU-D-9-walkone-added')
// Walktwo with a sign-in and a Post in a day ahead
await toTop(s)
if (!(await boxOf(s, '#accAddCs'))) await pressAt(s, '#accAddOpen', 600)
await pressAt(s, '#accAddCs', 100); await P.keyboard.type('Walktwo'); await P.fill('#accAddIni', 'WT')
await P.selectOption('#accAddSeat', { label: 'Pilot' }); await sleep(200); await P.selectOption('#accAddCat', { label: cat })
const role0 = await P.evaluate(() => [...document.querySelectorAll('#accAddBlock select')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id))
await pressAt(s, '#accAddName', 100); await P.keyboard.type('wktwo@mail'); await sleep(300)
const role1 = await P.evaluate(() => [...document.querySelectorAll('#accAddBlock select')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id))
// Post in: tomorrow, by the app's calendar
await bringAndPress(s, '#accAddPostIn', 600)
const tom = '2026-12-04'
if (await vis(s, `.dcal-card [data-iso="${tom}"]`).count()) await vis(s, `.dcal-card [data-iso="${tom}"]`).first().click()
await sleep(500)
const addBtn = await P.evaluate(() => document.getElementById('accAdd')?.textContent.trim())
await shot(s, 'PU-D-9-walktwo-form')
await bringAndPress(s, '#accAdd', 900)
out.add2 = { role0, role1, postIn: await P.evaluate(() => document.getElementById('accAddPostIn')?.textContent.trim()), addBtn, note: await noteOf(), heads: await heads(), jumps: jstr(await jumps(s)) }
await shot(s, 'PU-D-9-walktwo-added')
// his Quals row, the Leave War, Admin -> Squadrons
const ac = await P.evaluate(() => document.getElementById('accAddCancel') ? true : false); if (ac) await bringAndPress(s, '#accAddCancel', 300)
await go(s, 'quals'); await sleep(900)
out.quals = await P.evaluate(() => { const t = document.body.innerText; return { walkone: /Walkone/.test(t), walktwo: /Walktwo/.test(t) } })
await shot(s, 'PU-D-9-quals')
await go(s, 'leavewar'); await sleep(1500)
out.leavewar = await P.evaluate(() => { const t = [...document.querySelectorAll('[data-testid^="person-"]')].map(e => e.textContent.trim()); return { walkone: t.some(x => /^Walkone/.test(x)), walktwo: t.some(x => /^Walktwo/.test(x)) } })
await shot(s, 'PU-D-9-leavewar')
await adminCat(s, 'Squadrons'); await sleep(600); out.squadrons = await sqList(); await shot(s, 'PU-D-9-squadrons')
// sign in as wktwo@mail, then back as Saber, reload
await signOut(s)
await P.fill('#luser', 'wktwo@mail'); await P.fill('#lpass', 'x'); await pressAt(s, '#loginForm button[type=submit]', 1500)
out.wktwo = (await P.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 220)))
await shot(s, 'PU-D-9-wktwo-signin')
if (!(await P.locator('#luser:visible').count())) { try { await signOut(s) } catch { await P.goto(await P.evaluate(() => location.origin) + '/') } }
await P.waitForSelector('#luser:visible', { timeout: 15000 }).catch(() => {})
await signIn(s, 'ad'); await P.reload(); await P.waitForSelector('#page-admin, #vWeek .day, #page-viewsched', { state: 'attached', timeout: 20000 }).catch(() => {}); await sleep(1200)
await users(s); await pick(s, 149); await adminCat(s, 'Users'); await settle(s)
out.afterReload = { heads: await heads(), jumps: jstr(await jumps(s)) }
await shot(s, 'PU-D-9-after-reload')
row('PU-D 9', /People · 11/.test(out.add1.heads.join('|')) && /people:People 11/.test(out.add1.jumps) && /Incoming · 1/.test(out.add2.heads.join('|')) && /People · 11/.test(out.add2.heads.join('|')) ? 'PASS' : 'FAIL', out, ['PU-D-9-add-open.png', 'PU-D-9-walkone-added.png', 'PU-D-9-walktwo-form.png', 'PU-D-9-walktwo-added.png', 'PU-D-9-quals.png', 'PU-D-9-leavewar.png', 'PU-D-9-squadrons.png', 'PU-D-9-after-reload.png'])
// 11. archive Walkone, then Save name, then Restore with Post in
const o11 = {}
await bringAndPress(s, await rowSel(s, 'Walkone'), 600)
o11.btns = (await openRowInfo(s))?.vals
await pressText('#page-admin .acc-edit', '^Archive', 900)
if (await vis(s, '#dlgOk').count()) { o11.dlg = await P.evaluate(() => document.querySelector('#dlgOk')?.closest('[role="dialog"], .dlg, dialog')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)); await vis(s, '#dlgOk').first().click(); await sleep(900) }
o11.note = await noteOf(); o11.heads = await heads(); o11.jumps = jstr(await jumps(s))
await shot(s, 'PU-D-11-archived')
if ((await P.getAttribute('#accArchToggle', 'aria-expanded').catch(() => null)) !== 'true') await bringAndPress(s, '#accArchToggle', 600)
const arch = await P.evaluate(() => [...document.querySelectorAll('#accArchList .acc-row[data-person]')].find(r => /Walkone/.test(r.textContent))?.dataset.person)
if (arch) {
  await bringAndPress(s, `#accArchList .acc-row[data-person="${arch}"] .acc-tap`, 600)
  const nm = await P.evaluate(() => { const i = [...document.querySelectorAll('#accArchList .acc-edit input')].find(i => i.getBoundingClientRect().width > 1); if (i) i.setAttribute('data-dwnm', '1'); return i?.value })
  if (nm != null) { await bringAndPress(s, '[data-dwnm="1"]', 100); await P.keyboard.press('Control+A'); await P.keyboard.type('Walkuno'); await pressText('#accArchList .acc-edit', '^Save name', 800); o11.saveName = await noteOf() }
  await shot(s, 'PU-D-11-renamed')
  await P.evaluate(() => {}); if (await boxOf(s, '#accArPostIn')) { await bringAndPress(s, '#accArPostIn', 600); if (await vis(s, '.dcal-card [data-iso="2026-12-03"]').count()) await vis(s, '.dcal-card [data-iso="2026-12-03"]').first().click(); await sleep(400) }
  else { const a2 = await P.evaluate(() => [...document.querySelectorAll('#accArchList .acc-row[data-person]')].find(r => /Walkuno|Walkone/.test(r.textContent))?.dataset.person); if (a2) { await bringAndPress(s, `#accArchList .acc-row[data-person="${a2}"] .acc-tap`, 600); if (await boxOf(s, '#accArPostIn')) { await bringAndPress(s, '#accArPostIn', 600); if (await vis(s, '.dcal-card [data-iso="2026-12-03"]').count()) await vis(s, '.dcal-card [data-iso="2026-12-03"]').first().click(); await sleep(400) } } }
  if (await boxOf(s, '#accArRestore')) { await bringAndPress(s, '#accArRestore', 1000); if (await vis(s, '#dlgOk').count()) { await vis(s, '#dlgOk').first().click(); await sleep(900) } o11.restore = await noteOf() }
  o11.after = { heads: await heads(), jumps: jstr(await jumps(s)) }
  await shot(s, 'PU-D-11-restored')
}
row('PU-D 11', o11.restore ? 'PASS' : 'RECORD', o11, ['PU-D-11-archived.png', 'PU-D-11-renamed.png', 'PU-D-11-restored.png'])
// 12. Delete once -> the second-press words; Cancel
const o12 = {}
await bringAndPress(s, await rowSel(s, 'Walktwo') || await rowSel(s, 'Walkuno'), 600)
o12.first = await pressText('#page-admin .acc-edit', '^Delete', 500)
o12.words = await P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); return ed ? [...ed.querySelectorAll('button, p, .adm-note, .acc-note')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter(t => /delete|Delete|cannot|undo/i.test(t)) : null })
await shot(s, 'PU-D-12-armed')
await pressText('#page-admin .acc-edit', '^Cancel$', 500)
o12.after = { open: !!(await openRowInfo(s)), heads: await heads() }
await shot(s, 'PU-D-12-cancelled')
row('PU-D 12', (o12.words || []).some(t => /Tap again to delete/.test(t)) ? 'PASS' : 'FAIL', o12, ['PU-D-12-armed.png', 'PU-D-12-cancelled.png'])
// 10. on 142: a row with a sign-in (Ranger): its parts, What each role allows, Cancel, Save, Suspend / Enable; Give sign-in
await pick(s, 142); await adminCat(s, 'Users'); await settle(s)
const o10 = {}
await bringAndPress(s, await rowSel(s, 'Ranger'), 600)
const r0 = await openRowInfo(s); o10.parts = { vals: r0?.vals, pressed: r0?.pressed, buttons: await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit button, #page-admin .acc-edit summary')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim()).filter(t => t.length < 40)) }
await shot(s, 'PU-D-10-ranger-open')
const w = await pressText('#page-admin .acc-edit', 'What each role allows', 400); o10.whatOpened = w; await shot(s, 'PU-D-10-what-each-role'); if (w) await pressText('#page-admin .acc-edit', 'What each role allows', 300)
await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="none"]', 300)
await pressText('#page-admin .acc-edit', '^Cancel$', 500); await bringAndPress(s, await rowSel(s, 'Ranger'), 600)
o10.afterCancel = (await openRowInfo(s))?.pressed
await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="none"]', 300)
await bringAndPress(s, '#accEdSave', 0); o10.save = await noteOf(); await sleep(600)
o10.closed = !(await openRowInfo(s)); await shot(s, 'PU-D-10-saved')
await bringAndPress(s, await rowSel(s, 'Ranger'), 600)
o10.suspend = await pressText('#page-admin .acc-edit', '^Suspend', 700); o10.suspendNote = await noteOf(); if (await vis(s, '#dlgOk').count()) { await vis(s, '#dlgOk').first().click(); await sleep(700) }
o10.rowSuspended = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => /Ranger/.test(r.querySelector('.acc-name')?.textContent || ''))?.textContent.replace(/\s+/g, ' ').trim().slice(0, 120))
await shot(s, 'PU-D-10-suspended')
await signOut(s); await P.fill('#luser', 'us'); await P.fill('#lpass', 'us'); await pressAt(s, '#loginForm button[type=submit]', 1500)
o10.rangerSuspended = (await P.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 200)))
await shot(s, 'PU-D-10-ranger-signin-suspended')
if (!(await P.locator('#luser:visible').count())) { try { await signOut(s) } catch {} }
await signIn(s, 'ad'); await users(s)
await bringAndPress(s, await rowSel(s, 'Ranger'), 600)
o10.enable = await pressText('#page-admin .acc-edit', '^(Enable|Restore sign-in|Unsuspend)', 700); if (await vis(s, '#dlgOk').count()) { await vis(s, '#dlgOk').first().click(); await sleep(700) }
o10.enableNote = await noteOf()
await signOut(s); await signIn(s, 'us')
o10.rangerAfter = { page: await P.evaluate(() => window.CURPAGE), offered: await P.evaluate(() => [...document.querySelectorAll('.sqm-row')].map(e => e.textContent.replace(/\s+/g, ' ').trim())) }
await pressAt(s, '#sqnMenuBtn', 500).catch(() => null); o10.rangerMenu = await P.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
await shot(s, 'PU-D-10-ranger-menu'); await P.keyboard.press('Escape')
await signOut(s); await signIn(s, 'ad'); await users(s)
// Give sign-in to a man with none (Jester)
await bringAndPress(s, await rowSel(s, 'Jester'), 600)
o10.give = await pressText('#page-admin .acc-edit', '^Give sign-in', 600)
const gi = await P.evaluate(() => { const i = [...document.querySelectorAll('#page-admin .acc-edit input')].find(i => i.getBoundingClientRect().width > 1); if (i) i.setAttribute('data-dwgi', '1'); return !!i })
if (gi) { await bringAndPress(s, '[data-dwgi="1"]', 100); await P.keyboard.type('jester@mail') }
await shot(s, 'PU-D-10-give-signin')
const sv = await pressText('#page-admin .acc-edit', '^(Save|Give sign-in|Add sign-in)', 900); o10.giveSave = { pressed: sv, note: await noteOf() }
o10.jesterRows = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1 && /^Jester/.test(r.querySelector('.acc-name')?.textContent.trim() || '')).map(r => r.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)))
await shot(s, 'PU-D-10-jester-after')
row('PU-D 10', 'RECORD', o10, ['PU-D-10-ranger-open.png', 'PU-D-10-what-each-role.png', 'PU-D-10-saved.png', 'PU-D-10-suspended.png', 'PU-D-10-ranger-signin-suspended.png', 'PU-D-10-ranger-menu.png', 'PU-D-10-give-signin.png', 'PU-D-10-jester-after.png'])
say('errs', s.errs)
dump('s2.json')
await done(s); await closeAll()
