const L = await import('./fa-lib.mjs'); const { A, dump, say, sleep } = L
for (const tag of ['d','p']) {
  const s = await L.start(tag, 'explore2', 'fa-explore2 v1')
  await A.go(s, 'inputs'); await sleep(800)
  say(tag, 'inputs cal', await dump(s)); await A.shot(s, tag+'-inputs-cal')
  await L.pressText(s, /^List$/, null, 600)
  say(tag, 'inputs list', await dump(s)); await A.shot(s, tag+'-inputs-list')
  if (s.phone) { await A.press(s, '#inFiltersBtn', null, 500); say(tag, 'filters open', await dump(s)); await A.shot(s, tag+'-inputs-filters') }
  await A.press(s, '#inRangeBtn', null, 500); say(tag, 'range open', await dump(s)); await A.shot(s, tag+'-inputs-range')
  await A.press(s, '#inGear', null, 500); say(tag, 'gear open', await dump(s)); await A.shot(s, tag+'-inputs-gear')
  await A.go(s, 'quals'); await sleep(700); say(tag,'quals', await dump(s)); await A.shot(s, tag+'-quals')
  await A.go(s, 'logic'); await sleep(700); say(tag,'logic', await dump(s)); await A.shot(s, tag+'-logic')
  await A.press(s, '#lgFilterBtn', null, 500); say(tag,'logic menu', await dump(s, 'lg|Warn|Advis|Note|Fired|All')); await A.shot(s, tag+'-logic-menu')
}
await A.finish()
