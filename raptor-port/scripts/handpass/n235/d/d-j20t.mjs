// d-j20t v1 - walker D: who moves the page when one space (or one letter) is typed into the stuck search mid-list?
// Reads only: every scroll the page's own code asks (scrollTo, scrollBy, scrollIntoView, focus) logged with its caller;
// the scroll position each frame. Hunter, jump142, his PC. Changes no data.
import { open, signIn, users, shot, say, J, closeAll, done, toTop, toY, settle, assertWhole, sleep, pressAt } from './d-lib.mjs'
say('d-j20t v1')
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
await P.evaluate(() => {
  window.__asks = []
  const log = (k, a) => window.__asks.push([k, Math.round(scrollY), JSON.stringify(a).slice(0, 80), (new Error().stack || '').split('\n').slice(2, 4).join(' | ').slice(0, 200)])
  for (const [o, k] of [[window, 'scrollTo'], [window, 'scrollBy'], [window, 'scroll']]) { const f = o[k].bind(o); o[k] = (...a) => { log('window.' + k, a); return f(...a) } }
  for (const k of ['scrollIntoView', 'scrollTo', 'scrollBy']) { const f = Element.prototype[k]; Element.prototype[k] = function (...a) { log((this.id || this.className || this.tagName) + '.' + k, a); return f.apply(this, a) } }
  const se = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop'); Object.defineProperty(Element.prototype, 'scrollTop', { get() { return se.get.call(this) }, set(v) { log((this.id || this.tagName) + '.scrollTop=', v); se.set.call(this, v) }, configurable: true })
  window.__ys = []; addEventListener('scroll', () => window.__ys.push(Math.round(scrollY)), { passive: true })
})
for (const key of [' ', 'q']) {
  await toTop(s); await toY(s, 1500)
  await pressAt(s, '#accFind', 200)
  await P.evaluate(() => { window.__asks.length = 0; window.__ys.length = 0 })
  const y0 = await P.evaluate(() => Math.round(scrollY))
  await P.keyboard.type(key); await sleep(700); await settle(s)
  const r = await P.evaluate(() => ({ y: Math.round(scrollY), asks: window.__asks, ys: window.__ys.slice(0, 12), h: document.scrollingElement.scrollHeight, pad: getComputedStyle(document.documentElement).scrollPaddingTop, find: document.getElementById('accFind').getBoundingClientRect().top }))
  say('KEY', JSON.stringify(key), J({ y0, ...r }))
  await shot(s, `J20-6t-${key === ' ' ? 'space' : key}`)
  await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(500)
}
say('errs', s.errs)
await done(s); await closeAll()
