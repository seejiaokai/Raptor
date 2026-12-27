// a283-b-lot4 v1 (Walker B, 5 Dec 26) — phone (WebKit 402x874 at 3, touch): W17 (filing is never an Undo step — F-S17,
// A-S24), W23 (the form's limits, every category — F-S27, A-S28, A-S29), W13 phone (A-S15), W24 phone look (F-S29,
// A-S26), W25 phone doors (A-S27, A-S11), W18 phone (A-S18), W19 phone (F-S22, A-S21), W20 phone (A-S23).
// Run from raptor-port/: node scripts/handpass/a283/a283-b-lot4.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/b --base http://localhost:4764
import * as L from './a283-b-lib.mjs'
const { row, check, shot, sleep, say } = L
L.lot('b-lot4-phone', 'a283-b-lot4 v1')
const p = await L.profile({ size: L.PHONE })
const s = await L.win(p)
const world = await L.worldUp(s)
const brief = a => a ? { count: a.count, rows: a.rows.map(r => [r.num?.t ?? r.num, r.isNew ? 'NEW' : '', r.when, r.text, r.cat]) } : null
const GREYISH = c => { const m = c.match(/\d+/g).map(Number); return Math.max(...m.slice(0, 3)) - Math.min(...m.slice(0, 3)) < 40 }

