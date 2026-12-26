// c299-d-probe3 v1 (Walker D) — what each bell holds after Saber's set-up doors
import * as L from './c299-lib.mjs'
L.lot('probe3', 'v1')
const p = await L.profile()
const s = await L.win(p)
await L.signIn(s, 'ad')
const w = () => L.where(s)
L.row('saber-fresh-bell', 'RECORD', await (async () => { await L.bellOpen(s); const b = await L.bellRead(s); await L.bellClose(s); return { show: b && b.show.map(x => [x.t, x.on]), lines: b && b.lines.map(l => l.words), empty: b && b.empty } })())
const a1 = await L.setAccess(s, 'Hunter', 149, 'plan'); L.row('hunter149', 'RECORD', { a1 })
const a2 = await L.setAccess(s, 'Kestrel', 142, 'plan'); L.row('kestrel142', 'RECORD', { a2 })
const n = await L.newSquadron(s, 150, 'Hunter · 142'); L.row('new150', 'RECORD', { n, order: await L.menuOrder(s) })
for (const u of ['ad', 'ad2', 'ad9']) {
  await L.as(s, u)
  await L.bellOpen(s, 'bell-' + u)
  const b = await L.bellRead(s)
  L.row('bell-' + u, 'RECORD', { show: b && b.show.map(x => [x.t, x.on, x.color]), lines: b && b.lines.map(l => ({ w: l.words, num: l.num && [l.num.t, l.num.color], after: l.after && [l.after.t, l.after.color], unread: l.unread })), lit: await L.bellLit(s) })
  await L.bellClose(s)
}
await L.finish()
