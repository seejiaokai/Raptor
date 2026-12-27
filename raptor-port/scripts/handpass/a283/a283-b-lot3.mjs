// a283-b-lot3 v1 (Walker B, 5 Dec 26) — desktop: W18 (the squadron in view stamps it; filing from a view-only squadron —
// F-S19, A-S17, F-S20, A-S18), W24 (one list newest first, grey numbers, the count — F-S28, A-S26), W19 RECORD (an own
// admin's own report, a member's "Your reports", the sentence under "Report a problem" — F-S21, A-S22, F-S22, A-S21),
// W20 RECORD (a master admin in the member view — F-S23), W17 desktop (seeing reports is never an Undo step — F-S18,
// A-S25), W27 (a waiting person files nothing — F-S32; Admin → Data and the change history — F-S33; immutable — A-S30).
// Run from raptor-port/: node scripts/handpass/a283/a283-b-lot3.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/b --base http://localhost:4763
import * as L from './a283-b-lib.mjs'
const { row, check, shot, sleep, say, J } = L
L.lot('b-lot3-desk', 'a283-b-lot3 v1')
const p = await L.profile()
const s = await L.win(p)
await L.worldUp(s)
const brief = a => a ? { count: a.count, rows: a.rows.map(r => [r.num?.t ?? r.num, r.isNew ? 'NEW' : '', r.when, r.text]) } : null
const GREYISH = c => { const m = c.match(/\d+/g).map(Number); return Math.max(...m.slice(0, 3)) - Math.min(...m.slice(0, 3)) < 40 }

/* ---------------- W18 (F-S19, A-S17): Saber sends from 150, then 149, then 142 */
await L.signIn(s, 'ad')
const sent = []
for (const n of [150, 149, 142]) {
  const ok = await L.pick(s, n)
  const r = await L.fileBug(s, 'Schedule board', `S-${n} Saber with ${n} in view`, { name: `w18-saber-send-${n}` })
  sent.push({ n, ok, picked: await L.pickedNum(s), notes: r.notes })
}
const l1 = brief((await L.helpRead(s)).admin)
await shot(s, 'w18-saber-three')
check('W18/F-S19 three rows, newest first, wearing 142, 149, 150 from the top (the squadron in view when sent), no squadron headings',
  l1 && l1.rows.slice(0, 3).map(r => r[0]).join() === '142,149,150' && !(await L.helpRead(s)).headings.some(h => /^(142|149|150)$/.test(h)), { sent, l1 }, ['w18-saber-three'])
/* A-S17: back to 142 and a reload — the 150 report keeps 150 and Saber as filer */
await s.page.reload(); await s.page.waitForSelector('#vWeek .day, #luser, .help-inner', { timeout: 20000 }); await sleep(1200)
if (await L.shown(s, '#luser')) await L.signIn(s, 'ad')
await L.help(s); const l1b = brief((await L.helpRead(s)).admin)
check('W18/A-S17 after returning to 142 and a reload, the report sent with 150 in view still wears 150 and names Saber', !!l1b && l1b.rows.find(r => /S-150/.test(r[3]))?.[0] === '150' && /Saber/.test(l1b.rows.find(r => /S-150/.test(r[3]))?.[2] || ''), l1b, [])
await L.signOut(s)

/* F-S20, A-S18 (desktop): Hunter picks 150 (View) and 149 (Plan); Ranger picks 149 (View) */
const vf = []
for (const [u, nums] of [['ad2', [150, 149]], ['us', [149]]]) {
  await L.signIn(s, u)
  for (const n of nums) {
    const ok = await L.pick(s, n)
    const helpLink = await L.shown(s, '#topnav a[data-page="help"]')
    const b = await L.badge(s)
    await shot(s, `w18-${u}-${n}-bar`)
    const r = helpLink ? await L.fileBug(s, 'Warnings & checks', `V-${u}-${n} from ${n} in view`, { name: `w18-${u}-${n}-send` }) : null
    const h = await L.helpRead(s)
    vf.push({ u, n, ok, picked: await L.pickedNum(s), badge: b, helpLink, notes: r?.notes, adminList: !!h.admin, mine: h.mine?.map(x => [x.num, x.text]) })
  }
  await L.signOut(s)
}
row('W18/F-S20 RECORD: Help is among the pages offered on a squadron he only views (Hunter 150 View, Ranger 149 View)', 'RECORD', vf.map(v => ({ u: v.u, n: v.n, helpLink: v.helpLink, badge: v.badge })), ['w18-ad2-150-bar', 'w18-us-149-bar'])
check('W18/A-S18 each filer from another squadron: "Report sent — thank you", no Bug reports list for them, only their own under Your reports', vf.every(v => v.helpLink && (v.notes || []).includes('Report sent — thank you') && !v.adminList), vf, ['w18-ad2-150-send', 'w18-ad2-149-send', 'w18-us-149-send'])

