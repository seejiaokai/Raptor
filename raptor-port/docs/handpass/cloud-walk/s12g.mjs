/* a phone lead: a B typed straight after a seat was pressed and the day changed did not take. What does the tap land on? */
import * as L from './act.mjs'
const M = process.env.APP ? 'main-' : ''
await L.run('step 12 the lead: B typed with the crew list open', async (p, T) => {
  await L.board(p, 3); const g = await L.addWave(p, 3, 'avalon')
  await L.toDay(p, 4); const h = await L.addWave(p, 4, 'avalon'); await L.arm(p, L.seat(4, h, 0, 0, 'p'))
  await L.toDay(p, 3); await L.sleep(400); const B = L.bf(g, 'br', 0, 3)
  const under = async tag => {
    await L.vis(p, B).evaluate(e => e.scrollIntoView({ block: 'center' })); await L.sleep(200)
    L.log(`${tag}: under the B box’s middle lies ` + await p.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return e.closest('#sbSide, .sb-side, .eroster') ? 'the crew list (its drawer is open)' : e.dataset?.bfld ? 'the B box itself' : e.className }, B)); await L.pic(p, `${T}12g-${M}${tag}`)
  }
  await under('a-day-changed'); L.log('  typed 1500 →', await L.setLine(p, 3, g, 0, { br: '1500' }))
  const open = await p.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return !document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.dataset?.bfld }, B)
  if (open) { await L.press(p, '#schedBoard .ros-tab'); await L.sleep(500) }
  await under('b-list-shut'); L.log('  typed 1500 →', await L.setLine(p, 3, g, 0, { br: '1500' })); await L.pic(p, `${T}12g-${M}c-typed`)
})
