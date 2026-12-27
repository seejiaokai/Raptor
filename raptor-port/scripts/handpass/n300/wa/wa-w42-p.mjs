import * as P from '../kr-p-lib.mjs'
import { say, sleep, tapAt, state, tapText, toastVis, closeDrawer } from './wa-pcommon.mjs'
const TAG = 'w42p'
const CASE = process.env.WA_CASE || 'dbl'
const s = await P.open('base'); const { page } = s
const R = {}
await P.signIn(s, 'ad2')
await P.go(s, 'editsched'); await sleep(900)
await P.openBurger(s)
if (await P.vis(s, '#drawerSqnBtn').count() && !(await P.vis(s, '#drawerSqnList').count())) await tapAt(s, '#drawerSqnBtn', null, 500)
const rowBox = async num => { const ok = await page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; r.setAttribute('data-pwalk', 'r' + num); return true }, num); return ok ? await P.boxOf(s, `.sqm-row[data-pwalk="r${num}"]`) : null }
const b149 = await rowBox(149), b150 = await rowBox(150)
say('row boxes', JSON.stringify(b149), JSON.stringify(b150))
await P.shot(s, `${TAG}${CASE}-0-menu`)
const t0 = Date.now()
if (CASE === 'dbl') {
  await page.touchscreen.tap(b149.x + b149.w / 2, b149.y + b149.h / 2)
  await sleep(40)
  await page.touchscreen.tap(b149.x + b149.w / 2, b149.y + b149.h / 2)
} else {
  await page.touchscreen.tap(b149.x + b149.w / 2, b149.y + b149.h / 2)
  await sleep(40)
  const nb = await rowBox(150); say('150 row now', JSON.stringify(nb))
  await page.touchscreen.tap((nb || b150).x + (nb || b150).w / 2, (nb || b150).y + (nb || b150).h / 2)
}
say('taps in ms', Date.now() - t0)
await P.shot(s, `${TAG}${CASE}-1-right-after`)
await sleep(1800)
R.after = await state(s); R.toast = await toastVis(s)
say('AFTER (menu may still be open):', JSON.stringify(R.after), 'toast', R.toast)
await P.shot(s, `${TAG}${CASE}-2-settled`)
await closeDrawer(s); await sleep(600)
R.closed = await state(s); say('after closing the menu:', JSON.stringify(R.closed)); await P.shot(s, `${TAG}${CASE}-3-closed`)
say('page units seen:', await page.evaluate(() => [...document.querySelectorAll('#sqnMenuBtn, #drawerSqnBtn')].map(e => e.textContent.replace(/\s+/g, ' ').trim()).join(' | ')))
say('R', JSON.stringify(R)); say('errs', JSON.stringify(s.errs))
await P.done(s); await P.closeAll()