/* Saber reads them: W18 + W24 (F-S28, A-S26) */
await L.signIn(s, 'ad')
await L.help(s)
const h2 = await L.helpRead(s); const l2 = brief(h2.admin)
await shot(s, 'w24-saber-six')
const vRows = ['V-us-149', 'V-ad2-149', 'V-ad2-150'].map(k => l2?.rows.find(r => r[3].startsWith(k)))
check('W18/F-S20 Saber\'s list: Hunter\'s two wear 150 and 149, Ranger\'s 149, each with its filer\'s own callsign',
  vRows.every(Boolean) && vRows[0][0] === '149' && /Ranger/.test(vRows[0][2]) && vRows[1][0] === '149' && /Hunter/.test(vRows[1][2]) && vRows[2][0] === '150' && /Hunter/.test(vRows[2][2]), { vRows }, ['w24-saber-six'])
check('W24/F-S28/A-S26 one list, newest first by time, squadrons interleaved (149, 149, 150, 142, 149, 150 from the top), "6 reports, newest first.", numbers grey',
  l2?.count === '6 reports, newest first.' && l2.rows.map(r => r[0]).join() === '149,149,150,142,149,150' && h2.admin.rows.every(r => r.num && GREYISH(r.num.color) && !Object.values(L.START).includes(r.num.color)),
  { l2, colours: h2.admin?.rows.map(r => r.num?.color) }, ['w24-saber-six'])
/* A-S26: the same list from each squadron picked */
const fromEach = {}
for (const n of [149, 150, 142]) { await L.pick(s, n); if (await L.curPage(s) !== 'help') await L.help(s); fromEach[n] = brief((await L.helpRead(s)).admin)?.rows.map(r => r[0]).join() }
await shot(s, 'w24-saber-from-142-again')
check('W24/A-S26 the same six, same order, from 149, 150 and 142 in view', Object.values(fromEach).every(v => v === '149,149,150,142,149,150'), fromEach, [])

/* ---------------- W20 (F-S23): a master admin in the member view, with an unseen report waiting */
await L.signOut(s)
await L.signIn(s, 'us9'); await L.fileBug(s, 'Speed & loading', 'M-1 Osprey while Saber is in the member view'); await L.signOut(s)
await L.signIn(s, 'ad')
const mv = { litAdmin: await L.lit(s) }
mv.sw1 = await L.switchView(s, 'w20-saber-to-member')
mv.badge = await L.badge(s); mv.litMember = await L.lit(s)
await shot(s, 'w20-saber-member-bar')
await L.help(s); const hm = await L.helpRead(s); mv.helpMember = { admin: brief(hm.admin), mine: hm.mine?.map(x => x.text), headings: hm.headings }
await shot(s, 'w20-saber-member-help')
mv.sw2 = await L.switchView(s, 'w20-saber-back-admin')
mv.badgeBack = await L.badge(s); mv.litBack = await L.lit(s)
await shot(s, 'w20-saber-back-bar', '#notifyBell')
row('W20/F-S23 RECORD: Saber in the member view with an unseen report — the bell, Help, and the bell back in the admin view', 'RECORD', mv, ['w20-saber-member-bar', 'w20-saber-member-help', 'w20-saber-back-bar'])
check('W20/F-S23 (the ruled part): opening Help in the member view, where the list is not shown, does not put his bell out — lit again back in the admin view',
  !!mv.sw1 && !mv.helpMember.admin ? mv.litBack === true : mv.litBack === true || !!mv.helpMember.admin, mv, ['w20-saber-member-help', 'w20-saber-back-bar'])
