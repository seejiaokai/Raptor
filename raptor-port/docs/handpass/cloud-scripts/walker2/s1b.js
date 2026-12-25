// STEP 1: one section's Auto sort, each of the five; Hunter looks; Undo, Redo; pressed again
const ctx = await world(S.desk, { state: 's1' }); const s = await tab(ctx, 'saber'), h = await tab(ctx, 'hunter')
const sortLines = async p => (await hist(p, 'All changes', 1)).lines.filter(l => /sorted/i.test(l))
await mark(h)
for (const k of (G.only1b || 'g,p,d,s,w').split(',')) {
  const [key, pre, name] = SORTS[k]
  await signIn(s); await board(s, 1); const o0 = await rowsOf(s, pre), n0 = (await sortLines(s)).length
  await board(s, 1); await press(s, `#schedBoard [data-sortsec="${key}"]`); await sleep(300); const t = await toast(s); const o1 = await rowsOf(s, pre)
  say(`   ${name}: ${o0} → ${o1} · note "${t}"`)
  if (o0 === o1) { ok(`1 ${name}: the press moved rows`, null, o0 + ' · ' + t); continue }
  await press(s, '#sbDone'); await settleSave(s)
  const all = await hist(s, 'All changes', 1, `s1-${k}-all`), ls = all.lines.filter(l => /sorted/i.test(l))
  ok(`1 ${name}: one line "‹list› · Auto sorted"`, ls.length === n0 + 1 && /Auto sorted/.test(ls[0] || ''), { newLines: ls.length - n0, line: ls[0] || 'none', top: all.lines[0] || 'no line at all' }, all.pic)
  const own = await nums(s, 1, { reload: false }); ok(`1 ${name}: nothing new for Saber who pressed it`, none(own), own)
  const hn = await nums(h, 1, { pname: `s1-${k}-hunter` }); ok(`1 ${name}: Hunter reads 1 new`, one(hn), hn, hn.pic)
  if (hn.lines.length) await mark(h, { reload: false })
  if (await vis(s, '#undoBtn').isDisabled()) { ok(`1 ${name}: Undo`, false, 'Undo is grey: ' + await vis(s, '#undoBtn').getAttribute('title')); continue }
  await press(s, '#undoBtn'); await sleep(400); const ut = await toast(s); await settleSave(s)
  await board(s, 1); const o2 = await rowsOf(s, pre); await press(s, '#sbDone')
  const u = await sortLines(s), un = await nums(h, 1, { pname: `s1-${k}-hunter-undo` })
  ok(`1 ${name}: Undo puts the order back`, o2 === o0, o2 + ' · note ' + ut); ok(`1 ${name}: after Undo Hunter's numbers agree`, agree(un), un, un.pic); say('   after Undo, lines with sorted:', u)
  if (un.lines.length) await mark(h, { reload: false })
  await press(s, '#redoBtn'); await sleep(400); const rt = await toast(s); await settleSave(s)
  await board(s, 1); const o3 = await rowsOf(s, pre); const r = await sortLines(s), rn = await nums(h, 1)
  ok(`1 ${name}: Redo sorts again`, o3 === o1, o3 + ' · note ' + rt); ok(`1 ${name}: after Redo Hunter's numbers agree`, agree(rn), rn); say('   after Redo, lines with sorted:', r)
  if (rn.lines.length) await mark(h, { reload: false })
  await board(s, 1); await press(s, `#schedBoard [data-sortsec="${key}"]`); await sleep(300); const t2 = await toast(s); const p2 = await pic(s, `s1-${k}-again`); await press(s, '#sbDone')
  const a2 = await sortLines(s); ok(`1 ${name}: pressed again with nothing to move, no line`, a2.length === r.length && !(await nums(h, 1)).lines.length, `${r.length} → ${a2.length} · note "${t2}"`, p2)
}
await ctx.close()
