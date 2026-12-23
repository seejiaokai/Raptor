// host-smoke v1 (chat 299, 6 Dec 26) — the host's own short walk on c299-lib before the walkers start (walk-scripts.md §1):
// prove sign-in for every walk account, Admin's list, Display's rows, a row opened, a slide, Save, Reset, the preview and
// the bell on the frozen build of 54edf78f4 (the Reset build 39a6b4680 plus comments and notes).
// Run from raptor-port/: node scripts/handpass/c299/host-smoke.mjs --out <folder>
import * as L from './c299-lib.mjs'
L.lot('host-smoke', 'v1')
const p = await L.profile()
const s = await L.win(p)
for (const u of ['ad', 'ad2', 'ad9', 'us', 'us9']) {
  await L.signIn(s, u)
  const who = await s.page.evaluate(() => ({ badge: document.getElementById('roleBadge')?.textContent.trim(), sqn: document.getElementById('sqnMenuBtn')?.textContent.trim() }))
  const cats = await (async () => { await L.go(s, 'admin'); return s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40))) })()
  L.row('signin-' + u, 'RECORD', { who, cats })
  await L.signOut(s)
}
await L.signIn(s, 'ad')
L.row('menu-order-saber', 'RECORD', { order: await L.menuOrder(s) })
await L.display(s)
await L.shot(s, '01-saber-display')
L.row('rows-saber', 'RECORD', { rows: await L.dspRows(s), preview: await L.dspPreview(s) })
await L.dspOpen(s, 149, '02-open-149')
L.row('open-149', 'RECORD', await L.dspState(s))
await L.dspSet(s, 'hue', 120, '03-slid-green')
L.row('slid-149', 'RECORD', { st: await L.dspState(s), rows: await L.dspRows(s), preview: await L.dspPreview(s) })
await L.dspSave(s, '04-saved')
L.row('saved-149', 'RECORD', { st: await L.dspState(s), rows: await L.dspRows(s) })
await L.bellOpen(s, '05-bell')
const b = await L.bellRead(s)
L.row('bell-after-save', 'RECORD', { show: b && b.show, lines: b && b.lines.slice(0, 4).map(l => ({ w: l.words, num: l.num })) })
await L.bellClose(s)
await L.dspReset(s, '06-reset')
L.row('reset-149', 'RECORD', { st: await L.dspState(s), rows: await L.dspRows(s) })
L.row('undo-after', 'RECORD', { undo: await L.undoTitle(s), redo: await L.redoTitle(s) })
await L.signOut(s)
await L.signIn(s, 'ad2')
await L.display(s)
await L.shot(s, '07-hunter-display')
L.row('rows-hunter', 'RECORD', { rows: await L.dspRows(s), where: await L.where(s) })
await L.finish()
