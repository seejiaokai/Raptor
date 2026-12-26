// p-s10 v1 - walker P (Hunter, jump142): J36 (e) again on a fresh world - a tap in the band's blank strip under the row
// of jumps: what the browser hands the tap to (a capture listener records the click's target and point), at three places;
// J19's tick / untick and a cleared search, with no hold and with a live hold.
import { open, signIn, go, users, jumps, jstr, lit, line, band, shot, say, J, closeAll, done, settle, sleep, tapAt, bringAndTap, scrollToY, toTop, toFoot, frames, rowSel, openRowInfo, mark, boxOf, row, dump, typeFind, clearFind } from './p-lib.mjs'
say('p-s10 v1')
const s = await open('jump142'); const P = s.page; const Y = () => P.evaluate(() => Math.round(scrollY))
await signIn(s, 'ad2'); await go(s, 'admin'); await users(s)
await P.evaluate(() => { window.__clicks = []; addEventListener('click', e => window.__clicks.push({ t: (e.target.closest('button')?.dataset.jump || e.target.id || e.target.className || e.target.tagName).toString().slice(0, 30), x: Math.round(e.clientX), y: Math.round(e.clientY) }), true) })
const out = []
for (const [nm, x, dy] of [['under-people', 75, 6], ['under-incoming', 242, 4], ['gap-out-in', 201, 3], ['under-others', 326, 9]]) {
  await scrollToY(s, 1500); await sleep(1700)
  const jr = await boxOf(s, '.od-jumps'); const y = jr.y + jr.h + dy
  await P.evaluate(() => { window.__clicks = [] })
  const y0 = await Y(); await P.touchscreen.tap(x, y); await sleep(60); await shot(s, `J36-e2-${nm}-tap`, { x: 0, y: 40, w: 402, h: 140 }, 'css'); await settle(s); await sleep(300)
  out.push({ nm, x, y: Math.round(y * 10) / 10, jumpsFoot: jr.y + jr.h, clicks: await P.evaluate(() => window.__clicks), moved: (await Y()) - y0, lit: (await lit(s)).join('+') })
}
row('J36 P (e) repeat: taps under the jumps', 'RECORD', out, out.map(x => `J36-e2-${x.nm}-tap.png`))
// J19: tick / untick and a cleared search - no hold, then a live hold
const r19 = []
for (const held of [false, true]) {
  await toFoot(s); await sleep(300)
  if (held) { await tapAt(s, '.od-jumps > button.od-jump[data-jump="incoming"]', null, 0); await settle(s); await sleep(1700) }
  const l0 = (await lit(s)).join('+'); const y0 = await Y()
  await tapAt(s, '#accFilter', null, 500); const pe = await mark(s, '#accFilterPanel button', '^Pilots$', 'pil'); await tapAt(s, pe, null, 0); await frames(s, 1)
  const lTick = (await lit(s)).join('+'); const yT = await Y(); await settle(s); const lTickRest = (await lit(s)).join('+')
  await tapAt(s, pe, null, 0); await frames(s, 1); const lUn = (await lit(s)).join('+'); await settle(s)
  await tapAt(s, '#accFilter', null, 400)
  await typeFind(s, 'bas'); const lS = (await lit(s)).join('+'); await clearFind(s); await P.evaluate(() => document.activeElement?.blur()); const lC = (await lit(s)).join('+')
  r19.push({ held, before: l0, y0, tickFirstFrame: lTick, yAfterTick: yT, tickRest: lTickRest, untick: lUn, withBas: lS, cleared: lC, yEnd: await Y() })
}
row('J19 P (ticks, a cleared search)', r19.every(x => !/\+/.test(J(x)) && x.tickFirstFrame && x.untick) ? 'RECORD' : 'FAIL', r19)
say('errs', J(s.errs)); row('p-s10 errors', s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump('s10.json'); await done(s); await closeAll()
