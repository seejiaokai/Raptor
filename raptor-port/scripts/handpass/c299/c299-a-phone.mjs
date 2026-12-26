// c299-a-phone v1 (walker A) — the phone's Display, WebKit 402x874 at scale 3 with touch (taps; a finger's drag is c299-a-finger.mjs):
// C1(P) C2(P) C3(P taps) C4(P) C5(P back) C10(taps) C16(P) C17(P) C18(P); Saber and Hunter
import * as A from './c299-a-lib.mjs'
const { row, check, shot, sleep, press } = A
A.lot('a4-phone', 'v2')
const p = await A.profile({ size: A.PHONE }); const s = await A.win(p)
const { page } = s
const GOLD = 'rgb(212, 175, 55)'
await A.signIn(s, 'ad')
await A.newSquadron(s, 150, 'Kestrel · 149')
await A.setAccess(s, 'Hunter', 149, 'plan'); await A.setAccess(s, 'Hunter', 150, 'plan')
const ensureOpen = async n => { if ((await A.dspState(s)).open !== n) await A.dspOpen(s, n) }
const sw = async n => (await A.snap(s)).rows.find(r => r.num === n).swatch
const overflow = () => page.evaluate(() => ({ docW: document.documentElement.scrollWidth, innerW: innerWidth, bodyW: document.body.scrollWidth, scale: window.visualViewport ? visualViewport.scale : null }))
/* the phone's Admin list: Display its last card; tap, then the page with the back arrow */
await A.go(s, 'admin'); await sleep(600)
const cats = await page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
await shot(s, '01-phone-admin-list')
row('C10-admin-list-cards', 'RECORD', { cats, displayLast: /^Display/.test(cats[cats.length - 1] || '') })
await A.display(s)
await shot(s, '02-phone-display')
const back = await A.shown(s, '.adm-back')
row('C10-display-page', 'RECORD', { backArrow: back, backText: await page.evaluate(() => (document.querySelector('.adm-back')?.textContent || '').trim()), rows: (await A.snap(s)).rows.map(r => r.num), overflow: await overflow() })
/* C1 (P): open 149 and read the layout: one column; the preview below; the open card inside the width */
await A.dspOpen(s, 149, '03-c1p-open149')
const lay = await page.evaluate(() => { const r = e => { const b = document.querySelector(e)?.getBoundingClientRect(); return b && { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), r: Math.round(b.right) } }; return { row: r('.dsp-row.open'), preview: r('.dsp-preview'), hue: r('[data-testid="display-hue"]'), light: r('[data-testid="display-light"]'), save: r('[data-testid="display-save"]'), reset: r('[data-testid="display-reset"]'), iw: innerWidth } })
check('C1(P) one column: the preview below the colours; the open card inside the width', lay.preview.y > lay.row.y + lay.row.h - 2 && lay.row.r <= lay.iw && lay.preview.x + lay.preview.w <= lay.iw && (await overflow()).docW <= lay.iw, { lay, overflow: await overflow() })
row('C10-tap-heights', 'RECORD', { colourTrack: lay.hue, brightnessTrack: lay.light, save: lay.save, reset: lay.reset, note: 'the app\'s finger size is 44px; the slider box heights here' })
/* C1(P) / C10: Save beside an unmoved colour, the words */
const st0 = await A.dspState(s)
row('C1P-save-unmoved', 'RECORD', { save: st0.save, reset: st0.reset })
/* tap on the track at a far point */
const hb = await A.boxOf(s, '[data-testid="display-hue"]')
const x95 = hb.x + hb.w * 0.92, yc = hb.y + hb.h / 2
await page.touchscreen.tap(x95, yc); await shot(s, '04-c10-tap-far-0'); await sleep(500); await shot(s, '04-c10-tap-far')
const tp = await A.snap(s)
row('C10-tap-track-far', 'RECORD', { hue: tp.st.hue, sw: tp.rows.find(r => r.num === '149').swatch, save: tp.st.save, pageMoved: await page.evaluate(() => scrollY) })
/* C3 (P): slide there and back by taps on the track, Brightness where it began? */
await A.dspOpen(s, 149); await A.dspOpen(s, 149) // close (drops the slide) and reopen untouched
const startLight = (await A.dspState(s)).light
const hb2 = await A.boxOf(s, '[data-testid="display-hue"]')
const handleX = f => hb2.x + 8 + f * (hb2.w - 16)
await page.touchscreen.tap(handleX(0.7), hb2.y + hb2.h / 2); await sleep(500); await shot(s, '05-c3p-tap-violet')
const v = await A.snap(s)
await page.touchscreen.tap(handleX(46 / 359), hb2.y + hb2.h / 2); await sleep(500); await shot(s, '06-c3p-tap-back')
const bk = await A.snap(s)
row('C3P-there-and-back-by-taps', 'RECORD', { startLight, lightAtViolet: v.st.light, lightBack: bk.st.light, hueBack: bk.st.hue.v, sw: bk.rows.find(r => r.num === '149').swatch, equalsGold: bk.rows.find(r => r.num === '149').swatch === GOLD, save: bk.st.save })
/* Save by tap, picture right after, then the real bell by tap */
await A.dspSave(s, '07-c3p-save')
const aft = await A.snap(s)
row('C3P-after-save', 'RECORD', { openRow: aft.st.open, save: aft.st.save, reset: aft.st.reset, sw: aft.rows.find(r => r.num === '149').swatch, note: 'reading (d)' })
await A.bellOpen(s); await A.showSet(s, { '149': true, '150': true }); await A.bellClose(s); await A.bellOpen(s, '08-c3p-bell')
const bl = await A.bellRead(s)
row('C3P-bell-after-save', 'RECORD', { show: bl.show.map(x => `${x.t}${x.on ? '+' : '-'} ${x.color}`), saved: aft.rows.find(r => r.num === '149').swatch })
await A.bellClose(s)
/* C16 (P): slide, Save x5; the row, Save, Reset and the scroll */
await ensureOpen('149')
const moved = []
for (let i = 0; i < 5; i++) {
  const hb3 = await A.boxOf(s, '[data-testid="display-hue"]')
  await page.touchscreen.tap(hb3.x + 8 + (0.1 + i * 0.15) * (hb3.w - 16), hb3.y + hb3.h / 2); await sleep(300)
  const b4 = await A.boxes(s)
  await A.dspSave(s, `10-c16p-save${i}`)
  const b5 = await A.boxes(s)
  const d = k => Math.abs((b4[k] || {}).x - (b5[k] || {}).x) > 0.5 || Math.abs((b4[k] || {}).y - (b5[k] || {}).y) > 0.5
  if (d('save') || d('reset') || d('row') || b4.scrollY !== b5.scrollY || d('hue')) moved.push({ i, b4, b5 })
}
check('C16(P) row, Save, Reset and scroll keep their place on every Save', moved.length === 0, { moved: moved.slice(0, 1) })
/* C18 / C17 (P) */
await A.dspReset(s, '11-c17p-reset')
const rst = await A.snap(s)
check('C17(P) Reset by a tap: 149 gold, kept, row open', rst.rows.find(r => r.num === '149').swatch === GOLD && rst.st.open === '149', { st: rst.st, sw: rst.rows.find(r => r.num === '149').swatch })
row('C18P-reset-state', 'RECORD', { reset: rst.st.reset, save: rst.st.save, note: 'greyed on the starting colour — the reading\'s case' })
await shot(s, '12-c18p-reset-greyed')
/* C5 (P): the phone's back arrow with a slide */
const hb4 = await A.boxOf(s, '[data-testid="display-hue"]')
await page.touchscreen.tap(hb4.x + hb4.w * 0.6, hb4.y + hb4.h / 2); await sleep(400)
const slid = await sw('149')
await shot(s, '13-c5p-slid')
await press(s, '.adm-back', '14-c5p-back', 700)
const admList = await A.where(s)
row('C5P-back-arrow-with-slide', 'RECORD', { slid, where: admList, note: 'reading (c)' })
await A.display(s); const afterBack = await A.snap(s)
check('C5(P) after ‹ and back: saved gold intact, slide not saved, no row open', afterBack.rows.find(r => r.num === '149').swatch === GOLD, { rows: afterBack.rows.map(r => `${r.num}${r.open ? '*' : ''} ${r.swatch}`) })
await shot(s, '15-c5p-back-again')
/* C4 (P): a slide and the doors: another row; row again; (no Escape key on the phone) */
await ensureOpen('149'); const hb5 = await A.boxOf(s, '[data-testid="display-hue"]'); await page.touchscreen.tap(hb5.x + hb5.w * 0.6, hb5.y + hb5.h / 2); await sleep(300)
await A.dspOpen(s, 142, '16-c4p-142'); const d1 = await A.snap(s)
await A.dspOpen(s, 150, '17-c4p-150'); const d2 = await A.snap(s)
await A.dspOpen(s, 149, '18-c4p-149'); const d3 = await A.snap(s)
row('C4P-doors', 'RECORD', { afterRow142: d1.rows.map(r => `${r.num}${r.open ? '*' : ''} ${r.swatch}`), afterRow150: d2.rows.map(r => `${r.num}${r.open ? '*' : ''} ${r.swatch}`), reopened149: d3.rows.map(r => `${r.num}${r.open ? '*' : ''} ${r.swatch}`), note: 'reading (c) — the slide is dropped by another row, kept off the saved colours' })
await ensureOpen('149')
/* C10: scroll the page with a finger starting on a slider (WebKit: touches inside the page drive no browser scroll — recorded) */
row('C10-note', 'RECORD', { note: 'finger drags, flicks, drags above/below the track, scroll starting on a slider: c299-a-finger.mjs (Chromium by CDP touch); WebKit cannot drag by finger in the test browser (walk-scripts.md §4)' })
await A.finish()
