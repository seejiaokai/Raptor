// a283-a-g2p v1 (chat A283, Walker A, 5 Dec 26) — Groups 1 and 2 on the PHONE (WebKit, his iPhone's engine), on the world
// g1b saved (the browser's storage the app wrote, opened on the phone — standing in for the shared database):
// W5 F-S7 phone (Osprey's View-only Sched of the Monday Saber signed; the phone's edit week and board as Kestrel),
// W6 F-S8 / A-S2 (the long names at 402 and at 375), W7 F-S10 phone (Ranger reads 142's Monday), W10 F-S39 / A-S8 phone
// (Kestrel picks in the phone's own list; reopening and cancelling keeps the choice).
// Run from raptor-port/: node scripts/handpass/a283/a283-a-g2p.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/a --state <file>
import * as L from './a283-a-lib.mjs'
const { sleep, say, J } = L
const argv = process.argv.slice(2); const STATE = argv[argv.indexOf('--state') + 1]
if (!STATE || argv.indexOf('--state') < 0) { console.error('--state <file> required'); process.exit(2) }
L.lot('g2-phone', 'a283-a-g2p v1')
const step = async (id, fn) => { try { await fn() } catch (e) { say('  STEP ERROR', id, String(e).slice(0, 300)); L.row(id, 'NOT WALKED', { error: String(e).slice(0, 300) }) } }
const PH = L.PHONE, PH375 = { ...L.PHONE, w: 375, h: 812 }
const p = await L.profileFrom(PH, STATE)
const s = await L.win(p)
const unsplit = sl => (sl.names || []).every(n => n.rows === 1)

/* ================= W5 F-S7 phone: Osprey, View-only Sched, the Monday Saber signed */
await step('W5-FS7-phone-osprey', async () => {
  await L.signIn(s, 'us9')
  const v = await L.viewOnly(s, 0, 'W5-FS7-osprey-phone-mon')
  const n = v.view.names || []
  L.check('W5 F-S7 phone (Osprey, 149 member, View-only Sched): "Saber · 142" in plain letters, the dot with a space each side, the outsider\'s name the same colour as Kestrel\'s, no box; names only on the phone (role words hidden)',
    J(L.lineNames(v.view)) === J(['Kestrel', 'Saber · 142', 'Saber · 142', 'Saber · 142']) && n.every(x => x.bg === 'rgba(0, 0, 0, 0)' && x.color === n[0].color) && unsplit(v.view),
    { names: L.lineNames(v.view), roles: n.map(x => x.role), colors: [...new Set(n.map(x => x.color))], box: v.view.box, rows: n.map(x => x.rows) }, v.pics)
  /* W6 on the phone at 402: the long names (Friday) */
  const f = await L.viewOnly(s, 4, 'W6-osprey-phone402-fri')
  L.check('W6 F-S8/A-S2 phone 402 (Osprey): the four names readable, each long outside name kept whole with its number on one row, the line wraps, nothing wider than the screen',
    J(L.lineNames(f.view)) === J(['Merlin', 'Sidewinder · 142', 'Talisman · 142', 'Wildcard · 142']) && unsplit(f.view) && f.view.docW <= f.view.vw && f.view.box.right <= f.view.vw,
    { names: L.lineNames(f.view), rows: (f.view.names || []).map(x => [x.name, x.rows, x.left, x.right, x.top]), box: f.view.box, docW: f.view.docW, vw: f.view.vw }, f.pics)
})

/* ================= W7 F-S10 phone: Ranger (142 member) reads 142's Monday */
await step('W7-FS10-phone-ranger', async () => {
  await L.as(s, 'us')
  const v = await L.viewOnly(s, 0, 'W7-FS10-ranger-phone-142-mon')
  L.check('W7 F-S10 phone (Ranger, 142 member): 142 Monday reads "Kestrel · 149" in SKED CK, Saber and Hunter plain',
    J(L.lineNames(v.view)) === J(['Ace', 'Kestrel · 149', 'Saber', 'Hunter']), { inView: await L.inView(s), names: L.lineNames(v.view) }, v.pics)
})

