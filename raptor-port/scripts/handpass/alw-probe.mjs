/* [AL-LOOK] walk — the lead's probe of one route at a time: putting a man on a seat on the week and on the board. */
import * as L from './alw-lib.mjs'
L.log('alw-probe v3')
const DI = 0
const { b, p } = await L.world('D')
await L.signIn(p)
await L.weekDay(p, DI)
L.log('pub', await L.publishDay(p, DI))
L.log('week put 0.0.1.0.w →', await L.put(p, '.seat[data-slot="0.0.1.0.w"]', ['krait', 'pike', 'vinci', 'mamba']))
L.log('week put on the + of a:0.1 →', await L.put(p, '[data-fill^="a:0.1"]', ['krait', 'pike', 'vinci', 'mamba']))
L.log('marks', JSON.stringify((await L.marks(p, L.daySel(DI))).filter(m => m.kind === 'puck')))
L.log('board up', await L.openBoard(p, DI))
L.log('board put a:0.2.0 →', await L.put(p, '.seat[data-slot="a:0.2.0"]', ['pike', 'vinci', 'mamba', 'chaps']))
L.log('board marks', JSON.stringify((await L.marks(p, '#schedBoard')).filter(m => m.kind === 'puck')))
await L.pic(p, 'probe-board-puck', '#schedBoard .seat[data-slot="a:0.2.0"]', 60)
L.log('take off on the board 0.0.0.1.w →', await L.takeOff(p, '0.0.0.1.w'))
L.log('board marks after', JSON.stringify(await L.marks(p, '#schedBoard'))); L.log('seat html', await p.evaluate(() => [...document.querySelectorAll('#schedBoard [data-slot="0.0.0.1.w"], #schedBoard [data-fill^="0.0.0.1"]')].map(e => e.outerHTML.slice(0, 300)))); await L.pic(p, 'probe-board-gone', '#schedBoard [data-slot="0.0.0.1.p"]', 80)
L.log('errors', p.errs)
await b.close()
