// c299-c-c v1 (Walker C) — C49 (Plan taken away while Display is open), C51 (Plan given while Admin is open). --size d|p
// Live part: two tabs of ONE browser context (tab A = the person, tab B = Saber). Then the sign-in twin (Logout between people).
import { L, mk, IS_P, SIZE, topbar, adminList, rowsBrief } from './c299-c-setup.mjs'
L.lot('c-' + SIZE, 'v1')
const { p, s: A } = await mk()
const tag = IS_P ? 'P' : 'D'
const J = JSON.stringify
const words = s => s.page.evaluate(() => document.body.innerText.split('\n').map(x => x.trim()).filter(x => /access|refresh|reload|changed|updated|squadron/i.test(x)).slice(0, 12))
const bellSummary = async s => { await L.bellOpen(s); const b = await L.bellRead(s); await L.bellClose(s); return b && { show: b.show.map(x => [x.t, x.on, x.color]), lines: b.lines.slice(0, 3).map(l => [l.words.slice(0, 40), l.num && [l.num.t, l.num.color]]) } }

/* world: Hunter Plan of 149; 150 with Hunter as first admin (Plan of 150) */
await L.as(A, 'ad')
L.say('  Hunter 149', await L.setAccess(A, 'Hunter', 149, 'plan'))
L.say('  new 150', await L.newSquadron(A, 150, 'Hunter · 142'), await L.menuOrder(A))
await L.signOut(A)

/* ================= C49 live: tab A = Hunter on Display with a slide; tab B = Saber */
await L.as(A, 'ad2')
await L.display(A)
await L.dspOpen(A, 149)
await L.dspSet(A, 'hue', 200, 'c49-A-slid')
const B = await L.win(p)
L.say('  tab B opens at', await L.where(B), 'who stored', await B.page.evaluate(() => document.getElementById('roleBadge')?.textContent))
const aStill = await A.page.evaluate(() => document.getElementById('roleBadge')?.textContent)
const bIsLogin = await L.shown(B, '#luser')
if (!bIsLogin) await L.signOut(B)
await L.signIn(B, 'ad')
const aAfterB = await A.page.evaluate(() => ({ badge: document.getElementById('roleBadge')?.textContent, page: window.CURPAGE }))
L.say('  A after B signs in', aAfterB)
L.say('  B removes Hunter 149', await L.setAccess(B, 'Hunter', 149, 'none'))
await L.sleep(3000)
const aRows1 = await L.dspRows(A); const aSt1 = await L.dspState(A)
await L.shot(A, 'c49-A-after-Saber-removes-149-no-reload')
L.row(`C49 ${tag} live: tab A (Hunter) after Saber removed his Plan of 149 — no reload`, 'RECORD', { tabBAtOpen: { login: bIsLogin }, aBadgeBefore: aStill, aBadgeAfterBSignIn: aAfterB, rows: aRows1.map(r => [r.num, r.open]), state: aSt1, words: await words(A), where: await L.where(A) })
/* a live press in A: Save with the slide */
const mm = await L.notesMark(A)
await L.dspSave(A, 'c49-A-save-try')
L.row(`C49 ${tag} live: Save pressed in A for 149 after the Plan was taken`, 'RECORD', { notes: await L.notesSince(A, mm), state: await L.dspState(A), rows: (await L.dspRows(A)).map(r => [r.num, r.boxText]), where: await L.where(A) })
/* sign-in twin: A reloaded and signed in as Hunter */
await L.gotoApp(A)
if (await L.shown(A, '#luser')) await L.signIn(A, 'ad2'); else if ((await A.page.evaluate(() => document.getElementById('roleBadge')?.textContent)) !== 'Hunter · Admin') { await L.signOut(A); await L.signIn(A, 'ad2') }
await L.go(A, 'admin'); const cat1 = await adminList(A)
let rows49 = null
if (cat1.some(c => /^Display/.test(c))) { await L.display(A); rows49 = await rowsBrief(A) }
await L.shot(A, 'c49-twin-hunter-admin-after-reload')
L.row(`C49 ${tag} sign-in twin: Hunter after losing 149 (still has 150)`, rows49 && !rows49.some(r => r.startsWith('149')) ? 'PASS' : 'FAIL', { cats: cat1, rows: rows49 })
/* now take away his last extra squadron too */
L.say('  B removes Hunter 150', await L.setAccess(B, 'Hunter', 150, 'none'))
await L.signOut(A)
await L.signIn(A, 'ad2')
await L.go(A, 'admin'); const cat2 = await adminList(A)
await L.shot(A, 'c49-twin-hunter-admin-last-extra-gone')
const bs = await bellSummary(A)
L.row(`C49 ${tag} sign-in twin: Hunter after losing his last extra squadron — no Display; one squadron on his bell`, !cat2.some(c => /^Display/.test(c)) ? 'PASS' : 'FAIL', { cats: cat2, bell: bs, names: (await topbar(A)).names })
await L.bellOpen(A, 'c49-twin-bell'); await L.bellClose(A)

