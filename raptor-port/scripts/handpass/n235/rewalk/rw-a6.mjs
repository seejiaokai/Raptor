// rw-a6 v1 - U6 re-walk, step 3, Astra 6: on his iPhone, the keys up and the screen panned, the Filter panel's foot stays
// above the keys. WebKit (walker Q's library: iP at 100%, 150%, 200% — the page-zoom stand-in), Hunter on jump142, the
// list at 1500 (the rows stuck), the search box tapped at its place, then the STAND-IN keys (window.visualViewport
// replaced: the visible height = the window less 336/zoom) and a STAND-IN pan (its offsetTop), then Filter tapped.
// Two measures, both named stand-ins:
//   layout - WebKit's own: every box from the layout's top (a desktop, Chromium, the older iPhones);
//   visible - his iPhone's (his kbdebug recordings): every box from the VISIBLE top — played by giving every element's box
//             less the pan (Element.getBoundingClientRect wrapped; the app's own fixed mark included, as on his iPhone).
// The panel's real foot is read with the browser's own measure and judged against the keys' top in the layout (pan + the
// visible height). Q_DIST/Q_BUNDLE/Q_OUT/Q_LOG set by the runner; RW_TAG names the build.
import { open, signIn, users, shot, say, J, closeAll, done, settle, sleep, tapAt, scrollToY, row, dump, assertWhole } from '../q/q-lib.mjs'
say('rw-a6 v1')
const TAG = process.env.RW_TAG || 'A6'
const PROFS = (process.env.PROFILES || 'iP,iP150,iP200').split(',')
for (const PN of PROFS) {
  for (const [mode, pan] of [['layout', 0], ['layout', 120], ['visible', 31], ['visible', 120]]) {
    const s = await open('jump142', { P: PN }); const P = s.page
    const name = `${TAG}-${PN}-${mode}-pan${pan}`
    try {
      await signIn(s, 'ad2'); await users(s); await assertWhole(s)
      await scrollToY(s, 1500)
      await P.evaluate(() => { class FakeVV extends EventTarget { constructor() { super(); this.width = innerWidth; this.height = innerHeight; this.offsetTop = 0; this.offsetLeft = 0; this.pageTop = 0; this.pageLeft = 0; this.scale = 1 } } const f = new FakeVV(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => f }); window.__vv = f; window.__raw = Element.prototype.getBoundingClientRect })
      await tapAt(s, '#accFind', null, 300)
      const z = PN.match(/\d+/) ? +PN.match(/\d+/)[0] / 100 : 1
      const keys = Math.round(336 / z)
      const set = await P.evaluate(([keys, pan, mode]) => {
        const vv = window.__vv
        vv.height = innerHeight - keys; vv.offsetTop = pan; vv.pageTop = scrollY + pan
        if (mode === 'visible' && pan) { const raw = window.__raw; Element.prototype.getBoundingClientRect = function () { const r = raw.call(this); return new DOMRect(r.x, r.y - window.__vv.offsetTop, r.width, r.height) } }
        vv.dispatchEvent(new Event('resize')); vv.dispatchEvent(new Event('scroll'))
        return { vh: vv.height, pan, y: Math.round(scrollY) }
      }, [keys, pan, mode])
      await settle(s); await sleep(300)
      const yBefore = await P.evaluate(() => Math.round(scrollY))
      // the Filter tapped at its own place (its box read in the browser's own measure: the driver's finger is the layout's)
      const fb = await P.evaluate(() => { const r = window.__raw.call(document.getElementById('accFilter')); return { x: r.left, y: r.top, w: r.width, h: r.height } })
      await P.touchscreen.tap(fb.x + fb.w / 2, fb.y + fb.h / 2); await sleep(150)
      // refit once the panel is drawn (the app measures as it opens, and again on the screen's own events)
      await P.evaluate(() => { window.__vv.dispatchEvent(new Event('resize')) }); await sleep(250)
      const m = await P.evaluate(() => {
        const p = document.getElementById('accFilterPanel'); if (!p) return null
        const r = window.__raw.call(p), vv = window.__vv
        const keysTop = vv.offsetTop + vv.height // the keys' top in the layout
        const clear = window.__raw.call(document.getElementById('accFilterClear'))
        return { top: Math.round(r.top * 10) / 10, foot: Math.round(r.bottom * 10) / 10, maxH: p.style.maxHeight, natural: p.scrollHeight, shown: p.clientHeight, keysTop, gap: Math.round((keysTop - r.bottom) * 10) / 10, scrolls: p.scrollHeight > p.clientHeight + 1, clearAll: { top: Math.round(clear.top), bottom: Math.round(clear.bottom) }, visTop: vv.offsetTop, y: Math.round(scrollY) }
      })
      // a picture of what he would see: the layout from the pan's top to the keys' top
      const vp = P.viewportSize()
      await P.screenshot({ path: `${process.env.Q_OUT}/${name}.png`, clip: { x: 0, y: pan, width: vp.width, height: Math.max(20, Math.min(vp.height - pan, set.vh)) } })
      const exercised = m && m.natural > parseFloat(m.maxH || '99999')
      const ok = m && m.gap >= 0
      row(`${name}`, !m ? 'NOT REACHED' : ok ? 'PASS' : 'FAIL', { set, yBefore, panel: m, exercised, keys }, [`${name}.png`])
    } catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row(name, 'NOT REACHED', String(e).slice(0, 200)) }
    say('errs', J(s.errs)); if (s.errs.length) row(`${name} console`, 'FAIL', s.errs)
    await done(s)
  }
}
dump(`rw-${TAG}.json`); await closeAll()
