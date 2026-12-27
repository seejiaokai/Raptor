// c299-c-b v1 (Walker C) — C45 (squadron pick with a slide), C46 (a bell line with a slide), C47 (a fourth squadron),
// C48 (+ New squadron then Undo). --size d|p
import { L, mk, IS_P, SIZE, topbar, adminList, saberSetup, rowsBrief } from './c299-c-setup.mjs'
L.lot('b-' + SIZE, 'v1')
const { s } = await mk()
const tag = IS_P ? 'P' : 'D'
const J = JSON.stringify
const rowOf = (rows, n) => rows.find(r => r.num === String(n))

/* ---- world: Saber gives Hunter Plan of 149, then makes 150 with Hunter as its first admin (Hunter Plan of 150) */
await L.as(s, 'ad')
L.say('  give Hunter 149', await L.setAccess(s, 'Hunter', 149, 'plan'))
L.say('  new 150 (Hunter first admin)', await L.newSquadron(s, 150, 'Hunter · 142'), await L.menuOrder(s))

/* ---- C45 */
for (const variant of ['none', 'hue', 'both']) {
  await L.gotoApp(s)
  await L.as(s, 'ad2')
  await L.display(s)
  const rows0 = await L.dspRows(s)
  const pre = await L.dspState(s)
  if (pre.open !== '149') await L.dspOpen(s, 149)
  L.say('  c45 row 149 open at start?', J(pre))
  const st = await L.dspState(s)
  if (variant !== 'none') await L.dspSet(s, 'hue', 200)
  if (variant === 'both') await L.dspSet(s, 'light', (await L.dspState(s)).light.min + 4)
  await L.shot(s, `c45-${variant}-before-pick`)
  const m = await L.notesMark(s)
  const pk = await L.pick(s, 149)
  const nt = await L.notesSince(s, m)
  await L.shot(s, `c45-${variant}-after-pick-149`)
  const w = await L.where(s); const tb = await topbar(s)
  let cats = [], rowsA = null
  if (w.page === 'admin') { cats = await adminList(s) }
  await L.go(s, 'admin'); const cats2 = (await L.curPage(s)) === 'admin' ? await adminList(s) : []
  const hasD = cats2.some(c => /^Display/.test(c))
  if (hasD) { await L.display(s); rowsA = await rowsBrief(s); await L.shot(s, `c45-${variant}-display-on-149`) }
  L.row(`C45 ${tag} pick 149, slide=${variant} (EXPECTED per D3360 — RECORD only)`, 'RECORD', { pickOk: pk, notes: nt, whereAfter: w, names: tb.names, adminCatsRightAfter: cats, hasDisplayOn149: hasD, displayRows: rowsA, rows0: rows0.map(r => [r.num, r.box]), blockedNote: nt.some(x => /Blocked/.test(x)) })
  await L.pick(s, 142)
  await L.display(s)
  const rb = await L.dspRows(s)
  await L.shot(s, `c45-${variant}-back-142`)
  L.row(`C45 ${tag} back to 142, slide=${variant}`, 'RECORD', { rows: rb.map(r => [r.num, r.box, r.open]), order: rb.map(r => r.num), state: await L.dspState(s), same149AsBefore: rowOf(rb, 149).box === rowOf(rows0, 149).box })
}

/* ---- C46 */
await L.as(s, 'ad2')
await L.display(s)
await L.dspOpen(s, 149)
await L.dspSet(s, 'hue', 200, 'c46-slid')
await L.bellOpen(s, 'c46-bell')
const m46 = await L.notesMark(s)
const lt = await L.lineTap(s, /Given Plan of 149/, 'c46-linetap')
await L.sleep(600)
const n46 = await L.notesSince(s, m46); const w46 = await L.where(s)
await L.shot(s, 'c46-after-tap')
L.row(`C46 ${tag} bell line tapped with a slide open (card 125 open — RECORD)`, 'RECORD', { tapped: !!lt, notes: n46, where: w46, blocked: n46.some(x => /Blocked/.test(x)) })
await L.go(s, 'admin'); await L.display(s)
const r46 = await L.dspRows(s)
await L.shot(s, 'c46-back-on-display')
L.row(`C46 ${tag} back on Display`, 'RECORD', { state: await L.dspState(s), row149: rowOf(r46, 149).box, openRows: r46.filter(r => r.open).map(r => r.num) })

