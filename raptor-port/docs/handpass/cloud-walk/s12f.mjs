/* step 12: a second plan for Friday with its own B, switched to and fro, and after a reload; the crew list each time */
import * as L from './act.mjs'
await L.run('step 12 a second plan', async (p, T) => {
  await L.board(p, 3); const g = await L.addWave(p, 3, 'avalon'), S = L.seat(3, g, 0, 0, 'p')
  const V = (await L.arm(p, S)).find(x => x.title.startsWith('Vandal')).id; await L.press(p, `#sbRoster .rpuck[data-person="${V}"]`); L.log('Thursday B', await L.setLine(p, 3, g, 0, { br: '1500' }))
  await L.toDay(p, 4); const h = await L.addWave(p, 4, 'avalon'), F = L.seat(4, h, 0, 0, 'p'); L.log('Friday, first plan, B', await L.setLine(p, 4, h, 0, { br: '1500' }))
  const menu = async () => { await L.press(p, '#schedBoard [data-planmenu="4"]'); await L.sleep(300); return p.evaluate(() => [...document.querySelectorAll('[data-plansel],[data-plangolive],[data-plandup]')].filter(e => e.offsetWidth).map(e => (e.dataset.plansel ? 'sel:' + e.dataset.plansel : e.dataset.plangolive ? 'live' : 'dup') + '=' + e.innerText.replace(/\s+/g, ' '))) }
  const name = () => L.vis(p, '#schedBoard [data-planmenu="4"]').innerText(), b = () => L.vis(p, L.bf(h, 'br', 0, 4)).inputValue()
  await menu(); await L.press(p, '[data-plandup]'); await L.sleep(700); L.log('second plan made; the button reads “' + await name() + '”')
  L.log('B on the second plan', await L.setLine(p, 4, h, 0, { br: '' })); await L.trySeat(p, T + '12f1-second-no-B', F, V)
  const swap = async () => {
    const m = await menu(); L.log('  plans: ' + JSON.stringify(m)); const id = m.find(x => x.startsWith('sel:')).slice(4).split('=')[0]
    await L.press(p, `[data-plansel="${id}"]`); await L.sleep(700)
    const go = p.locator('#schedBoard [data-draftgo="4"]').filter({ visible: true }).first(); if (await go.count()) { L.log('  looking first: seat there “' + await p.evaluate(s => document.querySelector(s)?.innerText || 'no seat to press', F) + '”'); await L.press(p, go); await L.sleep(800) }
    L.log('  now “' + await name() + '”, B “' + await b() + '”')
  }
  await swap(); await L.trySeat(p, T + '12f2-first-B1500', F, V)
  await swap(); await L.trySeat(p, T + '12f3-second-again', F, V)
  await L.sleep(500); await p.reload(); await p.waitForSelector('#luser'); await L.login(p, 'admin'); await L.board(p, 4)
  L.log('after a reload: “' + await name() + '”, B “' + await b() + '”'); await L.trySeat(p, T + '12f4-reload-second', F, V)
  await swap(); await L.trySeat(p, T + '12f5-reload-first', F, V)
})
