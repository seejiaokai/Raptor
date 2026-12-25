// STEP 1: Sort all leaves its one line only; then the same presses on a published Tuesday, here and on the live app
const only = G.only1c || 'all,pub'
if (only.includes('all')) {
  const ctx = await world(S.desk, { state: 's1' }); const s = await tab(ctx, 'saber'), h = await tab(ctx, 'hunter')
  await board(s, 1); await press(s, '#sbSortAll'); await press(s, '#sortAllConfirm'); await sleep(300); const t = await toast(s); for (const k in SORTS) say(k, await rowsOf(s, SORTS[k][1])); await press(s, '#sbDone'); await settleSave(s)
  const a = await hist(s, 'All changes', 1, 's1-sortall'); const ls = a.lines.filter(l => /sorted/i.test(l))
  ok('1 Sort all: its one line only', a.lines.length === 1 && ls.length === 1 && !/ \/\/ /.test(ls[0]), { lines: a.lines, note: t }, a.pic)
  const own = await nums(s, 1, { reload: false }); ok('1 Sort all: nothing for Saber', none(own), own)
  const n = await nums(h, 1, { pname: 's1-sortall-hunter' }); ok('1 Sort all: Hunter 1 new', one(n), n, n.pic)
  await ctx.close()
}
if (only.includes('pub')) for (const live of [false, true]) {
  const tag = live ? 'live' : RUN
  const ctx = await world(S.desk, { live }); const s = await tab(ctx, 'saber'); const got = []
  const read = async what => { const o = await s.evaluate(() => { const T = e => e.textContent.replace(/\s+/g, ' ').trim(); const on = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; const f = r => [...document.querySelectorAll(r)].filter(on).map(T).filter(x => /pending|new/.test(x)).join('+') || '-'; return { board: f('#sbSignBar button, #sbSignBar .dpend, #sbSignBar span'), foot: f('#sbSignBar .alkey') } }); got.push(what + ': ' + o.board.split('+')[0]); say(`   [${tag}] ${what}: board "${o.board}" · note "${await toast(s)}"`) }
  await publishDay(s, 1); await read('just published')
  await press(s, '#schedBoard [data-sortsec="d.1.0"]'); await sleep(400); await read('duty Auto sort')
  await dragRow(s, 'mv:p.1.0', 'mv:p.1.1'); await read('programme dragged out of order')
  await press(s, '#schedBoard [data-sortsec="p.1"]'); await sleep(400); await read('programme Auto sort')
  await dragRow(s, 'mv:s.1.oft.0', 'mv:s.1.oft.1'); await read('sims dragged')
  await press(s, '#schedBoard [data-sortsec="s.1.oft"]'); await sleep(400); await read('sims Auto sort')
  await dragRow(s, 'mv:ac.1.0.0.0', 'mv:ac.1.0.1.1'); await read('flying dragged')
  await press(s, '#schedBoard [data-sortsec="w.1.0"]'); await sleep(400); await read('flying Auto sort')
  await dragRow(s, 'mv:g.1.2', 'mv:g.1.0', false); await read('ground dragged')
  await press(s, '#schedBoard [data-sortsec="g.1"]'); await sleep(400); await read('ground Auto sort')
  await dragRow(s, 'mv:p.1.0', 'mv:p.1.1'); await press(s, '#sbSortAll'); await press(s, '#sortAllConfirm'); await sleep(400); await read('programme dragged, Sort all')
  const p1 = await pic(s, 's1-published-' + tag); await press(s, '#sbDone'); await sleep(300)
  const p2 = await pic(s, 's1-published-week-' + tag)
  await openWin(s); const tabs = (await winRead(s)).tabs; if (tabs.some(t => /go out/.test(t))) { await winTab(s, 'To go out'); say(`   [${tag}] To go out:`, (await winRead(s)).lines) } else { await winDay(s, 1); if ((await winRead(s)).tabs.some(t => /go out/.test(t))) await winTab(s, 'To go out'); say(`   [${tag}] tabs`, tabs, (await winRead(s)).lines) }
  G['pub' + tag] = got; say(`   [${tag}]`, got, p1, p2); await pic(s, 's1-published-togoout-' + tag)
  await ctx.close()
}
if (G.publive) ok('1 published: "N pending" as on the live app after the same presses', JSON.stringify(G['pub' + RUN]) === JSON.stringify(G.publive), { here: G['pub' + RUN], live: G.publive }, `s1-published-${RUN}.png / s1-published-live.png`)
