// STEP 2: cancelled, restored; then moved, after a week change and a reload; then deleted. Desktop, then the phone.
const part = G.only2 || 'desk,phone,moved,gone'
if (part.includes('desk')) for (const st of ['s2', 's2r']) { const c = await world(S.desk, { state: st }); const h = await tab(c, 'hunter'); await cxCheck(h, st === 's2' ? 'cancelled' : 'restored', { restored: st === 's2r' }); const n = await nums(h, 1, { reload: false }); say('   Hunter counts', n); ok(`2 ${st}: Hunter's count, heading = tab = clock`, agree(n), { head: n.head, clock: n.clock, tab: n.tab }); await c.close() }
if (part.includes('phone')) for (const st of ['s2', 's2r']) { const c = await world(S.phone, { size: 'phone', state: st }); const h = await tab(c, 'hunter'); await cxCheck(h, 'phone-' + (st === 's2' ? 'cancelled' : 'restored'), { restored: st === 's2r' }); await c.close() }
if (part.includes('moved')) {
  const c = await world(S.desk, { state: 's2' }); const s = await tab(c, 'saber'); await board(s, 1)
  await dragRow(s, 'mv:ac.1.0.0.0', 'mv:ac.1.0.1.1'); await dragRow(s, 'mv:d.1.0.0', 'mv:d.1.0.2'); await dragRow(s, 'mv:s.1.oft.0', 'mv:s.1.oft.1'); await dragRow(s, 'mv:p.1.0', 'mv:p.1.1'); await dragRow(s, 'mv:g.1.0', 'mv:g.1.2')
  for (const k in SORTS) say('moved', k, await rowsOf(s, SORTS[k][1])); await pic(s, 's2-moved-board'); await press(s, '#sbDone'); await settleSave(s); await save(c, 's2m')
  await toWeek(s, 22); await toWeek(s, 14); await signIn(s)
  await cxCheck(s, 'moved'); await c.close()
}
if (part.includes('gone')) {
  const c = await world(S.desk, { state: 's2' }); const s = await tab(c, 'saber'); await board(s, 1)
  for (const [k, sel] of [['line', 'data-ldel="1.0.0.0"'], ['duty', 'data-drdel="1.0.0"'], ['sim', 'data-srdel="1.oft.0"'], ['ground', 'data-grdel="1.0"'], ['programme', 'data-pdel="1.0"']]) { await press(s, `#schedBoard [${sel}]`); await sleep(300); const ask = vis(s, '.airpop:not([hidden]) .abtn.danger, [role=alertdialog] .danger'); if (await ask.count()) await press(s, ask); say('   deleted', k, await toast(s)) }
  for (const k in SORTS) say('left', k, await rowsOf(s, SORTS[k][1])); await press(s, '#sbDone'); await settleSave(s); await save(c, 's2g'); await signIn(s)
  await cxCheck(s, 'deleted', { only: ['line', 'duty', 'sim', 'ground', 'programme'], gone: ['line', 'duty', 'sim', 'ground', 'programme'] }); await c.close()
}
