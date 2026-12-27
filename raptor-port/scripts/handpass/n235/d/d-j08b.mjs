// d-j08b v1 - walker D: J08 (b) reproduced - Page Up during the run to "From other squadrons" (Hunter, jump142, his PC).
// Branches: (1) press, 300ms, Page Up (keys on the jump the mouse pressed); (2) the same at 600ms; (3) the run left to
// end, the white gone, then Page Up (keys still on the jump); (4) arrows inside the empty search box during a hold.
import { open, signIn, users, lit, line, shot, say, J, closeAll, done, toTop, toFoot, settle, assertWhole, sleep, pressAt, recStart, recStop, recSum, frames } from './d-lib.mjs'
say('d-j08b v1')
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const act = () => P.evaluate(() => { const a = document.activeElement; return (a?.dataset?.jump ? 'jump:' + a.dataset.jump : (a?.id || a?.tagName)) })
const out = []
for (const [id, wait] of [['pageup-300ms', 300], ['pageup-600ms', 600]]) {
  await toTop(s)
  await recStart(s)
  await pressAt(s, JS('others'), 0); await sleep(wait)
  const focus = await act(); const yAt = await P.evaluate(() => Math.round(scrollY))
  await P.keyboard.press('PageUp')
  await settle(s); await sleep(1900)
  const r = recSum(await recStop(s)); const L = await line(s)
  out.push({ id, focus, yAtKey: yAt, y: L.y, max: L.max, litSeq: r.litSeq, whiteSeq: r.whiteSeq, litNow: (await lit(s)).join('+'), othersHead: L.heads.others?.top, peopleHead: L.heads.people?.top })
  await shot(s, `J08-b-repro-${id}`)
}
// (3) at rest, the keys still on the jump the mouse pressed
await toTop(s); await pressAt(s, JS('others'), 0); await settle(s); await sleep(1800)
const f3 = await act(); await recStart(s); await P.keyboard.press('PageUp'); await settle(s); await sleep(600)
const r3 = recSum(await recStop(s)); out.push({ id: 'pageup-at-rest', focus: f3, y: await P.evaluate(() => Math.round(scrollY)), litSeq: r3.litSeq, litNow: (await lit(s)).join('+') })
await shot(s, 'J08-b-repro-at-rest')
// (4) arrows inside the empty search box with a hold
await toTop(s); await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1700)
await pressAt(s, '#accFind', 200); const y4 = await P.evaluate(() => Math.round(scrollY))
for (const k of ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight']) await P.keyboard.press(k)
await settle(s); out.push({ id: 'arrows-in-empty-search', y0: y4, y1: await P.evaluate(() => Math.round(scrollY)), litNow: (await lit(s)).join('+') })
await shot(s, 'J08-e-repro-arrows-search')
for (const o of out) say('OUT', J(o))
say('errs', s.errs)
await done(s); await closeAll()