/* ---- C47 + C48 on a fresh world (a new profile): Saber makes 150, 145 */
const f = await mk()
const t = f.s
await L.as(t, 'ad')
L.say('  new 150', await L.newSquadron(t, 150, 'Kestrel · 149'), await L.menuOrder(t))
await L.display(t)
await L.shot(t, 'c47-three-rows')
const r3 = await L.dspRows(t)
L.say('  new 145', await L.newSquadron(t, 145, 'Kestrel · 149', { name: 'c47-new-145' }), await L.menuOrder(t))
await L.display(t)
await L.shot(t, 'c47-four-rows')
const r4 = await L.dspRows(t)
const order = r4.map(r => r.num)
const colour = n => rowOf(r4, n) && rowOf(r4, n).boxText
L.row(`C47 ${tag} four rows order`, J(order) === J(['142', '145', '149', '150']) ? 'PASS' : 'FAIL', { order, menu: await L.menuOrder(t) })
L.row(`C47 ${tag} 149 and 150 keep their colours; 150 still blue; 145 unlike the three`, colour(149) === L.START['149'] && colour(150) === L.START['150'] && ![colour(142), colour(149), colour(150)].includes(colour(145)) ? 'PASS' : 'FAIL', { c142: colour(142), c145: colour(145), c149: colour(149), c150: colour(150), before3: r3.map(r => [r.num, r.boxText]) })
await L.dspOpen(t, 145)
await L.dspSet(t, 'hue', 300, 'c47-145-slid')
const pvSlid = await L.dspPreview(t)
await L.dspSave(t, 'c47-145-saved')
const r4b = await L.dspRows(t)
await L.bellOpen(t, 'c47-bell')
await L.showSet(t, { '142': true, '145': true, '149': true, '150': true })
await L.sleep(400)
const bb = await L.bellRead(t); await L.shot(t, 'c47-bell-allon', '[data-testid="bell-list"]')
const pvOrder = (await L.dspPreview(t)) // preview is on the Display page; read after closing the bell
await L.bellClose(t)
const pv = await L.dspPreview(t)
await L.shot(t, 'c47-display-after')
L.row(`C47 ${tag} 145 saved colour worn on its Show button; preview Show row in the real Show row order`, bb && bb.show.map(x => x.t).join() === ['142', '145', '149', '150'].join() ? 'PASS' : 'FAIL', { showReal: bb && bb.show.map(x => [x.t, x.on, x.color]), previewBoxes: pv && pv.boxes.map(b => [b.t, b.bg]), savedRow145: rowOf(r4b, 145).boxText, pvSlid: pvSlid && pvSlid.boxes.map(b => [b.t, b.bg]), lines: bb && bb.lines.slice(0, 4).map(l => [l.words.slice(0, 50), l.num && l.num.t, l.num && l.num.color]) })

/* C48: a second fresh world, so 150 is the newest thing */
const g = await mk()
const u = g.s
await L.as(u, 'ad')
L.say('  new 150', await L.newSquadron(u, 150, 'Kestrel · 149'), await L.menuOrder(u))
await L.display(u)
const rA = await L.dspRows(u)
await L.shot(u, 'c48-display-with-150')
L.row(`C48 ${tag} 150 listed after 149 on its own colour`, J(rA.map(r => r.num)) === J(['142', '149', '150']) ? 'PASS' : 'FAIL', { rows: rA.map(r => [r.num, r.boxText]), undo: await L.undoTitle(u) })
await L.dspOpen(u, 150)
await L.dspSet(u, 'hue', 120)
await L.dspSave(u, 'c48-150-saved')
const rSaved = rowOf(await L.dspRows(u), 150).boxText
await L.dspSet(u, 'hue', 300, 'c48-150-second-slide')
const u0 = await L.undoTitle(u)
const pv0 = await L.dspPreview(u)
const mU = await L.notesMark(u)
await L.undo(u, 'c48-undo')
await L.sleep(500)
const nU = await L.notesSince(u, mU)
const wU = await L.where(u)
const pageOk = await u.page.evaluate(() => ({ adminOn: !!document.querySelector('#page-admin.on'), bodyText: document.body.textContent.length }))
const rU = await L.dspRows(u); const pvU = await L.dspPreview(u)
await L.shot(u, 'c48-after-undo')
L.row(`C48 ${tag} Undo of + New squadron with a slide open`, !rU.some(r => r.num === '150') && !(pvU && pvU.boxes.some(b => b.t === '150')) && pageOk.adminOn ? 'PASS' : 'FAIL', { undoBefore: u0, notes: nU, where: wU, rows: rU.map(r => [r.num, r.boxText, r.open]), previewBoxes: pvU && pvU.boxes.map(b => [b.t, b.bg]), previewBefore: pv0 && pv0.boxes.map(b => [b.t, b.bg]), savedBefore: rSaved, state: await L.dspState(u), pageOk, menu: await L.menuOrder(u), undoAfter: await L.undoTitle(u), redoAfter: await L.redoTitle(u) })
/* (a) Redo */
const mR = await L.notesMark(u)
await L.redo(u, 'c48-redo')
const nR = await L.notesSince(u, mR)
const wR = await L.where(u)
const vis150 = await u.page.evaluate(() => !!document.querySelector('[data-testid="display-row-150"]'))
let rR = []
if ((await L.curPage(u)) === 'admin') { rR = await L.dspRows(u) } else { await L.display(u); rR = await L.dspRows(u) }
await L.shot(u, 'c48-after-redo')
L.row(`C48 ${tag} (a) Redo: 150's colour`, 'RECORD', { notes: nR, where: wR, row150present: !!rowOf(rR, 150), c150: rowOf(rR, 150) && rowOf(rR, 150).boxText, savedWas: rSaved, startWas: L.START['150'], menu: await L.menuOrder(u) })
/* (b) Undo again, save 149, Redo */
await L.undo(u, 'c48-undo2'); await L.sleep(400)
await L.go(u, 'admin'); await L.display(u)
await L.dspOpen(u, 149); await L.dspSet(u, 'hue', 200); await L.dspSave(u, 'c48-149-saved')
const mR2 = await L.notesMark(u)
await L.redo(u, 'c48-redo2')
const nR2 = await L.notesSince(u, mR2)
const rd2 = await L.redoTitle(u)
await L.go(u, 'admin'); await L.display(u)
const rR2 = await L.dspRows(u)
await L.shot(u, 'c48-after-redo2')
L.row(`C48 ${tag} (b) Undo, save 149, Redo: 150's colour`, 'RECORD', { notes: nR2, redoState: rd2, rows: rR2.map(r => [r.num, r.boxText]), menu: await L.menuOrder(u) })
await L.finish()
