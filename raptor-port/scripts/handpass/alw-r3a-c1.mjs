/* [AL-LOOK] r3 walker A — C1: a cleared area and area time, four states. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-c1 v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
const AREA = k => `#eWeek .areacell[data-area="${k}"]`
const ATIME = k => `#eWeek .timecell[data-atime="${k}"]`
const LEM = [248, 243, 55], ORG = [255, 149, 72], TEAL = [79, 235, 200]
async function rd(tag, sel, rgb, pic) {
  const r = await A.read(p, sel)
  const x = await A.px(p, sel, rgb, { name: pic })
  L.log(tag, JSON.stringify(r), 'rows(near-line):', A.trim(x), 'clip h', x.h, x.file)
  return { r, x }
}
const before = { a: await A.read(p, AREA('0.0.0')), at: await A.read(p, ATIME('0.0.1')), nb: await A.read(p, AREA('0.0.1')) }
L.log('before', JSON.stringify(before))
/* area cleared on line 0.0.0, area time cleared on line 0.0.1 */
await A.erase(p, AREA('0.0.0'), 'Delete'); await A.erase(p, ATIME('0.0.1'), 'Delete')
await A.away(p)
L.log('--- WAITING (AL1 lemon, dotted, 1.5)')
await rd('area waiting', AREA('0.0.0'), LEM, 'c1-area-waiting')
await rd('atime waiting', ATIME('0.0.1'), LEM, 'c1-atime-waiting')
await rd('neighbour area 0.0.1 (unchanged)', AREA('0.0.1'), LEM, 'c1-neighbour-waiting')
await rd('neighbour atime 0.0.0 (unchanged)', ATIME('0.0.0'), LEM, 'c1-neighbour2-waiting')
L.log('marks count', await p.locator('#eWeek section.day[data-day="0"] [data-aln]').count())
L.log('publish AL1', JSON.stringify(await L.publishAL(p, 0)))
await A.away(p)
L.log('--- NEWEST (AL1 solid, 1.5)')
await rd('area newest', AREA('0.0.0'), LEM, 'c1-area-newest')
await rd('atime newest', ATIME('0.0.1'), LEM, 'c1-atime-newest')
await rd('neighbour area newest', AREA('0.0.1'), LEM, 'c1-neighbour-newest')
/* an unrelated change: the first mission box retyped */
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ')
await A.away(p)
L.log('publish AL2', JSON.stringify(await L.publishAL(p, 0)))
await A.away(p)
L.log('--- OLDER (dot, no line)')
await rd('area older', AREA('0.0.0'), LEM, 'c1-area-older')
await rd('atime older', ATIME('0.0.1'), LEM, 'c1-atime-older')
const olderAfter = await p.locator(AREA('0.0.0')).first().evaluate(e => { const a = getComputedStyle(e, '::after'); const bf = getComputedStyle(e, '::before'); return { after: [a.content, a.width, a.height, a.backgroundColor], before: [bf.content, bf.width, bf.height, bf.backgroundColor] } })
L.log('older pseudo', JSON.stringify(olderAfter))
await L.pic(p, 'c1-older-wide', AREA('0.0.0'), 60)
/* both on a fresh line 0.1.0 */
L.log('=== both cleared on a fresh line 0.1.0')
await A.erase(p, AREA('0.1.0'), 'Delete'); await A.erase(p, ATIME('0.1.0'), 'Delete')
await A.away(p)
await rd('fresh area waiting (AL3 teal)', AREA('0.1.0'), TEAL, 'c1-fresh-area-waiting')
await rd('fresh atime waiting', ATIME('0.1.0'), TEAL, 'c1-fresh-atime-waiting')
L.log('publish AL3', JSON.stringify(await L.publishAL(p, 0)))
await A.away(p)
await rd('fresh area newest', AREA('0.1.0'), TEAL, 'c1-fresh-area-newest')
await rd('fresh atime newest', ATIME('0.1.0'), TEAL, 'c1-fresh-atime-newest')
/* the board */
await L.openBoard(p, 0); await L.wait(p, 800)
const bm = await p.evaluate(() => [...document.querySelectorAll('#schedBoard .areacell,#schedBoard .timecell')].filter(e => e.getBoundingClientRect().width > 0).slice(0, 8).map(e => { const s = getComputedStyle(e); return [e.className, e.textContent.trim(), e.getAttribute('data-alc'), e.getAttribute('data-aln'), s.textDecorationLine, s.textDecorationStyle, s.textDecorationThickness, s.color] }))
L.log('board area cells', JSON.stringify(bm))
await L.pic(p, 'c1-board', '#schedBoard .areacell', 120)
await L.closeBoard(p)
/* view-only */
await p.evaluate(() => window.go('viewsched').catch && 0).catch(() => {})
for (const pg of ['viewsched', 'view', 'sched']) { await p.evaluate(t => { try { window.go(t) } catch (e) {} }, pg); await L.wait(p, 500); if (await p.evaluate(() => window.CURPAGE) === pg) break }
L.log('view page', await p.evaluate(() => window.CURPAGE))
const vm = await p.evaluate(() => [...document.querySelectorAll('#vWeek .areacell,#vWeek .timecell')].filter(e => e.getBoundingClientRect().width > 0 && e.closest('section.day[data-day="0"]')).slice(0, 8).map(e => { const s = getComputedStyle(e); return [e.className, e.textContent.trim(), e.getAttribute('data-alc'), e.getAttribute('data-aln'), e.getAttribute('data-alo'), s.textDecorationLine, s.textDecorationStyle, s.textDecorationThickness, s.color] }))
L.log('view-only area cells', JSON.stringify(vm))
await L.pic(p, 'c1-viewonly', '#vWeek .areacell', 120)
L.log('errors', p.errs)
await b.close()
