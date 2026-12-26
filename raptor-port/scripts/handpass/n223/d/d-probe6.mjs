// d-probe6 v1 - the bell line's markup (which element takes the tap)
import * as L from './d-lib.mjs'
import * as H from './d-help.mjs'
const { say, J } = L
say('d-probe6 v1')
const s = await H.fresh('kestrel'); const P = s.page
await H.users(s); await H.pressFold(s, '150'); await H.tap(s, H.rowIn(s, '150', 'Mako')); await H.pickLine(s, '149', 'plan'); await P.locator('#accEdSave').click(); await P.waitForTimeout(800)
await L.as(s, 'saber'); await L.go(s, 'viewsched')
await P.locator('#notifyBell').click(); await P.waitForTimeout(700)
await P.locator('[data-testid="bell-show"] button').filter({ hasText: /^149$/ }).click(); await P.waitForTimeout(500)
const html = await P.evaluate(() => { const l = document.querySelector('[data-testid="bell-list"]'); return l ? l.outerHTML.slice(0, 2500) : 'no list: ' + document.body.innerHTML.match(/bell[^>]{0,200}/g)?.slice(0, 5).join(' | ') })
say(html.slice(0, 300))
await P.locator('[data-testid="bell-list"] .bl-line').first().click(); await P.waitForTimeout(2000)
say('after click', J({ bar: await L.barSq(s), page: await L.curPage(s), list: await P.locator('[data-testid="bell-list"]').count(), notes: await H.note(s) }))
await L.shot(s, 'x-probe6-after-tap')
await s.ctx.close(); await L.closeAll()