/* ================= C51: Plan given while Admin is open. Hunter has View of 150 (set by Saber in B), Kestrel 149 only */
L.say('  B: Hunter 149 plan', await L.setAccess(B, 'Hunter', 149, 'plan'))
L.say('  B: Hunter 150 view', await L.setAccess(B, 'Hunter', 150, 'view'))
/* Hunter in A on Display; Saber in B changes 150 View -> Plan */
await L.signOut(A); await L.signIn(A, 'ad2')
await L.display(A)
const rowsBefore = (await L.dspRows(A)).map(r => r.num)
await L.shot(A, 'c51-hunter-display-view150')
L.say('  B: Hunter 150 plan', await L.setAccess(B, 'Hunter', 150, 'plan'))
await L.sleep(3000)
const rowsLive = (await L.dspRows(A)).map(r => r.num)
await L.shot(A, 'c51-hunter-live-no-reload')
L.row(`C51 ${tag} live: Hunter's open Display after Saber gave Plan of 150 — no reload`, 'RECORD', { before: rowsBefore, afterNoReload: rowsLive, words: await words(A), where: await L.where(A) })
await L.signOut(A); await L.signIn(A, 'ad2'); await L.display(A)
const rowsTwin = await L.dspRows(A)
await L.shot(A, 'c51-twin-hunter-display')
const r150 = rowsTwin.find(r => r.num === '150')
L.row(`C51 ${tag} sign-in twin: Hunter lists 150 on its saved/starting colour`, r150 ? 'PASS' : 'FAIL', { before: rowsBefore, rows: rowsTwin.map(r => [r.num, r.boxText]), start150: L.START['150'] })
/* Kestrel 149-only: Admin open, Saber gives Plan of 142 */
await L.signOut(A); await L.signIn(A, 'ad9')
await L.go(A, 'admin'); const k1 = await adminList(A)
await L.shot(A, 'c51-kestrel-admin-before')
L.say('  B: Kestrel 142 plan', await L.setAccess(B, 'Kestrel', 142, 'plan'))
await L.sleep(3000)
const k2 = await adminList(A)
await L.shot(A, 'c51-kestrel-live-no-reload')
L.row(`C51 ${tag} live: Kestrel's open Admin after Saber gave him Plan of 142 — no reload`, 'RECORD', { before: k1, afterNoReload: k2, words: await words(A) })
await L.signOut(A); await L.signIn(A, 'ad9')
await L.go(A, 'admin'); const k3 = await adminList(A)
let kr = null
if (k3.some(c => /^Display/.test(c))) { await L.display(A); kr = await rowsBrief(A) }
await L.shot(A, 'c51-twin-kestrel-display')
L.row(`C51 ${tag} sign-in twin: Kestrel's Display at the list's foot`, k3.some(c => /^Display/.test(c)) && /Display/.test(k3[k3.length - 1]) ? 'PASS' : 'FAIL', { list: k3, rows: kr })
await L.finish()
