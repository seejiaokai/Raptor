// d-s2c v1 - walker D, PU-D step 10 finished on a fresh `world` (Saber, 142, his PC): Ranger's row - change, Cancel,
// reopen; change 149 to None and Save; Suspend; Ranger's sign-in; Enable; Ranger's sign-in and his Schedules menu;
// "Give sign-in" for Jester (no second roster row).
import { open, signIn, users, adminCat, go, shot, say, J, closeAll, done, settle, sleep, pressAt, rowSel, openRowInfo, row, dump, boxOf, bringAndPress, noteNow, vis, curPage } from './d-lib.mjs'
say('d-s2c v1')
const s = await open('world'); const P = s.page
const noteOf = async () => { for (let i = 0; i < 10; i++) { const n = await noteNow(s); if (n) return n; await sleep(120) } return '' }
const btn = async (re, scope = '#page-admin .acc-edit') => { const t = await P.evaluate(({ scope, re }) => { const b = [...document.querySelectorAll(scope + ' button')].find(b => b.getBoundingClientRect().width > 1 && new RegExp(re).test(b.textContent.trim())); if (!b) return null; document.querySelectorAll('[data-dwb]').forEach(e => e.removeAttribute('data-dwb')); b.setAttribute('data-dwb', '1'); return b.textContent.trim() }, { scope, re }); if (t) await bringAndPress(s, '[data-dwb="1"]', 600); return t }
const outOf = async () => { const b = await P.evaluate(() => { const e = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^(Sign out|Logout)$/.test(b.textContent.trim())); if (e) e.setAttribute('data-dwso', '1'); return !!e }); if (b) await pressAt(s, '[data-dwso="1"]', 800); await P.waitForSelector('#luser:visible', { timeout: 15000 }); s.who = null }
const usersPage = async () => { if (await curPage(s) !== 'admin') await go(s, 'admin'); await adminCat(s, 'Users'); await settle(s) }
const o = {}
await signIn(s, 'ad'); await usersPage()
await bringAndPress(s, await rowSel(s, 'Ranger'), 600); o.opened = (await openRowInfo(s))?.pressed
await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="none"]', 300)
o.picked = (await openRowInfo(s))?.pressed
await btn('^Cancel$'); await bringAndPress(s, await rowSel(s, 'Ranger'), 600); o.reopened = (await openRowInfo(s))?.pressed
await shot(s, 'PU-D-10-reopened-after-cancel')
await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="none"]', 300)
await bringAndPress(s, '#accEdSave', 0); o.save = await noteOf(); await sleep(500); o.closedAfterSave = !(await openRowInfo(s))
o.rowAfterSave = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.getBoundingClientRect().height > 1 && /^Ranger/.test(r.querySelector('.acc-name')?.textContent.trim() || ''))?.innerText.replace(/\s+/g, ' ').trim().slice(0, 120))
await bringAndPress(s, await rowSel(s, 'Ranger'), 600); o.suspend = await btn('^Suspend'); if (await vis(s, '#dlgOk').count()) { await vis(s, '#dlgOk').first().click(); await sleep(600) } o.suspendNote = await noteOf()
await outOf(); await P.fill('#luser', 'us'); await P.fill('#lpass', 'us'); await pressAt(s, '#loginForm button[type=submit]', 1500)
o.suspendedScreen = await P.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 160))
await outOf(); await signIn(s, 'ad'); await usersPage()
await bringAndPress(s, await rowSel(s, 'Ranger'), 600)
o.editorWhenSuspended = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim()).filter(t => t.length < 30))
o.enable = await btn('^(Enable|Unsuspend|Restore)'); if (await vis(s, '#dlgOk').count()) { await vis(s, '#dlgOk').first().click(); await sleep(600) } o.enableNote = await noteOf()
await shot(s, 'PU-D-10-enabled')
await outOf(); await signIn(s, 'us')
o.rangerPage = await curPage(s)
if (await boxOf(s, '#sqnMenuBtn')) { await pressAt(s, '#sqnMenuBtn', 500); o.rangerMenu = await P.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim())); await shot(s, 'PU-D-10-ranger-menu'); await P.keyboard.press('Escape') } else o.rangerMenu = 'no Schedules menu'
await outOf(); await signIn(s, 'ad'); await usersPage()
await bringAndPress(s, await rowSel(s, 'Jester'), 600)
o.give = await btn('^Give sign-in'); await shot(s, 'PU-D-10-give-signin-open')
o.giveParts = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit input, #page-admin .acc-edit button, #page-admin .acc-edit select')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || b.tagName) + ':' + (b.value || b.textContent).replace(/\s+/g, ' ').trim().slice(0, 30)))
const inp = await P.evaluate(() => { const i = [...document.querySelectorAll('#page-admin .acc-edit input')].find(i => i.getBoundingClientRect().width > 1 && !i.value); if (i) i.setAttribute('data-dwgi', '1'); return i?.id || !!i })
if (inp) { await bringAndPress(s, '[data-dwgi="1"]', 100); await P.keyboard.type('jester@mail') }
o.giveSave = await btn('^(Give sign-in|Save|Add sign-in|Give)'); o.giveNote = await noteOf()
o.jesterRows = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1 && /^Jester/.test(r.querySelector('.acc-name')?.textContent.trim() || '')).map(r => r.innerText.replace(/\s+/g, ' ').trim().slice(0, 90)))
await shot(s, 'PU-D-10-jester-after')
row('PU-D 10', o.reopened?.join() === o.opened?.join() && /Saved/.test(o.save) && /suspended/i.test(o.suspendedScreen) && o.jesterRows.length === 1 ? 'PASS' : 'RECORD', o, ['PU-D-10-ranger-open.png', 'PU-D-10-what-each-role.png', 'PU-D-10-reopened-after-cancel.png', 'PU-D-10-suspended.png', 'PU-D-10-ranger-signin-suspended.png', 'PU-D-10-enabled.png', 'PU-D-10-ranger-menu.png', 'PU-D-10-give-signin-open.png', 'PU-D-10-jester-after.png'])
say('errs', s.errs)
dump('s2c.json')
await done(s); await closeAll()
