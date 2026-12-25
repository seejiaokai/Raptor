/* step 12: one empty SC PM seat, B 09:00, on Tuesday: EVERY man of the crew list seated in turn, his reason against his crew-rest warning;
   and no reason says a thing twice. PART splits the list */
import * as L from './act.mjs'
const part = +(process.env.PART || 0), of = +(process.env.OF || 3)
await L.run(`step 12 every man, part ${part + 1} of ${of}`, async (p, T) => {
  await L.board(p, 1); const g = await L.addWave(p, 1, 'sc'), S = L.seat(1, g, 1, 0, 'w')
  L.log('PM B', await L.setLine(p, 1, g, 1, { br: '0900' }))
  const r = (await L.arm(p, S)).filter(x => !['all', 'allavail'].includes(x.id)); let agree = 0, n = 0
  for (const x of r) { const w = x.title.split(' — ').slice(1); if (new Set(w).size !== w.length || (x.title.match(/crew rest/g) || []).length > 1) L.log('SAID TWICE: ' + x.title) }
  for (const x of r.filter((_, i) => i % of === part)) {
    const a = await L.arm(p, S); await L.show(p, x.id); const t = L.who(a, x.id), nm = t.split(' — ')[0].replace(' [STRUCK]', '')
    await L.press(p, `#sbRoster .rpuck[data-person="${x.id}"]`); await L.sleep(250)
    const st = await L.seated(p, S), w = (await L.warns(p)).filter(y => y.startsWith(nm + ' '))
    const hint = (t.match(/not clear until (\d\d:\d\d)/) || [])[1] || null, clear = w.map(y => (y.match(/Crew rest: .*?clear (?:\w+ )?(\d\d:\d\d)/) || [])[1]).find(Boolean) || null
    n++; const same = hint === clear; if (same) agree++
    if (hint || clear || !same || !st.startsWith(x.id)) L.log(`  ${same ? 'AGREE' : 'DIFFER'} “${t}” · seated ${st.startsWith(x.id)} · ${JSON.stringify(w)}`)
    if (!same) await L.pic(p, `${T}12b-differ-${x.id}`)
    if (!st.startsWith('EMPTY')) await L.undo(p)
  }
  await L.arm(p, S); await L.pic(p, `${T}12b-list-${part}`)
  L.log(`men seated ${n}, agree ${agree}`)
})
