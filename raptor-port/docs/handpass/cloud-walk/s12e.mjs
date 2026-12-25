/* step 12: a man struck for two reasons, with nobody and with somebody on the line; and the day AFTER (Friday early, Thursday's line empty). Both builds */
import * as L from './act.mjs'
const M = process.env.APP ? 'main-' : ''
await L.run('step 12 two reasons, and the day after', async (p, T) => {
  T = T + '12e-' + M
  await L.board(p, 1); const g = await L.addWave(p, 1, 'sc'), S = L.seat(1, g, 1, 0, 'w'); await L.setLine(p, 1, g, 1, { br: '0900' })
  const find = async n => (await L.arm(p, S)).find(x => x.title.startsWith(n + ' ') || x.title === n).id
  const ids = []; for (const n of ['Scope', 'Wisp', 'Bolt', 'Outlaw']) ids.push([n, await find(n)])
  const say = async tag => { const r = await L.arm(p, S); await L.show(p, ids[0][1]); await L.pic(p, T + tag); for (const [, i] of ids) L.log(`  ${tag}: ${L.who(r, i)}`) }
  await say('a-nobody-on-line')
  await L.arm(p, L.seat(1, g, 1, 1, 'p')); await L.press(p, '#sbRoster .rpuck[data-person="shaft"]'); await say('b-mate-on-line')
  for (const [n, i] of ids.slice(0, 3)) { if (!(await L.armed(p))) await L.arm(p, S); await L.press(p, `#sbRoster .rpuck[data-person="${i}"]`); await L.sleep(250); L.log(`  ${n} seated: ` + JSON.stringify(await L.warns(p, new RegExp('^' + n)))); await L.pic(p, T + 'c-seated-' + n); await L.undo(p) }
  /* the day after */
  await L.toDay(p, 4); const f = await L.addWave(p, 4, 'avalon'), F = L.seat(4, f, 0, 0, 'p'); await L.setLine(p, 4, f, 0, { br: '1500' })
  const V = (await L.arm(p, F)).find(x => x.title.startsWith('Vandal')).id; await L.press(p, `#sbRoster .rpuck[data-person="${V}"]`)
  await L.toDay(p, 3); const t = await L.addWave(p, 3, 'avalon'), Q = L.seat(3, t, 0, 0, 'p'); await L.setLine(p, 3, t, 0, { br: '1500' })
  let r = await L.arm(p, Q); await L.show(p, V); await L.pic(p, T + 'd-thu-empty-fri-early'); L.log('  Vandal on Friday B 1500; Thursday’s empty line, B 1500: ' + L.who(r, V))
  await L.press(p, `#sbRoster .rpuck[data-person="${V}"]`); await L.sleep(300); L.log('  seated on Thursday: note “' + await L.toast(p) + '” ' + JSON.stringify(await L.warns(p, /^Vandal/))); await L.pic(p, T + 'e-thu-seated'); await L.undo(p)
  await L.arm(p, L.seat(3, t, 0, 1, 'p')); await L.press(p, '#sbRoster .rpuck[data-person="stiff"]'); r = await L.arm(p, Q); L.log('  the same with Saber on the line: ' + L.who(r, V)); await L.show(p, V); await L.pic(p, T + 'f-thu-mate')
})
