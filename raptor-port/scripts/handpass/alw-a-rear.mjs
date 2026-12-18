/* [AL-LOOK] walker A — close pictures (2x) of the emptied rear seat of wave 1 VL's second jet (Static taken off in AL1) on
   Edit Schedule live, View-only's issued face, a week look at AL1 and at AL2, and the board's look at AL1 */
import * as L from './alw-lib.mjs'
L.SIZES.D2 = { eng: L.SIZES.D.eng, opts: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 } }
L.log('alw-a-rear v1')
const { b, p } = await L.world('D2', process.env.ALW_STATE); p.size = 'D'; await L.signIn(p)
async function shot(root, name) {
  const loc = p.locator(`${root} .puck[data-person="bane"]`).filter({ visible: true })
  /* the jet's front seat is the 2nd visible Ranger puck on Monday (the 1st is the Common Programme row) */
  const el = (await loc.count()) > 1 ? loc.nth(1) : loc.first()
  await el.scrollIntoViewIfNeeded(); await L.wait(p, 200)
  const r = await el.evaluate(e => { const x = (e.closest('.pucks, .sb-seatpair, .ppl') || e.parentElement).getBoundingClientRect(); return { x: x.x, y: x.y, w: x.width, h: x.height } })
  const clip = { x: Math.max(0, r.x - 30), y: Math.max(0, r.y - 20), width: Math.max(r.w, 200) + 60, height: r.h + 40 }
  const f = `${L.OUT}/${L.TAG}-rear-${name}.png`; await p.screenshot({ path: f, clip }); L.log(name, f, JSON.stringify(r))
}
await L.weekDay(p, 0); await shot(L.daySel(0), 'edit-live')
await p.locator('#eWeek [data-planmenu="0"]').first().click(); await L.wait(p, 400)
await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL1/ }).first().click(); await L.wait(p, 800)
await shot(L.daySel(0), 'edit-look-al1')
await p.locator('#eWeek [data-planmenu="0"]').first().click(); await L.wait(p, 400)
await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL2/ }).first().click(); await L.wait(p, 800)
await shot(L.daySel(0), 'edit-look-al2')
await p.locator('#eWeek [data-golive="0"]').first().click(); await L.wait(p, 600)
await L.go(p, 'viewsched'); await shot('#vWeek section.day[data-day="0"]', 'view-issued')
await L.go(p, 'editsched'); await L.openBoard(p, 0)
await p.locator('#schedBoard [data-planmenu="0"]').first().click(); await L.wait(p, 400)
await p.locator('.wavemenu [data-planpv]').filter({ hasText: /^AL1/ }).filter({ visible: true }).first().click(); await L.wait(p, 800)
await shot('#schedBoard', 'board-look-al1')
L.log('errors', p.errs); await b.close()
