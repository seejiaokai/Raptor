import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText } from './wa-common.mjs'
const TAG = 'w42d'
const CASE = process.env.WA_CASE || 'a' // a: 149 then 150 at once; b: 149 then the badge at once
const WORDS = 'Fast fingers ' + CASE
const s = await K.open('base'); const { page } = s
const R = {}
const winText = () => page.evaluate(() => { const w = document.querySelector('.inputsday'); return w && w.getBoundingClientRect().width > 1 ? w.innerText.replace(/\s+/g, ' ').trim() : null })
const badge = () => page.evaluate(() => document.getElementById('roleBadge')?.textContent.replace(/\s+/g, ' ').trim())
const flashes = () => page.evaluate(() => document.querySelectorAll('.sqm-flash,.flash,[class*=flash]').length)
async function openDay() {
  await page.evaluate(() => { const d = [...document.querySelectorAll('.ib-day')].filter(b => b.getBoundingClientRect().width > 1)[10]; d.setAttribute('data-wd', '1') })
  await pressAt(s, '[data-wd="1"]', 900)
}
async function ensureCal() { if (await K.curPage(s) !== 'inputs') await K.go(s, 'inputs'); await sleep(900); if (await K.vis(s, '#inCalBtn').count()) await pressAt(s, '#inCalBtn', 500) }
async function look(label) {
  await ensureCal(); await openDay()
  const t = await winText(); say(label, 'day window:', t); await K.shot(s, `${TAG}${CASE}-look-${label}`)
  await pressAt(s, '.inputsday .win-x', 500)
  return t
}
async function rowPress(num) {
  const ok = await page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; r.setAttribute('data-dwalk', 'fp' + num); return true }, num)
  if (!ok) return false
  await pressAt(s, `.sqm-row[data-dwalk="fp${num}"]`, 0); return true
}
await K.signIn(s, 'ad2')
await ensureCal(); await openDay()
await pressAt(s, '#icAddPuck', 700)
await pressAt(s, '.ic-poppuck-edit', 200)
await page.keyboard.type(WORDS, { delay: 40 })
say('typed; focus', JSON.stringify((await state(s)).focus))
await K.shot(s, `${TAG}${CASE}-1-typed`)
const t0 = Date.now()
await pressAt(s, '#sqnMenuBtn', 0)
await sleep(60)
R.r149 = await rowPress(149)
if (CASE === 'a') {
  await sleep(40)
  await pressAt(s, '#sqnMenuBtn', 0); await sleep(60)
  R.r150 = await rowPress(150)
} else {
  await sleep(40)
  R.badge = await pressAt(s, '#roleBadge', 0)
}
say('fast presses done in ms', Date.now() - t0, 'rows', R.r149, R.r150)
await sleep(2000)
R.after = await state(s); R.afterBadge = await badge(); R.win = await winText()
say('AFTER:', JSON.stringify(R.after), 'badge', R.afterBadge, 'window', R.win)
await K.shot(s, `${TAG}${CASE}-2-after`)
// look on whichever squadron he ended on, then on the others
const where = R.after.unit
say('ended on', where)
if (R.afterBadge && !/Admin/i.test(R.afterBadge)) { say('member view: pressing badge back'); await pressAt(s, '#roleBadge', 1000); say('badge now', await badge()) }
R.lEnd = await (where.startsWith('150') ? Promise.resolve('150 has no Inputs for him') : look('end-' + where.slice(0, 3)))
await K.pick(s, 149); await sleep(900); R.l149 = await look('149')
await K.pick(s, 142); await sleep(900); R.l142 = await look('142')
await K.pick(s, 150); await sleep(900); R.on150 = await state(s)
say('R', JSON.stringify(R)); say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
