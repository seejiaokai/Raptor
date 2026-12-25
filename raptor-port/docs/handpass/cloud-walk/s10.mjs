/* step 10: Saturday 18 July, AVALON with Vandal, a Common Programme item 15:30 to 16:30 for ALL AVAIL: its count, its names and Vandal's
   line in OIL Earn, before and after B 15:00. Run on the walked build and on main's own (APP), then compared */
import * as L from './act.mjs'
const M = process.env.APP ? 'main-' : ''
await L.run('step 10', async (p, T) => {
  const D = 5; T = T + '10-' + M
  await L.board(p, D); const g = await L.addWave(p, D, 'avalon'), S = L.seat(D, g, 0, 0, 'p')
  const r = await L.arm(p, S), V = r.find(x => /^Vandal/.test(x.title)).id
  await L.press(p, `#sbRoster .rpuck[data-person="${V}"]`)
  const rows = () => p.evaluate(d => [...document.querySelectorAll(`#sbBoard [data-pdel^="${d}."]`)].map(e => +e.dataset.pdel.split('.')[1]), D)
  await L.press(p, `#sbBoard [data-padd="${D}"]`); await L.sleep(400); const now = await rows()
  const i = Math.max(...now)
  const F = k => `#sbBoard [data-bfld="ap:${D}.${i}.${k}"]`
  const put = async (k, v) => { await L.press(p, F(k)); await p.keyboard.type(v); await p.keyboard.press('Enter'); await L.sleep(300); await p.evaluate(() => document.activeElement.blur()); await L.sleep(300); return L.vis(p, F(k)).inputValue() }
  L.log('Common Programme item: START', await put('str', '1530'), 'END', await put('end', '1630'))
  await L.arm(p, `#sbBoard [data-fill="a:${D}.${i}.+"]`); await L.press(p, '#sbRoster .rpuck[data-person="allavail"]'); await L.sleep(600)
  const read = async tag => {
    const n = await L.vis(p, `#sbBoard [data-oilsent][data-oilday="${D}"]`).innerText()
    await L.press(p, `#sbBoard [data-oilsent][data-oilday="${D}"]`); await L.sleep(600)
    const w = await p.evaluate(() => document.querySelector('.availwin:not([hidden])')?.innerText.replace(/\s+/g, ' ').trim() || 'no window')
    await L.pic(p, T + tag + '-window'); L.log(`${tag}: the count “${n}”, the window “${w}”`)
    await L.press(p, '.availwin [aria-label*="lose"], .availwin .x'); await L.sleep(300)
    const OIL = `#schedBoard #sbOil, #schedBoard [data-oilmode="${D}"]`; await L.press(p, OIL); await L.sleep(500)
    const o = await p.evaluate(([d, v, g]) => {
      const l = document.querySelector(`#sbBoard [data-move="mv:w.${d}.${g}"]`) || document.querySelector(`#sbBoard [data-slot^="${d}.${g}."], #sbBoard [data-oilp="${v}"]`)?.closest('.sb-go')
      l?.scrollIntoView({ block: 'start' })
      const mine = [...document.querySelectorAll('#sbBoard [data-oilp]')].filter(x => x.offsetWidth && x.dataset.oilp === v).map(x => x.innerText.trim().replace(/\s+/g, ' ') + ' [' + x.className + '] “' + x.title + '”')
      const all = [...document.querySelectorAll('#sbBoard .puck')].filter(x => x.offsetWidth && x.dataset.person === v).map(x => (x.closest('[title]') || x).title)
      return 'marks ' + JSON.stringify(mine) + ' · every puck of his ' + JSON.stringify(all)
    }, [D, V, g])
    await L.sleep(300); await L.pic(p, T + tag + '-oil'); L.log(`${tag}: OIL Earn on, Vandal: ${o}`)
    await L.press(p, OIL); await L.sleep(300)
  }
  L.log('AVALON START/END', await L.vis(p, L.bf(g, 'to', 0, D)).inputValue(), await L.vis(p, L.bf(g, 'ld', 0, D)).inputValue())
  await read('a-before'); L.log('B', await L.setLine(p, D, g, 0, { br: '1500' })); await read('b-B1500'); L.log('B', await L.setLine(p, D, g, 0, { br: '' })); await read('c-B-cleared')
})
