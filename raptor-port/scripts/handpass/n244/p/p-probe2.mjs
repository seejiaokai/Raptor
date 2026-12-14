// p-probe2 v1 - walker P (n244): the existing sheet's armed Delete card over the SANS chip - what stands under a finger
// at the SANS chip's middle while the card is up, and what one tap there does (picture right after the lift).
import { open, signIn, say, J, closeAll, sleep, tapAt, boxOf, shot, TT, lwOpen, pidOf, cellTap, chips, litChips, chipStr, sheetNow, row, dump } from './p-lib.mjs'
say('p-probe2 v1')
const s = await open('cards'); const P = s.page
await signIn(s, 'ad2'); await lwOpen(s)
const pid = await pidOf(s, 'Forge')
await cellTap(s, pid, '2026-12-09'); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), null, 800)
await tapAt(s, TT('po-date'), null, 700); const d = await boxOf(s, '.dcal-card [data-iso="2026-12-20"]'); await tapAt(s, d, null, 700)
await tapAt(s, TT('po-confirm'), null, 900)
await cellTap(s, pid, '2026-12-28')
say('opened', chipStr(await chips(s, 'postout')))
await tapAt(s, TT('postout-delete'), null, 700)
const n = await sheetNow(s); const sb = await boxOf(s, TT('postout-sans')); const ob = await boxOf(s, TT('postout-overseas'))
const what = async (x, y) => P.evaluate(([x, y]) => { const h = document.elementFromPoint(x, y); return (h?.getAttribute('data-testid') || '') + ' ' + (h?.closest('[data-testid]')?.getAttribute('data-testid') || '') + ' ' + (h?.className || h?.tagName) }, [x, y])
const mid = [sb.x + sb.w / 2, sb.y + sb.h / 2], left = [sb.x + 12, sb.y + sb.h / 2]
const r = { card: n.ask, sansBox: sb, overseasBox: ob, atSansMiddle: await what(...mid), atSansLeftEdge: await what(...left), atOverseasMiddle: await what(ob.x + ob.w / 2, ob.y + ob.h / 2) }
say('under', J(r))
await shot(s, 'P1-60-card-over-sans')
await P.touchscreen.tap(...mid); await shot(s, 'P1-61-tap-sans-middle-under-card-tap', null, 'css'); await sleep(700)
const a = await chips(s, 'postout'); const n2 = await sheetNow(s)
await shot(s, 'P1-61-tap-sans-middle-under-card')
row('probe: the existing sheet\'s armed card stands over SANS\'s middle; one tap there', 'RECORD', { ...r, after: { lit: litChips(a), card: !!n2.ask } }, ['P1-60-card-over-sans.png', 'P1-61-tap-sans-middle-under-card-tap.png', 'P1-61-tap-sans-middle-under-card.png'])
say('errs', J(s.errs))
dump('p-probe2.json')
await closeAll()
