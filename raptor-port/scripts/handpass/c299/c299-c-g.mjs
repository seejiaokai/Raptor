// c299-c-g v1 (Walker C) — C48 (a) again: Redo of "+ New squadron" read on Display itself. --size d|p
import { L, mk, IS_P, SIZE } from './c299-c-setup.mjs'
L.lot('g-' + SIZE, 'v1')
const { s: u } = await mk()
const tag = IS_P ? 'P' : 'D'
const rowOf = (rows, n) => rows.find(r => r.num === String(n))
await L.as(u, 'ad')
L.say('  new 150', await L.newSquadron(u, 150, 'Kestrel · 149'), await L.menuOrder(u))
await L.display(u); await L.dspOpen(u, 150); await L.dspSet(u, 'hue', 120); await L.dspSave(u, 'g-saved-150')
const saved = rowOf(await L.dspRows(u), 150).boxText
await L.undo(u, 'g-undo'); await L.sleep(500)
L.say('  after undo', await L.where(u), await L.menuOrder(u))
await L.redo(u, 'g-redo'); await L.sleep(500)
L.say('  after redo', await L.where(u), await L.menuOrder(u))
await L.go(u, 'admin')
if (await L.shown(u, '.adm-back')) await L.press(u, '.adm-back', null, 500)
await L.display(u)
const rows = await L.dspRows(u)
await L.shot(u, 'g-display-after-redo')
L.row(`C48 ${tag} (a) Redo: 150's colour read on Display`, 'RECORD', { savedBeforeUndo: saved, now150: rowOf(rows, 150) && rowOf(rows, 150).boxText, startBlue: L.START['150'], rows: rows.map(r => [r.num, r.boxText]), bell: (await (async () => { await L.bellOpen(u); const b = await L.bellRead(u); await L.bellClose(u); return b && b.show.map(x => [x.t, x.on, x.color]) })()) })
await L.finish()
