// a283-b-probe v1 (Walker B) — a dry run on a fresh desktop world: each person's bell before any report, Help's look,
// one report filed by Osprey and what each person then sees. Proves the controls before the lots are written.
import * as L from './a283-b-lib.mjs'
L.lot('b-probe', 'a283-b-probe v1')
const p = await L.profile()
const s = await L.win(p)
for (const u of ['ad', 'ad9', 'ad2', 'us', 'us9']) {
  await L.signIn(s, u)
  const r = { lit: await L.lit(s), badge: await L.badge(s), picked: await L.pickedNum(s) }
  await L.help(s)
  r.help = await L.helpRead(s)
  await L.shot(s, 'help-' + u)
  L.row('before-' + u, 'RECORD', r)
  await L.signOut(s)
}
await L.signIn(s, 'us9')
const f = await L.fileBug(s, 'Schedule board', 'probe: Osprey from 149', { name: 'osp-send' })
L.row('osprey-file', 'RECORD', { f, help: await L.helpRead(s) })
await L.signOut(s)
for (const u of ['ad9', 'ad2', 'ad']) {
  await L.signIn(s, u)
  const r = { lit: await L.lit(s) }
  r.press = await L.bellPress(s, 'bell-' + u)
  r.help = await L.helpRead(s)
  r.litAfter = await L.lit(s)
  L.row('after-' + u, 'RECORD', r)
  await L.signOut(s)
}
await L.finish()
