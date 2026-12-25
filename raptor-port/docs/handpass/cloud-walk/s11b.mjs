/* step 11, the ordinary flying line: Vandal on Wednesday's AVALON with B 15:00; then on Tuesday, Wednesday and Thursday one more aircraft
   on each flying formation, its two seats pressed, every man's reason read. Run on both builds */
import * as L from './act.mjs'
const M = process.env.APP ? 'main-' : ''
await L.run('step 11 flying lines', async (p, T) => {
  T = T + '11-' + M
  await L.board(p, 2); const g = await L.addWave(p, 2, 'avalon'); const r = await L.arm(p, L.seat(2, g, 0, 0, 'p')); const V = r.find(x => x.title.startsWith('Vandal')).id
  await L.press(p, `#sbRoster .rpuck[data-person="${V}"]`); L.log('Wednesday AVALON B', await L.setLine(p, 2, g, 0, { br: '1500' }))
  let n = 0, struck = 0
  for (const d of [1, 2, 3]) {
    if (await L.curDay(p) !== d) await L.toDay(p, d)
    const forms = await p.evaluate(d => [...new Set([...document.querySelectorAll('#sbBoard [data-lac]')].filter(e => e.offsetWidth).map(e => e.dataset.lac))].filter(k => document.querySelector(`#sbBoard [data-itadd="${d}|${k.split('.')[1]}"]`)), d)
    for (const f of forms) {
      const key = () => p.evaluate(f => [...document.querySelectorAll('#sbBoard .sb-slot.empty[data-slot]')].map(e => e.dataset.slot).filter(k => k.startsWith(f + '.')), f)
      await L.press(p, p.locator(`#sbBoard [data-lac="${f}"]`).filter({ visible: true }).last()); await L.sleep(300)
      for (const k of await key()) {
        const x = await L.arm(p, `#sbBoard [data-slot="${k}"]`), a = await L.armed(p), no = x.filter(e => / no\b/.test(e.cls)); n++; struck += no.length
        const right = (k.endsWith('.w') ? 'RCP' : 'FCP'); if (!a.includes(right)) throw Error(k + ' armed as ' + a)
        L.log(`  ${k} (${a}) ${no.length} struck, ${x.length - no.length} offered: ` + no.map(e => e.title).join('; '))
        if (n % 5 === 1) { await L.show(p, V); await L.pic(p, `${T}e-${k.replace(/\W/g, '_')}`) }
        await L.press(p, p.locator('#sbRoster .ros-arm button, #sbRoster .ros-arm [title]').filter({ visible: true }).last()); await L.sleep(200)
      }
    }
  }
  L.log(`seats asked ${n}, reasons read ${struck}`)
})
