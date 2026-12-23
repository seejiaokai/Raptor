// a283-b-lot1 v1 (Walker B, 5 Dec 26) — desktop: W13 (a member's report reaches master admins only — F-S13, A-S15,
// A-S19), W14 (switched off under Show still rings, through a reload — F-S14, A-S12), W26 ("Mark all read" and Show do
// not stand in for his look — F-S31), W25 (both Help doors, the board's own bell — A-S27, A-S11).
// Run from raptor-port/: node scripts/handpass/a283/a283-b-lot1.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/b --base http://localhost:4761
import * as L from './a283-b-lib.mjs'
const { row, check, shot, sleep } = L
L.lot('b-lot1-desk', 'a283-b-lot1 v3')
const p = await L.profile()
const s = await L.win(p)
/* (v2: the fresh demo has only 142 and 149 — the world's 150 and Hunter's and Ranger's lines made first, by the app's doors) */
await L.worldUp(s)
const GREYISH = c => { const m = c.match(/\d+/g).map(Number); return Math.max(...m.slice(0, 3)) - Math.min(...m.slice(0, 3)) < 40 }
const BELLCOL = Object.values(L.START)

/* ---- W14 set-up first (F-S14, A-S12): Saber's bell, Show left at 142 only; W26 (F-S31): Mark all read pressed and 149
   switched off and on, all BEFORE the report exists */
await L.signIn(s, 'ad')
const opened = await L.bellOpen(s, 'w14-saber-bell-open')
let b = await L.bellRead(s)
const showStart = b ? b.show.map(x => [x.t, x.on]) : null
let markAllPressed = false
if (b && b.markAll) { await L.press(s, '[data-testid="bell-markall"]', 'w26-mark-all', 600); markAllPressed = true }
if (b) { await L.showPress(s, '149', 'w26-show-149-off'); await L.showPress(s, '149', 'w26-show-149-on') }
await L.showSet(s, { '142': true, '149': false, '150': false })
b = await L.bellRead(s)
const showSet = b ? b.show.map(x => [x.t, x.on]) : null
await shot(s, 'w14-show-142-only', '[data-testid="bell-list"]')
row('W14 set-up: Saber leaves only 142 on under Show (and W26: Mark all read, 149 off and on, before the report)', opened && showSet && showSet.find(x => x[0] === '149')?.[1] === false ? 'PASS' : 'NOT WALKED', { opened, showStart, showSet, markAllPressed }, ['w14-show-142-only'])
await L.bellClose(s)
await L.signOut(s)

/* (v3: the world's own access lines light Kestrel's and Hunter's bells — their bells are read, and Mark all read pressed
   on every squadron they can pick, BEFORE the report, so a lit bell after it can only be the report's) */
const base = {}
for (const u of ['ad9', 'ad2']) {
  await L.signIn(s, u)
  base[u] = []
  for (const n of (u === 'ad2' ? [142, 149, 150] : [149, 150])) {
    if ((await L.pickedNum(s)) !== String(n)) await L.pick(s, n)
    const before = await L.lit(s)
    let lines = null
    if (await L.bellOpen(s)) { const b0 = await L.bellRead(s); lines = b0?.lines.filter(l => l.unread).map(l => l.words); if (b0?.markAll) await L.press(s, '[data-testid="bell-markall"]', null, 500); await L.bellClose(s) }
    base[u].push({ n, before, unread: lines, after: await L.lit(s) })
  }
  await L.pick(s, u === 'ad2' ? 142 : 149)
  await L.signOut(s)
}
row('W13 baseline: Kestrel\'s and Hunter\'s bells before the report — the world\'s own lines marked read', Object.values(base).flat().every(x => x.after === false) ? 'PASS' : 'NOT WALKED', base)

/* ---- W13 (F-S13, A-S15): Osprey files from Help, Logout */
await L.signIn(s, 'us9')
const before = { lit: await L.lit(s) }
const f1 = await L.fileBug(s, 'Schedule board', 'W13 Osprey: the 0730 wave shows twice on Tue', { name: 'w13-osprey-send' })
const oh = await L.helpRead(s)
await shot(s, 'w13-osprey-your-reports')
check('W13 Osprey files: "Report sent — thank you", his own row under Your reports, no number, no Bug reports list',
  f1.notes.includes('Report sent — thank you') && oh.mine && oh.mine.length === 1 && oh.mine[0].num === null && !oh.admin,
  { notes: f1.notes, mine: oh.mine, admin: oh.admin, headings: oh.headings, ospreyBellBefore: before.lit }, ['w13-osprey-send', 'w13-osprey-your-reports'])
