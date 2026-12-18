/* [AL-LOOK] r3 walker A — C8: the same requests as pills on the working Scheduler Board, mouse away / on / away. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-c8 v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
const idsNow = () => p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] button.ntx.inpedit')].map(e => [e.getAttribute('data-inpedit'), e.textContent.trim()]))
const OML = (await idsNow()).find(x => x[1] === 'OML')[0]
const before = (await idsNow()).map(x => x[0])
const pill = id => `#schedBoard [data-inpedit="${id}"]`
async function read(tag, id, mark = true) {
  L.log(`--- ${tag}`)
  await L.openBoard(p, 0); await L.wait(p, 600)
  const info = await p.locator(pill(id)).filter({ visible: true }).first().evaluate(e => ({ tag: e.tagName, cls: String(e.className).slice(0, 40), t: e.textContent.trim().slice(0, 16) })).catch(() => null)
  L.log('  pill', JSON.stringify(info))
  const r = info ? await A.hoverRound(p, pill(id), tag, true, true) : null
  await L.closeBoard(p); await A.away(p)
  return r
}
await read('t0-OML-unmarked', OML)
L.log('file R1', await A.fileOn(p, '2026-07-13', 'OL', 1))
await L.go(p, 'editsched'); await L.weekDay(p, 0)
const R1 = (await idsNow()).map(x => x[0]).find(x => !before.includes(x))
await read('t1-R1-waiting', R1)
L.log('publish AL1', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
await read('t2-R1-newest', R1)
await p.locator(A.nameSel(OML)).first().click(); await L.wait(p, 800)
await p.locator('#inpEditRmk').fill('Medical leave 13 Jul - changed'); await p.locator('#inpEditSave').click(); await L.wait(p, 1000)
for (const nm of [/^No document$/, /^No$/]) { const nd = p.getByRole('button', { name: nm }).filter({ visible: true }).first(); if (await nd.count()) { await nd.click(); await L.wait(p, 800) } }
await A.away(p)
await read('t3-OML-waiting', OML)
L.log('publish AL2', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
await read('t4-OML-newest', OML)
await read('t4-R1-older', R1)
L.log('errors', p.errs)
await b.close()
