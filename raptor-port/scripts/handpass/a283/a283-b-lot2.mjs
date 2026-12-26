// a283-b-lot2 v2 (Walker B, 5 Dec 26) — desktop: two master admins, each one's own look. W15 (F-S15, A-S13, A-S14,
// F-S16), W16 (A-S16), W21 (F-S24, A-S20, F-S25), F-S30 (Help already open when his own report comes).
// (v2: v1 tried Kestrel as the second master admin, Astra's set-up — the app refused it, "Kestrel is 150's last admin.
// Make another admin of 150 first." — and every squadron's own admin in the demo is its last. So the second master admin
// is a new person, Mako, added on 142 with "+ Add a person" (sign-in 'mk', Admin) and then given "Master admin" on his
// row — Fable's Mako, made through the app's own doors. Mako's bell also lights for his "you were added" lines, so
// whether a REPORT rings him is read from the bell's own press: "N new bug report(s)" and Help opened.)
// Run from raptor-port/: node scripts/handpass/a283/a283-b-lot2.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/b --base http://localhost:4762
import * as L from './a283-b-lib.mjs'
const { row, check, shot, sleep, say } = L
L.lot('b-lot2-desk', 'a283-b-lot2 v3')
const p = await L.profile()
const s = await L.win(p)
await L.worldUp(s)
const rowsOf = async () => (await L.helpRead(s)).admin
const brief = a => a ? { count: a.count, rows: a.rows.map(r => [r.num?.t ?? r.num, r.isNew ? 'NEW' : '', r.when, r.text]) } : null
/* does a REPORT ring him? the bell's press tells: a report waiting goes to Help with "N new bug report(s)" */
async function ring(name) {
  /* (v3: v2's two FAILs were the script's — the earlier press's "N new bug reports" note, still standing, re-recorded
     after the next press (a283-b-repro1 showed it for Saber too, and none once the note had gone). The press now waits
     until no note stands.) */
  for (let i = 0; i < 40 && (await L.note(s)); i++) await sleep(200)
  const lit = await L.lit(s)
  const pr = await L.bellPress(s, name)
  const bug = /new bug report/.test(pr.notes.join(' ')) && pr.page === 'help'
  if (pr.listOpen) await L.bellClose(s)
  return { lit, bug, said: pr.notes, page: pr.page }
}

/* R0: Osprey files from 149, BEFORE Mako exists */
await L.signIn(s, 'us9'); await L.fileBug(s, 'Schedule board', 'R0 Osprey before Mako is master'); await L.signOut(s)

/* Saber adds Mako on 142 (sign-in 'mk', Admin), then gives him "Master admin" */
await L.signIn(s, 'ad')
const add = await L.addPerson(s, { cs: 'Mako', ini: 'MK', seat: 'FCP', signin: 'mk', role: 'admin' }, 'w21-mako-added')
const made = await L.setRole(s, 'Mako', 'master', 'w21-mako-made-master')
await L.users(s); await L.openRow(s, 'Mako')
const mRole = await s.page.evaluate(() => document.getElementById('accEdRole')?.value ?? null)
await shot(s, 'w21-mako-row-master'); if (await L.shown(s, '#accEdCancel')) await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
/* (Saber's own look at R0 now, so the later checks of his bell start clean) */
await L.help(s)
row('W21 set-up: Saber adds Mako (142, sign-in mk, Admin) and switches "Master admin" on for him', mRole === 'master' ? 'PASS' : 'NOT WALKED', { add, made, mRole }, ['w21-mako-added', 'w21-mako-made-master', 'w21-mako-row-master'])
await L.signOut(s)

/* R1: Ranger files from 150 (he only views it) */
await L.signIn(s, 'us')
const rp = await L.pick(s, 150)
const r1 = await L.fileBug(s, 'Inputs & calendar', 'R1 Ranger from 150 in view')
say('  ranger picked 150', rp, JSON.stringify(r1.notes))
await L.signOut(s)

/* W16 (A-S16): Saber signs in fresh on 142 and never picks 150; opens Help by the page link */
await L.signIn(s, 'ad')
const s1 = { home: await L.pickedNum(s), lit: await L.lit(s) }
await L.help(s); await shot(s, 'w16-saber-help-from-142')
s1.list = brief(await rowsOf()); s1.after = await L.lit(s)
check('W16/A-S16 Saber, on 142 having never had 150 in view: Help lists 150\'s report (NEW) with 149\'s; bell lit before, out after',
  s1.home === '142' && s1.lit === true && s1.after === false && s1.list && s1.list.rows.length === 2 && s1.list.rows[0][0] === '150' && s1.list.rows[0][1] === 'NEW' && s1.list.rows[1][0] === '149', s1, ['w16-saber-help-from-142'])
