// g-probe5 v1 - walker G: what the one-day sheet's Delete card says for TODAY's date, opened fresh (no clock move), on the
// NEW build and then on the OLD build - to place F34's "after midnight" card words. Each card is Cancelled; nothing saved.
import * as G from './g-lib.mjs'
const { say, sleep, TT, J } = G
say('g-probe5 v1')
for (const old of [false, true]) {
  const s = await G.open('cards', { old }); await G.signIn(s, 'ad'); await G.pick(s, 149)
  await G.oneDay(s, 'Raven', '2026-12-04')
  await G.pressAt(s, TT('po-delete'), 500)
  const line = await G.textOf(s, 'po-line')
  await G.pressAt(s, TT('po-confirm'), 800)
  const ask = await G.textOf(s, 'po-delete-ask')
  await G.shot(s, `F34-6-${old ? 'OLD' : 'NEW'}-oneday-delete-today-card`, await G.sheetBox(s))
  await G.pressAt(s, TT('po-delete-cancel'), 500)
  say('CARD', old ? 'OLD' : 'NEW', J({ line, ask, errs: s.errs }))
  await G.done(s)
}
await G.closeAll()