/* ---------------- W17 (F-S17): Osprey files an input, then a report; Undo once; Redo */
await L.signIn(s, 'us9')
await L.go(s, 'inputs'); await sleep(700)
const iso = await s.page.evaluate(() => { const d = [...document.querySelectorAll('[data-icday]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.icday); const w = d.filter(x => { const g = new Date(x + 'T12:00:00').getDay(); return g >= 1 && g <= 5 }); return w[Math.floor(w.length / 2)] || null })
const cellTxt = () => s.page.evaluate(i => (document.querySelector(`[data-icday="${i}"]`)?.textContent || '').replace(/\s+/g, ' ').trim(), iso)
const u = { iso, cell0: await cellTxt() }
u.file = await L.fileInput(s, iso, 'osp9', 'Training', 'w17-osprey-input')
u.cell1 = await cellTxt(); u.undo1 = await L.undoTitle(s)
const f1 = await L.fileBug(s, 'Schedule board', 'P-1 Osprey after his input', { name: 'w17-osprey-send' })
u.undoAfterReport = await L.undoTitle(s)
u.mine1 = (await L.helpRead(s)).mine?.map(x => x.text)
await L.go(s, 'inputs'); await sleep(500)
await L.undo(s, 'w17-osprey-undo'); u.cell2 = await cellTxt()
await L.help(s); u.mine2 = (await L.helpRead(s)).mine?.map(x => x.text); await shot(s, 'w17-osprey-help-after-undo')
await L.go(s, 'inputs'); await sleep(500)
await L.redo(s, 'w17-osprey-redo'); u.cell3 = await cellTxt()
await L.help(s); u.mine3 = (await L.helpRead(s)).mine?.map(x => x.text)
check('W17/F-S17/A-S24 Osprey\'s Undo takes back the input, the report stays filed ("Your reports" still shows it); Redo puts the input back, the report still once',
  !!u.file && u.cell1 !== u.cell0 && u.cell2 === u.cell0 && u.cell3 === u.cell1 && f1.notes.includes('Report sent — thank you') && u.mine2?.filter(t => /P-1/.test(t)).length === 1 && u.mine3?.filter(t => /P-1/.test(t)).length === 1,
  { ...u, sent: f1.notes }, ['w17-osprey-input', 'w17-osprey-send', 'w17-osprey-undo', 'w17-osprey-help-after-undo', 'w17-osprey-redo'])
await L.signOut(s)
await L.signIn(s, 'us9')
const und0 = await L.undoTitle(s)
const f2 = await L.fileBug(s, 'Quals', 'P-2 Osprey, nothing else done', { name: 'w17-osprey-send-alone' })
const und1 = await L.undoTitle(s)
await L.go(s, 'inputs'); const und2 = await L.undoTitle(s)
await shot(s, 'w17-osprey-undo-after-report-only')
check('W17/F-S17 with nothing else done, sending a report does not light Undo', !!und2 && und2.disabled === true && (!und1 || und1.disabled === true), { before: und0, onHelp: und1, onInputs: und2, sent: f2.notes }, ['w17-osprey-send-alone', 'w17-osprey-undo-after-report-only'])

/* ---------------- W23 (F-S27, A-S28): empty, spaces only; then a paste of 1,500; exactly 1,000; every category */
await L.help(s)
const n0 = (await L.helpRead(s)).mine?.length || 0
const e1 = await L.fileBug(s, 'Schedule board', '', { name: 'w23-empty' })
const e2 = await L.fileBug(s, 'Schedule board', '      ', { name: 'w23-spaces' })
const n1 = (await L.helpRead(s)).mine?.length || 0
check('W23/F-S27/A-S28 empty and spaces-only: nothing filed, the note "Describe the problem first — a sentence is plenty"', e1.notes.includes('Describe the problem first — a sentence is plenty') && e2.notes.includes('Describe the problem first — a sentence is plenty') && n1 === n0 && !e1.notes.includes('Report sent — thank you') && !e2.notes.includes('Report sent — thank you'), { e1: e1.notes, e2: e2.notes, n0, n1 }, ['w23-empty', 'w23-spaces'])
const long = Array.from({ length: 1500 }, (_, i) => 'abcdefghij'[i % 10]).join('')
const pasted = await L.fileBug(s, 'Display & layout', 'PASTE' + long.slice(5), { name: 'w23-paste-1500', mode: 'paste' })
const exact = await L.fileBug(s, 'Speed & loading', 'EXACT' + long.slice(0, 995), { name: 'w23-exact-1000' })
const h23 = await L.helpRead(s)
const mineP = h23.mine?.find(r => r.text?.startsWith('PASTE')), mineE = h23.mine?.find(r => r.text?.startsWith('EXACT'))
row('W23/A-S29 RECORD: a 1,500-character paste — what the box kept, and what was filed', 'RECORD', { boxKept: pasted.valueLen, notes: pasted.notes, filedLen: mineP?.textLen, maxLength: h23.maxLength }, ['w23-paste-1500'])
check('W23/F-S27/A-S29 the paste is cut to the form\'s 1,000 and that is what is filed; exactly 1,000 files whole', pasted.valueLen === 1000 && mineP?.textLen === 1000 && exact.valueLen === 1000 && mineE?.textLen === 1000 && exact.notes.includes('Report sent — thank you'), { pasted: pasted.valueLen, filedP: mineP?.textLen, exact: exact.valueLen, filedE: mineE?.textLen }, ['w23-paste-1500', 'w23-exact-1000'])
/* ordinary typing past 1,000 (A-S29) */
const typed = await L.fileBug(s, 'Quals', 'TYPED' + long.slice(0, 1005), { name: 'w23-typed-1010', mode: 'type' })
row('W23/A-S29 RECORD: typing 1,010 characters key by key — what the box kept and what was filed', 'RECORD', { boxKept: typed.valueLen, notes: typed.notes, filedLen: (await L.helpRead(s)).mine?.find(r => r.text?.startsWith('TYPED'))?.textLen }, ['w23-typed-1010'])
const cats = h23.cats
const catSent = []
for (const c of cats) { const r = await L.fileBug(s, c, `CAT ${c} from Osprey`); catSent.push([c, r.notes.includes('Report sent — thank you')]) }
check('W23/A-S28 every offered category sends ("Report sent — thank you")', catSent.length === 8 && catSent.every(x => x[1]), catSent, [])
await shot(s, 'w23-osprey-your-reports')
await L.signOut(s)

/* ---------------- W18 phone (A-S18): Hunter picks 150 (View), Ranger picks 149 (View); Help through the phone menu */
const vf = []
for (const [uu, n] of [['ad2', 150], ['us', 149]]) {
  await L.signIn(s, uu)
  const ok = await L.pick(s, n)
  await L.press(s, '#burger', `w18p-${uu}-menu`, 700)
  const helpInMenu = await L.shown(s, '#drawerNav a[data-page="help"]')
  await s.page.keyboard.press('Escape'); await sleep(300)
  const r = await L.fileBug(s, 'Warnings & checks', `PV-${uu}-${n} from ${n} in view (phone)`, { name: `w18p-${uu}-send` })
  const h = await L.helpRead(s)
  vf.push({ uu, n, ok, picked: await L.pickedNum(s), helpInMenu, notes: r.notes, admin: !!h.admin })
  await L.signOut(s)
}
check('W18/A-S18 phone: Hunter (150 View) and Ranger (149 View) reach Help through the phone menu and send; neither gains the list', vf.every(v => v.ok && v.helpInMenu && v.notes.includes('Report sent — thank you') && !v.admin), vf, ['w18p-ad2-menu', 'w18p-ad2-send', 'w18p-us-menu', 'w18p-us-send'])

/* ---------------- W13 phone (A-S15), W25 phone doors (A-S27): Saber, phone */
await L.signIn(s, 'ad')
const sp = { lit: await L.lit(s) }
await shot(s, 'w13p-saber-bar')
await L.press(s, '#burger', 'w25p-menu-open', 700)
await s.page.keyboard.press('Escape'); await sleep(400)
if (await L.shown(s, '#drawerNav a[data-page="help"]')) { await L.press(s, '#burger', null, 500) }
for (const pg of ['inputs', 'editsched']) await L.go(s, pg)
await s.page.keyboard.press('Escape'); await sleep(300)
sp.litAfterMenuAndPages = await L.lit(s)
await shot(s, 'w25p-after-menu-pages')
check('W25/A-S27 phone: opening and closing the phone menu and visiting other pages leaves the report bell lit', sp.lit === true && sp.litAfterMenuAndPages === true, sp, ['w13p-saber-bar', 'w25p-menu-open', 'w25p-after-menu-pages'])
/* the board's own bell on the phone (A-S11) */
await L.go(s, 'editsched'); await sleep(800)
let onBoard = false
for (let i = 0; i < 3 && !onBoard; i++) {
  await L.press(s, '#eWeek .sb-open[data-sbday]', null, 300)
  onBoard = await s.page.waitForSelector('#schedBoard', { state: 'visible', timeout: 4000 }).then(() => true, () => false)
}
await sleep(800)
const bb = { onBoard, bell: await L.bellSel(s), lit: await L.lit(s) }
await shot(s, 'w25p-board')
if (onBoard && bb.bell === '#sbBell') {
  bb.press = await L.bellPress(s, 'w25p-board-bell-press')
  const h = await L.helpRead(s)
  bb.count = h.admin?.count; bb.litAfter = await L.lit(s)
  await shot(s, 'w25p-board-bell-help')
  check('W25/A-S11 phone: the board\'s own bell is lit; its press says "N new bug reports" and opens Help with the list; out after', bb.lit === true && /new bug report/.test(bb.press.notes.join(' ')) && bb.press.page === 'help' && !!h.admin && bb.litAfter === false, bb, ['w25p-board', 'w25p-board-bell-press', 'w25p-board-bell-help'])
} else row('W25/A-S11 phone: the board\'s own bell', 'NOT WALKED', bb, ['w25p-board'])
/* W24 phone look (F-S29, A-S26) and W13 phone (A-S15): Help's list on the phone */
if (await L.curPage(s) !== 'help') await L.help(s)
const hp = await L.helpRead(s)
await shot(s, 'w24p-saber-list-top')
const rows = hp.admin?.rows || []
const vw = 402
const numsOk = rows.every(r => r.num && GREYISH(r.num.color) && !Object.values(L.START).includes(r.num.color) && r.num.right <= vw && Math.abs(r.num.top - r.catTop) < 12)
check('W24/F-S29/A-S26 phone: every title line wears its squadron\'s number in grey, on the line with its category (not pushed off or onto a line of its own), nothing runs off the side',
  rows.length > 0 && numsOk && hp.sideScroll <= 0 && rows.every(r => r.right <= vw), { n: rows.length, sideScroll: hp.sideScroll, nums: rows.map(r => [r.num?.t, r.num?.color, r.num?.top, r.catTop, r.num?.right, r.right, r.cat]) }, ['w24p-saber-list-top'])
check('W13/A-S15 phone: Saber\'s list holds Osprey\'s report word for word, filed for 149 by Osprey', rows.some(r => r.text === 'P-1 Osprey after his input' && r.num?.t === '149' && /Osprey/.test(r.when)), { first: rows.slice(0, 3).map(r => [r.num?.t, r.when, r.text?.slice(0, 40)]) }, ['w24p-saber-list-top'])
const pv = ['PV-us-149', 'PV-ad2-150'].map(k => rows.find(r => r.text?.startsWith(k)))
check('W18/A-S18 phone: Saber reads Hunter\'s (150) and Ranger\'s (149), each with its real filer', pv.every(Boolean) && pv[0].num?.t === '149' && /Ranger/.test(pv[0].when) && pv[1].num?.t === '150' && /Hunter/.test(pv[1].when), pv.map(r => r && [r.num?.t, r.when]), ['w24p-saber-list-top'])
/* the longest category row, scrolled into view and pictured */
await s.page.evaluate(() => { const r = [...document.querySelectorAll('#bugList .bugrow')].find(r => /Warnings & checks/.test(r.textContent)); r?.scrollIntoView({ block: 'center' }) }); await sleep(400)
await shot(s, 'w24p-saber-warnings-row')
await s.page.evaluate(() => { const r = [...document.querySelectorAll('#bugList .bugrow')].find(r => /^PASTE/.test(r.querySelector('.bugtext')?.textContent || '')); r?.scrollIntoView({ block: 'start' }) }); await sleep(400)
await shot(s, 'w24p-saber-long-row')
const cats2 = rows.filter(r => /^CAT /.test(r.text || '')).map(r => [r.cat, r.text])
check('W23/A-S28 every category reaches Saber with its own words under its own chip', cats2.length === 8 && cats2.every(([c, t]) => t === `CAT ${c} from Osprey`), cats2, [])
check('W23 nothing longer than 1,000 characters is listed for Saber; no blank row', rows.every(r => r.textLen <= 1000 && (r.text || '').trim().length > 0), { lens: rows.map(r => r.textLen).sort((a, b) => b - a).slice(0, 3) }, [])

/* ---------------- W20 phone (A-S23): Saber in the member view through the phone menu, with an unseen report */
await L.signOut(s)
await L.signIn(s, 'us9'); await L.fileBug(s, 'Something else', 'PM-1 Osprey while Saber is in the member view (phone)'); await L.signOut(s)
await L.signIn(s, 'ad')
const mv = { lit: await L.lit(s) }
mv.sw1 = await L.switchView(s, 'w20p-to-member')
mv.badgeMenu = await s.page.evaluate(() => (document.querySelector('#drawer, .drawer')?.innerText || '').slice(0, 200))
mv.litMember = await L.lit(s)
await L.help(s); const hm = await L.helpRead(s); mv.member = { admin: !!hm.admin, mine: hm.mine?.map(x => x.text), headings: hm.headings }
await shot(s, 'w20p-member-help')
mv.sw2 = await L.switchView(s, 'w20p-back-admin'); mv.litBack = await L.lit(s)
await shot(s, 'w20p-back-bar')
row('W20/A-S23 RECORD (phone): Saber switched to the member view with an unread report — the bell, Help, and the bell back in the admin view', 'RECORD', mv, ['w20p-to-member', 'w20p-member-help', 'w20p-back-admin', 'w20p-back-bar'])
await L.help(s)
await L.signOut(s)

/* ---------------- W19 phone (F-S22, A-S21): Osprey and Ranger, each only his own, no number, kept past Logout */
const mem = {}
for (const uu of ['us9', 'us']) {
  await L.signIn(s, uu); await L.help(s); const a = await L.helpRead(s)
  await L.signOut(s); await L.signIn(s, uu); await L.help(s); const b = await L.helpRead(s)
  await shot(s, `w19p-${uu}-your-reports`)
  mem[uu] = { n: b.mine?.length, nums: [...new Set(b.mine?.map(x => x.num))], others: b.mine?.filter(x => uu === 'us9' ? /PV-|Ranger/.test(x.text) : /^(P-|CAT|PASTE|EXACT|TYPED|PM-)/.test(x.text)).length, admin: !!b.admin, same: JSON.stringify(a.mine?.map(x => x.text)) === JSON.stringify(b.mine?.map(x => x.text)) }
  mem[uu].ring = await L.reportRing(s, `w19p-${uu}-bell`)
  await L.signOut(s)
}
check('W19/F-S22/A-S21 phone: Osprey and Ranger each see only their own, no number, the same after Logout and a new sign-in; no list, no report ring', Object.values(mem).every(m => m.n > 0 && m.nums.length === 1 && m.nums[0] === null && m.others === 0 && !m.admin && m.same && m.ring.bug === false), mem, ['w19p-us9-your-reports', 'w19p-us-your-reports'])
await L.finish()