/* F-S16: seen kept past a reload, another page, Logout and a sign-in */
await s.page.reload(); await s.page.waitForSelector('#vWeek .day, #luser, .help-inner', { timeout: 20000 }); await sleep(1200)
const fs16 = { signInAskedAfterReload: await L.shown(s, '#luser') }
if (fs16.signInAskedAfterReload) await L.signIn(s, 'ad')
fs16.litAfterReload = await L.lit(s)
await L.help(s); fs16.listAfterReload = brief(await rowsOf())
await L.go(s, 'inputs'); fs16.litOtherPage = await L.lit(s)
await L.signOut(s); await L.signIn(s, 'ad'); fs16.litNewSignIn = await L.lit(s)
await shot(s, 'w15-saber-bell-after-sign-in', '#notifyBell')
check('W15/F-S16 "seen" kept: bell out after a reload, on another page and at a new sign-in; the list still there, no NEW',
  fs16.litAfterReload === false && fs16.litOtherPage === false && fs16.litNewSignIn === false && fs16.listAfterReload?.rows.length === 2 && fs16.listAfterReload.rows.every(r => !r[1]), fs16, ['w15-saber-bell-after-sign-in'])
await L.signOut(s)

/* W15 (F-S15, A-S13): Mako's own look — his report bell still on after Saber's; RECORD R0 (filed before he was made one) */
await L.signIn(s, 'mk')
const k1 = await ring('w15-mako-bell-press')
await shot(s, 'w15-mako-help')
k1.list = brief(await rowsOf())
const k1b = await ring('w15-mako-bell-after')
check('W15/F-S15 Mako (made a master admin): a report still rings him after Saber\'s look (the bell\'s press: "N new bug report", Help); R1 NEW to him; no report ring after his look',
  k1.bug === true && k1.list?.rows.find(r => /R1/.test(r[3]))?.[1] === 'NEW' && k1b.bug === false, { k1, after: k1b }, ['w15-mako-bell-press', 'w15-mako-help', 'w15-mako-bell-after'])
row('W21/F-S24 RECORD: R0, filed before Mako was made a master admin — is it new to him?', 'RECORD', { said: k1.said, r0: k1.list?.rows.find(r => /R0/.test(r[3])) }, ['w15-mako-help'])
await L.signOut(s)
await L.signIn(s, 'ad')
const s2 = { lit: await L.lit(s) }
check('W15/F-S15 Saber at his next sign-in: his bell stays out (nothing new since his look)', s2.lit === false, s2, [])
await L.signOut(s)

/* A-S14: a later report rings again; A-S13 reverse order: Mako looks first this time */
await L.signIn(s, 'us'); await L.fileBug(s, 'Quals', 'R2 Ranger from 142'); await L.signOut(s)
await L.signIn(s, 'mk')
const k2 = await ring('w15-mako-bell-press-2')
k2.list = brief(await rowsOf())
const k2b = await ring('w15-mako-bell-after-2')
check('W15/A-S13 Mako looks first this time (by the bell): "1 new bug report", only R2 NEW; no report ring after', k2.bug && /1 new bug report/.test(k2.said.join(' ')) && k2.list?.rows[0][1] === 'NEW' && /R2/.test(k2.list.rows[0][3]) && k2.list.rows.slice(1).every(r => !r[1]) && k2b.bug === false, { k2, after: k2b }, ['w15-mako-bell-press-2'])
await L.signOut(s)
await L.signIn(s, 'ad')
const s3 = { lit: await L.lit(s) }
await shot(s, 'w15-saber-lit-after-mako', '#notifyBell')
await L.help(s); await shot(s, 'w15-saber-help-3')
s3.list = brief(await rowsOf())
check('W15/A-S14 the later report rings Saber although Mako looked first; his look at R0/R1 did not cover R2; all three listed newest first (142, 150, 149), "3 reports, newest first."',
  s3.lit === true && s3.list?.count === '3 reports, newest first.' && s3.list.rows.map(r => r[0]).join() === '142,150,149' && s3.list.rows[0][1] === 'NEW' && s3.list.rows.slice(1).every(r => !r[1]), s3, ['w15-saber-lit-after-mako', 'w15-saber-help-3'])

