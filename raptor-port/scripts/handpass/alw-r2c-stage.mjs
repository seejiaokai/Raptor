/* [AL-LOOK] answers' walk, round 2c (1 Dec 26, the fixed build 34c87301b) — stage a published Saturday (an OIL Earn
   day) through the app's own controls and save it.
   Original: AMMO, SPACEMAN, FREAK put on the Common Programme row a:5.0 by its "+ add" (arm, press the man), the four
   sign-offs, Publish.
   AL1: FREAK taken off (right-click), ALL AVAIL put on by the row's "+ add" (so it stands where FREAK stood, third);
   then AMMO taken off (the place BEFORE it), so ALL AVAIL sits second in the stored row. Sign-offs, Publish AL1.
   Saves <scratch>/r2c-sat.json. ALW_SCR=<scratch> node scripts/handpass/alw-r2c-stage.mjs */
import * as L from './alw-lib.mjs'
const SCR = process.env.ALW_SCR
const DI = 5, day = L.daySel(DI)
const { b, ctx, p } = await L.world('D')
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, DI)
const rowPeople = pre => p.evaluate(([d, pre]) => [...document.querySelectorAll(`${d} .seat[data-slot^="${pre}"]`)].map(s => s.dataset.slot + '=' + (s.querySelector('[data-person]') ? s.querySelector('[data-person]').dataset.person : '·')), [day, pre])
/* Saturday has no Common Programme row: one is made on the board by its own "+ Item", its name and times typed */
L.log('board up', await L.openBoard(p, DI))
await p.locator('#schedBoard [data-padd="5"]').filter({ visible: true }).first().click(); await L.wait(p, 700)
await L.typeSel(p, '#schedBoard [data-bfld="ap:5.0.prog"]', 'MASS BRIEF', 'blur')
await L.typeSel(p, '#schedBoard [data-bfld="ap:5.0.str"]', '09:00')
await L.typeSel(p, '#schedBoard [data-bfld="ap:5.0.end"]', '11:00')
L.log('item', await p.evaluate(() => ['prog', 'str', 'end'].map(k => { const e = document.querySelector('#schedBoard [data-bfld="ap:5.0.' + k + '"]'); return e ? e.value : 'none' })))
await L.closeBoard(p); await L.weekDay(p, DI)
const fills = await p.evaluate(d => [...document.querySelectorAll(d + ' [data-fill]')].map(e => e.dataset.fill), day)
L.log('Saturday fills', fills.join(' '))
const af = fills.find(f => /^a:5\.\d+\.\+$/.test(f))
if (!af) { L.log('NO Common Programme row on Saturday'); await b.close(); process.exit(2) }
const row = af.replace(/\.\+$/, '')
L.log('the row', row, 'before', await rowPeople(row))
for (const m of ['ammo', 'spaceman', 'freak']) L.log(m + ' on ' + row, await L.put(p, `${day} [data-fill="${af}"]`, [m]))
L.log('row', await rowPeople(row))
const pub = await L.publishDay(p, DI); L.check('ST0', pub.st.orig, 'Saturday published (Original)', pub)
let r = await rowPeople(row)
const slotOf = pid => (r.find(x => x.endsWith('=' + pid)) || '').split('=')[0]
L.log('AL1 off freak', slotOf('freak'), await L.takeOff(p, slotOf('freak')), r = await rowPeople(row))
L.log('AL1 allavail', await L.put(p, `${day} [data-fill="${af}"]`, ['allavail']), r = await rowPeople(row))
L.log('AL1 off ammo (the place before)', slotOf('ammo'), await L.takeOff(p, slotOf('ammo')), r = await rowPeople(row))
const a1 = await L.publishAL(p, DI); L.check('ST1', a1.st.als.length === 1 && !a1.st.pend, 'AL1 out, nothing waiting', a1)
const mk = await L.marks(p, day); L.log('marks', JSON.stringify(mk.map(m => [m.kind, m.key, m.st, m.text])))
L.log('row words', await p.evaluate(([d, pre]) => [...document.querySelectorAll(`${d} .seat[data-slot^="${pre}"], ${d} .algone`)].map(s => (s.dataset.slot || s.className) + ':' + s.innerText.replace(/\s+/g, ' ') + ' | sr=' + [...s.querySelectorAll('.alsr')].map(x => x.textContent).join('/')), [day, row]))
await L.pic(p, 'stage-sat-D', `${day} [data-fill="${af}"]`, 120)
await ctx.storageState({ path: `${SCR}/r2c-sat.json` })
L.log('saved', `${SCR}/r2c-sat.json`, 'errors', JSON.stringify(p.errs))
await b.close()
