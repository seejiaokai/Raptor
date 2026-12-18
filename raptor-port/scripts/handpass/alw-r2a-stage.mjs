/* [AL-LOOK] answers' walk, walker A (1 Dec 26) — stage "the busy Wednesday" through the app's own controls and save it.
   Original: Wednesday as seeded plus GLASS on Ground row g:2.0 (beside DJ) and AMMO, SPACEMAN, FREAK on the Common
   Programme row a:2.0, then the four sign-offs and Publish.
   AL1: FCP 2.0.0.0.p swapped (right-click off, arm, a free man); RCP 2.0.0.1.w emptied; desk d:2.0.0 emptied; sim
   passenger s:2.oft.0.pax.1 taken off (two stay); DJ off Ground row g:2.0 (GLASS stays); ALL AVAIL put on a:2.0. Publish AL1.
   AL2: FCP 2.0.1.0.p swapped; RCP 2.1.1.0.w emptied; one man off the Common Programme row. Publish AL2.
   AL3 waiting: FCP 2.1.1.1.p swapped; RCP 2.1.0.1.w emptied; desk d:2.0.1 emptied.
   Saves <scratch>/r2a-busy.json. */
import * as L from './alw-lib.mjs'
import { writeFileSync } from 'node:fs'
const SCR = process.env.ALW_SCR
const DI = 2, day = L.daySel(DI)
const { b, ctx, p } = await L.world('D')
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, DI)
const who = s => p.evaluate(([d, s]) => { const e = document.querySelector(`${d} .seat[data-slot="${s}"] [data-person]`); return e ? e.dataset.person : null }, [day, s])
const rowPeople = pre => p.evaluate(([d, pre]) => [...document.querySelectorAll(`${d} .seat[data-slot^="${pre}"]`)].map(s => s.dataset.slot + '=' + (s.querySelector('[data-person]') ? s.querySelector('[data-person]').dataset.person : '·')), [day, pre])
const log = L.log
/* the Original's extra people */
log('glass on g:2.0', await L.put(p, `${day} [data-fill="g:2.0.+"]`, ['glass']))
for (const m of ['ammo', 'spaceman', 'freak']) log(m + ' on a:2.0', await L.put(p, `${day} [data-fill="a:2.0.+"]`, [m]))
log('g row', await rowPeople('g:2.0'), 'a row', await rowPeople('a:2.0'))
const pub = await L.publishDay(p, DI); L.check('ST0', pub.st.orig, 'Wednesday published (Original)', pub)
/* AL1 */
const swap = async slot => { const was = await who(slot); const off = await L.takeOff(p, slot); const on = await L.putAny(p, `${day} .seat[data-slot="${slot}"]`, [was]); return `${slot}: ${was} → ${await who(slot)} (off note "${off}", put ${on})` }
log('AL1', await swap('2.0.0.0.p'))
log('AL1 off RCP', await L.takeOff(p, '2.0.0.1.w'), await who('2.0.0.1.w'))
log('AL1 off desk', await L.takeOff(p, 'd:2.0.0'), await who('d:2.0.0'))
log('AL1 off pax', await L.takeOff(p, 's:2.oft.0.pax.1'), await rowPeople('s:2.oft.0'))
log('AL1 off ground', await L.takeOff(p, 'g:2.0'), await rowPeople('g:2.0'))
log('AL1 allavail', await L.put(p, `${day} [data-fill="a:2.0.+"]`, ['allavail']), await rowPeople('a:2.0'))
const a1 = await L.publishAL(p, DI); L.check('ST1', a1.st.als.length === 1, 'AL1 out', a1)
/* AL2 */
log('AL2', await swap('2.0.1.0.p'))
log('AL2 off RCP', await L.takeOff(p, '2.1.1.0.w'), await who('2.1.1.0.w'))
const arow = await rowPeople('a:2.0'); const mid = arow.find(x => /=spaceman/.test(x)) || arow[1]
log('AL2 off common', mid, await L.takeOff(p, mid.split('=')[0]), await rowPeople('a:2.0'))
const a2 = await L.publishAL(p, DI); L.check('ST2', a2.st.als.length === 2, 'AL2 out', a2)
/* AL3 waiting */
log('AL3', await swap('2.1.1.1.p'))
log('AL3 off RCP', await L.takeOff(p, '2.1.0.1.w'), await who('2.1.0.1.w'))
log('AL3 off desk', await L.takeOff(p, 'd:2.0.1'), await who('d:2.0.1'))
const st = await L.dayState(p, DI); L.check('ST3', st.als.length === 2 && st.pend > 0, 'AL3 waiting', st)
const mk = await L.marks(p, day); log('marks', JSON.stringify(mk.map(m => [m.kind, m.key, m.st, m.text]).slice(0, 60)))
await L.pic(p, 'stage-wed-D', day, 0)
await ctx.storageState({ path: `${SCR}/r2a-busy.json` })
log('saved', `${SCR}/r2a-busy.json`, 'errors', JSON.stringify(p.errs))
await b.close()
