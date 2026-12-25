// STEP 4: the headings measured, every state beside every other: Edit Schedule, View-only Sched (issued and working copy), the Board; desktop and phone
const hs = ms => [...new Set(ms.map(m => m.h))]
const judge = (name, ms, want, pc) => { say(`   ${name}:`); ms.forEach(m => say('      ' + headLine(m))); const h = hs(ms); const flat = Math.max(...h) - Math.min(...h) <= .6, bad = ms.flatMap(m => m.faults.map(f => D[m.d] + ' ' + f)); ok(`4 ${name}: one height${want ? ' of ' + want : ''}`, flat && (!want || Math.abs(h[0] - want) < .4) && ms.length > 0, ms.map(m => D[m.d] + ' ' + m.h).join(', '), pc); ok(`4 ${name}: no part cut or over another`, !bad.length && ms.length > 0, bad.slice(0, 6).join('; ') || 'none'); const dr = drift(ms); ok(`4 ${name}: no part moves up or down from state to state`, !dr.length && ms.length > 0, dr.length ? dr.map(x => `${x[0]} by ${x[1]} (${x[2]})`).join(' ; ').slice(0, 500) : 'none') }
for (const [size, br, st] of [['desk', S.desk, 's4'], ['phone', S.phone, 's4'], ['desk', S.desk, 's4own'], ['phone', S.phone, 's4own']]) {
  const c = await world(br, { size, state: st }), t = size + ' ' + st, f = size + '-' + st, p = await tab(c, 'saber')
  await go(p, 'editsched'); const pe = await pic(p, `s4-${f}-edit`); judge(`${t} Edit Schedule`, await heads(p, '#eWeek .day[data-day]', '.day-head'), size === 'desk' ? 69.8 : 97, pe)
  await go(p, 'viewsched'); let ms = await heads(p, '#vWeek .day[data-day]', '.day-head'); for (const m of ms) await headPic(p, `s4-${f}-view-${m.d}`, `#vWeek .day[data-day="${m.d}"] .day-head`); judge(`${t} View-only, as it opens`, ms, null, `s4-${f}-view-0..6`)
  const pub = await p.evaluate(() => [...document.querySelectorAll('#vWeek [data-vwork]')].filter(e => e.getBoundingClientRect().width).map(e => +e.dataset.vwork)); say('   days with a choice of copy', pub)
  for (const d of pub) { await vis(p, `#vWeek [data-vwork="${d}"]`).selectOption('working').catch(e => say('no working choice', d)); await sleep(200) }
  if (pub.length) { ms = await heads(p, '#vWeek .day[data-day]', '.day-head'); for (const d of pub) await headPic(p, `s4-${f}-viewwork-${d}`, `#vWeek .day[data-day="${d}"] .day-head`); judge(`${t} View-only, working copy of the published days`, ms, null, `s4-${f}-viewwork`) }
  ms = []; for (let d = 0; d < 7; d++) { await board(p, d); const m = (await heads(p, '#sbSignBar', '.sb-pub'))[0]; if (m) { m.d = d; ms.push(m) } await headPic(p, `s4-${f}-board-${d}`, '#sbSignBar .sb-pub', 60); await closeAll(p) } judge(`${t} Board`, ms, null, `s4-${f}-board-0..6`)
  if (st === 's4') { await signIn(p, 'ranger'); await go(p, 'viewsched'); judge(`${t} View-only as a member`, await heads(p, '#vWeek .day[data-day]', '.day-head'), null, await pic(p, `s4-${f}-member`)) }
  await c.close()
}
