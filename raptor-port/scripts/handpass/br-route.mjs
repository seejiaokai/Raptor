/* [PLAN-BANNER-IN-USE] D3175 walk (chat 249, 4 Dec 26) — the HOST'S ROUTE PROOF (docs/walk-scripts.md §2): drives every
   route the walkers start from, on the served fresh build, so their briefs name controls seen on screen, not read in the
   source. Routes: (1) Edit Schedule, a day published to AL2 with one unpublished edit, plans selector -> AL1 (the issued
   look, armed on Load); (2) the Scheduler Board on that day, plans selector -> AL1; (3) View-only Sched, a saved plan
   (Plan A) of an unpublished day while Plan B is the working copy; (4) View-only Sched, the published day's
   "Working draft" face. Settings: ALW_URL (default 4197), ALW_OUT, SIZE=D|P. Writes go through the app's own controls. */
process.env.ALW_URL ||= 'http://localhost:4197/'
process.env.ALW_OUT ||= 'docs/img/handpass/2026-12-04-banner-row/route'
const SCR = 'C:/Users/User/AppData/Local/Temp/claude/s/698995723786/scratchpad'
process.env.TFB_LOG = SCR + '/br-route.log'
process.env.TFB_RES = SCR + '/br-route.jsonl'
const { mkdirSync } = await import('node:fs')
mkdirSync(process.env.ALW_OUT, { recursive: true })
const T = await import('./tf-walk-B-lib.mjs')
const { L, log } = T
console.log('br-route v2')
const SIZE = process.env.SIZE || 'D'
const { b, p } = await L.world(SIZE)
p._scen = 'route'; p.size = SIZE
const shot = async (name, sel) => {
  const loc = p.locator(sel).filter({ visible: true }).first()
  await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(250)
  const bb = await loc.boundingBox(); const vw = p.viewportSize()
  const x = Math.max(0, bb.x - 14), y = Math.max(0, bb.y - 14)
  await p.screenshot({ path: `${process.env.ALW_OUT}/${name}-${SIZE}.png`, clip: { x, y, width: Math.min(vw.width - x, bb.width + 28), height: Math.min(vw.height - y, bb.height + 28) } })
}
const txt = sel => p.locator(sel).filter({ visible: true }).first().innerText()
const PUB = 0, UNP = 6
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
log('fixture', await T.fixtureAL2(p, PUB))
/* (1) the edit week's issued look */
log('look AL1 (week)', await T.lookAt(p, PUB, 'AL1'))
const wbar = `#eWeek section.day[data-day="${PUB}"] .dprev-bar`
log('week banner', await txt(wbar)); await shot('week-al1', wbar)
await p.locator(`${wbar} [data-restore]`).first().click(); await L.wait(p, 500)
log('week armed', await txt(wbar)); await shot('week-al1-armed', wbar)
await p.locator(`${wbar} [data-restcancel]`).first().click(); await L.wait(p, 400)
log('back live (week)', await T.backLive(p, PUB))
/* (2) the board's issued look */
await L.openBoard(p, PUB)
log('look AL1 (board)', await T.lookAt(p, PUB, 'AL1'))
const sbar = '#schedBoard .dprev-bar'
log('board banner', await txt(sbar)); await shot('board-al1', sbar)
log('back live (board)', await T.backLive(p, PUB))
await L.closeBoard(p)
/* (3) a saved plan on View-only Sched (the route of pb-mock.mjs) */
await L.openBoard(p, UNP); const g1 = await T.addWave(p, UNP); await T.setTraffic(p, UNP, g1, ['PLAN A ONE']); await L.closeBoard(p)
await T.planMenu(p, UNP)
await p.locator('.wavemenu [data-plandup]').filter({ visible: true }).first().click(); await L.wait(p, 700)
await T.setTraffic(p, UNP, g1, ['PLAN B ONE'])
await L.go(p, 'viewsched')
const dv = p.locator(`#vWeek select[data-dver="${UNP}"]`).first()
const opts = await dv.evaluate(s => [...s.options].map(o => [o.value, o.textContent]))
log('unpublished day picker', opts)
await dv.selectOption(opts.find(o => o[0].startsWith('d:'))[0]); await L.wait(p, 600)
const vbar = `#vWeek section.day[data-day="${UNP}"] .dprev-bar`
log('view saved-plan banner', await txt(vbar)); await shot('view-plan', vbar)
/* (4) the published day's Working draft face on View-only Sched */
const pv = p.locator(`#vWeek select[data-vwork="${PUB}"]`).first()
const popts = await pv.evaluate(s => [...s.options].map(o => [o.value, o.textContent]))
log('published day picker', popts)
const wk = popts.find(o => /Working draft/.test(o[1]))
if (wk) { await pv.selectOption(wk[0]); await L.wait(p, 600); const wb = `#vWeek section.day[data-day="${PUB}"] .dprev-bar.work`; log('view working-draft banner', await txt(wb)); await shot('view-work', wb) }
else log('FAIL no Working draft choice')
await b.close()
