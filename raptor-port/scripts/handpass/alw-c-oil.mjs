/* [AL-LOOK] walker C — G4 + A34: the board's OIL view. Saturday (day 5): Original, AL1 (a time and a man put on), AL2
   (another time), then a waiting change (a third time); on the board the OIL view switched on, read, off, read.
   ALW_SIZE=D|PC node scripts/handpass/alw-c-oil.mjs */
import { L, keyGeo } from './alw-c-lib.mjs'
const SIZE = process.env.ALW_SIZE || 'D'
const DI = 5
const { b, p } = await L.world(SIZE)
await L.signIn(p)
await L.weekDay(p, DI)
const keys = await p.evaluate(s => [...document.querySelectorAll(s + ' [data-txt]')].map(e => e.getAttribute('data-txt') + '=' + e.textContent.trim().slice(0, 10)), L.daySel(DI))
const times = keys.map(k => k.split('=')).filter(([k, v]) => /\.(str|end)$/.test(k) && /^\d\d:\d\d$/.test(v))
const fills = await p.evaluate(s => [...document.querySelectorAll(s + ' [data-fill]')].map(e => e.getAttribute('data-fill')), L.daySel(DI))
L.log('Sat times', times.map(t => t.join('=')).join(' '), 'fills', fills.join(' '))
const pub = await L.publishDay(p, DI); L.check(`G4-0-${SIZE}`, pub.st.orig, 'Saturday published', pub)
const m5 = v => { let [h, m] = v.split(':').map(Number); let t = h * 60 + m - 5; return String(Math.floor(t / 60)).padStart(2, '0') + String(t % 60).padStart(2, '0') }
await L.typeKey(p, times[0][0], m5(times[0][1]))
const f = fills.find(x => /^a:5\./.test(x)) || fills.find(x => /^g:5\./.test(x)) || fills[0]
const put = await L.put(p, `[data-fill="${f}"]`, ['krait', 'pike', 'vinci', 'spanner'])
L.log('put', f, put)
const a1 = await L.publishAL(p, DI); L.check(`G4-AL1-${SIZE}`, a1.st.als.length === 1, 'AL1 out', a1)
await L.typeKey(p, times[1][0], m5(times[1][1]))
const a2 = await L.publishAL(p, DI); L.check(`G4-AL2-${SIZE}`, a2.st.als.length === 2, 'AL2 out', a2)
/* Saturday has one duty desk with two times: the waiting change is a remark typed on it */
await L.typeKey(p, 'dr:5.0.0.rmks', 'OIL TEST')
L.log('people now on the desk', await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="5"] .seat[data-slot] [data-person]')].map(e => e.getAttribute('data-person'))))
L.log('state', await L.dayState(p, DI))
await L.openBoard(p, DI)
const read = async tag => { const mk = (await L.marks(p, '#schedBoard')).filter(x => x.st && !['key', 'keyentry'].includes(x.kind) && !/verchip/.test(x.kind)); const k = await keyGeo(p, '#schedBoard'); return { marks: mk.map(x => `${x.kind} ${x.key} ${x.st} ${x.color} ${x.deco} ${x.after ? 'after ' + x.after.c : ''}`), key: k && k.text } }
const off0 = await read('before'); await L.pic(p, `G4-${SIZE}-board-normal`)
L.log('normal', JSON.stringify(off0))
const btns = await p.evaluate(() => [...document.querySelectorAll('#schedBoard button')].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.innerText || '').trim().slice(0, 20) + '|' + (e.getAttribute('title') || '').slice(0, 40)))
L.log('board buttons', JSON.stringify(btns))
const oil = p.locator('#schedBoard button').filter({ hasText: /OIL/ }).filter({ visible: true }).first()
if (!(await oil.count())) { L.check(`G4-${SIZE}`, 'NOT WALKED', 'no OIL view button on the board for Saturday', btns) }
else {
  await oil.click(); await L.wait(p, 900)
  const on = await read('on'); await L.pic(p, `G4-${SIZE}-board-oil-on`)
  L.log('oil on', JSON.stringify(on))
  const bad = on.marks.filter(m => /^(puck|gone)/.test(m) || /after "/.test(m))
  L.check(`G4-on-${SIZE}`, !bad.length && !!on.key && /Changed in/i.test(on.key) ? true : false, 'OIL view: times keep their marks, pucks / names / emptied places none, the key stays (D3019)', { on, bad })
  await oil.click(); await L.wait(p, 900)
  const back = await read('off'); await L.pic(p, `G4-${SIZE}-board-oil-off`)
  L.check(`G4-off-${SIZE}`, JSON.stringify(back) === JSON.stringify(off0), 'leaving the OIL view brings every mark back', { before: off0, after: back })
}
L.log('errors', p.errs)
L.saveResults(process.env.ALW_RES)
await b.close()
