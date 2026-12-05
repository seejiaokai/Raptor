// c299-d-1 v1 (Walker D, 6 Dec 26) — C34 Undo and Redo with a slide open; C35 opening Display does not put his bell out. Desktop (D).
import * as D from './c299-d-lib.mjs'
const L = D
L.lot('d1' + D.sfx, 'v1')
const wantC34 = L.want('c34'), wantC35 = L.want('c35')
/* ---------------- C34 (RECORD, card 125 open) */
if (wantC34) {
  const p = await L.profile({ size: D.SIZE }); const s = await L.win(p)
  await D.mkWorld(s, { k142: false, n150: false })
  await L.signIn(s, 'ad2')
  const typed = await D.remark(s, ' ZQ1', 'c34-01-remark')
  L.row('C34.0 the ordinary change made', 'RECORD', { noteEnd: typed, undo: await L.undoTitle(s), redo: await L.redoTitle(s) })
  await L.display(s)
  await L.dspOpen(s, 149, 'c34-02-open')
  const st0 = await L.dspState(s)
  await L.dspSet(s, 'hue', 120, 'c34-03-slid')
  const slid = { st: await L.dspState(s), rows: await D.rowsShort(s), pv: (await L.dspPreview(s)).boxes, undo: await L.undoTitle(s), redo: await L.redoTitle(s) }
  L.row('C34.1 slid, unsaved, before Undo', 'RECORD', { st0, ...slid }, ['c34-03-slid.png'])
  await L.undo(s, 'c34-04-undo')
  L.row('C34.2 after Undo', 'RECORD', { where: await L.where(s), st: await L.dspState(s), rows: await D.rowsShort(s), undo: await L.undoTitle(s), redo: await L.redoTitle(s), note: await L.note(s), noteText: await D.noteText(s) }, ['c34-04-undo-0.png', 'c34-04-undo.png'])
  const snap1 = await D.bellSnap(s, 'c34-05-bell')
  L.row('C34.3 the real bell after Undo (is the slide saved?)', 'RECORD', { show: snap1 && snap1.show })
  const wh = await L.where(s)
  if (wh.page !== 'admin') { await L.display(s); await L.shot(s, 'c34-06-display-again') }
  L.row('C34.4 Display again after Undo', 'RECORD', { where: await L.where(s), st: await L.dspState(s), rows: await D.rowsShort(s) })
  const rd = await L.redoTitle(s)
  if (rd && !rd.disabled) { await L.redo(s, 'c34-07-redo'); L.row('C34.5 after Redo', 'RECORD', { where: await L.where(s), st: await L.dspState(s), rows: await D.rowsShort(s), noteText: await D.noteText(s), undo: await L.undoTitle(s), redo: await L.redoTitle(s), note: await L.note(s) }, ['c34-07-redo.png']) }
  else L.row('C34.5 Redo', 'RECORD', { redo: rd, why: 'Redo not lit after Undo' })
  const snap2 = await D.bellSnap(s)
  L.row('C34.6 the real bell at the end (still the saved colours)', 'RECORD', { show: snap2 && snap2.show })
  await L.signOut(s)
}
/* ---------------- C35 */
if (wantC35) {
  const p = await L.profile({ size: D.SIZE }); const s = await L.win(p)
  await D.mkWorld(s, { k142: true, n150: true })
  await L.signIn(s, 'ad2')
  const lit0 = await L.bellLit(s); const badge0 = await D.bellBadge(s)
  await L.shot(s, 'c35-01-signed-in')
  L.row('C35.0 signed in, bell not opened', 'RECORD', { lit: lit0, badge: badge0 })
  await L.display(s)
  await L.sleep(10000)
  await L.shot(s, 'c35-02-display-10s')
  const pv = await D.dspPreviewFull(s)
  L.row('C35.1 Display for 10 seconds: the bell and the preview', 'RECORD', { lit: await L.bellLit(s), badge: await D.bellBadge(s), preview: pv }, ['c35-02-display-10s.png'])
  await L.go(s, 'editsched'); await L.sleep(500)
  const lit1 = await L.bellLit(s); const badge1 = await D.bellBadge(s)
  await L.shot(s, 'c35-03-editsched')
  await L.bellOpen(s, 'c35-04-bell')
  const b = await L.bellRead(s); const unread = b ? b.lines.filter(l => l.unread).length : null
  await L.shot(s, 'c35-04-bell-list', '[data-testid="bell-list"]')
  L.row('C35.2 EXPECTED the bell still lit, the same lines unread', lit1 && unread > 0 && unread === b.lines.length ? 'PASS' : 'FAIL', { lit0, lit1, badge1, lines: b && b.lines.length, unread, unreadPreview: pv && pv.lines.filter(l => l.unread).length, previewLines: pv && pv.lines.length, previewDots: pv && pv.dots }, ['c35-03-editsched.png', 'c35-04-bell-list.png'])
  await L.bellClose(s)
  await L.signOut(s)
}
await L.finish()
