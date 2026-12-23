const L = await import('./fa-lib.mjs'); const { A, dump, say, sleep } = L
for (const tag of ['d','p']) {
  const s = await L.start(tag, 'explore1', 'fa-explore1 v1')
  await A.go(s, 'inputs'); await sleep(800)
  say(tag, 'inputs cal', await dump(s))
  await A.shot(s, tag+'-inputs-cal')
  await L.pressText(s, /^List$/, null, 600)
  say(tag, 'inputs list', await dump(s))
  await A.shot(s, tag+'-inputs-list')
  await A.go(s, 'quals'); await sleep(700); say(tag,'quals', await dump(s)); await A.shot(s, tag+'-quals')
  await A.go(s, 'logic'); await sleep(700); say(tag,'logic', await dump(s)); await A.shot(s, tag+'-logic')
}
await A.finish()