/* F-S25 + F-S30: Saber on Help picks 149 and sends a report himself without leaving the page */
const pk = await L.pick(s, 149)
const fs30 = { pageAfterPick: await L.curPage(s) }
if (fs30.pageAfterPick !== 'help') await L.help(s)
const own = await L.fileBug(s, 'Display & layout', 'R3 Saber himself from 149', { name: 'w21-saber-own-send' })
const h = await L.helpRead(s)
fs30.notes = own.notes; fs30.top = h.admin?.rows[0]; fs30.mine = h.mine; fs30.litOnHelp = await L.lit(s)
await shot(s, 'w21-saber-own-on-help')
check('F-S30 Help already open: Saber\'s own new report appears at the top at once, wearing "149", without a reload', !!fs30.top && /R3 Saber/.test(fs30.top.text) && fs30.top.num?.t === '149', { pk, ...fs30 }, ['w21-saber-own-send', 'w21-saber-own-on-help'])
await L.go(s, 'viewsched'); fs30.litAfterLeaving = await L.lit(s)
await shot(s, 'w21-saber-bell-after-leaving', '#notifyBell')
await L.help(s); fs30.litAfterHelpAgain = await L.lit(s)
row('W21/F-S25 + F-S30 RECORD: Saber\'s own report — his bell while he stays on Help, after he leaves it, after Help again; "Your reports" for him (a master admin)', 'RECORD',
  { litOnHelp: fs30.litOnHelp, litAfterLeaving: fs30.litAfterLeaving, litAfterHelpAgain: fs30.litAfterHelpAgain, yourReportsShown: !!fs30.mine, headings: h.headings }, ['w21-saber-own-on-help', 'w21-saber-bell-after-leaving'])
await L.pick(s, 142)
await L.signOut(s)
await L.signIn(s, 'mk')
const k3 = await ring('w21-mako-bell-saber-report')
k3.list = brief(await rowsOf())
await shot(s, 'w21-mako-sees-saber-report')
check('W21/F-S25 the other master admin is rung for a report a master admin filed; it lists Saber with 149', k3.bug && /R3 Saber/.test(k3.list?.rows[0][3] || '') && /Saber/.test(k3.list.rows[0][2]) && k3.list.rows[0][0] === '149', k3, ['w21-mako-bell-saber-report', 'w21-mako-sees-saber-report'])
await L.signOut(s)

/* W21 (F-S24, A-S20): Saber switches Mako's role back to Admin; a report filed; Mako: no list, no report ring */
await L.signIn(s, 'ad')
const off = await L.setRole(s, 'Mako', 'admin', 'w21-mako-master-off')
await L.users(s); await L.openRow(s, 'Mako'); const mRole2 = await s.page.evaluate(() => document.getElementById('accEdRole')?.value ?? null); if (await L.shown(s, '#accEdCancel')) await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
await L.signOut(s)
await L.signIn(s, 'us9'); await L.fileBug(s, 'Something else', 'R4 Osprey while Mako is not master'); await L.signOut(s)
await L.signIn(s, 'mk')
const k4 = await ring('w21-mako-off-bell-press')
await L.help(s); const hk = await L.helpRead(s)
await shot(s, 'w21-mako-off-help')
check('W21/F-S24/A-S20 switched off (Role back to Admin): Mako has no Bug reports list and no report ring', mRole2 === 'admin' && k4.bug === false && !hk.admin, { role: mRole2, off, ring: k4, admin: brief(hk.admin), headings: hk.headings }, ['w21-mako-master-off', 'w21-mako-off-bell-press', 'w21-mako-off-help'])
row('W21 RECORD: what Mako, no longer a master admin, sees of reports — "Your reports"?', 'RECORD', { mine: hk.mine, headings: hk.headings }, ['w21-mako-off-help'])
await L.signOut(s)
/* …switched on again: the reports he looked at stay seen; only R4 and R3? (R3 he saw) — R4 alone new */
await L.signIn(s, 'ad')
await L.setRole(s, 'Mako', 'master', 'w21-mako-master-on-again')
await L.signOut(s)
await L.signIn(s, 'mk')
const k5 = await ring('w21-mako-on-again-press')
await L.help(s); k5.list = brief(await rowsOf())
await shot(s, 'w21-mako-on-again-help')
check('W21/F-S24 switched on again: his earlier looks kept — only R4 (filed while he was not one) is NEW; R0–R3 not NEW', !!k5.list && k5.list.rows.length === 5 && /R4/.test(k5.list.rows[0][3]) && k5.list.rows[0][1] === 'NEW' && k5.list.rows.slice(1).every(r => !r[1]), k5, ['w21-mako-on-again-press', 'w21-mako-on-again-help'])
await L.signOut(s)
await L.finish()