await L.help(s) // his look in the admin view

/* ---------------- W17 desktop (F-S18, A-S25): one schedule change, open Help with an unseen report, Undo, Redo */
await L.signOut(s)
await L.signIn(s, 'us9'); await L.fileBug(s, 'Quals', 'U-1 Osprey for the Undo test'); await L.signOut(s)
await L.signIn(s, 'ad')
await L.go(s, 'inputs'); await sleep(600)
const iso = await s.page.evaluate(() => { const d = [...document.querySelectorAll('[data-icday]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.icday); const w = d.filter(x => { const g = new Date(x + 'T12:00:00').getDay(); return g >= 1 && g <= 5 }); return w[Math.floor(w.length / 2)] || null })
const cellTxt = () => s.page.evaluate(i => (document.querySelector(`[data-icday="${i}"]`)?.textContent || '').replace(/\s+/g, ' ').trim(), iso)
const u0 = { iso, cell0: await cellTxt(), undo0: await L.undoTitle(s) }
u0.file = await L.fileInput(s, iso, 'stiff', 'Training', 'w17-saber-input')
u0.cell1 = await cellTxt(); u0.undo1 = await L.undoTitle(s)
u0.litBefore = await L.lit(s)
await L.help(s); u0.litHelp = await L.lit(s); u0.undoOnHelp = await L.undoTitle(s)
await shot(s, 'w17-saber-help-seen')
await L.go(s, 'inputs'); await sleep(500)
await L.undo(s, 'w17-saber-undo'); u0.cell2 = await cellTxt(); u0.litAfterUndo = await L.lit(s); u0.undo2 = await L.undoTitle(s)
await L.redo(s, 'w17-saber-redo'); u0.cell3 = await cellTxt(); u0.litAfterRedo = await L.lit(s)
await L.help(s); u0.listAfter = brief((await L.helpRead(s)).admin)?.rows.slice(0, 1)
check('W17/F-S18/A-S25 Undo takes back the input (not the look), the bell stays out; Redo puts it back, bell still out; the report still listed',
  !!u0.file && u0.cell1 !== u0.cell0 && u0.cell2 === u0.cell0 && u0.cell3 === u0.cell1 && u0.litBefore === true && u0.litHelp === false && u0.litAfterUndo === false && u0.litAfterRedo === false && /U-1/.test(u0.listAfter?.[0]?.[3] || ''),
  u0, ['w17-saber-input', 'w17-saber-help-seen', 'w17-saber-undo', 'w17-saber-redo'])

/* ---------------- A-S30: a report with punctuation and several lines stays as filed; no edit or delete on any row */
await L.signOut(s)
const odd = 'Line one; "quoted" & <b>not bold</b>\nLine two — 50% of 0730\'s wave\n  indented line three'
await L.signIn(s, 'us'); const fo = await L.fileBug(s, 'Something else', odd); await L.signOut(s)
await L.signIn(s, 'ad'); await L.help(s)
const t1 = (await L.helpRead(s)).admin?.rows.find(r => /Line one/.test(r.text || ''))
await shot(s, 'w27-odd-report')
await L.pick(s, 150); await L.pick(s, 142); await L.signOut(s)
await L.signIn(s, 'us'); await L.help(s); const mineT = (await L.helpRead(s)).mine?.find(r => /Line one/.test(r.text || '')); await L.signOut(s)
await s.page.reload(); await s.page.waitForSelector('#luser', { timeout: 20000 }); await sleep(400)
await L.signIn(s, 'ad'); await L.help(s)
const h3 = await L.helpRead(s); const t2 = h3.admin?.rows.find(r => /Line one/.test(r.text || ''))
const anyCtl = h3.admin?.rows.reduce((a, r) => a + r.buttons, 0)
check('W27/A-S30 the report with punctuation and three lines reads the same after reading, squadron switches, another account and a reload; no row has any control (no edit, no delete)',
  !!t1 && !!t2 && t1.text === t2.text && t2.text === odd.trim() && t2.num?.t === '142' && t2.cat === 'Something else' && anyCtl === 0 && mineT?.text === t1.text,
  { filed: fo.notes, t1: t1?.text, t2: t2?.text, expected: odd.trim(), cat: t2?.cat, num: t2?.num?.t, controlsInRows: anyCtl, rangerSees: mineT?.text }, ['w27-odd-report'])

/* ---------------- W27 (F-S33): Admin → Data's "Clear edit history…" and the change history */
const before = brief(h3.admin)
const dataOk = await L.adminCat(s, 'Data')
await shot(s, 'w27-admin-data')
const ctl = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button, #page-admin select')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || '') + ':' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)))
let clear = { dataOk }
if (await L.shown(s, '#admLogMode')) {
  await L.selectIn(s, '#admLogMode', 'range'); await sleep(300)
  const days = await s.page.evaluate(() => [...document.querySelectorAll('#admLogRun [data-iso]')].filter(b => !b.disabled && b.getBoundingClientRect().width > 1).map(b => b.dataset.iso))
  const today = new Date().toISOString().slice(0, 10)
  const first = days[0], last = days.includes(today) ? today : days[days.length - 1]
  await L.press(s, `#admLogRun [data-iso="${first}"]`, null, 300); await L.press(s, `#admLogRun [data-iso="${last}"]`, null, 300)
  let m = await L.notesMark(s)
  await L.press(s, '#admLog', 'w27-clear-arm', 500)
  clear.arm = { label: await s.page.evaluate(() => document.getElementById('admLog')?.textContent.trim()), notes: await L.notesSince(s, m), first, last }
  if (/Tap again/.test(clear.arm.label || '')) { m = await L.notesMark(s); await L.press(s, '#admLog', 'w27-clear-done', 800); clear.done = await L.notesSince(s, m) }
}
await L.help(s); const after = brief((await L.helpRead(s)).admin); const litAfterClear = await L.lit(s)
await shot(s, 'w27-help-after-clear')
row('W27/F-S33 RECORD: Admin → Data\'s controls, and what "Clear edit history…" did', 'RECORD', { ctl, clear }, ['w27-admin-data', 'w27-clear-arm', 'w27-clear-done'])
check('W27/F-S33 "Clear edit history…" does not remove reports nor relight the bell', !!clear.done && JSON.stringify(after?.rows.map(r => r[3])) === JSON.stringify(before?.rows.map(r => r[3])) && litAfterClear === false, { clear, before: before?.count, after: after?.count, litAfterClear }, ['w27-help-after-clear'])
/* the change history (Edit Schedule's clock): any line for a filing or a look? — after a fresh filing and a look */
await L.signOut(s); await L.signIn(s, 'us9'); await L.fileBug(s, 'Quals', 'H-1 Osprey for the history look'); await L.signOut(s)
await L.signIn(s, 'ad'); await L.help(s)
await L.go(s, 'editsched'); await sleep(600)
let hist = null
if (await L.shown(s, '#histBtn')) {
  await L.press(s, '#histBtn', 'w27-history-open', 900)
  /* the window opens on "New to you": "All changes" pressed too (walk-scripts.md §2) */
  const allBtn = await s.page.evaluate(() => { const b = [...document.querySelectorAll('.floatwin button, [role="dialog"] button')].find(b => b.getBoundingClientRect().width > 1 && /^All changes/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-a283ball', '1'); return true })
  if (allBtn) await L.press(s, '[data-a283ball="1"]', 'w27-history-all', 700)
  hist = await s.page.evaluate(() => { const w = [...document.querySelectorAll('.floatwin')].filter(w => w.getBoundingClientRect().width > 1); return w.map(x => x.innerText.replace(/\s+/g, ' ').slice(0, 1500)) })
}
check('W27/F-S33 neither a filing nor a look is a line in the change history', !!hist && hist.length > 0 && !hist.some(t => /H-1|bug report|report filed|Help/i.test(t)), { hist: hist?.map(t => t.slice(0, 600)) }, ['w27-history-open', 'w27-history-all'])
await L.signOut(s)

/* ---------------- W27 (F-S32): a person waiting for access files nothing */
const cntBefore = after?.rows.length + 1
const pass = await L.requestAccess(s, 'waitman', { index: 1 }, 'Waitman', 'WM', 'RCP', 'w27-waiting-pass')
const w = { pass: (pass || '').slice(0, 200), helpLink: await L.shown(s, 'a[data-page="help"]'), help: await L.shown(s, '#bugSend') }
await shot(s, 'w27-waiting-screen')
await L.leavePass(s)
await L.signIn(s, 'ad'); await L.help(s); const lw = brief((await L.helpRead(s)).admin)
check('W27/F-S32 a person waiting for access has no Help and files nothing; Saber\'s list gains no row', !w.helpLink && !w.help && lw?.rows.length === cntBefore && !lw.rows.some(r => /Waitman/.test(r[2])), { w, rows: lw?.rows.length, expected: cntBefore }, ['w27-waiting-pass', 'w27-waiting-screen'])

/* ---------------- W19 (F-S21, A-S22): Kestrel, a squadron's own admin — his own report */
await L.signOut(s)
await L.signIn(s, 'ad9'); await L.help(s)
const kw0 = await L.helpWords(s); await shot(s, 'w19-kestrel-help-before')
const kf = await L.fileBug(s, 'Display & layout', 'K-1 Kestrel his own report', { name: 'w19-kestrel-send' })
const kh1 = await L.helpRead(s); await shot(s, 'w19-kestrel-help-after')
await L.go(s, 'viewsched'); await L.help(s); const kh2 = await L.helpRead(s)
await L.signOut(s); await L.signIn(s, 'ad9'); await L.help(s); const kh3 = await L.helpRead(s); await shot(s, 'w19-kestrel-help-new-sign-in')
row('W19/F-S21/A-S22 RECORD: Kestrel (149\'s own admin) — the whole Help page before; what he keeps of his own report after sending, after leaving and coming back, after Logout', 'RECORD',
  { before: kw0, notes: kf.notes, after: kh1.mine?.map(x => [x.num, x.cat, x.when, x.text]), back: kh2.mine?.map(x => x.text), afterSignIn: kh3.mine?.map(x => x.text), headings: kh3.headings }, ['w19-kestrel-help-before', 'w19-kestrel-send', 'w19-kestrel-help-after', 'w19-kestrel-help-new-sign-in'])
check('W19/F-S21 (the ruled part): no Bug reports list for Kestrel; only his own report under "Your reports"', !kh1.admin && !kh3.admin && kh3.mine?.length === 1 && /K-1/.test(kh3.mine[0].text), { mine: kh3.mine?.map(x => x.text), admin: !!kh3.admin }, ['w19-kestrel-help-new-sign-in'])
row('W19 RECORD: the sentence under "Report a problem", word for word', 'RECORD', { lead: kh3.lead }, ['w19-kestrel-help-before'])
await L.signOut(s)

/* ---------------- W19 (F-S22, A-S21) desktop: a member sees only his own, kept past Logout, no number */
const mem = {}
for (const u of ['us9', 'us']) {
  await L.signIn(s, u); await L.help(s); const a = await L.helpRead(s)
  await L.signOut(s); await L.signIn(s, u); await L.help(s); const b = await L.helpRead(s)
  await shot(s, `w19-${u}-your-reports`)
  mem[u] = { mine: b.mine?.map(x => [x.num, x.text]), admin: !!b.admin, sameAfterSignIn: JSON.stringify(a.mine?.map(x => x.text)) === JSON.stringify(b.mine?.map(x => x.text)) }
  mem[u].ring = await L.reportRing(s, `w19-${u}-bell-press`)
  await L.signOut(s)
}
const ospOk = mem.us9.mine?.every(r => r[0] === null && /^(W|M-1|U-1|H-1|Osprey|R)/.test(r[1]) && !/V-us|Ranger|Line one/.test(r[1]))
const ranOk = mem.us.mine?.every(r => r[0] === null) && mem.us.mine.some(r => /V-us-149/.test(r[1])) && mem.us.mine.some(r => /Line one/.test(r[1])) && !mem.us.mine.some(r => /U-1|H-1|M-1/.test(r[1]))
check('W19/F-S22/A-S21 Osprey and Ranger: each sees only his own under Your reports, no number, kept past Logout; no list, no report bell', ospOk && ranOk && !mem.us9.admin && !mem.us.admin && mem.us9.sameAfterSignIn && mem.us.sameAfterSignIn && mem.us9.ring.bug === false && mem.us.ring.bug === false, mem, ['w19-us9-your-reports', 'w19-us-your-reports'])
await L.finish()
