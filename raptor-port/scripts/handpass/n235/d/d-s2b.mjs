// d-s2b v1 - walker D, PU-D steps 9 (the reload), 11, 12 and 10 on a fresh `world` (Saber, his PC). d-s2 lost the Users page
// after its reload (its own navigation); this script reaches every page by its own presses and reads where it stands.
import { open, signIn, signOut, users, adminCat, go, pick, jumps, jstr, shot, say, J, closeAll, done, toTop, settle, sleep, pressAt, rowSel, openRowInfo, row, dump, boxOf, bringAndPress, noteNow, vis, curPage } from './d-lib.mjs'
say('d-s2b v2')
const s = await open('world'); const P = s.page
const noteOf = async () => { for (let i = 0; i < 10; i++) { const n = await noteNow(s); if (n) return n; await sleep(120) } return '' }
const btnByText = async (scope, re) => P.evaluate(({ scope, re }) => { const b = [...document.querySelectorAll(scope + ' button, ' + scope + ' summary')].find(b => b.getBoundingClientRect().width > 1 && new RegExp(re).test(b.textContent.trim())); if (!b) return null; document.querySelectorAll('[data-dwb]').forEach(e => e.removeAttribute('data-dwb')); b.setAttribute('data-dwb', '1'); return b.textContent.trim() }, { scope, re })
const pressText = async (scope, re, ms = 500) => { const t = await btnByText(scope, re); if (!t) { say('  no button', re); return null } await bringAndPress(s, '[data-dwb="1"]', ms); return t }
const heads = () => P.evaluate(() => [...document.querySelectorAll('#page-admin #admUsers h4.adm-sub, #page-admin h4.od-ghead, #page-admin [data-fold], #accArchToggle')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
const to149 = async () => { if (await curPage(s) !== 'admin') await go(s, 'admin'); await pick(s, 149); if (await curPage(s) !== 'admin') await go(s, 'admin'); await adminCat(s, 'Users'); await settle(s) }
const editorBtns = () => P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit button, #page-admin .acc-edit summary')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? b.id + ':' : '') + b.textContent.replace(/\s+/g, ' ').trim()).filter(t => t.length < 60))
const out = {}
await signIn(s, 'ad'); await to149()
out.at = { page: await curPage(s), heads: await heads() }
// Walkone added (the set-up for 11 and 12), then a reload
await pressAt(s, '#accAddOpen', 600); await P.keyboard.type('Walkone'); await P.fill('#accAddIni', 'WO'); await P.selectOption('#accAddSeat', { label: 'Pilot' }); await sleep(200)
const cat = await P.evaluate(() => [...document.getElementById('accAddCat').options].map(o => o.text).find(t => /^[A-D]$/.test(t))); await P.selectOption('#accAddCat', { label: cat })
await bringAndPress(s, '#accAdd', 900); out.add = await noteOf()
if (await boxOf(s, '#accAddCancel')) await bringAndPress(s, '#accAddCancel', 300)
await P.reload(); await sleep(1200)
out.afterReloadSignIn = await P.locator('#luser:visible').count()
if (out.afterReloadSignIn) { s.who = null; await signIn(s, 'ad') }
out.afterReloadPage = await curPage(s)
await to149(); out.afterReload = { heads: await heads(), jumps: jstr(await jumps(s)) }
await shot(s, 'PU-D-9-after-reload')
row('PU-D 9 reload', /People · 11/.test(out.afterReload.heads.join('|')) ? 'PASS' : 'FAIL', out, ['PU-D-9-after-reload.png'])
// 11. archive Walkone; Save name; Restore with Post in
const o11 = {}
await bringAndPress(s, await rowSel(s, 'Walkone'), 600)
o11.editor = await editorBtns()
await shot(s, 'PU-D-11-row-open')
o11.archive = await pressText('#page-admin .acc-edit', '^Archive', 900)
if (await vis(s, '#dlgOk').count()) { o11.dlg = await P.evaluate(() => (document.querySelector('#dlgOk')?.closest('[role="dialog"], dialog, .dlg, .modal') || document.body).innerText.replace(/\s+/g, ' ').trim().slice(0, 220)); await shot(s, 'PU-D-11-archive-dialog'); await vis(s, '#dlgOk').first().click(); await sleep(1000) }
o11.note = await noteOf(); o11.heads = await heads(); o11.jumps = jstr(await jumps(s))
await shot(s, 'PU-D-11-archived')
if ((await P.getAttribute('#accArchToggle', 'aria-expanded').catch(() => null)) === 'false') await bringAndPress(s, '#accArchToggle', 600)
const arch = await P.evaluate(() => [...document.querySelectorAll('#accArchList .acc-row[data-person]')].find(r => /Walkone/.test(r.textContent))?.dataset.person)
if (arch) {
  await bringAndPress(s, `#accArchList .acc-row[data-person="${arch}"] .acc-tap`, 600)
  o11.archEditor = await P.evaluate(() => [...document.querySelectorAll('#accArchList .acc-edit button, #accArchList .acc-edit input')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || b.tagName) + ':' + (b.value || b.textContent).replace(/\s+/g, ' ').trim().slice(0, 30)))
  const nm = await P.evaluate(() => { const i = [...document.querySelectorAll('#accArchList .acc-edit input')].find(i => i.getBoundingClientRect().width > 1 && !/date/i.test(i.type)); if (i) i.setAttribute('data-dwnm', '1'); return i?.value })
  if (nm != null) { await bringAndPress(s, '[data-dwnm="1"]', 100); await P.keyboard.press('Control+A'); await P.keyboard.type('Walkuno'); o11.saveNameBtn = await pressText('#accArchList .acc-edit', 'Save name', 800); o11.saveName = await noteOf() }
  await shot(s, 'PU-D-11-renamed')
  if (!(await boxOf(s, '#accArPostIn'))) { const a2 = await P.evaluate(() => [...document.querySelectorAll('#accArchList .acc-row[data-person]')].find(r => /Walkuno|Walkone/.test(r.textContent))?.dataset.person); if (a2) await bringAndPress(s, `#accArchList .acc-row[data-person="${a2}"] .acc-tap`, 600) }
  if (await boxOf(s, '#accArPostIn')) { await bringAndPress(s, '#accArPostIn', 600); await shot(s, 'PU-D-11-postin-calendar'); if (await vis(s, '.dcal-card [data-iso="2026-12-03"]').count()) { await vis(s, '.dcal-card [data-iso="2026-12-03"]').first().click(); await sleep(400) } }
  if (await boxOf(s, '#accArRestore')) { await bringAndPress(s, '#accArRestore', 1000); if (await vis(s, '#dlgOk').count()) { await vis(s, '#dlgOk').first().click(); await sleep(900) } o11.restore = await noteOf() }
  o11.after = { heads: await heads(), jumps: jstr(await jumps(s)) }
  await shot(s, 'PU-D-11-restored')
}
row('PU-D 11', o11.restore && /People · 11/.test(o11.after?.heads.join('|')) && /People · 10/.test(o11.heads.join('|')) ? 'PASS' : 'RECORD', o11, ['PU-D-11-row-open.png', 'PU-D-11-archived.png', 'PU-D-11-renamed.png', 'PU-D-11-restored.png'])
// 12. Delete once -> the second press's words; Cancel
const o12 = {}
const who = (await rowSel(s, 'Walkuno')) || (await rowSel(s, 'Walkone'))
await bringAndPress(s, who, 600)
o12.editor = await editorBtns()
o12.first = await pressText('#page-admin .acc-edit', '^Delete', 500)
o12.words = await P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); return ed ? ed.innerText.replace(/\s+/g, ' ').trim().slice(-260) : null })
await shot(s, 'PU-D-12-armed')
o12.cancel = await pressText('#page-admin .acc-edit', '^Cancel$', 500)
o12.after = { open: !!(await openRowInfo(s)), heads: await heads() }
await shot(s, 'PU-D-12-cancelled')
row('PU-D 12', /Tap again to delete/.test(o12.words || '') && /People · 11/.test(o12.after.heads.join('|')) ? 'PASS' : 'FAIL', o12, ['PU-D-12-armed.png', 'PU-D-12-cancelled.png'])
// 10. on 142: Ranger's row; "What each role allows"; Cancel; Save; Suspend and back; Give sign-in to Jester
await pick(s, 142); if (await curPage(s) !== 'admin') await go(s, 'admin'); await adminCat(s, 'Users'); await settle(s)
const o10 = {}
await bringAndPress(s, await rowSel(s, 'Ranger'), 600)
o10.open = { info: await openRowInfo(s), buttons: await editorBtns() }
await shot(s, 'PU-D-10-ranger-open')
o10.what = await pressText('#page-admin .acc-edit', 'What each role', 400); await shot(s, 'PU-D-10-what-each-role'); if (o10.what) o10.whatClose = await pressText('#page-admin .acc-edit', 'What each role', 300)
await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="none"]', 300)
await pressText('#page-admin .acc-edit', '^Cancel$', 500); await bringAndPress(s, await rowSel(s, 'Ranger'), 600)
o10.afterCancel = (await openRowInfo(s))?.pressed
await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="none"]', 300)
await bringAndPress(s, '#accEdSave', 0); o10.save = await noteOf(); await sleep(600); o10.closed = !(await openRowInfo(s))
await shot(s, 'PU-D-10-saved')
await bringAndPress(s, await rowSel(s, 'Ranger'), 600)
o10.suspendBtn = await pressText('#page-admin .acc-edit', '^Suspend', 700)
if (await vis(s, '#dlgOk').count()) { await vis(s, '#dlgOk').first().click(); await sleep(700) }
o10.suspendNote = await noteOf()
o10.rowNow = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.getBoundingClientRect().height > 1 && /^Ranger/.test(r.querySelector('.acc-name')?.textContent.trim() || ''))?.innerText.replace(/\s+/g, ' ').trim().slice(0, 140))
await shot(s, 'PU-D-10-suspended')
await signOut(s); await P.fill('#luser', 'us'); await P.fill('#lpass', 'us'); await pressAt(s, '#loginForm button[type=submit]', 1500)
o10.rangerSuspendedSignIn = await P.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 220))
await shot(s, 'PU-D-10-ranger-signin-suspended')
if (!(await P.locator('#luser:visible').count())) { try { await signOut(s) } catch {} }
await signIn(s, 'ad'); if (await curPage(s) !== 'admin') await go(s, 'admin'); await adminCat(s, 'Users'); await settle(s)
await bringAndPress(s, await rowSel(s, 'Ranger'), 600)
o10.enableBtn = await pressText('#page-admin .acc-edit', '^(Enable|Restore|Unsuspend|Turn on)', 700)
if (await vis(s, '#dlgOk').count()) { await vis(s, '#dlgOk').first().click(); await sleep(700) }
o10.enableNote = await noteOf()
await signOut(s); await signIn(s, 'us')
o10.rangerAfter = { page: await curPage(s) }
if (await boxOf(s, '#sqnMenuBtn')) { await pressAt(s, '#sqnMenuBtn', 500); o10.rangerMenu = await P.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim())); await shot(s, 'PU-D-10-ranger-menu'); await P.keyboard.press('Escape') }
await signOut(s); await signIn(s, 'ad'); if (await curPage(s) !== 'admin') await go(s, 'admin'); await adminCat(s, 'Users'); await settle(s)
await bringAndPress(s, await rowSel(s, 'Jester'), 600)
o10.jesterEditor = await editorBtns()
o10.give = await pressText('#page-admin .acc-edit', '^Give sign-in', 600)
await shot(s, 'PU-D-10-give-signin-open')
const gi = await P.evaluate(() => { const i = [...document.querySelectorAll('#page-admin .acc-edit input')].find(i => i.getBoundingClientRect().width > 1 && !i.value); if (i) i.setAttribute('data-dwgi', '1'); return !!i })
if (gi) { await bringAndPress(s, '[data-dwgi="1"]', 100); await P.keyboard.type('jester@mail') }
o10.giveSave = await pressText('#page-admin .acc-edit', '^(Give sign-in|Save|Add sign-in)', 900); o10.giveNote = await noteOf()
o10.jesterRows = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1 && /^Jester/.test(r.querySelector('.acc-name')?.textContent.trim() || '')).map(r => r.innerText.replace(/\s+/g, ' ').trim().slice(0, 90)))
await shot(s, 'PU-D-10-jester-after')
row('PU-D 10', 'RECORD', o10, ['PU-D-10-ranger-open.png', 'PU-D-10-what-each-role.png', 'PU-D-10-saved.png', 'PU-D-10-suspended.png', 'PU-D-10-ranger-signin-suspended.png', 'PU-D-10-ranger-menu.png', 'PU-D-10-give-signin-open.png', 'PU-D-10-jester-after.png'])
say('errs', s.errs)
dump('s2b.json')
await done(s); await closeAll()