await L.signOut(s)

/* the sign-in page reloaded (A-S15: "reload the sign-in page") */
await s.page.reload(); await s.page.waitForSelector('#luser', { timeout: 20000 }); await sleep(500)

/* Kestrel (149's own admin) and Hunter (142's admin, Plan of 149, View of 150): never rung, no list */
for (const [u, who] of [['ad9', 'Kestrel'], ['ad2', 'Hunter']]) {
  await L.signIn(s, u)
  const r = { home: await L.pickedNum(s), lit: await L.lit(s) }
  await shot(s, `w13-${who}-bar`)
  await L.help(s)
  r.help = await L.helpRead(s); await shot(s, `w13-${who}-help`)
  r.views = []
  if (u === 'ad2') {
    for (const n of [149, 150]) {
      const ok = await L.pick(s, n)
      const v = { n, ok, picked: await L.pickedNum(s), lit: await L.lit(s), badge: await L.badge(s) }
      if (ok) { await L.help(s); v.help = await L.helpRead(s); await shot(s, `w13-Hunter-${n}-help`) }
      r.views.push(v)
    }
  }
  const pressed = await L.bellPress(s, `w13-${who}-bell-press`)
  r.press = pressed
  await L.bellClose(s)
  const allViews = [r, ...r.views]
  check(`W13/A-S19 ${who}: no bell for the report and no "Bug reports" list on Help` + (u === 'ad2' ? ' (home, 149 Plan, 150 View)' : ''),
    allViews.every(v => v.lit === false && v.help && !v.help.admin && !(v.help.mine && v.help.mine.length)) && !/bug report/i.test(pressed.notes.join(' ')) && pressed.listOpen === true, /* (v2: pressed from Help itself, the bell opens its list — no "bug report" note) */
    r, [`w13-${who}-bar`, `w13-${who}-help`, `w13-${who}-bell-press`])
  await L.signOut(s)
}

/* Saber: the bell lit before anything is opened — although 149 is off under Show (W14) */
await L.signIn(s, 'ad')
const sLit = await L.lit(s)
await shot(s, 'w13-saber-bar-lit', '#notifyBell')
await s.page.reload(); await s.page.waitForSelector('#vWeek .day, #luser', { timeout: 20000 }); await sleep(1200)
const afterReload = { signIn: await L.shown(s, '#luser'), lit: await L.lit(s) }
if (afterReload.signIn) { await L.signIn(s, 'ad'); afterReload.litAfterSignIn = await L.lit(s) }
await shot(s, 'w14-saber-after-reload', '#notifyBell')
check('W13/W14 Saber: the bell is lit before he opens anything, with 149 off under Show; still lit after a reload', sLit === true && (afterReload.lit === true || afterReload.litAfterSignIn === true), { sLit, afterReload }, ['w13-saber-bar-lit', 'w14-saber-after-reload'])

