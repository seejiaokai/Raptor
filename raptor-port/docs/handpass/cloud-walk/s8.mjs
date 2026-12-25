/* step 8: by drag; a man picked first, then the seat; the seat first. SC PM 13:00 to 19:00, B 09:00, nobody on it; Saber is clear at 11:10 */
import * as L from './act.mjs'
await L.run('step 8', async (p, T) => {
  await L.board(p, 1)
  const g = await L.addWave(p, 1, 'sc'), S = L.seat(1, g, 1, 0, 'p')
  L.log('PM', await L.setLine(p, 1, g, 1, { br: '0900' }))
  const why = () => p.evaluate(() => [...document.querySelectorAll('.dwhy')].map(e => e.parentElement.innerText.replace(/\s+/g, ' ') + ' (shown ' + (e.offsetWidth > 0) + ')'))
  const box = async s => { const b = await L.vis(p, s).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
  const end = async tag => { await L.sleep(600); L.log(`  ${tag}, after: seat ${await L.seated(p, S)} · note “${await L.toast(p)}” · warning ${JSON.stringify(await L.warns(p, /^Saber/))}`); await L.pic(p, `${T}8${tag}-after`); await L.undo(p); L.log('  Undo: ' + await L.seated(p, S)) }
  const puck = '#sbRoster .rpuck[data-person="stiff"]'
  if (!p.phone) {
    await L.vis(p, S).evaluate(e => e.scrollIntoView({ block: 'center' })); await L.show(p, 'stiff')
    const [x, y] = await box(puck + ' .puck'), [u, v] = await box(S)
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 8, y - 4, { steps: 3 }); await p.mouse.move(u, v, { steps: 15 }); await p.mouse.move(u + 3, v + 2); await L.sleep(300)
    L.log('a drag, held over the seat: ' + JSON.stringify(await why())); await L.pic(p, `${T}8a-drag-over`); await p.mouse.up(); await end('a-drag')
  }
  /* the man first */
  if (p.phone) { await L.press(p, '#schedBoard .ros-tab'); await L.sleep(500); await L.pic(p, `${T}8b0-list-open`) }
  await L.show(p, 'stiff'); await L.press(p, puck); await L.sleep(400); L.log('b man picked first: note “' + await L.toast(p) + '”'); await L.pic(p, `${T}8b1-man-picked`)
  await L.vis(p, S).evaluate(e => e.scrollIntoView({ block: 'center' })); await L.sleep(200)
  await L.press(p, S); await L.pic(p, `${T}8b2-then-seat`)
  L.log('  then the seat: seated ' + await L.seated(p, S) + ' · note “' + await L.toast(p) + '” · list strip “' + await L.armed(p) + '” · ' + L.who(await L.roster(p), 'stiff'))
  if ((await L.seated(p, S)) !== 'EMPTY') { await L.undo(p) }
  /* the seat first */
  await L.arm(p, S); await L.show(p, 'stiff'); L.log('c seat first: ' + L.who(await L.roster(p), 'stiff')); await L.pic(p, `${T}8c-seat-first`); await L.press(p, puck); await end('c-seat-first')
})
