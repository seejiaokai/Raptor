/* [AL-LOOK] r3 walker A — C6: stores and remark as two separate emptyings; Traffic emptied through its window. */
import * as A from './alw-r3a-lib.mjs'
import * as X from './alw-a-lib.mjs'
const L = A.L
console.log('alw-r3a-c6 v1')
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched'); await L.weekDay(p, 0)
const DAY = '#eWeek section.day[data-day="0"] '
const BX = k => `${DAY}[data-txt="${k}"]`
const STORES = `${DAY}.stores:has([data-store="0.0.0.0.tpod"], [data-stcfg="0.0.0.0"])`
const LEM = [248, 243, 55], ORG = [255, 149, 72]
const K = 'fr:0.0.0.0'
/* Traffic written before publishing, through its own window */
L.log('traffic set', JSON.stringify(await X.traffic(p, 0, 1, 'VL 5 NM')))
await A.away(p)
L.log('airbtn before publish', JSON.stringify(await p.locator(`${DAY}[data-air="0|1"]`).first().evaluate(e => ({ t: e.textContent.trim(), cls: String(e.className) }))))
L.log('publish', JSON.stringify(await L.publishDay(p, 0))); await A.away(p)
const storesRead = () => p.locator(`${DAY}[data-store^="0.0.0.0."], ${DAY}.stgone[data-stgone^="0.0.0.0"], ${DAY}.stores`).first().evaluate(() => 0).catch(() => 0)
/* describe the stores container of jet 0.0.0.0 */
const stDesc = async () => p.evaluate(() => {
  const any = document.querySelector('#eWeek section.day[data-day="0"] [data-stcfg="0.0.0.0"]'); const c = any && any.parentElement; if (!c) return null
  return [...c.children].map(e => { const s = getComputedStyle(e), a = getComputedStyle(e, '::after'), r = e.getBoundingClientRect(); return { tag: e.tagName, cls: String(e.className), t: e.textContent.trim().slice(0, 12), aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), border: s.borderTopStyle + ' ' + s.borderTopWidth + ' ' + s.borderTopColor, color: s.color, deco: s.textDecorationLine + ' ' + s.textDecorationStyle + ' ' + s.textDecorationThickness, after: a.content === 'none' ? null : [a.content, a.width, a.height, a.backgroundColor], box: [Math.round(r.width), Math.round(r.height)] } })
})
L.log('stores before', JSON.stringify(await stDesc()))
/* S1: remove the stores through their chips */
for (const t of ['tpod', 'tk2']) { await p.locator(`${DAY}[data-store="0.0.0.0.${t}"]`).first().click(); await L.wait(p, 500) }
await A.away(p)
L.log('--- S1 stores removed, remark untouched (waiting AL1)')
L.log('stores', JSON.stringify(await stDesc()))
L.log('remark', JSON.stringify(await A.read(p, BX(K))))
await L.pic(p, 'c6-s1-stores-waiting', `${DAY}[data-stcfg="0.0.0.0"]`, 60)
{ const x = await A.px(p, `${DAY}[data-stcfg="0.0.0.0"]`, LEM, { pad: 40, name: 'c6-s1-stores-px', tol: 90 }); L.log('stores area rows', A.trim(x), x.file) }
/* S2: erase the remark */
await A.erase(p, BX(K), 'Backspace'); await A.away(p)
L.log('--- S2 remark erased too')
L.log('stores', JSON.stringify(await stDesc())); L.log('remark', JSON.stringify(await A.read(p, BX(K))))
{ const x = await A.px(p, BX(K), LEM, { pad: 4, name: 'c6-s2-remark-waiting' }); L.log('remark rows', A.trim(x), x.file) }
/* Traffic emptied through its window */
async function emptyTraffic() {
  await p.locator(`${DAY}[data-air="0|1"]`).filter({ visible: true }).first().click(); await L.wait(p, 600)
  const n0 = await p.locator('#airpop input').count()
  await p.locator('#airpop [data-airdel]').first().click(); await L.wait(p, 400)
  const n1 = await p.locator('#airpop input').count()
  await L.pic(p, 'c6-airpop-after-delete', '#airpop', 30)
  await p.locator('#airDone').click(); await L.wait(p, 700)
  return { rowsBefore: n0, rowsAfterDelete: n1 }
}
L.log('traffic emptied (row deleted by its own x, Done)', JSON.stringify(await emptyTraffic())); await A.away(p)
const air = () => p.locator(`${DAY}[data-air="0|1"]`).first().evaluate(e => { const s = getComputedStyle(e), a = getComputedStyle(e, '::after'); return { t: e.textContent.trim(), cls: String(e.className), aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), color: s.color, deco: s.textDecorationLine + ' ' + s.textDecorationStyle + ' ' + s.textDecorationThickness, after: a.content === 'none' ? null : [a.content, a.width] } })
L.log('Traffic waiting', JSON.stringify(await air()))
await L.pic(p, 'c6-traffic-waiting', `${DAY}[data-air="0|1"]`, 50)
L.log('publish AL1', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
L.log('--- AL1 out (newest)')
L.log('stores', JSON.stringify(await stDesc())); L.log('remark', JSON.stringify(await A.read(p, BX(K))))
{ const x = await A.px(p, BX(K), LEM, { pad: 4, name: 'c6-s3-remark-newest' }); L.log('remark rows', A.trim(x), x.file) }
L.log('Traffic newest', JSON.stringify(await air()))
await L.pic(p, 'c6-traffic-newest', `${DAY}[data-air="0|1"]`, 50)
/* S4: refill the remark */
{ const el = p.locator(BX(K)).first(); await el.scrollIntoViewIfNeeded(); await el.click(); await L.wait(p, 150); await p.keyboard.type('FILLED AGAIN') }
await A.away(p)
L.log('--- S4 remark refilled (waiting AL2)')
L.log('stores', JSON.stringify(await stDesc())); L.log('remark', JSON.stringify(await A.read(p, BX(K))))
{ const x = await A.px(p, BX(K), ORG, { pad: 4, name: 'c6-s4-remark-refilled' }); L.log('remark rows', A.trim(x), x.file) }
await L.pic(p, 'c6-s4-stores-and-remark', `${DAY}[data-stcfg="0.0.0.0"]`, 90)
/* Traffic refill */
L.log('Traffic refilled', JSON.stringify(await X.traffic(p, 0, 1, 'VL 9 NM'))); await A.away(p)
L.log('Traffic after refill', JSON.stringify(await air()))
L.log('errors', p.errs)
await b.close()
