import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText } from './wa-common.mjs'
const TAG = 'w5d'
const RUN = process.env.WA_RUN || 'A' // A = note box focused, no picker; B = picker half used
const WORDS = RUN === 'A' ? 'Runway works D5a' : 'Runway works D5b'
const s = await K.open('base'); const { page } = s
const R = {}
const winText = () => page.evaluate(() => { const w = document.querySelector('.inputsday'); return w && w.getBoundingClientRect().width > 1 ? w.innerText.replace(/\s+/g, ' ').trim() : null })
const modalNow = () => page.evaluate(() => { const m = [...document.querySelectorAll('.modal,.pk-modal,[class*=addppl]')].find(e => e.getBoundingClientRect().width > 1); return m ? m.className + ':' + m.innerText.replace(/\s+/g, ' ').slice(0, 40) : null })
async function openDay() {
  await page.evaluate(() => { const d = [...document.querySelectorAll('.ib-day')].filter(b => b.getBoundingClientRect().width > 1)[10]; d.setAttribute('data-wd', '1') })
  await pressAt(s, '[data-wd="1"]', 900)
}
async function ensureCal() { if (await K.curPage(s) !== 'inputs') await K.go(s, 'inputs'); await sleep(900); if (await K.vis(s, '#inCalBtn').count()) await pressAt(s, '#inCalBtn', 500) }
async function look(label) {
  await ensureCal(); await openDay()
  const t = await winText(); say(label, 'day window:', t); await K.shot(s, `${TAG}${RUN}-look-${label}`)
  await pressAt(s, '.inputsday .win-x', 500)
  return t
}
await K.signIn(s, 'ad2')
R.base142 = await look('base142')
await openDay()
await pressAt(s, '#icAddPuck', 700)
await pressAt(s, '.ic-poppuck-edit', 200)
await page.keyboard.type(WORDS, { delay: 40 })
if (RUN === 'B') {
  await pressAt(s, '#icNewNotePpl', 800)
  await pressAt(s, 'button.ic-pickp', 500)
  await K.shot(s, `${TAG}${RUN}-1-picked`)
  say('picker header', await page.evaluate(() => document.body.innerText.match(/\d+ picked/)?.[0]))
} else await K.shot(s, `${TAG}${RUN}-1-typed`)
say('typed; focus', JSON.stringify((await state(s)).focus), 'modal', await modalNow())
if (RUN === 'B') {
  await pressAt(s, '#sqnMenuBtn', 1200)
  R.press1 = { st: await state(s), win: await winText(), modal: await modalNow() }
  say('ONE press on the bar', JSON.stringify(R.press1)); await K.shot(s, `${TAG}${RUN}-2-press1`)
}
const pk = await K.pick(s, 149); await sleep(1500)
R.on149 = await state(s); R.win149 = await winText(); R.modal149 = await modalNow()
say('pick149', pk, JSON.stringify(R.on149), 'window:', R.win149, 'modal:', R.modal149)
await K.shot(s, `${TAG}${RUN}-3-on149`)
R.l149 = await look('149')
await K.pick(s, 142); await sleep(1000)
R.l142 = await look('142-after')
const p150 = await K.pick(s, 150); await sleep(900); R.on150 = await state(s)
say('pick150', JSON.stringify(R.on150))
say('R', JSON.stringify(R)); say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
