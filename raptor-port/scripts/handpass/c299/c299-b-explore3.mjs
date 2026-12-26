// c299-b-explore3 v2 (Walker B) — a member files an input on several kinds of day/type: what the admin's bell then holds
import * as W from './c299-b-lib2.mjs'
W.lot('explore3', 'v2')
const { s } = await W.world(W.DESK, { sqn150: false })
const tries = [['2026-12-08', 'Training'], ['2026-12-12', 'Training'], ['2026-12-09', 'Meeting'], ['2026-12-10', 'Appointment']]
for (const [d, t] of tries) {
  await W.signOut(s)
  await W.signIn(s, 'us')
  const n = await W.memberInput(s, d, t, 'x-' + d)
  await W.closeWins(s)
  await W.signOut(s)
  await W.signIn(s, 'ad2')
  await W.bellOpen(s, 'x-hunter-bell-' + d)
  const b = await W.bellBrief(s)
  W.row('file-' + d + '-' + t, 'RECORD', { notes: n, hunterLines: b.lines.map(l => l.w) })
  await W.bellClose(s)
}
await W.finish()
