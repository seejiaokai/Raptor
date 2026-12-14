// fb-world v1 (walker B): the worlds walker B's steps start from, each made by presses on the frozen build, saved under
// D:/raptor-work/344/filter/walk/b/worlds. base: Hunter Plan of 149, Ranger View of 149, Kestrel posts Raven and Osprey out
// (a posting line each on the bells), Saber's bell shows 149. w150: base + the empty 150, Hunter View of 150, Ranger View of 150.
const L = await import('./fb-lib.mjs')
const { A, sleep, say, mk, saveWorld } = L
A.lot('world', 'fb-world v1')
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size)
  await A.signIn(s, 'ad')
  say(tag, 'picked', await A.pickedNum(s))
  let n = await A.setAccess(s, 'Hunter', 149, 'plan', `${tag}-hunter-plan149`); say('  Hunter Plan 149 note', n)
  n = await A.setAccess(s, 'Ranger', 149, 'view', `${tag}-ranger-view149`); say('  Ranger View 149 note', n)
  await A.signOut(s)
  await A.signIn(s, 'ad9')
  const r1 = await L.postOut(s, 'Raven', 'sans'); say('  Raven', r1)
  const r2 = await L.postOut(s, 'Osprey', 'sans'); say('  Osprey', r2)
  await A.as(s, 'ad')
  await A.bellOpen(s, `${tag}-saber-bell`)
  const b = await A.bellRead(s)
  say('  Saber bell lines', b && b.lines.map(l => l.words), 'show', b && b.show.map(x => x.t + (x.on ? '+' : '-')))
  if (b && !b.show.find(x => x.t === '149')?.on) await A.showPress(s, 149, `${tag}-show149`)
  const b2 = await A.bellRead(s)
  say('  after Show 149:', b2 && b2.lines.map(l => l.words))
  await A.bellClose(s)
  await A.signOut(s)
  await L.saveWorld(s, 'base')
  /* w150 */
  await A.signIn(s, 'ad')
  n = await A.newSquadron(s, 150, 'Kestrel · 149', { name: `${tag}-new150` }); say('  new 150', n)
  await A.pick(s, 142).catch(() => {})
  await A.setAccess(s, 'Hunter', 150, 'view'); await A.setAccess(s, 'Ranger', 150, 'view')
  await A.signOut(s)
  await L.saveWorld(s, 'w150')
}
await A.finish()
