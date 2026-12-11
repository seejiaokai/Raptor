const L = await import('./fa-lib2.mjs'); const { A, dump, say, sleep } = L
for (const tag of ['d']) {
  const s = await L.start(tag, 'explore5', 'fa-explore5 v1')
  await A.go(s, 'quals'); await sleep(500)
  await A.press(s, '#qEdit', null, 600); say('quals edit', await dump(s)); await A.shot(s, tag + '-quals-edit')
  await A.go(s, 'logic'); await sleep(500)
  await A.press(s, '#lgEdit', null, 600); say('logic edit', (await dump(s)).slice(0, 60)); await A.shot(s, tag + '-logic-edit')
}
await A.finish()
