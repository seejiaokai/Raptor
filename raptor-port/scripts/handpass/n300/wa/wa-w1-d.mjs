import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state } from './wa-common.mjs'
const TAG = process.env.WA_TAG || 'w1d'
const s = await K.open('base'); const { page } = s
const R = {}
const tm = () => page.evaluate(() => [...document.querySelectorAll('.modal input.tm')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.value).slice(0, 6))
const modalOpen = () => page.evaluate(() => !![...document.querySelectorAll('.modal')].find(m => m.getBoundingClientRect().width > 1))
const rows = () => page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
async function openTpl(label) {
  if (await K.curPage(s) !== 'admin') await K.go(s, 'admin'); await sleep(500)
  await K.adminCat(s, 'Squadron config'); await sleep(500)
  if (!(await K.vis(s, '#admDutyTpl').count())) { say('  no #admDutyTpl at', label); return false }
  await pressAt(s, '#admDutyTpl', 800); return true
}
async function readTpl(label) {
  if (!(await openTpl(label))) return null
  const v = await tm(); say(label, 'SDO start value', JSON.stringify(v[0]), 'all', JSON.stringify(v)); await K.shot(s, `${TAG}-read-${label}`)
  await pressAt(s, '.modal .abtn.primary', 500)
  return v[0]
}
await K.signIn(s, 'ad2')
R.base142 = await readTpl('base142')
say('pick149', await K.pick(s, 149)); await sleep(500)
R.base149 = await readTpl('base149')
say('pick142', await K.pick(s, 142)); await sleep(500)
say('--- RUN: type 0730 in SDO Start on 142, then press the bar picker ONCE')
await openTpl('run')
await pressAt(s, '.modal input.tm', 200)
await page.keyboard.type('0730', { delay: 40 })
say('typed', JSON.stringify((await tm())[0]), 'focus', JSON.stringify((await state(s)).focus))
await K.shot(s, `${TAG}-1-typed`)
await pressAt(s, '#sqnMenuBtn', 1200)
R.afterPress1 = { st: await state(s), modalOpen: await modalOpen(), rows: await rows() }
say('after the ONE press', JSON.stringify(R.afterPress1))
await K.shot(s, `${TAG}-2-after-one-press`)
R.v142a = null
const pk = await K.pick(s, 149); await sleep(1200)
R.after = await state(s)
say('second press: pick 149 ->', pk, JSON.stringify(R.after))
await K.shot(s, `${TAG}-3-on149`)
R.v149 = await readTpl('149')
say('pick142', await K.pick(s, 142)); await sleep(800)
R.v142 = await readTpl('142')
const p150 = await K.pick(s, 150); await sleep(800)
R.p150 = await state(s); say('pick150', p150, JSON.stringify(R.p150))
await K.shot(s, `${TAG}-4-on150`)
say('R', JSON.stringify(R))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
