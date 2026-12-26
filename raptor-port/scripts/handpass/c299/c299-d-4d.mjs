// c299-d-4d v1 (Walker D, 6 Dec 26) — the calibration for C39.9: the same bell line tapped on an ordinary tab (no ?savefail) from Display. D (--phone for P).
import * as D from './c299-d-lib.mjs'
const L = D
L.lot('d4d' + D.sfx, 'v1')
const p = await L.profile({ size: D.SIZE })
const s = await L.win(p)
await D.mkWorld(s, { k142: false, n150: false })
await L.signIn(s, 'ad2'); await L.display(s)
await L.bellOpen(s, 'c39d-01-bell-open')
const m = await L.notesMark(s)
const lt = await L.lineTap(s, /Given Plan of 149/, 'c39d-02-line-tapped')
L.row('C39.9c calibration: a bell line tapped with nothing failed', 'RECORD', { tapped: lt, notes: await L.notesSince(s, m), where: await L.where(s) }, ['c39d-02-line-tapped-0.png', 'c39d-02-line-tapped.png'])
await L.finish()
