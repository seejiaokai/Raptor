/* [AL-LOOK] r3 walker A — C9: a request-derived ground row cancelled (CX with a reason, on the board), read waiting / newest /
   older; and an activity request rejected under Personal Inputs. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-c9 v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
const DAY = '#eWeek section.day[data-day="0"] '
/* ids by their words */
const idOf = txt => p.evaluate(t => { const e = [...document.querySelectorAll('#eWeek section.day[data-day="0"] .pl-row.accd button.inpedit')].find(x => x.textContent.trim() === t); return e && e.getAttribute('data-inpedit') }, txt)
await p.locator(DAY + '.pl-fold').first().click(); await L.wait(p, 700)
const APPT = await idOf('Appointment'), MEET = await idOf('Meeting')
L.log('ids', APPT, MEET)
const pin = id => `${DAY}.pl-row.accd button[data-inpedit="${id}"]`
const progBox = ri => `${DAY}[data-txt="gr:0.${ri}.prog"]`
const read = async tag => {
  const n = await A.decoOf(p, pin(APPT)).catch(e => ({ err: 1 }))
  const g = await p.locator(progBox(6)).first().evaluate(e => { const s = getComputedStyle(e); return { t: e.textContent.trim(), aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), color: s.color, deco: s.textDecorationLine + ' ' + s.textDecorationStyle + ' ' + s.textDecorationThickness, decoColor: s.textDecorationColor, row: e.closest('.pl-row').className, cx: !!e.closest('.pl-row').querySelector('.cxtag, .inp-cxtag'), cxtext: (e.closest('.pl-row').querySelector('.cxtag') || {}).textContent || null } }).catch(e => ({ err: String(e.message).split('\n')[0] }))
  const per = await p.locator(`${DAY}.pl-row.accd[data-inprow="${APPT}"]`).first().evaluate(e => ({ cls: e.className, cxtag: !!e.querySelector('.cxtag'), btns: [...e.querySelectorAll('button')].map(b => b.textContent.trim()) })).catch(() => null)
  L.log(tag, 'PersonalInputs name', JSON.stringify(n), '| ground row prog', JSON.stringify(g), '| PI row', JSON.stringify(per))
}
await read('before CX')
await L.pic(p, 'c9-before', pin(APPT), 120)
/* CX on the board */
await L.openBoard(p, 0); await L.wait(p, 500)
await p.locator('#schedBoard [data-grcx="0.6"]').first().scrollIntoViewIfNeeded()
await p.locator('#schedBoard [data-grcx="0.6"]').first().click(); await L.wait(p, 700)
await p.keyboard.type('WRONG DAY'); await L.wait(p, 200)
await p.getByRole('button', { name: /^Cancel line$/ }).filter({ visible: true }).first().click(); await L.wait(p, 900)
L.log('toast after CX', await L.note(p))
await L.closeBoard(p); await A.away(p)
await L.go(p, 'editsched'); await L.weekDay(p, 0)
if (await p.locator(pin(APPT)).filter({ visible: true }).count() === 0) { await p.locator(DAY + '.pl-fold').first().click(); await L.wait(p, 600) }
L.log('state', JSON.stringify(await L.dayState(p, 0)))
const round = async (tag) => {
  L.log('--- ' + tag)
  await read(tag)
  await A.hoverRound(p, pin(APPT), tag + '-PInputs-name', true)
  L.log('  ground row strike check (programme typing box), mouse away then on:')
  await p.mouse.move(2, 400)
  const g1 = await A.decoOf(p, progBox(6)); const bb = await p.locator(progBox(6)).first().boundingBox()
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 300)
  const g2 = await A.decoOf(p, progBox(6)); await p.mouse.move(2, 400)
  L.log('  prog box away', JSON.stringify({ deco: g1.deco, color: g1.color, decoColor: g1.decoColor }), 'on', JSON.stringify({ deco: g2.deco, color: g2.color, decoColor: g2.decoColor }))
  await L.pic(p, tag + '-row', `${DAY}.pl-row.gr-frominput:has([data-txt="gr:0.6.prog"])`, 20)
}
await round('c9-waiting')
L.log('publish AL1', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
await round('c9-newest')
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ'); await A.away(p)
L.log('publish AL2', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
await round('c9-older')
/* reject an activity request under Personal Inputs */
L.log('=== Reject the Meeting request')
const rej = p.locator(`${DAY}.pl-row.accd[data-inprow="${MEET}"] button[data-acc="x"]`).first()
await rej.scrollIntoViewIfNeeded(); await rej.click(); await L.wait(p, 900)
L.log('toast', await L.note(p), 'state', JSON.stringify(await L.dayState(p, 0)))
L.log('PI entry after Reject', JSON.stringify(await p.locator(`${DAY}.pl-row[data-inprow="${MEET}"]`).first().evaluate(e => ({ cls: e.className, btns: [...e.querySelectorAll('button')].map(b => b.textContent.trim()), name: (() => { const n = e.querySelector('button.inpedit'); const s = getComputedStyle(n); return { t: n.textContent.trim(), aln: n.getAttribute('data-aln'), alc: n.getAttribute('data-alc'), color: s.color, deco: s.textDecorationLine + ' ' + s.textDecorationStyle } })() }))))
L.log('ground row for the Meeting after Reject', JSON.stringify(await p.locator(progBox(7)).count()))
await L.pic(p, 'c9-rejected', `${DAY}.pl-row[data-inprow="${MEET}"]`, 120)
await p.locator(`${DAY}.pl-row[data-inprow="${MEET}"] button.inpedit`).first().click(); await L.wait(p, 800)
L.log('window opened for', JSON.stringify(await p.evaluate(() => ({ rmk: (document.querySelector('#inpEditRmk') || {}).value, type: (document.querySelector('#inpEditType') || {}).value, person: (document.querySelector('#inpEditPerson') || {}).value }))))
await L.pic(p, 'c9-rejected-window')
await p.locator('#inpEditClose').click(); await L.wait(p, 500)
L.log('errors', p.errs)
await b.close()
