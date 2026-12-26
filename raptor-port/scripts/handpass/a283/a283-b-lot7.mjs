// a283-b-lot7 v1 (Walker B, 5 Dec 26) — desktop: W22 (F-S26) the filer renamed, then archived, after filing. Osprey
// files from 149; Saber, with 149 picked, renames him on Quals (Edit, his callsign box), reads Help; then archives him on
// Admin → Users (his row's Archive), reads Help. The move between squadrons is not walked here (see the report).
// Run from raptor-port/: node scripts/handpass/a283/a283-b-lot7.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/b --base http://localhost:4768
import * as L from './a283-b-lib.mjs'
const { row, check, shot, sleep, say } = L
L.lot('b-lot7-desk-filer', 'a283-b-lot7 v1')
const p = await L.profile()
const s = await L.win(p)
await L.signIn(s, 'us9'); await L.fileBug(s, 'Schedule board', 'F-1 Osprey before his rename'); await L.signOut(s)
await L.signIn(s, 'ad'); await L.help(s)
const r0 = (await L.helpRead(s)).admin?.rows.find(r => /F-1/.test(r.text))
/* rename on 149's Quals */
await L.pick(s, 149)
await L.go(s, 'quals'); await sleep(800)
if (await L.shown(s, '#qEdit')) await L.press(s, '#qEdit', null, 600)
let found = await L.shown(s, 'input.qcs[data-cs="osp9"]')
if (!found && await L.shown(s, '#qViewW')) { await L.press(s, '#qViewW', null, 600); found = await L.shown(s, 'input.qcs[data-cs="osp9"]') }
if (!found && await L.shown(s, '#qViewP')) { await L.press(s, '#qViewP', null, 600); found = await L.shown(s, 'input.qcs[data-cs="osp9"]') }
let ren = { found }
if (found) {
  await L.press(s, 'input.qcs[data-cs="osp9"]', null, 200)
  await s.page.locator('input.qcs[data-cs="osp9"]').fill('Ospry')
  const m = await L.notesMark(s)
  await s.page.keyboard.press('Enter'); await sleep(300)
  await L.press(s, 'h2, .qtitle, #qFilter', null, 400)
  ren.notes = await L.notesSince(s, m)
  await shot(s, 'w22-renamed-on-quals')
  if (await L.shown(s, '#qSave')) await L.press(s, '#qSave', null, 600)
}
await L.help(s)
const r1 = (await L.helpRead(s)).admin?.rows.find(r => /F-1/.test(r.text))
await shot(s, 'w22-help-after-rename')
check('W22/F-S26 after the rename the row keeps 149 and shows his callsign as it is now ("Ospry")', !!r1 && r1.num?.t === '149' && /Ospry\b/.test(r1.when) && !/Osprey/.test(r1.when), { before: r0?.when, after: r1?.when, num: r1?.num?.t, ren }, ['w22-renamed-on-quals', 'w22-help-after-rename'])
await L.signOut(s)
/* Osprey (now Ospry) still sees it as his */
await L.signIn(s, 'us9'); await L.help(s)
const mine = (await L.helpRead(s)).mine?.map(x => x.text)
await shot(s, 'w22-osprey-your-reports')
check('W22/F-S26 the filer, renamed, still sees his report under Your reports', !!mine && mine.some(t => /F-1/.test(t)), { mine }, ['w22-osprey-your-reports'])
await L.signOut(s)
/* archive him on 149's Users */
await L.signIn(s, 'ad'); await L.pick(s, 149)
await L.users(s)
const sel = await L.openRow(s, 'Ospry')
let arch = { sel }
if (sel) { const m = await L.notesMark(s); await L.press(s, '#accEdArchive', 'w22-archive', 900); arch.notes = await L.notesSince(s, m) }
await L.closeSearch(s)
await L.help(s)
const r2 = (await L.helpRead(s)).admin?.rows.find(r => /F-1/.test(r.text))
await shot(s, 'w22-help-after-archive')
row('W22/F-S26 RECORD: after the archive, what the row\'s name reads', 'RECORD', { arch, row: r2 ? { num: r2.num?.t, when: r2.when, text: r2.text } : null }, ['w22-archive', 'w22-help-after-archive'])
check('W22/F-S26 after the archive the row is still listed, still 149', !!r2 && r2.num?.t === '149', { r2: r2 && r2.when }, ['w22-help-after-archive'])
await L.signOut(s)
await L.finish()
