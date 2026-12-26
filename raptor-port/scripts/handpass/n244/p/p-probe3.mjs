// p-probe3 v1 - walker P (n244): does a finger on the armed Delete card's own words reach a control UNDER the card?
// WebKit phone (the test browser's tap: touchscreen.tap) and, for the engine comparison, Chromium with touch emulation
// (402x874 x3, isMobile, hasTouch). Each point: what elementFromPoint names there (the card), one tap, then what changed.
// Existing sheet (Forge, Overseas 20 Dec): A = the card's words over the SANS chip's middle; B = the card's words over the
// PO from date box; C = the card's words over the line strip (nothing pressable under it). One-day sheet (Comet): D = the
// card's words over the PO from date box.
import { open, signIn, say, J, closeAll, sleep, tapAt, boxOf, shot, TT, lwOpen, pidOf, cellTap, chips, litChips, sheetNow, row, dump, ORIGIN, DIST, WORLD } from './p-lib.mjs'
import { serveDist, layWorld, chromium, LAUNCH } from '../../../drawcheck/lib.mjs'
say('p-probe3 v2 (v2: point C = the card\'s words at its right, 50px below its top)')
const what = (P, x, y) => P.evaluate(([x, y]) => { const h = document.elementFromPoint(x, y); return (h?.closest('[data-testid]')?.getAttribute('data-testid') || '') + ' / ' + (h?.className || h?.tagName) }, [x, y])
async function run(s, eng) {
  const P = s.page
  await signIn(s, 'ad2'); await lwOpen(s)
  const pid = await pidOf(s, 'Forge')
  await cellTap(s, pid, '2026-12-09'); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), null, 800)
  await tapAt(s, TT('po-date'), null, 700); await tapAt(s, await boxOf(s, '.dcal-card [data-iso="2026-12-20"]'), null, 700)
  await tapAt(s, TT('po-confirm'), null, 900)
  const out = {}
  for (const k of ['A', 'B', 'C']) {
    await cellTap(s, pid, '2026-12-28'); await tapAt(s, TT('postout-delete'), null, 700)
    const card = (await sheetNow(s)).ask?.box
    const sb = await boxOf(s, TT('postout-sans')), db = await boxOf(s, TT('postout-date')), lb = await boxOf(s, TT('postout-line'))
    const pt = k === 'A' ? [sb.x + sb.w / 2, sb.y + sb.h / 2] : k === 'B' ? [Math.max(card.x + 20, db.x + db.w / 2), Math.max(card.y + 30, db.y + db.h / 2)] : [card.r - 30, card.y + 50]
    const under = await what(P, ...pt)
    await P.touchscreen.tap(...pt); await shot(s, `P1-7${k}-${eng}-card-words-tap`, null, 'css'); await sleep(800)
    const n = await sheetNow(s); const c = await chips(s, 'postout')
    out[k] = { point: pt.map(Math.round), under, after: { lit: litChips(c), card: !!n.ask, cal: n.cal, date: n.date, sheet: n.sheet } }
    say(eng, k, J(out[k]))
    await shot(s, `P1-7${k}-${eng}-card-words`)
    if (n.cal) { await P.keyboard.press('Escape'); await sleep(400) }
    // put it back to Overseas, close
    if ((await sheetNow(s)).sheet === 'postout-sheet') { if ((await sheetNow(s)).ask) await tapAt(s, TT('postout-delete-cancel'), null, 500); const cc = await chips(s, 'postout'); if (litChips(cc) !== 'overseas') await tapAt(s, TT('postout-overseas'), null, 600); await tapAt(s, TT('postout-cancel'), null, 600) }
  }
  // D: the one-day sheet's card over its date box
  const cp = await pidOf(s, 'Comet')
  await cellTap(s, cp, '2026-12-10'); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), null, 800)
  await tapAt(s, TT('po-delete'), null, 500); await tapAt(s, TT('po-confirm'), null, 700)
  const card = (await sheetNow(s)).ask?.box; const db = await boxOf(s, TT('po-date'))
  const pt = [Math.max(card.x + 20, db.x + db.w / 2), Math.max(card.y + 40, db.y + db.h / 2)]
  const under = await what(P, ...pt)
  await P.touchscreen.tap(...pt); await shot(s, `P1-7D-${eng}-card-words-tap`, null, 'css'); await sleep(800)
  const n = await sheetNow(s)
  out.D = { point: pt.map(Math.round), under, after: { lit: litChips(await chips(s, 'po')), card: !!n.ask, cal: n.cal, date: n.date, sheet: n.sheet } }
  say(eng, 'D', J(out.D)); await shot(s, `P1-7D-${eng}-card-words`)
  out.errs = s.errs
  return out
}
const res = {}
{ const s = await open('cards'); res.webkit = await run(s, 'webkit'); await s.ctx.close() }
{
  const b = await chromium.launch(LAUNCH)
  const ctx = await b.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
  await serveDist(ctx, ORIGIN, DIST); await layWorld(ctx, WORLD('cards'), ORIGIN)
  const page = await ctx.newPage(); const s = { ctx, page, errs: [], who: null }
  page.on('pageerror', e => s.errs.push('PAGEERROR ' + String(e).slice(0, 150))); page.on('console', m => { if (m.type() === 'error') s.errs.push('CONSOLE ' + m.text().slice(0, 150)) })
  await page.goto(ORIGIN + '/'); await page.waitForSelector('#luser')
  res.chromium = await run(s, 'chromium'); await b.close()
}
row('probe: a finger on the armed card\'s words - does it reach what is under the card? (WebKit and Chromium touch)', 'RECORD', res)
dump('p-probe3.json')
await closeAll()
