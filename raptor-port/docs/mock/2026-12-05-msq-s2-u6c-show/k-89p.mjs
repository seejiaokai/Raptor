// k-89p v1 - the check behind card 89's "You should see" (the look on his iPhone, P-F2): after the finger on the card's
// words, does the card's Cancel put Overseas Sqn back lit? WebKit at his iPhone's size, touch, walker P's kit
// (scripts/handpass/n244/p/p-lib.mjs, run with P_DIST / P_BUNDLE / P_OUT on the frozen build of e5d20732a), its probe's own
// road (p-probe3.mjs, case A): Hunter (142's admin) posts Forge (142's pilot) out with Overseas Sqn on 20 Dec by the
// one-day sheet (his 9 Dec day); then his 28 Dec PO day opens his posting's sheet; Delete tapped - the card up over SANS;
// a finger tap at the SANS chip's middle (on the card's words); then the card's Cancel. Each step's lit chip and the card
// read; pictures to P_OUT (the scratchpad). No picture from here is used on the page.
// P_DIST=D:/wt/u6c-dist-e5d20732a P_BUNDLE=index-CaNw4K0Q.js P_OUT=<scratch> node docs/mock/2026-12-05-msq-s2-u6c-show/k-89p.mjs
import { open, signIn, say, J, closeAll, sleep, tapAt, boxOf, shot, TT, lwOpen, pidOf, cellTap, chips, litChips, sheetNow } from '../../../scripts/handpass/n244/p/p-lib.mjs'
const s = await open('cards')
const out = {}
try {
  await signIn(s, 'ad2'); await lwOpen(s)
  const pid = await pidOf(s, 'Forge')
  await cellTap(s, pid, '2026-12-09'); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), null, 800)
  await tapAt(s, TT('po-date'), null, 700); await tapAt(s, await boxOf(s, '.dcal-card [data-iso="2026-12-20"]'), null, 700)
  await tapAt(s, TT('po-confirm'), null, 900)
  await cellTap(s, pid, '2026-12-28')
  out.opened = { lit: litChips(await chips(s, 'postout')), sheet: (await sheetNow(s)).sheet }
  await tapAt(s, TT('postout-delete'), null, 700)
  out.armed = { lit: litChips(await chips(s, 'postout')), card: !!(await sheetNow(s)).ask }
  const sb = await boxOf(s, TT('postout-sans'))
  await s.page.touchscreen.tap(sb.x + sb.w / 2, sb.y + sb.h / 2); await sleep(800)
  out.afterWords = { lit: litChips(await chips(s, 'postout')), card: !!(await sheetNow(s)).ask }
  await shot(s, 'k89p-1-after-words')
  await tapAt(s, TT('postout-delete-cancel'), null, 800)
  const n = await sheetNow(s)
  out.afterCancel = { lit: litChips(await chips(s, 'postout')), card: !!n.ask, sheet: n.sheet, date: n.date }
  await shot(s, 'k89p-2-after-cancel')
  out.errs = s.errs
} finally { await s.ctx.close(); await closeAll() }
say('k-89p', J(out))
