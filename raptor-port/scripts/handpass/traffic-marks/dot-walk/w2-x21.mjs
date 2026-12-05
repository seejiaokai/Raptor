/* X21 (Astra D20) — leaving and coming back by every route (WebKit first): no stale dots, the old window closed.
   Tue WAVE 2: AL1 removed the helo (filled dot), the trainer removed and waiting. Mon: lines, nothing removed.
   Run: SZ=P | SZ=D node <this> */
import * as W from './w2-lib.mjs'
const SZ = process.env.SZ || 'P'
W.log('w2-x21 v1', SZ)
const N = s => `X21-${SZ}-${s}`
const DI = W.DI, GI = W.GI
const { b, p } = await W.fresh(SZ)
W.log('mon', await W.setLines(p, '#eWeek', 0, 1, [W.L1, W.L3]))
await W.original(p)
await W.removeWords(p, [W.L2]); W.log('AL1', JSON.stringify(await W.publishAL(p, DI)))
await W.removeWords(p, [W.L4])
const LIVE = `[${W.L1.slice(0, 12)}] ●1 [${W.L3.slice(0, 12)}] o2`, ISSUED = `[${W.L1.slice(0, 12)}] ●1 [${W.L3.slice(0, 12)}] [${W.L4.slice(0, 12)}]`
async function check(id, root, want, di = DI, gi = GI) {
  const o = await W.openAir(p, root, di, gi); const d = await W.dots(p); const t = await p.evaluate(() => (document.getElementById('airTitle') || {}).textContent)
  await W.airPic(p, N(id)); await W.closeAir(p)
  W.check(N(id), o === 'open' && d && d.order === want, `reopened: ${want}`, `${o} ${t}: ${d && d.order}`, N(id) + '.png')
}
const topBarPress = async label => {
  if (SZ === 'P') {
    const m = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().y < 80 && /menu/i.test((e.getAttribute('aria-label') || '') + e.title)); if (!b) return null; b.click(); return b.getAttribute('aria-label') || b.title })
    W.log('menu button', m); await W.wait(p, 500)
  }
  const el = p.locator('button, a').filter({ hasText: new RegExp('^\\s*' + label + '\\s*$') }).filter({ visible: true }).first()
  if (!(await el.count())) return 'no ' + label
  const bb = await el.boundingBox(); if (SZ === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await W.wait(p, 700); return 'ok'
}
/* 1. the top bar's page names (P: through the side menu), the window left open, >2s away, back */
await W.openAir(p, '#eWeek', DI, GI)
W.log('to View-only', await topBarPress('View-only Sched'), 'page', await p.evaluate(() => window.CURPAGE), 'window open', await W.airOpen(p))
await W.pic(p, N('1-left-by-top-bar'))
W.check(N('1-window-closed-on-leave'), !(await W.airOpen(p)), 'leaving by a page name closes the window', 'open=' + await W.airOpen(p) + ' page=' + await p.evaluate(() => window.CURPAGE), N('1-left-by-top-bar.png'))
await W.wait(p, 2200)
await W.weekDay(p, DI, 'viewsched'); await check('1b-view-issued', '#vWeek', ISSUED)
W.log('back', await topBarPress('Edit Schedule'), await p.evaluate(() => window.CURPAGE)); await W.weekDay(p, DI)
await check('1c-editsched-back', '#eWeek', LIVE)
/* 2. another day: Monday's window shows Monday's (none), then Tuesday's again */
await W.weekDay(p, 0); await check('2a-monday', '#eWeek', `[${W.L1.slice(0, 12)}] [${W.L3.slice(0, 12)}]`, 0, 1)
await W.weekDay(p, DI); await check('2b-tuesday', '#eWeek', LIVE)
/* 3. another week and back, the window open */
await W.openAir(p, '#eWeek', DI, GI)
const wk = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => e.getBoundingClientRect().width > 0 && /^\s*Jul 20\s*$/.test(e.textContent)); if (!b) return null; b.click(); return 'ok' })
await W.wait(p, 900); W.log('week Jul 20', wk, 'window open', await W.airOpen(p)); await W.pic(p, N('3-next-week'))
W.check(N('3-window-closed-on-week'), wk === 'ok' ? !(await W.airOpen(p)) : 'NOT WALKED', 'a week change closes the window', `chip ${wk} open=${await W.airOpen(p)}`)
await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => e.getBoundingClientRect().width > 0 && /^\s*Jul 13\s*$/.test(e.textContent)); b && b.click() }); await W.wait(p, 900)
await W.weekDay(p, DI); await check('3b-back-to-week', '#eWeek', LIVE)
/* 4. the board: Traffic open on the board, ✓ Done on the board's bar */
await W.openBoard(p, DI); await W.openAir(p, '#schedBoard', DI, GI)
const done = p.locator('#schedBoard button').filter({ hasText: /Done/ }).filter({ visible: true }).first()
let dn = 'no board Done'
if (await done.count()) { const bb = await done.boundingBox(); if (SZ === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await W.wait(p, 700); dn = 'pressed' }
W.log('board done', dn, 'window', await W.airOpen(p), 'board', await W.boardUp(p)); await W.pic(p, N('4-board-done'))
if (await W.boardUp(p)) { await W.press(p, '#airClose'); await W.closeBoard(p) }
await W.weekDay(p, DI); await check('4b-after-board', '#eWeek', LIVE)
/* 5. View-only: issued / working draft switched both ways */
await W.go(p, 'viewsched'); await W.weekDay(p, DI, 'viewsched')
await check('5a-issued', '#vWeek', ISSUED)
await W.viewWork(p, DI, true); await check('5b-working', '#vWeek', LIVE)
await W.viewWork(p, DI, false); await check('5c-issued-again', '#vWeek', ISSUED)
/* 6. a look back at AL1 and back to live on Edit Schedule */
await W.go(p, 'editsched'); await W.weekDay(p, DI)
W.log('lookback', await W.lookBack(p, DI, 1)); await check('6a-lookback-AL1', '#eWeek', ISSUED)
W.log('golive', await W.goLive(p, DI)); await check('6b-live', '#eWeek', LIVE)
/* 7. the day changed while View-only is not on screen: ✕ the tanker on Edit Schedule, then View-only's working draft */
await W.removeWords(p, [W.L3])
await W.go(p, 'viewsched'); await W.weekDay(p, DI, 'viewsched'); await W.viewWork(p, DI, true)
await check('7-view-working-after-change', '#vWeek', `[${W.L1.slice(0, 12)}] ●1 o2 o2`)
await W.viewWork(p, DI, false)
W.log('errs', JSON.stringify(p.errs)); await b.close()
