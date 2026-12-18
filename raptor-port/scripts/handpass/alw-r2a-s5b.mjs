/* [AL-LOOK] answers' walk, walker A — S5b (F6 item 4, A13): the board's OIL Earn on a published Saturday with an AL1
   (one man swapped, one place emptied) and one change waiting. ALW_SIZE=D node scripts/handpass/alw-r2a-s5b.mjs */
import { L, counts } from './alw-r2a-lib.mjs'
import { finishWalk } from './walk-late.mjs'
const SIZE = process.env.ALW_SIZE || 'D'
const SA = 5, sd = L.daySel(SA)
const { b, p } = await L.world(SIZE)
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, SA)
const fills = await p.evaluate(d => [...document.querySelectorAll(d + ' [data-fill]')].map(e => e.dataset.fill), sd)
L.log('Saturday fills', fills.join(' '))
for (const m of ['ammo', 'freak']) { const f = fills.find(x => /^d:5\.0\.0\.\+$/.test(x)) || fills[0]; L.log('add', m, f, await L.put(p, `${sd} [data-fill="${f}"]`, [m])) }
const seats = await p.evaluate(d => [...document.querySelectorAll(d + ' .seat[data-slot]')].filter(s => s.querySelector('[data-person]')).map(s => s.dataset.slot + '=' + s.querySelector('[data-person]').dataset.person), sd)
L.log('Saturday seats', seats.join(' '))
const pub = await L.publishDay(p, SA); L.log('pub', JSON.stringify(pub))
const sl = seats.map(s => s.split('='))
if (sl.length < 3) { L.check('S5b', 'NOT WALKED', 'Saturday has fewer than 3 people', seats); await finishWalk(0) }
L.log('AL1 swap', await L.takeOff(p, sl[0][0]), await L.putAny(p, `${sd} .seat[data-slot="${sl[0][0]}"]`, [sl[0][1]]))
L.log('AL1 off', await L.takeOff(p, sl[1][0]))
const a1 = await L.publishAL(p, SA); L.log('AL1', JSON.stringify(a1))
L.log('wait swap', await L.takeOff(p, sl[2][0]), await L.putAny(p, `${sd} .seat[data-slot="${sl[2][0]}"]`, [sl[2][1]]))
await L.openBoard(p, SA)
const b0 = await counts(p, '#schedBoard')
const oil = p.locator(`#schedBoard [data-oilmode="${SA}"]`).filter({ visible: true }).first()
if (!(await oil.count())) { L.check('S5b-oil-' + SIZE, 'NOT WALKED', 'no OIL Earn button', ''); await b.close(); process.exit(0) }
await oil.click(); await L.wait(p, 900)
const b1 = await counts(p, '#schedBoard')
await L.pic(p, `S5b-${SIZE}-sat-board-oil-on`, null)
await p.locator(`#schedBoard [data-oilmode="${SA}"]`).filter({ visible: true }).first().click(); await L.wait(p, 900)
const b2 = await counts(p, '#schedBoard')
await L.pic(p, `S5b-${SIZE}-sat-board-oil-off`, null)
L.check('S5b-oil-' + SIZE, b0.drawn > 0 && b1.said === b1.drawn && b2.drawn === b0.drawn && b2.said === b0.said, 'OIL Earn: no words where no mark is drawn; all back when switched off',
  { normal: [b0.drawn, b0.said], normalWords: b0.saidInfo.map(s => s.t), oilOn: [b1.drawn, b1.said], oilOnWords: b1.saidInfo.map(s => s.t + ' @' + s.owner), off: [b2.drawn, b2.said] })
L.log('errors', JSON.stringify(p.errs))
await b.close()
