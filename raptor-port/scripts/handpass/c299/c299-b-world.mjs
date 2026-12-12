// c299-b-world v1 (Walker B, 6 Dec 26) — shared set-up for walker B's scripts: a fresh world with Hunter given Plan of 149
// and 150 made (first admin Kestrel), through the app's own doors. Imports the host's library unchanged.
export * from './c299-lib.mjs'
import * as L from './c299-lib.mjs'
export async function world(size = L.DESK, { sqn150 = true, hunter149 = true, dz = null, suffix = '' } = {}) {
  const p = await L.profile({ size, dz })
  const s = await L.win(p, suffix)
  await L.signIn(s, 'ad')
  if (hunter149) { const n = await L.setAccess(s, 'Hunter', 149, 'plan'); L.say('  world: Hunter plan 149', JSON.stringify(n)) }
  if (sqn150) { const n = await L.newSquadron(s, 150, 'Kestrel · 149'); L.say('  world: 150 made', JSON.stringify(n), JSON.stringify(await L.menuOrder(s))) }
  return { p, s }
}
export const bellBrief = async s => { const b = await L.bellRead(s); if (!b) return null
  return { show: b.show.map(x => [x.t, x.on, x.color, x.bg]), lines: b.lines.map(l => ({ w: l.words.slice(0, 90), un: l.unread, num: l.num && [l.num.t, l.num.color], after: l.after && [l.after.t, l.after.color], dot: l.dot && l.dot.bg })), more: b.more, empty: b.empty } }
