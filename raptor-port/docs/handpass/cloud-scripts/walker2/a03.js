const ctx = await world(S.desk, { state: 's1' }); const s = await tab(ctx, 'saber'); G.s = s; G.c1 = ctx
await board(s, 1)
say('ends', await order(s, 'gr:1'))
const dragRow = async (from, to, below) => {
  const g = vis(s, `#sbBoard [data-move="${from}"] .sb-grip`), t = vis(s, `#sbBoard [data-move="${to}"]`)
  await t.scrollIntoViewIfNeeded(); await g.scrollIntoViewIfNeeded(); await sleep(150)
  const a = await g.boundingBox(); await s.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await s.mouse.down(); await sleep(250); await s.mouse.move(a.x + a.width / 2, a.y + a.height / 2 + 6, { steps: 3 })
  const b = await t.boundingBox(); await s.mouse.move(b.x + 40, b.y + (below ? b.height * .85 : b.height * .15), { steps: 10 }); await sleep(250); await pic(s, 'a03-drag'); await s.mouse.up(); await sleep(500)
}
await dragRow('mv:g.1.0', 'mv:g.1.2', true); say('ground', await rowsOf(s, 'gr:1'), await toast(s))
await dragRow('mv:d.1.0.0', 'mv:d.1.0.2', true); say('duty', await rowsOf(s, 'dr:1.0'), await toast(s))
for (const k of ['g.1', 'd.1.0', 'p.1', 'w.1.0', 's.1.oft']) { await press(s, `#schedBoard [data-sortsec="${k}"]`); await sleep(300); say(k, '→', await toast(s), '|', await rowsOf(s, { g: 'gr:1', d: 'dr:1.0', p: 'ap:1', w: 'ff:1.0', s: 'sr:1.oft' }[k[0]])) }
const hh = await hist(s, 'All changes', 1, 'a03-hist'); return hh
