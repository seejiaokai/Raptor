/* step 8 on a phone, by a finger: hold the name in the crew list, carry it over the seat, let go (touch in the installed Chrome) */
import * as L from './act.mjs'
await L.run('step 8 finger', async (p, T) => {
  await L.board(p, 1)
  const g = await L.addWave(p, 1, 'sc'), S = L.seat(1, g, 1, 0, 'p')
  L.log('PM', await L.setLine(p, 1, g, 1, { br: '0900' }))
  await L.vis(p, S).evaluate(e => e.scrollIntoView({ block: 'center' })); await L.sleep(300)
  await L.press(p, '#schedBoard .ros-tab'); await L.sleep(600); await L.show(p, 'stiff'); await L.pic(p, T + '8t0-list-open')
  const b = await L.vis(p, '#sbRoster .rpuck[data-person="stiff"] .puck').boundingBox(), s = await L.vis(p, S).boundingBox()
  L.log('puck at', b, 'seat at', s)
  const c = await p.context().newCDPSession(p), at = (x, y) => [{ x, y, id: 1 }]
  const X = b.x + b.width / 2, Y = b.y + b.height / 2, U = s.x + 14, V = s.y + s.height / 2
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(X, Y) }); await L.sleep(450)
  for (let i = 1; i <= 20; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(X + (U - X) * i / 20, Y + (V - Y) * i / 20) }); await L.sleep(25) }
  await L.sleep(400)
  L.log('held over the seat: ' + JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.dwhy')].map(e => e.parentElement.innerText.replace(/\s+/g, ' ') + ' (shown ' + (e.offsetWidth > 0) + ')')))); await L.pic(p, T + '8t1-finger-over')
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await L.sleep(80); await L.pic(p, T + '8t2-just-lifted'); await L.sleep(700)
  L.log('after: seat ' + await L.seated(p, S) + ' · note “' + await L.toast(p) + '” · warning ' + JSON.stringify(await L.warns(p, /^Saber/))); await L.pic(p, T + '8t3-after')
})
