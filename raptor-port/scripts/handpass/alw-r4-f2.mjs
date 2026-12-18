import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f2 v1')
L.SIZES.D.opts.deviceScaleFactor = 3
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched'); await L.weekDay(p, 0)
const LONG = 'SODB WITH A VERY LONG NAME THAT KEEPS GOING AND GOING UNTIL IT MUST WRAP ONTO A SECOND LINE'
await L.typeKey(p, 'ap:0.0.prog', LONG); await A.away(p)
R.out('typed', await R.readDeco(p, R.DAY + '[data-txt="ap:0.0.prog"]'))
R.out('publish', await L.publishDay(p, 0))
R.out('cancel', await R.cancelPcx(p))
await L.closeBoard(p); await A.away(p)
const lines = sel => p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) return 'none'; const r = document.createRange(); r.selectNodeContents(e); const tops = [...new Set([...r.getClientRects()].map(x => Math.round(x.top)))]; return { lines: tops.length, h: Math.round(e.getBoundingClientRect().height), w: Math.round(e.getBoundingClientRect().width) } }, sel)
async function es(tag) {
  await L.go(p, 'editsched'); await L.weekDay(p, 0)
  R.out('ES ' + tag, await R.readDeco(p, R.DAY + '[data-txt="ap:0.0.prog"]'), await lines(R.DAY + '[data-txt="ap:0.0.prog"]'))
  R.out('ES pic', await R.zoom(p, `f2-${tag}-es`, R.DAY + '[data-txt="ap:0.0.prog"]', 14, 80))
}
await es('waiting')
await L.openBoard(p, 0); await L.wait(p, 500)
R.out('BOARD waiting', await R.readDeco(p, '#schedBoard .sb-arow.cx textarea.ain'), await lines('#schedBoard .sb-arow.cx textarea.ain'))
await L.closeBoard(p); await A.away(p)
R.out('AL1', await L.publishAL(p, 0)); await A.away(p)
await es('AL1')
await L.go(p, 'viewsched'); await L.weekDay(p, 0, 'viewsched')
R.out('VIEW', await lines('#vWeek .day[data-day="0"] .cx .ntx'))
R.out('VIEW pic', await R.zoom(p, 'f2-AL1-view', '#vWeek .day[data-day="0"] .cx', 12, 100))
R.out('errors', p.errs)
await b.close()
