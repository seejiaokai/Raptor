// c299-c-d v1 (Walker C) — C50 (Plan back: his colour back), C52 (home first), C53 (the same starting colours for everyone). --size d|p
import { L, mk, IS_P, SIZE, topbar, adminList, rowsBrief } from './c299-c-setup.mjs'
L.lot('d-' + SIZE, 'v1')
const { s } = await mk()
const tag = IS_P ? 'P' : 'D'
const J = JSON.stringify
const rowOf = (rows, n) => rows.find(r => r.num === String(n))
const hasDisplay = async () => { await L.go(h ?? s, 'admin'); const t = h ?? s; if (await L.shown(t, '.adm-back')) await L.press(t, '.adm-back', null, 500); return (await adminList(t)).some(c => /^Display/.test(c)) }
let h = null

/* ================= C50 */
await L.as(s, 'ad')
L.say('  Hunter 149', await L.setAccess(s, 'Hunter', 149, 'plan'))
L.say('  new 150 (Hunter)', await L.newSquadron(s, 150, 'Hunter · 142'), await L.menuOrder(s))
await L.as(s, 'ad2')
await L.display(s); await L.dspOpen(s, 149); await L.dspSet(s, 'hue', 120); await L.dspSave(s, 'c50-hunter-saved-green')
const green = rowOf(await L.dspRows(s), 149).boxText
await L.as(s, 'ad')
L.say('  take 149', await L.setAccess(s, 'Hunter', 149, 'none'))
await L.as(s, 'ad2')
const adminLands = await L.where(s)
const d1 = await hasDisplay()
let rowsNo149 = null
if (d1) { await L.display(s); rowsNo149 = await L.dspRows(s) }
await L.shot(s, 'c50-hunter-no-149-display')
L.row(`C50 ${tag} Hunter signs in without 149`, rowsNo149 && !rowOf(rowsNo149, 149) ? 'PASS' : 'FAIL', { landedOn: adminLands, rows: rowsNo149 && rowsNo149.map(r => [r.num, r.boxText]) })
/* a 142 save while 149 was not his */
await L.dspOpen(s, 142); await L.dspSet(s, 'hue', 280); await L.dspSave(s, 'c50-142-saved-without-149')
const p142 = rowOf(await L.dspRows(s), 142).boxText
await L.as(s, 'ad')
L.say('  give 149 back', await L.setAccess(s, 'Hunter', 149, 'plan'))
await L.as(s, 'ad2')
const landed = await L.where(s)
await L.go(s, 'admin'); const adminAfter = await L.where(s)
await L.display(s)
const rowsBack = await L.dspRows(s)
await L.shot(s, 'c50-hunter-149-back')
L.row(`C50 ${tag} Plan back: his green returns with the right (142 Save made meanwhile)`, rowOf(rowsBack, 149) && rowOf(rowsBack, 149).boxText === green ? 'PASS' : 'FAIL', { green, rows: rowsBack.map(r => [r.num, r.boxText]), s142Saved: p142, startOf149: L.START['149'], landedAfterSignIn: landed, adminAfterGoAdmin: adminAfter })
await L.bellOpen(s, 'c50-bell'); const b50 = await L.bellRead(s); await L.bellClose(s)
L.row(`C50 ${tag} Hunter's bell after the Plan came back`, 'RECORD', { show: b50 && b50.show.map(x => [x.t, x.on, x.color]) })

/* ================= C52: Kestrel with Plan of 142 and 150 (fresh world) */
const f = await mk(); const k = f.s
await L.as(k, 'ad')
L.say('  Kestrel 142', await L.setAccess(k, 'Kestrel', 142, 'plan'))
L.say('  new 150 (Kestrel)', await L.newSquadron(k, 150, 'Kestrel · 149'), await L.menuOrder(k))
await L.as(k, 'ad9')
await L.bellOpen(k, 'c52-bell'); let bk = await L.bellRead(k); await L.bellClose(k)
await L.go(k, 'admin'); await L.display(k)
const rk = await L.dspRows(k)
await L.shot(k, 'c52-kestrel-display')
const showOrder = bk && bk.show.map(x => x.t)
L.row(`C52 ${tag} Kestrel: Show row and Display read 149 · 142 · 150`, J(showOrder) === J(['149', '142', '150']) && J(rk.map(r => r.num)) === J(['149', '142', '150']) ? 'PASS' : 'FAIL', { show: showOrder, display: rk.map(r => r.num), menu: await L.menuOrder(k) })
/* 142 off */
await L.bellOpen(k); await L.showPress(k, 142, 'c52-142-off'); bk = await L.bellRead(k); await L.bellClose(k)
await L.go(k, 'admin'); await L.display(k)
const rk2 = await L.dspRows(k)
await L.shot(k, 'c52-display-142-off')
L.row(`C52 ${tag} 142 off: Display keeps all three`, J(rk2.map(r => r.num)) === J(['149', '142', '150']) ? 'PASS' : 'FAIL', { show: bk && bk.show.map(x => [x.t, x.on, x.color]), display: rk2.map(r => r.num), preview: await L.dspPreview(k) })

/* ================= C53 (fresh world): Saber, Hunter, a new admin with Plan of 149 */
const g = await mk(); h = g.s
await L.as(h, 'ad')
L.say('  Hunter 149', await L.setAccess(h, 'Hunter', 149, 'plan'))
L.say('  add Wren', await L.addPerson(h, { cs: 'Wren', ini: 'WRN', signin: 'wren', role: 'admin' }, 'c53-add-wren'))
L.say('  Wren 149', await L.setAccess(h, 'Wren', 149, 'plan'))
const readers = [['ad', 'Saber'], ['ad2', 'Hunter'], ['wren', 'Wren']]
for (const [u, nm] of readers) {
  await L.as(h, u, u === 'wren' ? 'x' : undefined)
  const who = await h.page.evaluate(() => document.getElementById('roleBadge')?.textContent)
  const hasD = await hasDisplay()
  let rows = [], pv = null
  if (hasD) { await L.display(h); rows = await L.dspRows(h); pv = await L.dspPreview(h) }
  await L.shot(h, `c53-${u}-display`)
  await L.bellOpen(h); await L.showSet(h, { '149': true, '142': true }); const bb = await L.bellRead(h); await L.shot(h, `c53-${u}-bell`, '[data-testid="bell-list"]'); await L.bellClose(h)
  const c = n => rowOf(rows, n) && rowOf(rows, n).boxText
  const showCol = n => bb && bb.show.find(x => x.t === String(n)) && bb.show.find(x => x.t === String(n)).color
  const lineNums = bb ? bb.lines.filter(l => l.num).map(l => [l.num.t, l.num.color]) : []
  const pvc = n => pv && pv.boxes.find(b => b.t === String(n)) && pv.boxes.find(b => b.t === String(n)).bg
  L.row(`C53 ${tag} ${nm} (${who}): 142 orange, 149 gold everywhere`, hasD && c(142) === L.START['142'] && c(149) === L.START['149'] && showCol(142) === L.START['142'] && showCol(149) === L.START['149'] && lineNums.every(([t, col]) => col === L.START[t]) ? 'PASS' : 'FAIL', { hasDisplay: hasD, rows: [c(142), c(149)], previewBoxes: pv && pv.boxes.map(b => [b.t, b.bg]), showButtons: bb && bb.show.map(x => [x.t, x.on, x.color]), lineNums })
}
await L.finish()