/* W25 door 1 (A-S27): ordinary pages and Admin don't put it out; then the bell's press */
for (const pg of ['editsched', 'inputs', 'quals', 'admin']) await L.go(s, pg)
const litAfterPages = await L.lit(s)
check('W25/A-S27 ordinary navigation (Edit Schedule, Inputs, Quals, Admin) leaves the report bell lit', litAfterPages === true, { litAfterPages }, [])
/* the board's own bell (A-S11): Edit Schedule → the day's board opener; the board's bell pressed */
await L.go(s, 'editsched'); await sleep(800)
let onBoard = false
for (let i = 0; i < 3 && !onBoard; i++) {
  await L.press(s, '#eWeek .sb-open[data-sbday]', null, 300)
  onBoard = await s.page.waitForSelector('#schedBoard', { state: 'visible', timeout: 4000 }).then(() => true, () => false)
}
await sleep(800)
const boardBell = await L.bellSel(s)
const boardLit = await L.lit(s)
await shot(s, 'w25-board-bell-lit')
if (onBoard && boardBell === '#sbBell') {
  const bp = await L.bellPress(s, 'w25-board-bell-press')
  const h = await L.helpRead(s)
  await shot(s, 'w25-board-bell-help')
  const r1 = h.admin && h.admin.rows[0]
  check('W25/A-S11 the board\'s own bell: lit, its press says "1 new bug report" and opens Help, the report listed and marked NEW',
    boardLit === true && /1 new bug report/.test(bp.notes.join(' ')) && bp.page === 'help' && !!r1 && /W13 Osprey/.test(r1.text) && r1.isNew,
    { boardBell, boardLit, press: bp, count: h.admin?.count, row: r1 }, ['w25-board-bell-lit', 'w25-board-bell-press', 'w25-board-bell-help'])
  check('W13 Saber\'s list: the report\'s title line wears a grey "149" (not 142, not a bell colour), "Osprey" as filer, "1 report, newest first."',
    !!r1 && r1.num && r1.num.t === '149' && GREYISH(r1.num.color) && !BELLCOL.includes(r1.num.color) && /Osprey/.test(r1.when) && h.admin.count === '1 report, newest first.' && r1.cat === 'Schedule board',
    { row: r1, count: h.admin?.count }, ['w25-board-bell-help'])
  check('W13 the bell goes out once Help showed the list', (await L.lit(s)) === false, { litNow: await L.lit(s) }, ['w25-board-bell-help'])
  /* F-S14 RECORD: what the bell's list shows of the report now (nothing waits) — a line? its words, a number? */
  const opened2 = await L.bellOpen(s, 'w14-bell-list-after')
  const b2 = await L.bellRead(s)
  await shot(s, 'w14-bell-list-after-crop', '[data-testid="bell-list"]')
  row('W14/F-S14 RECORD: the press on the lit bell with only 142 on went straight to Help (toast "1 new bug report"); the bell list after, any line about the report', 'RECORD',
    { opened2, reportLines: b2 ? L.linesWith(b2, /report|bug/i).map(l => l.words) : null, allLines: b2 ? b2.lines.slice(0, 5).map(l => l.words) : null, show: b2?.show.map(x => [x.t, x.on]) }, ['w25-board-bell-press', 'w14-bell-list-after-crop'])
  await L.bellClose(s)
} else row('W25/A-S11 the board\'s own bell', 'NOT WALKED', { onBoard, boardBell }, ['w25-board-bell-lit'])
await L.signOut(s)

/* W26 (F-S31): with a report waiting, can Mark all read or Show be reached? Osprey files a second; Saber presses the bell */
await L.signIn(s, 'us9')
await L.fileBug(s, 'Quals', 'W26 Osprey: second report', { name: 'w26-osprey-send' })
await L.signOut(s)
await L.signIn(s, 'ad')
const w26 = { lit: await L.lit(s) }
await L.go(s, 'viewsched')
w26.press = await L.bellPress(s, 'w26-saber-bell-press')
w26.help = (await L.helpRead(s)).admin
row('W26/F-S31 RECORD: with a report waiting the bell\'s press goes straight to Help (Mark all read and Show not offered before his look)', 'RECORD', w26, ['w26-saber-bell-press'])
check('W26/F-S31 Mark all read and Show presses (made before) did not keep the new report from lighting the bell; it went out only at Help', w26.lit === true && w26.press.page === 'help' && (await L.lit(s)) === false, { w26lit: w26.lit, page: w26.press.page, after: await L.lit(s) }, ['w26-saber-bell-press'])

/* W25 door 2 (A-S27): the Help link (not the bell) also puts it out — a third report, opened by the page link */
await L.signOut(s)
await L.signIn(s, 'us9'); await L.fileBug(s, 'Leave War', 'W25 Osprey: third report'); await L.signOut(s)
await L.signIn(s, 'ad')
const d2 = { lit: await L.lit(s) }
await L.help(s); await shot(s, 'w25-help-link')
d2.after = await L.lit(s); d2.rows = (await L.helpRead(s)).admin
check('W25/A-S27 the Help page link puts the bell out too, the new report at the top marked NEW', d2.lit === true && d2.after === false && d2.rows?.rows[0]?.isNew && /third report/.test(d2.rows.rows[0].text), d2, ['w25-help-link'])
await L.signOut(s)
await L.finish()
