// a283-b-lot8 v1 (Walker B, 5 Dec 26) — phone re-walk of lot4's FAIL and lot4's W20 reading, each read first as the
// script's own (walk-scripts.md §7): W17/F-S17/A-S24 (lot4's input helper chose the person by id 'osp9', which a member's
// form does not offer — here the form's own person box is read and his own entry chosen by its words; the input counted
// by its drawn bars and the Undo / Redo titles), W20/A-S23 (lot4 switched back to the admin view while on Help, so the
// admin view drew the list there; here he leaves Help first).
// Run from raptor-port/: node scripts/handpass/a283/a283-b-lot8.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/b --base http://localhost:4769
import * as L from './a283-b-lib.mjs'
const { row, check, shot, sleep, say } = L
L.lot('b-lot8-phone-rewalk', 'a283-b-lot8 v1')
const p = await L.profile({ size: L.PHONE })
const s = await L.win(p)
const bars = () => s.page.evaluate(() => [...document.querySelectorAll('[data-iid]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.iid).filter((v, i, a) => a.indexOf(v) === i).length)

/* W17 (F-S17, A-S24): Osprey, his own input, then a report, Undo, Redo */
await L.signIn(s, 'us9')
await L.go(s, 'inputs'); await sleep(800)
const iso = await s.page.evaluate(() => { const d = [...document.querySelectorAll('[data-icday]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.icday); const w = d.filter(x => { const g = new Date(x + 'T12:00:00').getDay(); return g >= 1 && g <= 5 }); return w[Math.floor(w.length / 2)] || null })
const u = { iso, bars0: await bars() }
await L.press(s, `[data-icday="${iso}"]`, 'w17p-day', 600)
await L.press(s, '#icPopAdd', 'w17p-add', 800)
u.form = await s.page.evaluate(() => ({ title: [...document.querySelectorAll('.floatwin.inpedwin, .floatwin')].filter(w => w.getBoundingClientRect().width > 1).map(w => w.textContent.replace(/\s+/g, ' ').slice(0, 60))[0] || null, persons: [...document.querySelectorAll('#inpEditPerson option')].map(o => [o.value, o.textContent.trim()]), personShown: !!document.getElementById('inpEditPerson') && document.getElementById('inpEditPerson').getBoundingClientRect().width > 1 }))
const own = u.form.persons.find(o => /Osprey/.test(o[1]))
if (own && u.form.personShown) await L.selectIn(s, '#inpEditPerson', own[0])
await L.selectIn(s, '#inpEditType', 'Training')
let m = await L.notesMark(s)
await L.press(s, '#inpEditSave', 'w17p-save', 1000)
u.saveNotes = await L.notesSince(s, m)
if (await L.shown(s, '.floatwin.inpedwin .win-x')) await L.press(s, '.floatwin.inpedwin .win-x', null, 400)
await s.page.keyboard.press('Escape'); await sleep(300)
u.bars1 = await bars(); u.undo1 = await L.undoTitle(s)
await shot(s, 'w17p-input-filed')
const f1 = await L.fileBug(s, 'Schedule board', 'P-9 Osprey after his input (phone)', { name: 'w17p-send' })
u.undoOnHelp = await L.undoTitle(s)
await L.go(s, 'inputs'); await sleep(500)
u.undoBack = await L.undoTitle(s)
await L.undo(s, 'w17p-undo'); u.bars2 = await bars(); u.undo2 = await L.undoTitle(s); u.redo2 = await L.redoTitle(s)
await L.help(s); u.mine2 = (await L.helpRead(s)).mine?.map(x => x.text); await shot(s, 'w17p-help-after-undo')
await L.go(s, 'inputs'); await sleep(500)
await L.redo(s, 'w17p-redo'); u.bars3 = await bars(); u.undo3 = await L.undoTitle(s)
await L.help(s); u.mine3 = (await L.helpRead(s)).mine?.map(x => x.text)
check('W17/F-S17/A-S24 phone: after his input and a report, Undo takes back the input (not the report — "Your reports" still shows it, once); Redo puts the input back, the report still once',
  u.bars1 === u.bars0 + 1 && /Training/.test(u.undoBack?.title || '') && u.bars2 === u.bars0 && /Training/.test(u.redo2?.title || '') && u.bars3 === u.bars1 && f1.notes.includes('Report sent — thank you') && u.mine2?.filter(t => /P-9/.test(t)).length === 1 && u.mine3?.filter(t => /P-9/.test(t)).length === 1,
  { ...u, sent: f1.notes }, ['w17p-save', 'w17p-input-filed', 'w17p-send', 'w17p-undo', 'w17p-help-after-undo', 'w17p-redo'])
await L.signOut(s)

/* W20 (A-S23) phone: Saber, member view through the phone menu, Help there, leave Help, back to the admin view */
await L.signIn(s, 'us9'); await L.fileBug(s, 'Something else', 'PM-9 Osprey while Saber is in the member view (phone)'); await L.signOut(s)
await L.signIn(s, 'ad')
const mv = { lit: await L.lit(s) }
mv.sw1 = await L.switchView(s, 'w20p2-to-member'); mv.litMember = await L.lit(s)
await L.help(s); const hm = await L.helpRead(s); mv.member = { admin: !!hm.admin, mine: hm.mine?.map(x => x.text), headings: hm.headings }
await shot(s, 'w20p2-member-help')
await L.go(s, 'viewsched')
mv.sw2 = await L.switchView(s, 'w20p2-back-admin'); mv.page = await L.curPage(s); mv.litBack = await L.lit(s)
await shot(s, 'w20p2-back-bar')
row('W20/A-S23 RECORD (phone): in the member view his bell is dark and Help shows no list; back in the admin view (off Help) the bell', 'RECORD', mv, ['w20p2-to-member', 'w20p2-member-help', 'w20p2-back-admin', 'w20p2-back-bar'])
check('W20/F-S23/A-S23 phone (the ruled part): Help opened in the member view does not put his bell out — lit again back in the admin view', mv.member.admin === false && mv.page !== 'help' && mv.litBack === true, mv, ['w20p2-member-help', 'w20p2-back-bar'])
await L.help(s); const look = await L.helpRead(s); await shot(s, 'w20p2-admin-help')
check('W20 phone: his look in the admin view lists it NEW and puts the bell out', look.admin?.rows[0]?.isNew === true && (await L.lit(s)) === false, { top: look.admin?.rows[0]?.text }, ['w20p2-admin-help'])
await L.signOut(s)
await L.finish()
