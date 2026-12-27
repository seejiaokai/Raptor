// c299-a-finger v1 (walker A) — C10: the phone by finger. Chromium 402x874 at scale 3, touch, real fingers over CDP (WebKit in the test browser cannot drag by finger: walk-scripts.md §4)
import * as A from './c299-a-lib.mjs'
const { row, check, shot, sleep } = A
A.lot('a5-finger', 'v1')
const PH = { eng: 'chromium', w: 402, h: 874, scale: 3, touch: true }
const p = await A.profile({ size: PH }); const s = await A.win(p)
const { page } = s
const GOLD = 'rgb(212, 175, 55)'
await A.signIn(s, 'ad')
await A.go(s, 'admin'); await sleep(600); await A.display(s)
await A.dspOpen(s, 149, '01-open149')
const tr = async which => { const b = await A.boxOf(s, `[data-testid="display-${which}"]`); return b }
const posOf = async (which, v) => { const b = await tr(which); const st = await A.dspState(s); const r = st[which === 'hue' ? 'hue' : 'light']; return [b.x + 8 + ((v - r.min) / (r.max - r.min)) * (b.w - 16), b.y + b.h / 2, b] }
const sw = async () => (await A.snap(s)).rows.find(r => r.num === '149').swatch
/* slow drag of the Colour handle */
let [x0, y0] = await posOf('hue', 46)
let b = await tr('hue')
await A.finger(s, A.lerp([x0, y0], [b.x + b.w * 0.75, y0], 14), { hold: 40 })
await shot(s, '02-slow-drag-colour')
let a = await A.snap(s)
const pvSeen = await page.evaluate(() => { const p = document.querySelector('.dsp-preview').getBoundingClientRect(); return { top: Math.round(p.top), bottom: Math.round(p.bottom), innerH: innerHeight, inSight: p.top < innerHeight && p.bottom > 0 } })
row('C10-slow-drag-colour', 'RECORD', { hue: a.st.hue.v, sw: a.rows.find(r => r.num === '149').swatch, previewFollows: (a.pv.show.find(x => x.t === '149') || {}).color === a.rows.find(r => r.num === '149').swatch, previewInSight: pvSeen, handleAtFinger: Math.abs((await posOf('hue', a.st.hue.v))[0] - (b.x + b.w * 0.75)) })
/* the Brightness handle slowly */
let [lx, ly, lb] = await posOf('light', (await A.dspState(s)).light.v)
const lst = await A.dspState(s)
await A.finger(s, A.lerp([lx, ly], [lb.x + lb.w * 0.9, ly], 14), { hold: 40 })
await shot(s, '03-slow-drag-brightness')
a = await A.snap(s)
row('C10-slow-drag-brightness', 'RECORD', { light: a.st.light, before: lst.light, sw: a.rows.find(r => r.num === '149').swatch, rowBox: await A.boxes(s) })
/* a short quick flick (lesson 2): a few moves in ~40ms, no rest in the middle */
await A.dspOpen(s, 149); await A.dspOpen(s, 149)
;[x0, y0] = await posOf('hue', 46); b = await tr('hue')
await A.finger(s, [[x0, y0], [x0 + 20, y0], [x0 + 60, y0], [x0 + 110, y0]], { rest: 10 })
await shot(s, '04-flick-colour')
a = await A.snap(s)
const flickHue = a.st.hue.v
await sleep(900)
const settled = await A.snap(s)
row('C10-quick-flick-colour', 'RECORD', { hueRightAfter: flickHue, hueSettled: settled.st.hue.v, sw: settled.rows.find(r => r.num === '149').swatch, note: 'lesson 2: a flick that keeps rolling, or a handle that hops back' })
/* tap on the track at a far point */
await A.dspOpen(s, 149); await A.dspOpen(s, 149)
b = await tr('hue')
await A.finger(s, [[b.x + b.w * 0.9, b.y + b.h / 2]], { rest: 60 })
await shot(s, '05-tap-far')
a = await A.snap(s)
row('C10-tap-track-far', 'RECORD', { hue: a.st.hue.v, sw: a.rows.find(r => r.num === '149').swatch })
/* a drag that starts just above and just below the track */
for (const [nm, dy] of [['above', -16], ['below', 18], ['above-30', -30]]) {
  await A.dspOpen(s, 149); await A.dspOpen(s, 149)
  ;[x0, y0] = await posOf('hue', 46); b = await tr('hue')
  const sy0 = await page.evaluate(() => scrollY)
  await A.finger(s, A.lerp([x0, y0 + dy], [x0 + 120, y0 + dy], 10), { hold: 30 })
  const a2 = await A.snap(s); const sy1 = await page.evaluate(() => scrollY)
  await shot(s, `06-drag-${nm}`)
  row(`C10-drag-starts-${nm}-the-track`, 'RECORD', { hue: [46, a2.st.hue.v], moved: a2.st.hue.v !== 46, pageScrolled: sy1 - sy0 })
}
/* scroll the page with a finger that starts on a slider (the page is short on 874; make room by a vertical drag) */
await A.dspOpen(s, 149); await A.dspOpen(s, 149)
;[x0, y0] = await posOf('hue', 46)
const doc0 = await page.evaluate(() => ({ y: scrollY, can: document.documentElement.scrollHeight - innerHeight }))
await A.finger(s, A.lerp([x0, y0], [x0, y0 - 220], 10), { hold: 30 })
const doc1 = await page.evaluate(() => scrollY); const a3 = await A.snap(s)
await shot(s, '07-vertical-from-slider')
row('C10-scroll-starting-on-slider', 'RECORD', { scrollBefore: doc0, scrollAfter: doc1, hue: a3.st.hue.v, note: 'a vertical swipe starting on the Colour handle: does it move the handle (it must not) and the page?' })
/* no sideways scroll with a row open, no page zoom */
const ov = await page.evaluate(() => ({ docW: document.documentElement.scrollWidth, innerW: innerWidth, vv: visualViewport.scale }))
await A.finger(s, A.lerp([300, 500], [60, 500], 8), { hold: 30 })
const ov2 = await page.evaluate(() => ({ sx: scrollX, vv: visualViewport.scale }))
check('C10 no sideways scroll, no page zoom, with a row open', ov.docW <= ov.innerW && ov2.sx === 0 && ov2.vv === 1, { ov, ov2 })
/* Save by finger, scroll to the preview, the real bell */
await A.dspSet(s, 'hue', 150)
await A.dspSave(s, '08-save-finger')
const aft = await A.snap(s)
await A.bellOpen(s); await A.showSet(s, { '149': true }); await A.bellClose(s)
await A.realBell(s, '09-bell-after-save')
const real = ((await A.realBell(s)).show || []).find(x => x.startsWith('149'))
check('C10 Save\'s colour is on the real bell (shown on)', real && real.includes(aft.rows.find(r => r.num === '149').swatch.replace('rgb(', '').replace(')', '')), { real, saved: aft.rows.find(r => r.num === '149').swatch })
/* the handle: row open, the card inside the width */
const lay = await page.evaluate(() => { const r = document.querySelector('.dsp-row.open').getBoundingClientRect(); return { right: Math.round(r.right), iw: innerWidth } })
row('C10-card-inside', 'RECORD', lay)
await A.finish()
