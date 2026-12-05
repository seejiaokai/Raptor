// a283-b-lot6 v1 (Walker B, 5 Dec 26) — desktop re-walk of lot3's three FAILs, each read first as the script's own
// (walk-scripts.md §7): W20/F-S23 (lot3 switched back to the admin view WHILE ON Help, so the admin view drew the list
// there — he looked; here he leaves Help before switching back), W17/F-S18/A-S25 (lot3 read the input's day cell, which
// holds no words — here the input is counted by its drawn bars and the Undo / Redo titles), W27/F-S33 (lot3 looked for
// the change history in a `.floatwin`; the window is found by its own heading, "Changes ·").
// Run from raptor-port/: node scripts/handpass/a283/a283-b-lot6.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/b --base http://localhost:4767
import * as L from './a283-b-lib.mjs'
const { row, check, shot, sleep } = L
L.lot('b-lot6-desk-rewalk', 'a283-b-lot6 v1')
const p = await L.profile()
const s = await L.win(p)

/* W20 (F-S23) */
await L.signIn(s, 'us9'); await L.fileBug(s, 'Speed & loading', 'M-2 Osprey while Saber is in the member view'); await L.signOut(s)
await L.signIn(s, 'ad')
const mv = { litAdmin: await L.lit(s) }
mv.sw1 = await L.switchView(s, 'w20b-to-member'); mv.badge = await L.badge(s); mv.litMember = await L.lit(s)
await L.help(s); const hm = await L.helpRead(s); mv.member = { admin: !!hm.admin, mine: hm.mine?.map(x => x.text), headings: hm.headings }
await shot(s, 'w20b-member-help')
await L.go(s, 'viewsched')
mv.sw2 = await L.switchView(s, 'w20b-back-admin'); mv.page = await L.curPage(s); mv.badgeBack = await L.badge(s); mv.litBack = await L.lit(s)
await shot(s, 'w20b-back-admin-bar', '#notifyBell')
row('W20/F-S23 RECORD: the member view with an unseen report — bell dark in the member view, Help shows only his own ("Your reports"), no list', 'RECORD', mv, ['w20b-to-member', 'w20b-member-help'])
check('W20/F-S23 (the ruled part): Help opened in the member view does not put his bell out — back in the admin view (on View-only Sched) it is lit', mv.member.admin === false && mv.page !== 'help' && mv.litBack === true, mv, ['w20b-member-help', 'w20b-back-admin', 'w20b-back-admin-bar'])
await L.help(s); const look = await L.helpRead(s); await shot(s, 'w20b-admin-help')
check('W20 then his look in the admin view lists it NEW and puts the bell out', look.admin?.rows[0]?.isNew === true && (await L.lit(s)) === false, { top: look.admin?.rows[0]?.text }, ['w20b-admin-help'])
await L.signOut(s)

/* W17 desktop (F-S18, A-S25) */
await L.signIn(s, 'us9'); await L.fileBug(s, 'Quals', 'U-2 Osprey for the Undo test'); await L.signOut(s)
await L.signIn(s, 'ad')
await L.go(s, 'inputs'); await sleep(700)
const iso = await s.page.evaluate(() => { const d = [...document.querySelectorAll('[data-icday]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.icday); const w = d.filter(x => { const g = new Date(x + 'T12:00:00').getDay(); return g >= 1 && g <= 5 }); return w[Math.floor(w.length / 2)] || null })
const bars = () => s.page.evaluate(() => [...document.querySelectorAll('[data-iid]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.iid).filter((v, i, a) => a.indexOf(v) === i).length)
const u = { iso, bars0: await bars() }
await L.fileInput(s, iso, 'stiff', 'Training', 'w17b-saber-input')
u.bars1 = await bars(); u.undo1 = await L.undoTitle(s)
u.litBefore = await L.lit(s)
await L.help(s); u.litHelp = await L.lit(s); await shot(s, 'w17b-saber-help-seen')
await L.go(s, 'inputs'); await sleep(500)
await L.undo(s, 'w17b-saber-undo'); u.bars2 = await bars(); u.undo2 = await L.undoTitle(s); u.redo2 = await L.redoTitle(s); u.litAfterUndo = await L.lit(s)
await L.redo(s, 'w17b-saber-redo'); u.bars3 = await bars(); u.undo3 = await L.undoTitle(s); u.litAfterRedo = await L.lit(s)
await L.help(s); u.top = (await L.helpRead(s)).admin?.rows[0]?.text
check('W17/F-S18/A-S25 Undo takes back the input (its bar gone; Redo then offers "Saber\'s Training"), not the look — bell stays out; Redo puts the input back, bell still out; the report still listed',
  /Training/.test(u.undo1?.title || '') && u.bars1 === u.bars0 + 1 && u.bars2 === u.bars0 && /Training/.test(u.redo2?.title || '') && u.bars3 === u.bars1 && u.litBefore === true && u.litHelp === false && u.litAfterUndo === false && u.litAfterRedo === false && /U-2/.test(u.top || ''),
  u, ['w17b-saber-input', 'w17b-saber-help-seen', 'w17b-saber-undo', 'w17b-saber-redo'])

/* W27 (F-S33): the change history after a filing and a look */
await L.signOut(s)
await L.signIn(s, 'us9'); await L.fileBug(s, 'Quals', 'H-2 Osprey for the history look'); await L.signOut(s)
await L.signIn(s, 'ad'); await L.help(s)
await L.go(s, 'editsched'); await sleep(700)
await L.press(s, '#histBtn', 'w27b-history-open', 900)
const win = () => s.page.evaluate(() => { const h = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /^Changes ·/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 1); if (!h) return null; let w = h; for (let i = 0; i < 6 && w.parentElement && w.getBoundingClientRect().height < 200; i++) w = w.parentElement; return w.innerText.replace(/\s+/g, ' ').slice(0, 1500) })
const h1 = await win()
const allBtn = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^All changes/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-a283ball', '1'); return true })
if (allBtn) await L.press(s, '[data-a283ball="1"]', 'w27b-history-all', 700)
const h2 = await win()
check('W27/F-S33 neither a filing nor a look is a line in the change history (read on "New to you" and "All changes")', !!h1 && !!h2 && !/H-2|U-2|M-2|bug report|report/i.test(h1 + h2), { newToYou: h1, all: h2 }, ['w27b-history-open', 'w27b-history-all'])
await L.signOut(s)
await L.finish()
