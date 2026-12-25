/* step 12: a published day. Friday, AVALON empty with nothing typed, goes out; then B 1500 is typed. Thursday (Vandal, B 1500) goes out too, then loses its B */
import * as L from './act.mjs'
await L.run('step 12 a published day', async (p, T) => {
  const publish = async d => {
    for (const k of ['cur', 'sked', 'plan', 'appr']) {
      const s = L.vis(p, `#schedBoard [data-sign="${k}"]`); await s.evaluate(e => e.scrollIntoView({ block: 'center' }))
      const v = await s.evaluate(e => [...e.options].map(o => o.value).filter(Boolean)[0]); await s.selectOption(v); await L.sleep(450)
    }
    await L.press(p, `#schedBoard [data-beak="${d}"], #schedBoard [data-alpub="${d}"]`); await L.sleep(900)
    return p.evaluate(() => [...document.querySelectorAll('#schedBoard .verchip')].map(e => e.innerText).join(' '))
  }
  await L.board(p, 3); const g = await L.addWave(p, 3, 'avalon'), S = L.seat(3, g, 0, 0, 'p')
  const V = (await L.arm(p, S)).find(x => x.title.startsWith('Vandal')).id; await L.press(p, `#sbRoster .rpuck[data-person="${V}"]`); L.log('Thursday B', await L.setLine(p, 3, g, 0, { br: '1500' }))
  L.log('Thursday published: ' + await publish(3)); await L.pic(p, T + '12d0-thu-out')
  await L.toDay(p, 4); const h = await L.addWave(p, 4, 'avalon'), F = L.seat(4, h, 0, 0, 'p')
  L.log('Friday published, nothing typed: ' + await publish(4)); await L.pic(p, T + '12d1-fri-out')
  await L.trySeat(p, T + '12d2-fri-out-nothing-typed', F, V)
  L.log('B typed on the published Friday', await L.setLine(p, 4, h, 0, { br: '1500' })); await L.trySeat(p, T + '12d3-fri-out-B1500', F, V)
  await L.toDay(p, 3); L.log('B cleared on the published Thursday', await L.setLine(p, 3, g, 0, { br: '' })); await L.toDay(p, 4)
  await L.trySeat(p, T + '12d4-fri-thu-B-cleared', F, V)
  await L.undo(p); L.log('Undo (Thursday’s B back)'); if (await L.curDay(p) !== 4) await L.toDay(p, 4); await L.trySeat(p, T + '12d5-fri-after-undo', F, V)
})
