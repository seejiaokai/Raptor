const L = await import('./fa-lib2.mjs'); const { A, say, sleep } = L
for (const tag of ['d','p']) {
  const s = await L.start(tag, 'explore4', 'fa-explore4 v1')
  say('mk1', await L.mkInput(s, '2026-12-14', 1, 'Training', tag+'-mk1'))
  say('mk2', await L.mkInput(s, '2026-12-15', 2, 'Training', tag+'-mk2'))
  await L.setLook(s, 3)
  say('state', await L.inState(s)); await A.shot(s, tag+'-list-after')
}
await A.finish()
