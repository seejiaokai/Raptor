import * as P from '../kr-p-lib.mjs'
import { say, sleep, tapAt, state, drawerItems, tapText } from './we-pcommon.mjs'
const s = await P.open('base'); const { page } = s
await P.signIn(s, 'ad2')
say('start', JSON.stringify(await state(s)))
await P.openBurger(s); await sleep(500)
say('drawer', JSON.stringify(await drawerItems(s)))
await P.shot(s, 'we-pex-drawer')
// is there a squadron list
if ((await P.vis(s, '#drawerSqnBtn').count())) { await tapAt(s, '#drawerSqnBtn', null, 600); say('drawer after sqn', JSON.stringify(await drawerItems(s))); await P.shot(s, 'we-pex-drawer-sqn') }
say('top bar', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#roleBadge, #logout, #burger, #undoBtn, #notifyBell')].map(b => b.id + ':' + Math.round(b.getBoundingClientRect().width) + 'x' + Math.round(b.getBoundingClientRect().height) + '@' + Math.round(b.getBoundingClientRect().x) + ',' + Math.round(b.getBoundingClientRect().y)))))
say('errs', JSON.stringify(s.errs))
await P.done(s); await P.closeAll()
