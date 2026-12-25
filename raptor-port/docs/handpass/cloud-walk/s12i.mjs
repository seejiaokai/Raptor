/* the lead: with NOTHING typed the crew list strikes a man who is flying earlier that day in breach of rest already (Outlaw, VL BFM 08:40,
   clear at 10:45) for a 13:00 SC line. Alone and with a mate, the warnings before and after he is seated; also Echo on a BB with nothing typed. Both builds */
import * as L from './act.mjs'
const M = process.env.APP ? 'main-' : ''
await L.run('the lead: nothing typed, Outlaw on SC PM', async (p, T) => {
  T = T + '12i-' + M
  await L.board(p, 1); const g = await L.addWave(p, 1, 'sc'), S = L.seat(1, g, 1, 0, 'p')
  const say = async (tag, sel, id, nm) => {
    L.log(`${tag}: warnings on ${nm} before ` + JSON.stringify(await L.warns(p, new RegExp('^' + nm))))
    const r = await L.arm(p, sel); await L.show(p, id); L.log(`   list: ` + L.who(r, id)); await L.pic(p, T + tag + '-list')
    await L.press(p, `#sbRoster .rpuck[data-person="${id}"]`); await L.sleep(300)
    L.log('   seated, note “' + await L.toast(p) + '” warnings ' + JSON.stringify(await L.warns(p, new RegExp('^' + nm)))); await L.pic(p, T + tag + '-seated'); await L.undo(p)
  }
  L.log('SC PM: R “' + await L.vis(p, L.bf(g, 'rl', 1, 1)).inputValue() + '” B “' + await L.vis(p, L.bf(g, 'br', 1, 1)).inputValue() + '” START ' + await L.vis(p, L.bf(g, 'to', 1, 1)).inputValue())
  await say('a-alone', S, 'casper', 'Outlaw')
  await say('a2-spare', L.seat(1, g, 1, 2, 'p'), 'casper', 'Outlaw')
  await L.arm(p, L.seat(1, g, 1, 1, 'p')); await L.press(p, '#sbRoster .rpuck[data-person="shaft"]')
  await say('b-with-mate', S, 'casper', 'Outlaw')
  const am = await L.arm(p, L.seat(1, g, 0, 0, 'w')); const E = am.find(x => x.title.startsWith('Echo')).id
  const b = await L.addWave(p, 1, 'bb'); L.log('BB: START ' + await L.vis(p, L.bf(b, 'to', 0, 1)).inputValue() + ' END ' + await L.vis(p, L.bf(b, 'ld', 0, 1)).inputValue())
  await say('c-bb-nothing-typed', L.seat(1, b, 0, 0, 'w'), E, 'Echo')
  await L.arm(p, L.seat(1, b, 0, 1, 'p')); await L.press(p, '#sbRoster .rpuck[data-person="slash"]'); await say('d-bb-nothing-typed-mate', L.seat(1, b, 0, 0, 'w'), E, 'Echo')
})
