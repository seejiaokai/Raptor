/* point (e) measured on screen (chat 277, 4 Dec 26): the fixture's AL2 state, ✕ on the tanker — where each row, Add row
   and the window's top sit before and after, in screen pixels. run from raptor-port: TM_URL=… SZ=P|D node <this file> */
import * as L from './tm-lib.mjs'
import * as X from './tm-fix.mjs'
const SZ = process.env.SZ || 'P'
const { b, p } = await L.world(SZ); await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, X.DI)
await X.build(p, 'AL2')
await L.openAir(p, '#eWeek', X.DI, X.GI)
const at = () => p.evaluate(() => {
  const y = e => e ? Math.round(e.getBoundingClientRect().y) : null
  return { box: y(document.querySelector('#airpop .airpop-box')), rows: [...document.querySelectorAll('#airBody > .airrow')].map(y), add: y(document.getElementById('airAdd')) }
})
const a = await at(); await L.pressX(p, 2); const c = await at()
L.log(`(e) ${SZ} before ${JSON.stringify(a)}`); L.log(`(e) ${SZ} after  ${JSON.stringify(c)}`)
await b.close()
