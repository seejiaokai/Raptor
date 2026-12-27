// p-s12 v1 - walker P: X1 on his iPhone turned on its side (874x402, the desktop's layout): the stuck search box tapped
// mid-list, then the stand-in keys up (window.visualViewport replaced, 200 high on its side) - does the page move?
import { open, signIn, go, users, lit, shot, say, J, closeAll, done, settle, sleep, tapAt, scrollToY, frames, row, dump } from './p-lib.mjs'
say('p-s12 v1')
const s = await open('jump142', { w: 874, h: 402 }); const P = s.page; const Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10)
await signIn(s, 'ad2'); await go(s, 'admin'); await users(s)
await P.evaluate(() => { class FakeVV extends EventTarget { constructor() { super(); this.width = innerWidth; this.height = innerHeight; this.offsetTop = 0; this.offsetLeft = 0; this.pageTop = 0; this.pageLeft = 0; this.scale = 1 } } const f = new FakeVV(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => f }); window.__vv = f })
const out = []
for (const y of [1500, 2400]) {
  await scrollToY(s, y); const y0 = await Y(); await shot(s, `X1-side-${y}-before`, null, 'css')
  await tapAt(s, '#accFind', null, 300); const y1 = await Y()
  await P.evaluate(() => { const v = window.__vv; v.height = innerHeight - 200; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }); await frames(s, 12); await settle(s)
  const y2 = await Y(); await shot(s, `X1-side-${y}-keys-up`, null, 'css')
  out.push({ y0, afterTap: y1, keysUp: y2, moved: Math.round((y2 - y0) * 10) / 10, find: await P.evaluate(() => Math.round(document.querySelector('#accFind').getBoundingClientRect().top)) })
  await P.evaluate(() => { document.activeElement?.blur(); const v = window.__vv; v.height = innerHeight; v.dispatchEvent(new Event('resize')) }); await settle(s)
}
row('X1 on its side', out.some(x => Math.abs(x.moved) > 1) ? 'FAIL' : 'PASS', out, out.flatMap(x => [`X1-side-${x.y0}-before.png`, `X1-side-${x.y0}-keys-up.png`]))
say('errs', J(s.errs)); dump('s12.json'); await done(s); await closeAll()