/* ================= W5 F-S7 phone: the edit week and the board as Kestrel (149 admin) on the phone */
await step('W5-FS7-phone-kestrel', async () => {
  await L.as(s, 'ad9')
  await L.edit(s)
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] .signedln')?.scrollIntoView({ block: 'center' })); await sleep(400)
  const ed = await L.signedLine(s, '#eWeek .day[data-day="0"]')
  const pics = [await L.shot(s, 'W5-kestrel-phone-edit-mon'), await L.shot(s, 'W5-kestrel-phone-edit-mon-line', '#eWeek .day[data-day="0"] .signedln')]
  let bd = { none: 'board not opened' }
  if (await L.openBoard(s, 0)) {
    await s.page.evaluate(() => document.querySelector('#schedBoard .signedln')?.scrollIntoView({ block: 'center' })); await sleep(400)
    bd = await L.signedLine(s, '#schedBoard')
    pics.push(await L.shot(s, 'W5-kestrel-phone-board-mon'), await L.shot(s, 'W5-kestrel-phone-board-mon-line', '#schedBoard .signedln'))
    await L.closeBoard(s)
  }
  const want = J(['Kestrel', 'Saber · 142', 'Saber · 142', 'Saber · 142'])
  L.check('W5 F-S7 phone (Kestrel): the phone\'s edit week and board read the same "Saber · 142" as View-only Sched',
    J(L.lineNames(ed)) === want && J(L.lineNames(bd)) === want, { edit: L.lineNames(ed) ?? ed.none, board: L.lineNames(bd) ?? bd.none, editRoles: (ed.names || []).map(n => n.role), boardRoles: (bd.names || []).map(n => n.role) }, pics)
})

/* ================= W10 F-S39 / A-S8 phone: Kestrel on 149 Saturday — the phone's own list, reopen and cancel */
await step('W10-phone', async () => {
  await L.edit(s)
  const di = 5
  const bx = await L.boxes(s, '#eWeek', di)
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="5"] .sgn')?.scrollIntoView({ block: 'center' })); await sleep(400)
  const p0 = await L.shot(s, 'W10-phone-sat-boxes')
  L.row('W10 phone: the four lists on 149 Saturday as Kestrel\'s phone holds them', 'RECORD', bx.map(b => ({ k: b.k, opts: b.opts.slice(1), tag: b.selTag, opacity: b.selOpacity })), [p0])
  const seen = []
  for (const [k, w] of [['sked', 'Saber · 142'], ['plan', 'Hunter · 142'], ['appr', 'Kestrel'], ['cur', 'Osprey']]) {
    const sel = `#eWeek .day[data-day="${di}"] select[data-sign="${k}"]`
    await L.sign(s, '#eWeek', di, k, w)
    const c1 = (await L.boxes(s, '#eWeek', di)).find(b => b.k === k)
    const pa = await L.shot(s, `W10-phone-${k}-chosen`, `#eWeek .day[data-day="${di}"] .sgn:has(select[data-sign="${k}"])`)
    /* reopen: a finger on the box (picture right after it), then the list closed with no choice (Escape, the picker's
       Cancel — the test browser draws no native picker, so the cancel is the list closing without a change) */
    const b = await s.page.locator(sel).first().boundingBox()
    await s.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
    const pt = await L.shot(s, `W10-phone-${k}-reopen-0`)
    await s.page.keyboard.press('Escape').catch(() => {}); await s.page.evaluate(sel => document.querySelector(sel)?.blur(), sel); await sleep(600)
    const c2 = (await L.boxes(s, '#eWeek', di)).find(b => b.k === k)
    const pc = await L.shot(s, `W10-phone-${k}-after-cancel`, `#eWeek .day[data-day="${di}"] .sgn:has(select[data-sign="${k}"])`)
    seen.push({ k, chose: w, closed: c1.closed, chosen: c1.chosen, afterCancel: c2.closed, valueKept: c1.value === c2.value, color: c1.vColor, bg: c1.vBg, pics: [pa, pt, pc] })
  }
  L.check('W10 F-S39/A-S8 phone: each closed box reads the option\'s words — "Saber · 142", "Hunter · 142", local names plain — in one colour with no box; reopening and closing the list without a choice keeps the choice',
    seen.every(x => x.closed === x.chose && x.chosen === x.chose && x.afterCancel === x.chose && x.valueKept && x.bg === 'rgba(0, 0, 0, 0)') && new Set(seen.map(x => x.color)).size === 1,
    seen.map(x => ({ k: x.k, chose: x.chose, closed: x.closed, afterCancel: x.afterCancel, valueKept: x.valueKept, color: x.color })), seen.flatMap(x => x.pics))
})

/* ================= W6 A-S2 at 375: Osprey, the long names on the narrow phone */
await step('W6-375', async () => {
  const p2 = await L.profileFrom(PH375, STATE)
  const s2 = await L.win(p2)
  await L.signIn(s2, 'us9')
  const f = await L.viewOnly(s2, 4, 'W6-osprey-phone375-fri')
  L.check('W6 A-S2 phone 375 (Osprey): the four names readable, each outside name whole with its number, the line wraps, nothing cut or wider than the screen',
    J(L.lineNames(f.view)) === J(['Merlin', 'Sidewinder · 142', 'Talisman · 142', 'Wildcard · 142']) && unsplit(f.view) && f.view.docW <= f.view.vw && f.view.box.right <= f.view.vw,
    { names: L.lineNames(f.view), rows: (f.view.names || []).map(x => [x.name, x.rows, x.left, x.right, x.top]), box: f.view.box, docW: f.view.docW, vw: f.view.vw }, f.pics)
})

await L.finish()
await L.closeMine()
