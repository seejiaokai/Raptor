/* [AL-LOOK] r3 walker A — C11b: an ALL AVAIL request drawn on the Common Programme, its name and programme row. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-c11b v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
const DAY = '#eWeek section.day[data-day="0"] '
await p.locator(DAY + '.pl-fold').first().click(); await L.wait(p, 600)
const piIds = () => p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] .pl-row.accd button.inpedit, #eWeek section.day[data-day="0"] button.inpedit')].map(e => e.getAttribute('data-inpedit')))
const before = await piIds()
L.log('file ALL AVAIL request', await A.fileOn(p, '2026-07-13', 'Meeting', -1, async () => {
  await p.locator('#inpEditOwnTitle').fill('ALLAV TEST')
  await p.locator('[data-testid="pp-several"]').first().click(); await L.wait(p, 400)
  const bt = p.locator('#inpEditPop button').filter({ hasText: /^ALL AVAIL$/ }).filter({ visible: true }).first()
  L.log('ALL AVAIL button count', await bt.count()); await bt.click(); await L.wait(p, 400)
  L.log('picked', await p.locator('[data-testid="pp-count"]').first().textContent().catch(() => '?'))
}))
await L.go(p, 'editsched'); await L.weekDay(p, 0)
if (!(await p.locator(DAY + '.pl-row.accd button.inpedit').filter({ visible: true }).count())) { await p.locator(DAY + '.pl-fold').first().click(); await L.wait(p, 600) }
const where = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] [data-txt$=".prog"]')].filter(e => /ALLAV TEST/i.test(e.textContent)).map(e => [e.getAttribute('data-txt'), e.getAttribute('data-aln'), e.className]))
L.log('ALL AVAIL request drawn at', JSON.stringify(where))
const trow = sel => p.locator(sel).filter({ visible: true }).first().evaluate(e => { const s = getComputedStyle(e); return { t: e.textContent.trim().slice(0, 18), aln: e.getAttribute('data-aln'), deco: s.textDecorationLine + ' ' + s.textDecorationStyle + ' ' + s.textDecorationThickness, decoColor: s.textDecorationColor, bg: s.backgroundColor, shadow: s.boxShadow.slice(0, 70) } })
const pid = (await piIds()).find(x => !before.includes(x)); L.log('new request id', pid)
async function reading(tag) {
  if (where.length) {
    const sel = `${DAY}[data-txt="${where[0][0]}"]`
    await p.locator(sel).first().evaluate(e => { const r = e.getBoundingClientRect(); window.scrollBy(0, r.y - 300) }); await L.wait(p, 250)
    const bb = await p.locator(sel).first().boundingBox()
    await p.mouse.move(2, 400); await L.wait(p, 300); const a = await trow(sel)
    await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 350); const o = await trow(sel)
    L.log(tag, 'ALL AVAIL prog box away', JSON.stringify(a), 'ON', JSON.stringify(o)); await L.pic(p, tag + '-allavail-row', sel, 40); await p.mouse.move(2, 400)
  }
  if (pid) { const ps = `${DAY}button[data-inpedit="${pid}"]`; const vis = await p.locator(ps).filter({ visible: true }).count(); L.log(tag, 'name button visible count', vis); if (vis) await A.hoverRound(p, ps, tag + '-name', true) }
}
await reading('w')
L.log('publish AL1', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
await reading('n')
L.log('errors', p.errs)
await b.close()
