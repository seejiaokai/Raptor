// a283-b-lot5 v1 (Walker B, 5 Dec 26) — phone: W28 a report whose save fails (A-S31), under the `?savefail` test switch
// (his D1666) on a fresh profile (real storage). Osprey (149's member) sends a report; the note, the band, Retry,
// Logout; then a plain window of the same profile, and Saber, read whether anything was kept.
// Run from raptor-port/: node scripts/handpass/a283/a283-b-lot5.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/b --base http://localhost:4765
import * as L from './a283-b-lib.mjs'
const { row, check, shot, sleep, say } = L
L.lot('b-lot5-phone-savefail', 'a283-b-lot5 v1')
const p = await L.profile({ size: L.PHONE })
const s = await L.win(p, '?savefail')
const dialogs = []
s.page.on('dialog', d => dialogs.push(d.type() + ': ' + d.message()))
const retry = async name => { const ok = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Retry' && b.getBoundingClientRect().width > 1); if (!b) return false; b.setAttribute('data-a283retry', '1'); return true }); if (!ok) { say('  no Retry drawn'); return null } return L.press(s, '[data-a283retry="1"]', name, 1500) }

await L.signIn(s, 'us9')
const band0 = await L.band(s)
await L.help(s)
const f = await L.fileBug(s, 'Schedule board', 'SF-1 Osprey under the savefail switch', { name: 'w28-send-under-switch' })
await sleep(1200)
const band1 = await L.band(s)
const h1 = await L.helpRead(s)
await shot(s, 'w28-after-send')
row('W28/A-S31 RECORD: what the report\'s submission said under the switch, and Help\'s "Your reports" after it', 'RECORD', { notes: f.notes, band: band1, mine: h1.mine?.map(x => x.text), boxValueAfter: h1.boxValue }, ['w28-send-under-switch-0', 'w28-send-under-switch', 'w28-after-send'])
check('W28/A-S31 the failed write shows the failed-save band ("Not saved — keep this page open", Retry)', !band0 && /Not saved/.test(band1 || ''), { band0, band1 }, ['w28-after-send'])
const r = await retry('w28-retry')
const band2 = await L.band(s)
check('W28/A-S31 Retry tries again and the band stays while the switch is on', !!r && /Not saved/.test(band2 || ''), { band2 }, ['w28-retry'])
/* Logout: what it says (a question, a held sign-out); the lib's dialog handler dismisses any confirm (= cancels) */
const m = await L.notesMark(s)
const outSel = (await L.shown(s, '#logout')) ? '#logout' : null
if (!outSel) { await L.press(s, '#burger', 'w28-menu', 700) }
const lsel = outSel || '#drawerLogout'
await L.press(s, lsel, 'w28-logout-press', 1200)
const lo = { dialogs: [...dialogs], notes: await L.notesSince(s, m), signInCard: await L.shown(s, '#luser'), band: await L.band(s), cards: await s.page.evaluate(() => [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], .qcard, .confirm, .floatwin')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 300))) }
await shot(s, 'w28-after-logout-press')
row('W28/A-S31 RECORD: Logout pressed with the report unsaved — any warning about losing it, what the screen shows', 'RECORD', lo, ['w28-logout-press-0', 'w28-logout-press', 'w28-after-logout-press'])
check('W28/A-S31 Logout warns about losing unsaved work before signing out (a warning shown, or he is kept in)', lo.dialogs.length > 0 || lo.cards.some(c => /lose|not saved|unsaved/i.test(c)) || lo.notes.some(n => /lose|not saved|unsaved|keep this page/i.test(n)) || !lo.signInCard, lo, ['w28-logout-press', 'w28-after-logout-press'])
/* a plain window (no switch) of the same profile: is the report there? Saber reads */
const s2 = await L.win(p, '')
if (!(await L.shown(s2, '#luser'))) await L.signOut(s2)
await L.signIn(s2, 'ad'); await L.help(s2)
const h2 = await L.helpRead(s2)
await shot(s2, 'w28-saber-plain-window')
row('W28/A-S31 RECORD: in a plain window of the same browser, does Saber\'s list hold the report filed under the switch?', 'RECORD', { rows: h2.admin?.rows.map(x => x.text), count: h2.admin?.count }, ['w28-saber-plain-window'])
await L.finish()
