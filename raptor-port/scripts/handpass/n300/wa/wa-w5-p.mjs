import * as P from '../kr-p-lib.mjs'
import { say, sleep, tapAt, state, tapText, toastVis, closeDrawer } from './wa-pcommon.mjs'
const TAG = 'w5p'
const RUN = process.env.WA_RUN || 'A'
const WORDS = RUN === 'A' ? 'Runway works P5a' : 'Runway works P5b'
const s = await P.open('base'); const { page } = s
const R = {}
const winText = () => page.evaluate(() => { const w = document.querySelector('.inputsday'); return w && w.getBoundingClientRect().width > 1 ? w.innerText.replace(/\s+/g, ' ').trim() : null })
const modalNow = () => page.evaluate(() => { const m = [...document.querySelectorAll('.modal')].find(e => e.getBoundingClientRect().width > 1); return m ? m.innerText.replace(/\s+/g, ' ').slice(0, 30) : null })
async function openDay() {
  await page.evaluate(() => { const d = [...document.querySelectorAll('.ib-day')].filter(b => b.getBoundingClientRect().width > 1)[10]; d.setAttribute('data-wd', '1') })
  await tapAt(s, '[data-wd="1"]', null, 900)
}
async function ensureCal() { if (await P.curPage(s) !== 'inputs') await P.go(s, 'inputs'); await sleep(900); if (await P.vis(s, '#inCalBtn').count()) await tapAt(s, '#inCalBtn', null, 500) }
async function look(label) {
  await ensureCal(); await openDay()
  const t = await winText(); say(label, 'day window:', t); await P.shot(s, `${TAG}${RUN}-look-${label}`)
  await tapAt(s, '.inputsday .win-x', null, 500)
  return t
}
await P.signIn(s, 'ad2')
R.base142 = await look('base142')
await openDay()
await tapAt(s, '#icAddPuck', null, 700)
await tapAt(s, '.ic-poppuck-edit', null, 300)
await page.keyboard.type(WORDS, { delay: 40 })
if (RUN === 'B') {
  await tapAt(s, '#icNewNotePpl', null, 800)
  await tapAt(s, 'button.ic-pickp', null, 500)
  say('picker header', await page.evaluate(() => document.body.innerText.match(/\d+ picked/)?.[0]))
  await P.shot(s, `${TAG}${RUN}-1-picked`)
} else await P.shot(s, `${TAG}${RUN}-1-typed`)
say('typed; focus', JSON.stringify((await state(s)).focus), 'modal', await modalNow())
if (RUN === 'B') {
  await tapAt(s, '#burger', `${TAG}${RUN}-2-burger`, 1000)
  R.press1 = { st: await state(s), win: await winText(), modal: await modalNow() }
  say('ONE tap on the covered bar', JSON.stringify(R.press1))
}
const pk = await P.pick(s, 149); await sleep(1500)
R.on149 = await state(s); R.win149 = await winText(); R.modal149 = await modalNow(); R.toast149 = await toastVis(s)
say('pick149', pk, JSON.stringify(R.on149), 'window:', R.win149, 'modal:', R.modal149, 'toast', R.toast149)
await P.shot(s, `${TAG}${RUN}-3-on149`)
R.l149 = await look('149')
await P.pick(s, 142); await sleep(1000)
R.l142 = await look('142-after')
await P.pick(s, 150); await sleep(900); R.on150 = await state(s)
say('pick150', JSON.stringify(R.on150))
say('R', JSON.stringify(R)); say('errs', JSON.stringify(s.errs))
await P.done(s); await P.closeAll()
