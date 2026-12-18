/* walker B: prove the starting route — the Original / AL1 / AL2 fixture made by the window and Publish, the plans
   selector offering each issued version, a look opened, its Traffic pressed. SIZE=D|P */
const T = await import('./tf-walk-B-lib.mjs')
const { L, log, pic, air, world, head, btns, openAir } = T
const SIZE = process.env.SIZE || 'D'
log('tf-walk-B-route v1', SIZE)
const { b, p } = await L.world(SIZE)
p._scen = 'route'
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
const fx = await T.fixtureAL2(p, 0)
log('fixture', fx)
log('world', await world(p, 0))
log('head', await head(p, 0))
await pic(p, 'route', 'live-head', '#eWeek section.day[data-day="0"] .day-head', 10)
const items = await T.planMenu(p, 0)
log('menu', items)
await pic(p, 'route', 'plans-menu')
await p.keyboard.press('Escape'); await L.wait(p, 300)
log('look Original', await T.lookAt(p, 0, 'Original'))
log('head in look', await head(p, 0))
log('buttons in look', await btns(p, 0))
await pic(p, 'route', 'look-original', '#eWeek section.day[data-day="0"]', 10)
const r = await openAir(p, T.dayAir(0, 0))
log('window', r)
await pic(p, 'route', 'look-original-window')
log('errors', p.errs)
await b.close()
