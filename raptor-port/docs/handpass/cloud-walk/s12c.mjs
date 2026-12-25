/* step 12: on Edit Schedule's week Friday's empty AVALON seat is held pressed while Thursday's line is changed; the list follows */
import * as L from './act.mjs'
await L.run('step 12 the day before changed', async (p, T) => {
  await L.board(p, 3); const g = await L.addWave(p, 3, 'avalon'), S = L.seat(3, g, 0, 0, 'p')
  const V = (await L.arm(p, S)).find(x => x.title.startsWith('Vandal')).id; await L.press(p, `#sbRoster .rpuck[data-person="${V}"]`)
  await L.toDay(p, 4); const h = await L.addWave(p, 4, 'avalon'); await L.setLine(p, 4, h, 0, { br: '1500' })
  /* on the board: the seat pressed, over to Thursday, B typed, back */
  await L.arm(p, L.seat(4, h, 0, 0, 'p')); L.log('board, Friday seat pressed, Thursday nothing typed: ' + L.who(await L.roster(p), V)); await L.pic(p, T + '12c0-board-before')
  await L.toDay(p, 3); L.log('  over to Thursday, strip “' + await L.armed(p) + '”; B', await L.setLine(p, 3, g, 0, { br: '1500' })); await L.toDay(p, 4); L.log('  back on Friday, strip “' + await L.armed(p) + '”')
  let r = await L.arm(p, L.seat(4, h, 0, 0, 'p')); L.log('  the seat pressed: ' + L.who(r, V)); await L.show(p, V); await L.pic(p, T + '12c1-board-after')
  await L.press(p, '#sbDone'); await L.sleep(700)
  /* on the week */
  const mid = async s => { await L.vis(p, s).evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await L.sleep(700) }
  const wpress = async s => { await mid(s); await L.press(p, s) }
  const cell = `#eWeek [data-txt="ff:3.${g}.0.br"]`, seat = `#eWeek [data-slot="4.${h}.0.0.p"]`
  const wr = () => p.evaluate(v => { const a = [...document.querySelectorAll('#eRoster .ros-arm')].find(x => x.offsetWidth); const e = [...document.querySelectorAll(`#eRoster .rpuck[data-person="${v}"]`)].find(x => x.offsetWidth); e?.scrollIntoView({ block: 'center' }); return (a ? 'pressed: ' + a.textContent : 'no seat pressed') + ' → ' + (e ? e.title + (e.classList.contains('no') ? ' [STRUCK]' : '') : 'list not shown') }, V)
  await wpress(seat); L.log('week, Friday seat pressed: ' + await wr()); await L.pic(p, T + '12c2-week-pressed')
  const typeOn = async v => { await mid(cell); await L.press(p, cell); await p.keyboard.press('Control+A'); await p.keyboard.press('Backspace'); if (v) await p.keyboard.type(v); await p.keyboard.press('Tab'); await L.sleep(600); return L.vis(p, cell).innerText() }
  L.log('  Thursday B cleared on the week, reads “' + (await typeOn('')) + '”: ' + await wr()); await L.pic(p, T + '12c3-week-B-cleared')
  if (/no seat/.test(await wr())) { await wpress(seat); L.log('  the seat pressed again: ' + await wr()) }
  L.log('  Thursday B 1500 on the week, reads “' + (await typeOn('1500')) + '”: ' + await wr()); await L.pic(p, T + '12c4-week-B-1500')
  if (/no seat/.test(await wr())) { await wpress(seat); L.log('  the seat pressed again: ' + await wr()) }
  await L.press(p, '#undoBtn'); await L.sleep(500); L.log('  Undo: ' + await wr()); await L.pic(p, T + '12c5-week-undo')
  await L.press(p, '#redoBtn'); await L.sleep(500); L.log('  Redo: ' + await wr()); await L.pic(p, T + '12c6-week-redo')
})
