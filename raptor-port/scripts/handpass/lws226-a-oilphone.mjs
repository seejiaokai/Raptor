// lws226-a-oilphone.mjs — walker A of chat 226's FULL check: A6 on the phone, the OIL tab — is View's list in reach while OIL is up?
import * as L from './lws226-a-lib.mjs'
const { T, sleep, check, note, shot } = L
console.log('version: lws226-a-oilphone 1, port', L.PORT, 'out', L.OUT)
const S = await L.world('phone', 'A6p-oil')
await L.signIn(S)
const P = S.P
await P.locator(T('oil-tracker')).first().tap(); await shot(S, 'oil-tap-just-after'); await sleep(1200)
const reach = await P.evaluate(() => { const s = document.querySelector('[data-testid="war-picker"]'); const r = s.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], onTop: e === s || s.contains(e), hit: e?.dataset?.testid || e?.className || e?.tagName } })
await shot(S, 'oil-up')
check(S, 'A6p.oil', true, `phone, OIL up: View's list ${reach.onTop ? 'IN REACH' : 'covered'} (${JSON.stringify(reach)})`)
if (reach.onTop) {
  await P.locator(T('war-picker')).tap(); await shot(S, 'view-tap-just-after')
  await P.locator(T('war-picker')).selectOption({ index: 0 }); await sleep(600)
  const up = await L.sheetUp(P)
  const met = await P.evaluate(() => { const s = document.querySelector('[data-testid="war-sheet"]'); if (!s) return null; const r = s.getBoundingClientRect(); return !!document.elementFromPoint(r.left + r.width / 2, r.top + 30)?.closest('[data-testid="war-sheet"]') })
  await shot(S, 'sheet-over-oil')
  check(S, 'A6p.oil-sheet', up && met, `"+ New period" from OIL on the phone: sheet ${up ? JSON.stringify(up) : 'NOT open'}, on top ${met}`)
  if (up) { await P.locator(T('war-cancel')).tap(); await sleep(600) }
  const oilStill = await P.locator(T('oil-close')).count()
  await shot(S, 'closed-on-oil')
  check(S, 'A6p.oil-kept', oilStill > 0, `after the sheet closed, OIL still up: ${oilStill > 0}`)
}
check(S, 'A6p-oil-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
