import * as P from '../kr-p-lib.mjs'
import { say, sleep, tapAt, state, tapText, toastVis, closeDrawer } from './wa-pcommon.mjs'
const TAG = 'w1p'
const s = await P.open('base'); const { page } = s
const R = {}
const tm = () => page.evaluate(() => [...document.querySelectorAll('.modal input.tm')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.value).slice(0, 6))
const modalOpen = () => page.evaluate(() => !![...document.querySelectorAll('.modal')].find(m => m.getBoundingClientRect().width > 1))
async function openTpl(label) {
  if (await P.curPage(s) !== 'admin') await P.go(s, 'admin'); await sleep(600)
  await P.adminCat(s, 'Squadron config', null); await sleep(600)
  await tapAt(s, '#admDutyTpl', null, 800); return true
}
async function readTpl(label) {
  await openTpl(label)
  const v = await tm(); say(label, 'SDO start', JSON.stringify(v[0])); await P.shot(s, `${TAG}-read-${label}`)
  await tapAt(s, '.modal .abtn.primary', null, 500)
  return v[0]
}
await P.signIn(s, 'ad2')
R.base142 = await readTpl('base142')
say('pick149', await P.pick(s, 149)); await sleep(500)
R.base149 = await readTpl('base149')
say('pick142', await P.pick(s, 142)); await sleep(500)
say('--- RUN')
await openTpl('run')
await tapAt(s, '.modal input.tm', null, 300)
await page.keyboard.type('0730', { delay: 40 })
say('typed', JSON.stringify((await tm())[0]), 'focus', JSON.stringify((await state(s)).focus))
await P.shot(s, `${TAG}-1-typed`)
const hit = await page.evaluate(() => { const b = document.getElementById('burger').getBoundingClientRect(); const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 30) })
say('what is under the finger at the burger:', hit)
await tapAt(s, '#burger', `${TAG}-2-burger`, 900)
R.press1 = { st: await state(s), modalOpen: await modalOpen(), toast: await toastVis(s) }
say('after the burger tap', JSON.stringify(R.press1))
const pk = await P.pick(s, 149); await sleep(1500)
R.on149 = await state(s); say('pick149', pk, JSON.stringify(R.on149)); await P.shot(s, `${TAG}-3-on149`)
R.v149 = await readTpl('149')
await P.pick(s, 142); await sleep(900)
R.v142 = await readTpl('142')
const p150 = await P.pick(s, 150); await sleep(800); R.on150 = await state(s); say('pick150', JSON.stringify(R.on150)); await P.shot(s, `${TAG}-4-on150`)
say('R', JSON.stringify(R)); say('errs', JSON.stringify(s.errs))
await P.done(s); await P.closeAll()
