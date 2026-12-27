import * as P from '../kr-p-lib.mjs'
import { say, sleep, tapAt, state, tapText, toastVis, closeDrawer } from './wa-pcommon.mjs'
const TAG = 'w43p'
const s = await P.open('base'); const { page } = s
const R = {}
const MARK = 'W43 marker'
const rmk = () => page.evaluate(() => [...document.querySelectorAll('#inpEditRmk')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.value))
const hitBurger = () => page.evaluate(() => { const b = document.getElementById('burger').getBoundingClientRect(); const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 30) })
const snap = async label => { const st = await state(s); const o = { label, unit: st.unit, page: st.page, focus: st.focus, drawer: st.drawer, rmk: await rmk(), toast: await toastVis(s) }; say(JSON.stringify(o)); return o }
await P.signIn(s, 'ad2')
await P.go(s, 'inputs'); await sleep(900)
await tapAt(s, '#inListBtn', null, 700)
await tapAt(s, '#inNew', null, 900)
await tapAt(s, '#inpEditRmk', null, 300)
await page.keyboard.type(MARK, { delay: 40 })
R.s0 = await snap('typed'); await P.shot(s, `${TAG}-0-typed`)
say('under the burger:', await hitBurger())
await tapAt(s, '#burger', `${TAG}-1-burger`, 900)
R.s1 = await snap('after a tap at the burger'); say('drawer rows', await page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).length))
if (R.s1.drawer) {
  // cancel the menu: tap outside it
  await P.shot(s, `${TAG}-2-menu`)
  await closeDrawer(s); R.s2 = await snap('after tapping outside the menu'); await P.shot(s, `${TAG}-3-cancelled`)
  // same squadron
  await P.openBurger(s)
  if (await P.vis(s, '#drawerSqnBtn').count() && !(await P.vis(s, '#drawerSqnList').count())) await tapAt(s, '#drawerSqnBtn', null, 500)
  const ok = await page.evaluate(() => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === '142'); if (!r) return false; r.setAttribute('data-pwalk', 'same'); return true })
  if (ok) await tapAt(s, '.sqm-row[data-pwalk="same"]', null, 1000)
  await closeDrawer(s)
  R.s3 = await snap('after the same-squadron pick'); await P.shot(s, `${TAG}-4-same`)
  const pk = await P.pick(s, 149); await sleep(1200)
  R.s4 = await snap('after pick 149'); await P.shot(s, `${TAG}-5-on149`)
  await P.pick(s, 142); await sleep(900); R.s5 = await snap('back on 142')
}
say('R', JSON.stringify(R)); say('errs', JSON.stringify(s.errs))
await P.done(s); await P.closeAll()
