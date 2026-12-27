import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText } from './wa-common.mjs'
const TAG = 'w43d'
const s = await K.open('base'); const { page } = s
const R = {}
const MARK = 'W43 marker'
const rmk = () => page.evaluate(() => [...document.querySelectorAll('#inpEditRmk')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.value))
const menu = () => page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).length)
const snap = async label => { const st = await state(s); const o = { label, unit: st.unit, page: st.page, focus: st.focus, rmk: await rmk(), menuRows: await menu(), toast: st.toast }; say(JSON.stringify(o)); return o }
await K.signIn(s, 'ad2')
await K.go(s, 'inputs'); await sleep(900)
await pressAt(s, 'button:not([disabled])#inListBtn', 700)
await pressAt(s, '#inNew', 900)
await pressAt(s, '#inpEditRmk', 200)
await page.keyboard.type(MARK, { delay: 40 })
R.s0 = await snap('typed'); await K.shot(s, `${TAG}-0-typed`)
// 1: open the Schedules menu, cancel by Escape
await pressAt(s, '#sqnMenuBtn', 600); R.s1a = await snap('menu open'); await K.shot(s, `${TAG}-1a-menu`)
await page.keyboard.press('Escape'); await sleep(600); R.s1b = await snap('after Escape'); await K.shot(s, `${TAG}-1b-escape`)
// 2: open menu, cancel by pressing the blank bar
await pressAt(s, '#sqnMenuBtn', 600)
await page.mouse.click(1000, 28); await sleep(600); R.s2 = await snap('after blank-bar press'); await K.shot(s, `${TAG}-2-blank`)
// 3: choose the already-picked 142
await pressAt(s, '#sqnMenuBtn', 600)
const ok = await page.evaluate(() => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === '142'); if (!r) return false; r.setAttribute('data-dwalk', 'same'); return true })
say('142 row', ok)
if (ok) await pressAt(s, '.sqm-row[data-dwalk="same"]', 1200)
R.s3 = await snap('after pick of 142 (same)'); await K.shot(s, `${TAG}-3-same`)
// 4: deliberate pick 149
const pk = await K.pick(s, 149); await sleep(1200)
R.s4 = await snap('after pick 149'); await K.shot(s, `${TAG}-4-on149`)
await K.pick(s, 142); await sleep(1000)
R.s5 = await snap('back on 142')
// stored? the List of inputs on 142 must not hold the marker
await K.go(s, 'inputs'); await sleep(900)
await pressAt(s, '#inListBtn', 700)
R.stored142 = await page.evaluate(m => document.body.innerText.includes(m), MARK); say('marker anywhere on 142 inputs page:', R.stored142)
await K.pick(s, 149); await sleep(900)
await K.go(s, 'inputs'); await sleep(800); if (await K.vis(s, '#inListBtn').count()) await pressAt(s, '#inListBtn', 700)
R.stored149 = await page.evaluate(m => document.body.innerText.includes(m), MARK); say('marker on 149 inputs page:', R.stored149)
say('R', JSON.stringify(R)); say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
