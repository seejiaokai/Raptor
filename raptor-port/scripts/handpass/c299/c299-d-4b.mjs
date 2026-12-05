// c299-d-4b v1 (Walker D, 6 Dec 26) — C39.9 re-walked alone (v2 of c299-d-4 could not tell a stale note from the bell line's own):
// the failed-save band up, wait for every note to go, THEN tap a bell line. D (--phone for P).
import * as D from './c299-d-lib.mjs'
const L = D
L.lot('d4b' + D.sfx, 'v1')
const p = await L.profile({ size: D.SIZE })
const s0 = await L.win(p)
await D.mkWorld(s0, { k142: false, n150: false })
const s = await L.win(p, '?savefail')
await L.signIn(s, 'ad2'); await L.display(s)
await L.dspOpen(s, 149); await L.dspSet(s, 'hue', 200); await L.dspSave(s, 'c39b-01-save')
const band1 = await L.band(s)
await L.sleep(9000)
const noteGone = await L.note(s)
await L.bellOpen(s, 'c39b-02-bell-open')
const m = await L.notesMark(s)
const lt = await L.lineTap(s, /Given Plan of 149/, 'c39b-03-line-tapped')
const n = await L.notesSince(s, m)
L.row('C39.9b Hunter: a bell line tapped with the band up, no other note showing', 'RECORD', { bandBefore: band1, noteBeforeTap: noteGone, tapped: lt, notes: n, where: await L.where(s), band: await L.band(s) }, ['c39b-03-line-tapped-0.png', 'c39b-03-line-tapped.png'])
await L.finish()
